/**
 * Legendas da internet pelo OpenSubtitles (issue #392) — busca opcional dentro do player.
 *
 * Regras:
 *  - A chave vem SÓ da variável de ambiente API_TRADUCTION_KEY (Vercel). Quem chama o OpenSubtitles é sempre a
 *    função de servidor (api/legendas.js), nunca o navegador: a chave não vaza.
 *  - O plano grátis é pequeno (poucos downloads por dia). Por isso: a legenda baixada fica em cache no banco (a segunda
 *    pessoa que pedir a mesma não gasta cota), há um contador diário próprio com limite abaixo do plano, e quando a
 *    cota acaba devolvemos o código 'cota_esgotada' (a tela explica em português).
 *  - Buscar a lista de legendas não gasta download.
 *  - Se o OpenSubtitles pedir login para baixar, devolvemos 'precisa_login' (opcional: OPENSUBTITLES_USER e
 *    OPENSUBTITLES_PASSWORD na Vercel dão cota maior).
 * Tudo recebe `fetch` e o banco de fora, para testar sem internet.
 */
const BASE = 'https://api.opensubtitles.com/api/v1';
const AGENTE = 'CineHomeTV v1.0'; // o OpenSubtitles exige um User-Agent com nome e versão do app
const IDIOMAS_PADRAO = ['pt-br', 'pt-pt', 'en', 'es'];
const LIMITE_DIARIO_PADRAO = 4; // abaixo dos 5 do plano grátis sem conta: sobra 1 para imprevistos
const NOMES = { 'pt-br': 'Português (Brasil)', 'pt-pt': 'Português (Portugal)', en: 'Inglês', es: 'Espanhol', fr: 'Francês', it: 'Italiano', de: 'Alemão', ja: 'Japonês' };

function nomeDoIdioma(c) { const k = String(c || '').toLowerCase(); return NOMES[k] || (k ? k.toUpperCase() : 'Outro'); }

/** "00:01:02,500" → "00:01:02.500"; SRT → WebVTT (o <track> do navegador só lê VTT). */
function srtParaVtt(srt) {
  const texto = String(srt || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  const blocos = texto.split(/\n{2,}/).map((b) => {
    const linhas = b.split('\n');
    if (/^\d+$/.test(linhas[0].trim())) linhas.shift(); // número do bloco não é usado no VTT
    if (linhas[0]) linhas[0] = linhas[0].replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
    return linhas.join('\n');
  }).filter((b) => /-->/.test(b));
  return 'WEBVTT\n\n' + blocos.join('\n\n') + '\n';
}

/** Parâmetros da busca. Com id do TMDB a busca é exata; sem ele, cai no nome. Episódio usa o id da SÉRIE + temporada + episódio. */
function pedidoDeBusca(p) {
  const q = new URLSearchParams();
  const idiomas = (p.idiomas && p.idiomas.length ? p.idiomas : IDIOMAS_PADRAO).map((i) => String(i).toLowerCase()).sort();
  if (p.tipo === 'episodio') {
    if (p.tmdbId) q.set('parent_tmdb_id', String(p.tmdbId)); else q.set('query', String(p.titulo || ''));
    q.set('season_number', String(p.temporada)); q.set('episode_number', String(p.episodio)); q.set('type', 'episode');
  } else {
    if (p.tmdbId) q.set('tmdb_id', String(p.tmdbId)); else { q.set('query', String(p.titulo || '')); if (p.ano) q.set('year', String(p.ano)); }
    q.set('type', 'movie');
  }
  q.set('languages', idiomas.join(','));
  return q.toString();
}

/** Resposta do OpenSubtitles → [{ id (file_id), idioma, nomeIdioma, nome, baixados }], melhor primeiro, uma por idioma e até 3 por idioma. */
function normalizarBusca(json) {
  const lista = ((json && json.data) || []).map((d) => {
    const a = d.attributes || {}, f = (a.files || [])[0] || {};
    return { id: f.file_id, idioma: String(a.language || '').toLowerCase(), nomeIdioma: nomeDoIdioma(a.language), nome: a.release || f.file_name || '', baixados: a.download_count || 0, surdos: !!a.hearing_impaired };
  }).filter((x) => x.id && x.idioma);
  lista.sort((x, y) => Number(x.surdos) - Number(y.surdos) || y.baixados - x.baixados); // legenda comum antes da "para surdos"; mais baixadas antes
  const por = {};
  return lista.filter((x) => (por[x.idioma] = (por[x.idioma] || 0) + 1) <= 3);
}

function cabecalho(chave, extra) {
  return Object.assign({ 'Api-Key': chave, 'User-Agent': AGENTE, Accept: 'application/json' }, extra || {});
}

/** Busca a lista (não gasta download). → { ok, legendas } | { ok:false, codigo } */
async function buscar({ fetch, chave, pedido }) {
  if (!chave) return { ok: false, codigo: 'sem_chave' };
  const r = await fetch(BASE + '/subtitles?' + pedidoDeBusca(pedido), { headers: cabecalho(chave) });
  if (r.status === 429) return { ok: false, codigo: 'cota_esgotada' };
  if (!r.ok) return { ok: false, codigo: 'indisponivel' };
  return { ok: true, legendas: normalizarBusca(await r.json()) };
}

/** Login opcional (dá cota maior). Falhou → segue sem login. */
async function entrar({ fetch, chave, usuario, senha }) {
  if (!usuario || !senha) return null;
  try {
    const r = await fetch(BASE + '/login', { method: 'POST', headers: cabecalho(chave, { 'Content-Type': 'application/json' }), body: JSON.stringify({ username: usuario, password: senha }) });
    const j = r.ok ? await r.json() : null;
    return j && j.token ? j.token : null;
  } catch (e) { return null; }
}

/**
 * Baixa uma legenda e devolve em WebVTT. Ordem: cache → contador do dia → OpenSubtitles.
 * cache: { ler(k), gravar(k, v) }; cota: { ler(k), gravar(k, v) }; hoje: 'AAAA-MM-DD'.
 */
async function baixar({ fetch, chave, fileId, cache, cota, hoje, limite = LIMITE_DIARIO_PADRAO, usuario, senha }) {
  if (!chave) return { ok: false, codigo: 'sem_chave' };
  const chaveCache = 'f' + String(fileId);
  const guardada = await cache.ler(chaveCache);
  if (guardada && guardada.vtt) return { ok: true, vtt: guardada.vtt, doCache: true };
  const dia = (await cota.ler(hoje)) || { usados: 0 };
  if (dia.usados >= limite) return { ok: false, codigo: 'cota_esgotada' };
  const token = await entrar({ fetch, chave, usuario, senha });
  const rd = await fetch(BASE + '/download', { method: 'POST', headers: cabecalho(chave, Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {})), body: JSON.stringify({ file_id: Number(fileId), sub_format: 'srt' }) });
  if (rd.status === 401 || rd.status === 403) return { ok: false, codigo: 'precisa_login' };
  if (rd.status === 406 || rd.status === 429) { await cota.gravar(hoje, { usados: limite }); return { ok: false, codigo: 'cota_esgotada' }; }
  if (!rd.ok) return { ok: false, codigo: 'indisponivel' };
  const info = await rd.json();
  await cota.gravar(hoje, { usados: dia.usados + 1 }); // o download foi pedido: conta, mesmo que o arquivo falhe depois
  if (info && info.remaining === 0) await cota.gravar(hoje, { usados: limite }); // o provedor disse que acabou: para de tentar hoje
  if (!info || !info.link) return { ok: false, codigo: 'indisponivel' };
  const ra = await fetch(info.link);
  if (!ra.ok) return { ok: false, codigo: 'indisponivel' };
  const vtt = srtParaVtt(await ra.text());
  if (!/-->/.test(vtt)) return { ok: false, codigo: 'indisponivel' };
  await cache.gravar(chaveCache, { vtt, em: Date.now() });
  return { ok: true, vtt, doCache: false };
}

module.exports = { srtParaVtt, pedidoDeBusca, normalizarBusca, buscar, baixar, nomeDoIdioma, IDIOMAS_PADRAO, LIMITE_DIARIO_PADRAO };
