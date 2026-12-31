/**
 * Escalação dos jogos de futebol (API-Football, api-sports.io) com cache em banco — issue #368.
 *
 * Regras:
 *  - A chave da API-Football vem SÓ da variável de ambiente API_FOOTBALL_KEY (Vercel). Nunca no repositório.
 *  - Quem chama a API é sempre a função de servidor (api/escalacao.js), nunca o navegador: a chave não vaza.
 *  - Plano grátis = 100 pedidos por dia. Por isso: UM pedido traz todos os jogos do dia (guardado 3 h) e só então um
 *    pedido por jogo aberto (/fixtures?id= traz placar, lances, estatísticas e escalação de uma vez; guardado 2 min ao vivo, 10 min antes, 6 h depois).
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

/**
 * Dentre os jogos do dia da API, o que tem os times da TV (em qualquer ordem). Primeiro olha os que começam perto do horário da TV;
 * se nenhum, aceita o mesmo confronto em qualquer horário do dia (o horário da programação de alguns provedores vem deslocado).
 * Dúvida (nenhum ou mais de um) = null: melhor nada do que o jogo errado.
 */
function acharJogo(jogos, casa, fora, inicioMs) {
  const mesmo = (j) => {
    const h = j.teams && j.teams.home && j.teams.home.name, a = j.teams && j.teams.away && j.teams.away.name;
    return (mesmoTime(h, casa) && mesmoTime(a, fora)) || (mesmoTime(h, fora) && mesmoTime(a, casa));
  };
  const todos = (jogos || []).filter(mesmo);
  const perto = todos.filter((j) => !inicioMs || Math.abs(((j.fixture && j.fixture.timestamp) || 0) * 1000 - inicioMs) <= JANELA_DO_HORARIO_MS);
  if (perto.length === 1) return perto[0];
  return perto.length === 0 && todos.length === 1 ? todos[0] : null;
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

/** Resposta de /fixtures?id= → tudo que a tela "Mais informações" mostra (só o que usamos). */
function normalizarJogo(resposta) {
  const r = ((resposta && resposta.response) || [])[0];
  if (!r) return null;
  const f = r.fixture || {}, liga = r.league || {}, t = r.teams || {}, idCasa = (t.home || {}).id;
  const lado = (id) => (id === idCasa ? 'casa' : 'fora');
  const eventos = (r.events || []).map((e) => ({
    minuto: (e.time || {}).elapsed, extra: (e.time || {}).extra || 0, lado: lado((e.team || {}).id), tipo: e.type || '', detalhe: e.detail || '',
    jogador: (e.player || {}).name || '', assistencia: (e.assist || {}).name || ''
  }));
  const stats = {};
  (r.statistics || []).forEach((bloco) => {
    const l = lado((bloco.team || {}).id);
    (bloco.statistics || []).forEach((x) => { (stats[x.type] = stats[x.type] || {})[l] = x.value == null ? 0 : x.value; });
  });
  const ROTULOS = { 'Ball Possession': 'Posse de bola', 'Total Shots': 'Finalizações', 'Shots on Goal': 'No gol', 'Corner Kicks': 'Escanteios', 'Fouls': 'Faltas', 'Yellow Cards': 'Amarelos', 'Red Cards': 'Vermelhos', 'Offsides': 'Impedimentos' };
  const estatisticas = Object.keys(ROTULOS).filter((k) => stats[k]).map((k) => ({ nome: ROTULOS[k], casa: stats[k].casa == null ? 0 : stats[k].casa, fora: stats[k].fora == null ? 0 : stats[k].fora }));
  const lineups = { response: r.lineups || [] };
  return {
    liga: { nome: liga.name || '', pais: liga.country || '', logo: liga.logo || '', rodada: liga.round || '' },
    estadio: (f.venue || {}).name || '', cidade: (f.venue || {}).city || '', arbitro: f.referee || '',
    status: { curto: (f.status || {}).short || '', longo: (f.status || {}).long || '', minuto: (f.status || {}).elapsed || 0 },
    placar: { casa: (r.goals || {}).home, fora: (r.goals || {}).away },
    casa: { nome: (t.home || {}).name || '', logo: (t.home || {}).logo || '' }, fora: { nome: (t.away || {}).name || '', logo: (t.away || {}).logo || '' },
    eventos, estatisticas, escalacao: normalizarEscalacao(lineups, r)
  };
}

/** Quanto tempo o jogo guardado vale: ao vivo 2 min, ainda não começou 10 min, terminado 6 h (poupa os 100 pedidos/dia do plano grátis). */
function validadeDoJogo(dados) {
  const s = (dados && dados.status && dados.status.curto) || '';
  if (['FT', 'AET', 'PEN', 'CANC', 'PST', 'ABD', 'AWD', 'WO'].includes(s)) return 6 * 60 * MIN;
  if (['NS', 'TBD', ''].includes(s)) return 10 * MIN;
  return 2 * MIN;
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

/** Mensagem do erro da API-Football, curta e sem segredo (a chave nunca aparece na resposta deles). */
function textoDoErro(resposta) {
  const e = resposta && resposta.errors;
  const t = Array.isArray(e) ? e.join('; ') : Object.keys(e || {}).map((k) => k + ': ' + e[k]).join('; ');
  return String(t).slice(0, 160);
}

async function chamar(fetch, chave, caminho) {
  const r = await fetch(BASE + caminho, { headers: { 'x-apisports-key': chave } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

/** Data "AAAA-MM-DD" no horário do Brasil (a TV mostra o horário daqui). */
function dataNoBrasil(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(ms)); }

async function comCache(db, chave, validade, agora, buscar) {
  const reg = await db.ler(chave);
  const vale = (d) => (typeof validade === 'function' ? validade(d) : validade);
  if (reg && reg.guardadoEm && reg.dados !== undefined && agora - reg.guardadoEm < vale(reg.dados)) return reg.dados;
  const dados = await buscar();
  await db.gravar(chave, { guardadoEm: agora, dados });
  return dados;
}

/**
 * Tudo sobre um jogo de futebol (campeonato, estádio, árbitro, placar, lances, estatísticas e escalação).
 * `casa`/`fora` = nomes dos times como a TV mostra; `inicio` = ms do começo. Devolve { dados } ou
 * { semDados: true, motivo, detalhe } com motivo: sem_chave | plano | limite | nao_achei | indisponivel.
 * `detalhe` é um texto curto e sem segredo para explicar na tela (e para a gente achar o defeito).
 * Escalação ainda não publicada NÃO é erro: vem { dados } com escalacao: null e a tela diz que sai perto do jogo.
 */
async function obterJogo({ db, fetch, chave, casa, fora, inicio, agora = Date.now() }) {
  if (!chave) return { semDados: true, motivo: 'sem_chave' };
  let dia = '';
  try {
    dia = dataNoBrasil(inicio || agora);
    const doDia = await comCache(db, 'jogos_dia_' + dia, 3 * 60 * MIN, agora, async () => {
      const r = await chamar(fetch, chave, '/fixtures?date=' + dia + '&timezone=America/Sao_Paulo');
      const m = motivoDoErro(r);
      if (m) throw Object.assign(new Error('api'), { motivo: m, detalhe: textoDoErro(r) });
      return (r.response || []).map((j) => ({ fixture: { id: j.fixture.id, timestamp: j.fixture.timestamp, status: j.fixture.status }, teams: j.teams, goals: j.goals }));
    });
    const jogo = acharJogo(doDia, casa, fora, inicio);
    if (!jogo) return { semDados: true, motivo: 'nao_achei', detalhe: 'A fonte listou ' + doDia.length + ' jogos de futebol em ' + dia + ' e nenhum é ' + casa + ' x ' + fora + '.' };
    const dados = await comCache(db, 'jogo_' + jogo.fixture.id, validadeDoJogo, agora, async () => {
      const r = await chamar(fetch, chave, '/fixtures?id=' + jogo.fixture.id);
      const m = motivoDoErro(r);
      if (m) throw Object.assign(new Error('api'), { motivo: m, detalhe: textoDoErro(r) });
      const n = normalizarJogo(r);
      if (!n) throw Object.assign(new Error('vazio'), { motivo: 'indisponivel', detalhe: 'A fonte não devolveu dados deste jogo.' });
      return n;
    });
    return { dados };
  } catch (e) {
    return { semDados: true, motivo: (e && e.motivo) || 'indisponivel', detalhe: (e && e.detalhe) || (e && e.message) || '' };
  }
}

module.exports = { obterJogo, normalizarJogo, normalizarEscalacao, acharJogo, mesmoTime, motivoDoErro, dataNoBrasil, validadeDoJogo };
