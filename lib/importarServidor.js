/**
 * Importar a lista NO SERVIDOR (função da Vercel) e publicar para todos, num fluxo só.
 *
 * Por quê: o site oficial é https e o provedor da lista é http. O navegador bloqueia (conteúdo misto),
 * então só dava para importar no computador com o iniciar.bat. O servidor não tem essa trava: ele baixa a lista
 * do provedor e grava direto no banco, no mesmo formato de "Publicar para todos". Os aparelhos recebem pelo
 * caminho de sempre (versão publicada + pedaços).
 *
 * Em partes, porque a função da Vercel tem tempo limite (60 s): o aparelho do administrador chama uma etapa por vez
 * (testar → categorias → filmes → séries → canais → concluir). Cada etapa baixa UMA coisa do provedor e grava os
 * pedaços; só a etapa "concluir" troca a versão publicada. Se algo falhar no meio, a lista que já estava publicada
 * continua intacta (os pedaços soltos são apagados na próxima conclusão).
 *
 * Segurança: só administrador (conferido no handler e aqui). Usuário e senha do provedor chegam no corpo da chamada
 * (https), são usados e NÃO são gravados nem escritos em log. (O meta publicado leva usuário/senha porque o player de
 * todos precisa deles para montar o endereço do vídeo — igual ao "Publicar para todos" de antes.)
 *
 * Plano grátis do Firebase: ~30 gravações por importação inteira (pedaços de ~700 KB), nada por item.
 */
const K = require('../app/js/catalog.js');
const { ErroDeNegocio } = require('./criarUsuario');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) CinemaLivre/1.0'; // o mesmo do servidor local (alguns painéis recusam sem)
const TEMPO_PEDIDO_MS = 50000; // abaixo do limite de 60 s da função
const PARTES = { filmes: ['get_vod_streams', 'movie'], series: ['get_series', 'series'], canais: ['get_live_streams', 'live'] };

async function exigirAdmin(db, uid) {
  const snap = await db.doc('usuarios/' + uid).get();
  if (!snap.exists || snap.data().papel !== 'admin') throw new ErroDeNegocio('nao_autorizado', 403, 'Só o administrador importa a lista.');
}

/** Só aceita endereço http/https (nada de file:, ftp: etc.). */
function enderecoValido(url) { return /^https?:\/\/[^\s]+$/i.test(String(url || '')); }

/** Baixa um endereço do provedor. Erros viram mensagens claras, SEM o endereço (ele leva usuário e senha). */
async function baixar(url, deps, { como }) {
  let r;
  try {
    r = await deps.buscar(url, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: AbortSignal.timeout(TEMPO_PEDIDO_MS) });
  } catch (e) {
    const tempo = e && (e.name === 'TimeoutError' || e.name === 'AbortError');
    throw new ErroDeNegocio('provedor_inalcancavel', 502, tempo
      ? 'O servidor do provedor demorou demais para responder.'
      : 'Os servidores do CineHomeTV não conseguiram falar com o servidor do provedor. Ele pode estar fora do ar ou bloqueando a nossa nuvem.');
  }
  if (r.status === 401 || r.status === 403) throw new ErroDeNegocio('login_recusado', 422, 'O provedor recusou o acesso. Confira usuário e senha (ou se a lista venceu).');
  if (!r.ok) throw new ErroDeNegocio('provedor_erro', 502, 'O provedor respondeu com erro (HTTP ' + r.status + ').');
  return como === 'texto' ? r.text() : r.json().catch(() => { throw new ErroDeNegocio('provedor_resposta', 502, 'Resposta inválida do provedor.'); });
}

const apiBase = (srv, user, pass) => srv + '/player_api.php?username=' + encodeURIComponent(user) + '&password=' + encodeURIComponent(pass);

/** Login no painel Xtream: tenta cada servidor em ordem (principal + reservas); senha errada para na hora. */
async function entrar({ servidores, user, pass }, deps) {
  const lista = K.listaDeServidores(servidores).filter(enderecoValido);
  if (!lista.length || !user || !pass) throw new ErroDeNegocio('dados_incompletos', 400, 'Informe servidor, usuário e senha.');
  let ultimo = null;
  for (const srv of lista) {
    try {
      const auth = await baixar(apiBase(srv, user, pass), deps, { como: 'json' });
      const ui = auth && auth.user_info;
      if (!ui || ui.auth === 0 || ui.auth === '0') throw new ErroDeNegocio('login_recusado', 422, 'Usuário ou senha incorretos.');
      return { servidor: srv, servidores: lista, ui };
    } catch (e) {
      if (e instanceof ErroDeNegocio && e.codigo === 'login_recusado') throw e; // os reservas usam o mesmo login: não adianta tentar
      ultimo = e; // servidor fora do ar: tenta o próximo
    }
  }
  throw ultimo;
}

/** Botão "Testar conexão": só confere o login, sem baixar nada. */
async function testar(dados, deps) {
  const r = await entrar(dados, deps), ui = r.ui;
  return {
    servidor: r.servidor,
    status: ui.status === 'Active' ? 'Ativa' : ui.status === 'Expired' ? 'Vencida' : (ui.status || ''),
    exp: Number(ui.exp_date) || 0, conexoes: Number(ui.max_connections) || 0, teste: String(ui.is_trial) === '1'
  };
}

const idDoPedaco = (versao, n) => 'p-' + versao + '-' + n;
const versaoValida = (v) => /^\d{8,}$/.test(String(v || ''));

/** Grava pedaços brutos [{k,i}] a partir do número `inicio`. Devolve os ids gravados. */
async function gravarPedacos(db, versao, inicio, brutos) {
  const ids = [];
  for (let j = 0; j < brutos.length; j++) {
    const n = inicio + j, id = idDoPedaco(versao, n);
    // t:0 = "total desconhecido na hora de gravar": quem baixa confere pelo tamanho da lista publicada (juntarCatalogo)
    await db.doc('catalogo/' + id).set({ json: JSON.stringify({ n, t: 0, k: brutos[j].k, i: brutos[j].i }) });
    ids.push(id);
  }
  return ids;
}

/**
 * Uma etapa do download. parte: 'categorias' | 'filmes' | 'series' | 'canais'.
 * Falha de UMA parte (ex.: séries) vira aviso e a importação segue; o "concluir" decide se a lista serve.
 * Devolve { ids, qtd, aviso }.
 */
async function parte({ db, deps, dados, parte: nome, versao, inicio }) {
  if (!versaoValida(versao)) throw new ErroDeNegocio('versao_invalida', 400, 'Versão inválida.');
  inicio = Number(inicio) || 0;
  const login = await entrar(dados, deps);
  const base = apiBase(login.servidor, dados.user, dados.pass);
  try {
    if (nome === 'categorias') {
      const cats = {};
      for (const [tipo, acao] of [['movie', 'get_vod_categories'], ['series', 'get_series_categories'], ['live', 'get_live_categories']]) {
        const r = await baixar(base + '&action=' + acao, deps, { como: 'json' });
        cats[tipo] = (Array.isArray(r) ? r : []).map((c) => ({ id: String(c.category_id), name: c.category_name }));
      }
      return { ids: await gravarPedacos(db, versao, inicio, [{ k: 'cats', i: cats }]), qtd: 0 };
    }
    if (!PARTES[nome]) throw new ErroDeNegocio('parte_invalida', 400, 'Etapa desconhecida.');
    const [acao, tipo] = PARTES[nome];
    const bruto = await baixar(base + '&action=' + acao, deps, { como: 'json' });
    if (!Array.isArray(bruto)) throw new ErroDeNegocio('provedor_resposta', 502, 'Resposta inválida do provedor.');
    // normalizeXtream é o MESMO código do aparelho: o resultado é idêntico ao de importar no computador
    const norm = K.normalizeXtream({ userInfo: login.ui, server: login.servidor, servers: login.servidores, user: dados.user, pass: dados.pass,
      vod: tipo === 'movie' ? bruto : [], series: tipo === 'series' ? bruto : [], live: tipo === 'live' ? bruto : [] });
    const itens = norm[tipo];
    return { ids: await gravarPedacos(db, versao, inicio, K.fatiarParte(tipo, itens)), qtd: itens.length };
  } catch (e) {
    // Só falha do PROVEDOR vira aviso (como no computador) e a importação segue com as outras partes.
    // Login recusado, erro do nosso banco ou etapa inválida são erros de verdade: sobem.
    const doProvedor = e instanceof ErroDeNegocio && ['provedor_inalcancavel', 'provedor_erro', 'provedor_resposta'].includes(e.codigo);
    if (!doProvedor) throw e;
    return { ids: [], qtd: 0, aviso: 'Não consegui baixar ' + { categorias: 'as categorias', filmes: 'os filmes', series: 'as séries', canais: 'os canais' }[nome] + ' (' + e.message + ')' };
  }
}

/** Troca a versão publicada e apaga pedaços antigos/soltos. Compartilhado por "concluir" e pelo M3U. */
async function publicar(db, versao, meta, ids) {
  const atual = await db.doc('catalogo/atual').get();
  await db.doc('catalogo/atual').set({ versao: String(versao), meta: JSON.stringify(meta), pedacos: JSON.stringify(ids) });
  // Só DEPOIS de trocar: quem estiver baixando no meio ainda pega a versão antiga inteira. Apaga a antiga e qualquer pedaço solto.
  const manter = new Set(['atual'].concat(ids));
  const docs = await db.collection('catalogo').listDocuments();
  for (const d of docs) if (!manter.has(d.id)) await d.delete();
  return { versao: String(versao), antigo: atual.exists };
}

/**
 * Etapa final do Xtream: confere que veio conteúdo, monta o meta (como no computador) e publica.
 * Lista vazia (assinatura vencida costuma responder vazio) NUNCA substitui a lista que já está publicada.
 */
async function concluir({ db, deps, dados, versao, ids, qtd, avisos }) {
  if (!versaoValida(versao)) throw new ErroDeNegocio('versao_invalida', 400, 'Versão inválida.');
  qtd = qtd || {};
  const total = (Number(qtd.movie) || 0) + (Number(qtd.series) || 0) + (Number(qtd.live) || 0);
  if (!total) throw new ErroDeNegocio('lista_vazia', 422, 'A lista veio vazia (a assinatura pode ter vencido). Mantive a lista que já estava publicada.');
  const re = new RegExp('^p-' + versao + '-\\d+$');
  if (!Array.isArray(ids) || !ids.length || !ids.every((i) => re.test(i))) throw new ErroDeNegocio('pedacos_invalidos', 400, 'Lista de partes inválida.');
  const login = await entrar(dados, deps);
  const meta = K.metaParaPublicar(K.normalizeXtream({ userInfo: login.ui, server: login.servidor, servers: login.servidores, user: dados.user, pass: dados.pass, avisos: (avisos || []).slice(0, 10).map(String) }).meta);
  await publicar(db, versao, meta, ids);
  return { versao: String(versao), counts: { movie: Number(qtd.movie) || 0, series: Number(qtd.series) || 0, live: Number(qtd.live) || 0 } };
}

/** Link M3U comum (sem usuário/senha de painel): baixa, lê e publica numa etapa só. */
async function importarM3u({ db, deps, url, versao }) {
  if (!versaoValida(versao)) throw new ErroDeNegocio('versao_invalida', 400, 'Versão inválida.');
  if (!enderecoValido(url)) throw new ErroDeNegocio('dados_incompletos', 400, 'Cole o link da lista.');
  const texto = await baixar(url, deps, { como: 'texto' });
  if (texto.indexOf('#EXTM3U') < 0 && texto.indexOf('#EXTINF') < 0) throw new ErroDeNegocio('lista_invalida', 422, 'O link não devolveu uma lista M3U.');
  const data = K.parseM3U(texto, 'Lista M3U');
  const total = data.movie.length + data.series.length + data.live.length;
  if (!total) throw new ErroDeNegocio('lista_vazia', 422, 'A lista veio vazia. Mantive a lista que já estava publicada.');
  const brutos = [{ k: 'cats', i: data.cats }]
    .concat(K.fatiarParte('movie', data.movie), K.fatiarParte('series', data.series), K.fatiarParte('live', data.live));
  const ids = await gravarPedacos(db, versao, 0, brutos);
  await publicar(db, versao, K.metaParaPublicar(data.meta), ids);
  return { versao: String(versao), counts: { movie: data.movie.length, series: data.series.length, live: data.live.length } };
}

module.exports = { exigirAdmin, entrar, testar, parte, concluir, importarM3u, enderecoValido };
