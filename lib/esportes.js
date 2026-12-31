/**
 * Escalação dos jogos de futebol (API-Football, api-sports.io) com cache em banco — issue #368.
 *
 * Regras:
 *  - A chave da API-Football vem SÓ da variável de ambiente API_FOOTBALL_KEY (Vercel). Nunca no repositório.
 *  - Quem chama a API é sempre a função de servidor (api/escalacao.js), nunca o navegador: a chave não vaza.
 *  - Plano grátis = 100 pedidos por dia. Por isso: UM pedido traz todos os jogos do dia (guardado 3 h) e só então um
 *    pedido de escalação por jogo aberto (guardado; escalação ainda não publicada é reconsultada só depois de 10 min).
 *  - Qualquer falha (sem chave, plano sem acesso, API fora) vira { semDados: true, motivo }: a tela explica, nunca quebra.
 * Tudo recebe `fetch` e `db` de fora, para testar sem internet e sem banco de verdade.
 */
const BASE = 'https://v3.football.api-sports.io';
const FOTO = 'https://media.api-sports.io/football/players/';
const MIN = 60 * 1000;
const JANELA_DO_HORARIO_MS = 3 * 60 * MIN; // o horário da TV e o da API podem diferir; 3 h de folga

function semAcento(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
/** Palavras que não ajudam a reconhecer o time ("FC", "Clube de Regatas"...). */
const COMUNS = new Set(['fc', 'cf', 'sc', 'ec', 'ac', 'cr', 'de', 'do', 'da', 'clube', 'club', 'futebol', 'esporte', 'sport', 'united', 'city', 'real']);
function palavras(nome) { return semAcento(nome).replace(/[^a-z0-9]+/g, ' ').split(' ').filter((p) => p.length >= 3 && !COMUNS.has(p)); }

/** Os dois nomes são o mesmo time? (compartilham uma palavra que identifica; "Atlético-MG" ≠ "Atlético-GO" pelo sufixo) */
function mesmoTime(a, b) {
  const pa = palavras(a), pb = palavras(b);
  if (!pa.length || !pb.length) return false;
  const comum = pa.filter((p) => pb.includes(p));
  if (!comum.length) return false;
  // sufixos de estado/cidade diferentes (mg x go) = times diferentes
  const suf = (n) => (semAcento(n).match(/\b(mg|go|pr|sp|rj|rs|ba|pe|ce|mt|ms|sc|pa|am)\b/) || [])[1];
  const sa = suf(a), sb = suf(b);
  return !(sa && sb && sa !== sb);
}

/** Dentre os jogos do dia da API, o que tem os times da TV (em qualquer ordem) e começa perto do horário. */
function acharJogo(jogos, casa, fora, inicioMs) {
  const candidatos = (jogos || []).filter((j) => {
    const h = j.teams && j.teams.home && j.teams.home.name, a = j.teams && j.teams.away && j.teams.away.name;
    const ts = ((j.fixture && j.fixture.timestamp) || 0) * 1000;
    if (inicioMs && Math.abs(ts - inicioMs) > JANELA_DO_HORARIO_MS) return false;
    return (mesmoTime(h, casa) && mesmoTime(a, fora)) || (mesmoTime(h, fora) && mesmoTime(a, casa));
  });
  return candidatos.length === 1 ? candidatos[0] : null; // dúvida (0 ou 2+) = não mostra: melhor nada do que o jogo errado
}

function jogador(x) {
  const p = (x && x.player) || {};
  const m = /^(\d+):(\d+)$/.exec(p.grid || '');
  return { id: p.id, nome: p.name || '', numero: p.number == null ? '' : p.number, pos: p.pos || '', linha: m ? Number(m[1]) : 0, coluna: m ? Number(m[2]) : 0, foto: p.id ? FOTO + p.id + '.png' : '' };
}
function lado(r) {
  return {
    nome: (r.team || {}).name || '', logo: (r.team || {}).logo || '', formacao: r.formation || '', tecnico: (r.coach || {}).name || '',
    titulares: (r.startXI || []).map(jogador), reservas: (r.substitutes || []).map(jogador)
  };
}

/** Resposta de /fixtures/lineups → { casa, fora } na ordem do jogo (a API manda os dois times), ou null se ainda não saiu. */
function normalizarEscalacao(resposta, jogo) {
  const l = (resposta && resposta.response) || [];
  if (l.length < 2 || !(l[0].startXI || []).length) return null;
  const idCasa = jogo && jogo.teams && jogo.teams.home && jogo.teams.home.id;
  const casa = l.find((x) => (x.team || {}).id === idCasa) || l[0];
  const fora = l.find((x) => x !== casa) || l[1];
  return { casa: lado(casa), fora: lado(fora) };
}

/** A API-Football responde 200 mesmo com erro: o motivo vem em `errors` (objeto ou lista). */
function motivoDoErro(resposta) {
  const e = resposta && resposta.errors;
  const texto = JSON.stringify(Array.isArray(e) ? e : e || {}).toLowerCase();
  if (texto === '{}' || texto === '[]') return '';
  if (/plan|season|access/.test(texto)) return 'plano';
  if (/limit|request/.test(texto)) return 'limite';
  return 'indisponivel';
}

async function chamar(fetch, chave, caminho) {
  const r = await fetch(BASE + caminho, { headers: { 'x-apisports-key': chave } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

/** Data "AAAA-MM-DD" no horário do Brasil (a TV mostra o horário daqui). */
function dataNoBrasil(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(ms)); }

async function comCache(db, chave, validadeMs, agora, buscar) {
  const reg = await db.ler(chave);
  if (reg && reg.guardadoEm && agora - reg.guardadoEm < validadeMs) return reg.dados;
  const dados = await buscar();
  await db.gravar(chave, { guardadoEm: agora, dados });
  return dados;
}

/**
 * Escalação de um jogo. `casa`/`fora` = nomes dos times como a TV mostra; `inicio` = ms do começo.
 * Devolve { dados: { casa, fora, placar, status } } ou { semDados: true, motivo } com motivo:
 * sem_chave | plano | limite | nao_achei | nao_saiu | indisponivel.
 */
async function obterEscalacao({ db, fetch, chave, casa, fora, inicio, agora = Date.now() }) {
  if (!chave) return { semDados: true, motivo: 'sem_chave' };
  try {
    const dia = dataNoBrasil(inicio || agora);
    const doDia = await comCache(db, 'jogos_dia_' + dia, 3 * 60 * MIN, agora, async () => {
      const r = await chamar(fetch, chave, '/fixtures?date=' + dia + '&timezone=America/Sao_Paulo');
      const m = motivoDoErro(r);
      if (m) throw Object.assign(new Error('api'), { motivo: m });
      return (r.response || []).map((j) => ({ fixture: { id: j.fixture.id, timestamp: j.fixture.timestamp, status: j.fixture.status }, teams: j.teams, goals: j.goals }));
    });
    const jogo = acharJogo(doDia, casa, fora, inicio);
    if (!jogo) return { semDados: true, motivo: 'nao_achei' };
    const terminou = ['FT', 'AET', 'PEN'].includes(((jogo.fixture || {}).status || {}).short);
    const esc = await comCache(db, 'escalacao_' + jogo.fixture.id, 10 * MIN, agora, async () => {
      const r = await chamar(fetch, chave, '/fixtures/lineups?fixture=' + jogo.fixture.id);
      const m = motivoDoErro(r);
      if (m) throw Object.assign(new Error('api'), { motivo: m });
      return normalizarEscalacao(r, jogo);
    });
    if (!esc) return { semDados: true, motivo: 'nao_saiu' };
    return { dados: Object.assign({}, esc, { placar: { casa: (jogo.goals || {}).home, fora: (jogo.goals || {}).away }, status: ((jogo.fixture || {}).status || {}).short || '', terminou }) };
  } catch (e) {
    return { semDados: true, motivo: (e && e.motivo) || 'indisponivel' };
  }
}

module.exports = { obterEscalacao, normalizarEscalacao, acharJogo, mesmoTime, motivoDoErro, dataNoBrasil };
