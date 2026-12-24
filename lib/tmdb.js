/**
 * TMDB (themoviedb.org) com cache em banco — issues #160 e #161.
 *
 * Regras:
 *  - O token de leitura do TMDB vem SÓ da variável de ambiente TMDB_READ_TOKEN (Vercel). Nunca no repositório.
 *  - Quem chama o TMDB é sempre a função de servidor (api/titulo.js), nunca o navegador: o token não vaza.
 *  - Cache sob demanda: guarda só o título que alguém abriu e renova depois de 30 dias (plano grátis do Firestore).
 *  - Se o TMDB cair ou faltar token, devolve o que o cache tem (mesmo velho) ou { semDados: true }: a tela abre
 *    com os dados do provedor, sem erro.
 * Tudo aqui recebe `fetch` e `db` de fora, para testar sem internet e sem banco de verdade.
 */
const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p/';
const VALIDADE_DIAS = 30;
const DIA_MS = 24 * 60 * 60 * 1000;
const TIPOS = { filme: 'movie', serie: 'tv' };

/** Chave estável do cache: tipo + título sem acento/símbolos + ano. */
function chaveDoCache(tipo, titulo, ano) {
  const t = String(titulo || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return tipo + '_' + t + (ano ? '_' + ano : '');
}

/** O registro do cache ainda vale? (30 dias) */
function estaFresco(registro, agora) {
  return !!(registro && registro.atualizadoEm && agora - registro.atualizadoEm < VALIDADE_DIAS * DIA_MS);
}

/** "2020-03-07" → "07/03/2020" (formato do app). */
function dataBR(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
}

/** Classificação indicativa do Brasil: "L", "10", "12", "14", "16" ou "18"; '' se o TMDB não tem. */
function classificacaoBR(tipo, d) {
  let bruto = '';
  if (tipo === 'filme') {
    const br = (((d.release_dates || {}).results || []).find((r) => r.iso_3166_1 === 'BR') || {}).release_dates || [];
    bruto = (br.find((x) => x.certification) || {}).certification || '';
  } else {
    bruto = (((d.content_ratings || {}).results || []).find((r) => r.iso_3166_1 === 'BR') || {}).rating || '';
  }
  bruto = String(bruto).trim();
  if (/^l/i.test(bruto)) return 'L';
  const n = (bruto.match(/\d+/) || [''])[0];
  return ['10', '12', '14', '16', '18'].includes(n) ? n : '';
}

/** "en" → "Inglês" (nome em português, primeira letra maiúscula); '' se o código não vem. */
function nomeDoIdioma(codigo) {
  if (!codigo) return '';
  try {
    const n = new Intl.DisplayNames(['pt-BR'], { type: 'language' }).of(codigo);
    return n && n !== codigo ? n.charAt(0).toUpperCase() + n.slice(1) : '';
  } catch (e) { return ''; }
}

/** Resposta de detalhes do TMDB → campos do app (só o que usamos). */
function normalizar(tipo, d) {
  const cred = d.credits || {};
  const trailer = ((d.videos || {}).results || []).find((v) => v.site === 'YouTube' && v.type === 'Trailer');
  const br = (((d['watch/providers'] || {}).results || {}).BR || {}).flatrate || [];
  return {
    tmdb_id: d.id,
    tipo,
    titulo: d.title || d.name || '',
    sinopse: d.overview || '',
    dataLancamento: dataBR(d.release_date || d.first_air_date),
    nota: typeof d.vote_average === 'number' ? Math.round(d.vote_average * 100) / 100 : null,
    generos: (d.genres || []).map((g) => g.name),
    pais: (d.production_countries || []).map((p) => p.name).concat(d.origin_country || []).filter((x, i, a) => x && a.indexOf(x) === i),
    classificacao: classificacaoBR(tipo, d),
    idioma: nomeDoIdioma(d.original_language),
    duracao: d.runtime || (d.episode_run_time || [])[0] || null,
    poster: d.poster_path ? IMG + 'w500' + d.poster_path : '',
    fundo: d.backdrop_path ? IMG + 'w1280' + d.backdrop_path : '',
    trailer: trailer ? 'https://www.youtube.com/watch?v=' + trailer.key : '',
    elenco: (cred.cast || []).slice(0, 20).map((c) => ({ id: c.id, nome: c.name, papel: c.character || '', foto: c.profile_path ? IMG + 'w185' + c.profile_path : '' })),
    diretor: ((cred.crew || []).find((c) => c.job === 'Director') || {}).name || '',
    plataformas: br.map((p) => p.provider_name),
    plataformasLogos: br.filter((p) => p.logo_path).map((p) => ({ nome: p.provider_name, logo: IMG + 'w92' + p.logo_path })), // símbolo do streaming (#168)
    fonte: 'tmdb'
  };
}

/** Procura o título (nome + ano) e devolve os detalhes normalizados, ou null se o TMDB não achou. */
async function buscarNoTmdb({ fetch, token, tipo, titulo, ano }) {
  const t = TIPOS[tipo];
  if (!t) throw new Error('tipo inválido');
  const cab = { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' } };
  const q = new URLSearchParams({ query: titulo, language: 'pt-BR' });
  if (ano) q.set(tipo === 'filme' ? 'year' : 'first_air_date_year', String(ano));
  const r1 = await fetch(BASE + '/search/' + t + '?' + q, cab);
  if (!r1.ok) throw new Error('TMDB busca ' + r1.status);
  const achou = ((await r1.json()).results || [])[0];
  if (!achou) return null;
  const r2 = await fetch(BASE + '/' + t + '/' + achou.id + '?language=pt-BR&append_to_response=credits,videos,watch/providers,release_dates,content_ratings', cab);
  if (!r2.ok) throw new Error('TMDB detalhes ' + r2.status);
  return normalizar(tipo, await r2.json());
}

/**
 * Cache primeiro: se vale, devolve; senão busca no TMDB, grava e devolve.
 * db: { ler(chave) → registro|null, gravar(chave, registro) }.
 * Nunca lança por falha do TMDB: devolve o cache velho ou { semDados: true }.
 */
async function obterTitulo({ db, fetch, token, tipo, titulo, ano, agora }) {
  agora = agora || Date.now();
  const chave = chaveDoCache(tipo, titulo, ano);
  const guardado = await db.ler(chave);
  if (estaFresco(guardado, agora)) return { dados: guardado.dados, origem: 'cache' };
  if (!token) return guardado ? { dados: guardado.dados, origem: 'cache-velho' } : { semDados: true };
  try {
    const dados = await buscarNoTmdb({ fetch, token, tipo, titulo, ano });
    if (!dados) return guardado ? { dados: guardado.dados, origem: 'cache-velho' } : { semDados: true };
    await db.gravar(chave, { dados, atualizadoEm: agora });
    return { dados, origem: 'tmdb' };
  } catch (e) {
    console.error('TMDB falhou:', e && e.message); // sem token nem título no log
    return guardado ? { dados: guardado.dados, origem: 'cache-velho' } : { semDados: true };
  }
}

module.exports = { classificacaoBR, nomeDoIdioma, chaveDoCache, estaFresco, dataBR, normalizar, buscarNoTmdb, obterTitulo, VALIDADE_DIAS };
