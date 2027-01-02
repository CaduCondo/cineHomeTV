/**
 * Programação (EPG = guia de programação da TV: o que passa em cada canal, e quando) pelo SERVIDOR.
 *
 * Por quê: o site é https e o provedor da lista é http; o navegador bloqueia a consulta (conteúdo misto/CORS).
 * O servidor da Vercel não tem essa trava. Só a PROGRAMAÇÃO passa por aqui (texto pequeno); o VÍDEO não
 * (decisão da issue #2: sem proxy de vídeo).
 *
 * Segurança (nada de "proxy aberto"):
 *  - exige login COMO ADMINISTRADOR (exigirAdmin; decisão do CaDu, 02/jan/2027: a lista importada é só da conta dele, então o
 *    provedor dela não atende outras contas) e quem chama NÃO escolhe o endereço: o servidor usa o provedor da lista
 *    publicada (catalogo/atual.meta). Assim não dá para usar isto para acessar outros sites;
 *  - só duas ações liberadas (programa de agora/próximos e tabela completa) e o canal tem de ser um número;
 *  - limite por usuário (muitos pedidos por minuto = 429) e guarda a resposta por alguns minutos.
 * Puro: recebe de fora o que precisa (buscar, relógio) para testar sem rede.
 */
const AES = { curta: 'get_short_epg', tabela: 'get_simple_data_table', serie: 'get_series_info', filme: 'get_vod_info' };
// Detalhes de série/filme (temporadas e episódios): mesmo caminho seguro da programação, só muda o nome do parâmetro (issue de episódios).
const PARAM = { curta: 'stream_id', tabela: 'stream_id', serie: 'series_id', filme: 'vod_id' };
const TEMPO_MS = 20000;
const POR_MINUTO = 120;       // pedidos por usuário por minuto (a lista pede 5 por vez, só do que aparece na tela)
const VALE_MS = 5 * 60000;    // guarda a resposta por 5 min
const MAX_GUARDADOS = 500;

class ErroEpg extends Error { constructor(codigo, status, msg) { super(msg); this.codigo = codigo; this.status = status; } }

/** Só o administrador usa o provedor da lista importada por ele. Qualquer outra conta: 403 (nada do provedor sai). */
async function exigirAdmin(db, uid) {
  const u = await db.doc('usuarios/' + uid).get();
  if (!u.exists || u.data().papel !== 'admin') throw new ErroEpg('so_admin', 403, 'A programação pelo servidor usa a lista do administrador.');
}

const contagem = new Map(); // uid -> { minuto, n }   (por instância do servidor: freio simples, sem gastar gravações do banco)
const guardado = new Map(); // chave -> { em, corpo }

/** Conta o pedido; passou do limite = erro 429. */
function limitar(uid, agora) {
  const minuto = Math.floor(agora / 60000), c = contagem.get(uid);
  if (!c || c.minuto !== minuto) { contagem.set(uid, { minuto, n: 1 }); return; }
  if (++c.n > POR_MINUTO) throw new ErroEpg('muitos_pedidos', 429, 'Muitos pedidos seguidos. Espere um pouco.');
  if (contagem.size > 5000) contagem.clear();
}

/** Valida o pedido e devolve a ação do painel e o número do canal. */
function lerPedido(q) {
  const acao = AES[String(q.acao || '')];
  const id = String(q.id || '');
  if (!acao || !/^\d{1,12}$/.test(id)) throw new ErroEpg('pedido_invalido', 400, 'Pedido inválido.');
  const limite = Math.min(Math.max(parseInt(q.limite, 10) || 12, 1), 50);
  return { chaveAcao: String(q.acao), acao, id, limite };
}

/** Endereços a tentar: principal e reservas da lista publicada, só http/https. */
function servidoresDaLista(meta) {
  const todos = [].concat(meta && meta.server ? [meta.server] : [], meta && meta.servers || []); // o principal primeiro
  const vistos = {};
  return todos.map((s) => String(s || '').trim().replace(/\/+$/, '')).filter((s) => /^https?:\/\/[^\s/]+$/i.test(s) && !vistos[s] && (vistos[s] = true));
}

/**
 * Busca a programação do canal no provedor da lista. deps: { buscar(url, opcoes), meta, agora }.
 * Devolve o texto JSON do provedor (o aparelho já sabe lê-lo).
 */
async function programacao(q, uid, deps) {
  const agora = deps.agora || Date.now();
  limitar(uid, agora);
  const p = lerPedido(q);
  const meta = deps.meta;
  if (!meta || meta.kind !== 'xtream' || !meta.user || !meta.pass) throw new ErroEpg('sem_lista', 404, 'A lista publicada não tem programação.');
  const chave = p.chaveAcao + ':' + p.id + ':' + (p.chaveAcao === 'curta' ? p.limite : 0);
  const g = guardado.get(chave);
  if (g && agora - g.em < VALE_MS) return g.corpo;
  let ultimo = null;
  for (const srv of servidoresDaLista(meta)) {
    const url = srv + '/player_api.php?username=' + encodeURIComponent(meta.user) + '&password=' + encodeURIComponent(meta.pass)
      + '&action=' + p.acao + '&' + PARAM[p.chaveAcao] + '=' + p.id + (p.chaveAcao === 'curta' ? '&limit=' + p.limite : '');
    try {
      const r = await deps.buscar(url, { headers: { 'User-Agent': 'Mozilla/5.0 CinemaLivre/1.0', Accept: '*/*' }, signal: AbortSignal.timeout(TEMPO_MS) });
      if (r.status === 401 || r.status === 403) { ultimo = new ErroEpg('login_recusado', 422, 'O provedor recusou o acesso.'); break; }
      if (!r.ok) { ultimo = new ErroEpg('provedor_erro', 502, 'O provedor respondeu com erro.'); continue; }
      const corpo = await r.text();
      // detalhes de série/filme podem ser grandes: o aparelho já guarda, o servidor não
      if (PARAM[p.chaveAcao] === 'stream_id') {
        if (guardado.size >= MAX_GUARDADOS) guardado.clear();
        guardado.set(chave, { em: agora, corpo });
      }
      return corpo;
    } catch (e) {
      ultimo = new ErroEpg('provedor_inalcancavel', 502, 'Não consegui falar com o provedor.'); // sem o endereço na mensagem: ele leva usuário e senha
    }
  }
  throw ultimo || new ErroEpg('sem_lista', 404, 'A lista publicada não tem servidor.');
}

function _zerar() { contagem.clear(); guardado.clear(); }
module.exports = { exigirAdmin, programacao, limitar, lerPedido, servidoresDaLista, ErroEpg, POR_MINUTO, _zerar };
