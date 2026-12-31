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
// Versão do formato guardado (#342): subiu para 2 quando o elenco passou a guardar o personagem (papel). O que foi gravado antes
// não tem o personagem; sem esta versão ele ficaria no cache por 30 dias e o elenco continuaria sem o nome do personagem.
// Subiu para 3 (30/dez/2026): a sinopse/biografia vazia em português agora é completada em inglês; o que foi guardado antes
// pode estar sem sinopse e seria repetido por 30 dias.
// Subiu para 4 (31/dez/2026): o país passou a vir em português e sem repetir ("United States" + "US"); o cache antigo tinha o país duplicado.
const VERSAO_DO_FORMATO = 4;
const PAISES = require('../app/js/regras-paises.js'); // um nome só por país, em português (sigla e nome em inglês viravam dois)
const REGRAS = require('../app/js/regras-fontes.js'); // limpeza do nome do título (a mesma regra da tela)
const TIPOS = { filme: 'movie', serie: 'tv' };

/** Chave estável do cache: tipo + título sem acento/símbolos + ano. */
function chaveDoCache(tipo, titulo, ano) {
  const t = String(titulo || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return tipo + '_' + t + (ano ? '_' + ano : '');
}

/** O registro do cache ainda vale? (30 dias) */
function estaFresco(registro, agora, versao) {
  if (versao && !(registro && registro.dados && registro.dados.v === versao)) return false; // formato antigo: busca de novo
  return !!(registro && registro.atualizadoEm && agora - registro.atualizadoEm < VALIDADE_DIAS * DIA_MS);
}

/** "2020-03-07" → "07/03/2020" (formato do app). */
function dataBR(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
}

/**
 * Classificação indicativa do Brasil (#208): filme vem em release_dates, série em content_ratings.
 * Devolve "L", "10", "12", "14", "16" ou "18"; '' quando o TMDB não tem (nada é inventado).
 */
function classificacaoBR(d) {
  const filme = (((d.release_dates || {}).results || []).find((r) => r.iso_3166_1 === 'BR') || {}).release_dates || [];
  const serie = (((d.content_ratings || {}).results || []).find((r) => r.iso_3166_1 === 'BR') || {}).rating;
  const bruta = String(serie || (filme.find((x) => x.certification) || {}).certification || '').trim().toUpperCase();
  return /^(L|10|12|14|16|18)$/.test(bruta) ? bruta : '';
}

/** Resposta de detalhes do TMDB → campos do app (só o que usamos). */
function normalizar(tipo, d) {
  const cred = d.credits || {};
  const trailer = ((d.videos || {}).results || []).find((v) => v.site === 'YouTube' && v.type === 'Trailer');
  const br = (((d['watch/providers'] || {}).results || {}).BR || {}).flatrate || [];
  return {
    v: VERSAO_DO_FORMATO,
    tmdb_id: d.id,
    tipo,
    titulo: d.title || d.name || '',
    sinopse: d.overview || '',
    dataLancamento: dataBR(d.release_date || d.first_air_date),
    temporadas: (d.seasons || []).filter((t) => t.season_number > 0).map((t) => ({ numero: t.season_number, data: dataBR(t.air_date) })), // data de cada temporada (#254)
    nota: typeof d.vote_average === 'number' ? Math.round(d.vote_average * 100) / 100 : null,
    generos: (d.genres || []).map((g) => g.name),
    pais: PAISES.nomesDosPaises((d.production_countries || []).map((p) => p.iso_3166_1 || p.name).concat(d.origin_country || [])),
    duracao: d.runtime || (d.episode_run_time || [])[0] || null,
    classificacao: classificacaoBR(d), // #208
    idioma: d.original_language || '', // #208: código do idioma original (en, pt, ja...)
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
  // "Jean-Michel Basquiat - 2026" ou "Filme (2019) [4K]" não existem no TMDB: busca pelo nome limpo, e o ano do nome vale se não veio um
  const limpo = REGRAS.tituloParaBusca(titulo);
  titulo = limpo.titulo || titulo; ano = ano || limpo.ano;
  // limite de 8 s por chamada (#340): se o TMDB engasgar, a tela segue com os dados do provedor em vez de esperar sem fim
  const cab = { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }, signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined };
  const buscar = async (comAno) => {
    const q = new URLSearchParams({ query: titulo, language: 'pt-BR' });
    if (comAno && ano) q.set(tipo === 'filme' ? 'year' : 'first_air_date_year', String(ano));
    const r = await fetch(BASE + '/search/' + t + '?' + q, cab);
    if (!r.ok) throw new Error('TMDB busca ' + r.status);
    return ((await r.json()).results || [])[0];
  };
  // o ano da lista às vezes está errado por 1 ano ou é a data do upload: sem resultado com ano, tenta sem ele
  const achou = (await buscar(true)) || (ano ? await buscar(false) : undefined);
  if (!achou) return null;
  const extra = ',credits,videos,watch/providers,' + (tipo === 'filme' ? 'release_dates' : 'content_ratings');
  const r2 = await fetch(BASE + '/' + t + '/' + achou.id + '?language=pt-BR&append_to_response=' + extra.slice(1), cab);
  if (!r2.ok) throw new Error('TMDB detalhes ' + r2.status);
  const det = await r2.json();
  // muita obra tem a sinopse só em inglês: o TMDB devolve vazio em pt-BR. Completa com en-US (uma chamada a mais só quando faltar).
  if (!det.overview) {
    try {
      const r3 = await fetch(BASE + '/' + t + '/' + achou.id + '?language=en-US', cab);
      if (r3.ok) det.overview = (await r3.json()).overview || '';
    } catch (e) { console.error('TMDB en-US falhou:', e && e.message); } // a ficha segue sem a sinopse; as outras fontes tentam depois
  }
  return normalizar(tipo, det);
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
  if (estaFresco(guardado, agora, VERSAO_DO_FORMATO)) return { dados: guardado.dados, origem: 'cache' };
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

/* ---------------- país e idioma em lote (preencher o filtro País do catálogo inteiro) ---------------- */

const MAX_LOTE = 24;      // títulos por chamada: cabe folgado no tempo da função
const SIMULTANEAS = 6;    // buscas ao mesmo tempo no TMDB (o limite deles é bem maior)

/**
 * País e idioma original de vários títulos de uma vez, SEM gravar nada no banco (o plano grátis do Firestore não aguenta
 * 12 mil gravações). Série: a própria busca já traz origin_country e original_language (1 chamada). Filme: a busca não traz
 * o país, então pede os detalhes (2 chamadas) e aproveita a duração. Título que o TMDB não acha volta com semFicha:true
 * (a tela não pergunta de novo). Título cuja chamada falhou fica de fora do resultado: a tela tenta mais tarde.
 * itens: [{ id, titulo, ano }] → { [id]: { pais: ['Brasil'], idioma: 'pt', duracao?: 100, semFicha?: true } }
 */
async function paisesEmLote({ fetch, token, tipo, itens }) {
  const t = TIPOS[tipo];
  if (!t) throw new Error('tipo inválido');
  const cab = { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' } };
  const saida = {};
  const fila = (itens || []).slice(0, MAX_LOTE);
  const um = async (it) => {
    const limpo = REGRAS.tituloParaBusca(it.titulo);
    const titulo = limpo.titulo || it.titulo, ano = it.ano || limpo.ano;
    const buscar = async (comAno) => {
      const q = new URLSearchParams({ query: titulo, language: 'pt-BR' });
      if (comAno && ano) q.set(tipo === 'filme' ? 'year' : 'first_air_date_year', String(ano));
      const r = await fetch(BASE + '/search/' + t + '?' + q, { ...cab, signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error('TMDB busca ' + r.status);
      return ((await r.json()).results || [])[0];
    };
    try {
      const achou = (await buscar(true)) || (ano ? await buscar(false) : undefined);
      if (!achou) { saida[it.id] = { pais: [], idioma: '', semFicha: true }; return; }
      if (tipo === 'serie') { saida[it.id] = { pais: PAISES.nomesDosPaises(achou.origin_country), idioma: achou.original_language || '' }; return; }
      const r2 = await fetch(BASE + '/movie/' + achou.id + '?language=pt-BR', { ...cab, signal: AbortSignal.timeout(8000) });
      if (!r2.ok) throw new Error('TMDB detalhes ' + r2.status);
      const d = await r2.json();
      saida[it.id] = { pais: PAISES.nomesDosPaises((d.production_countries || []).map((p) => p.iso_3166_1 || p.name)), idioma: d.original_language || '', duracao: d.runtime || 0 };
    } catch (e) { console.error('TMDB lote falhou:', e && e.message); } // fica de fora: tenta de novo mais tarde
  };
  const proximos = fila.slice();
  await Promise.all(Array.from({ length: Math.min(SIMULTANEAS, proximos.length) }, async () => { while (proximos.length) await um(proximos.shift()); }));
  return saida;
}

/* ---------------- pessoas (página do ator, issue "página do ator") ---------------- */

/** Resposta do TMDB para uma pessoa → campos do app (foto, nascimento DD/MM/AAAA, local, biografia e filmografia com papel). */
function normalizarPessoa(d) {
  const obras = (lista, tipo) => (lista || []).map((c) => ({
    tipo, titulo: c.title || c.name || '', original: c.original_title || c.original_name || '', papel: c.character || '',
    ano: Number(String(c.release_date || c.first_air_date || '').slice(0, 4)) || null,
    data: dataBR(c.release_date || c.first_air_date),
    nota: typeof c.vote_average === 'number' && c.vote_count > 0 ? Math.round(c.vote_average * 100) / 100 : null
  })).filter((o) => o.titulo);
  return {
    v: VERSAO_DO_FORMATO, tmdb_id: d.id, nome: d.name || '', foto: d.profile_path ? IMG + 'w342' + d.profile_path : '',
    nascimento: dataBR(d.birthday), local: d.place_of_birth || '', bio: d.biography || '',
    filmografia: obras((d.movie_credits || {}).cast, 'filme').concat(obras((d.tv_credits || {}).cast, 'serie')),
    fonte: 'tmdb'
  };
}

/** Procura a pessoa pelo nome (a mais popular com o mesmo nome) e devolve ficha + filmografia, ou null. */
async function buscarPessoaNoTmdb({ fetch, token, nome }) {
  const cab = { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' } };
  const r1 = await fetch(BASE + '/search/person?' + new URLSearchParams({ query: nome, language: 'pt-BR' }), cab);
  if (!r1.ok) throw new Error('TMDB busca pessoa ' + r1.status);
  const alvo = chaveDoCache('p', nome);
  const achados = ((await r1.json()).results || []).filter((p) => chaveDoCache('p', p.name) === alvo);
  if (!achados.length) return null;
  const r2 = await fetch(BASE + '/person/' + achados[0].id + '?language=pt-BR&append_to_response=movie_credits,tv_credits', cab);
  if (!r2.ok) throw new Error('TMDB pessoa ' + r2.status);
  const det = await r2.json();
  // biografia vazia em português: completa com a de inglês (muito ator só tem lá)
  if (!det.biography) {
    try {
      const r3 = await fetch(BASE + '/person/' + achados[0].id + '?language=en-US', cab);
      if (r3.ok) det.biography = (await r3.json()).biography || '';
    } catch (e) { console.error('TMDB pessoa en-US falhou:', e && e.message); }
  }
  return normalizarPessoa(det);
}

/** Igual a obterTitulo, para pessoas: cache primeiro (30 dias), nunca lança por falha do TMDB. */
async function obterPessoa({ db, fetch, token, nome, agora }) {
  agora = agora || Date.now();
  const chave = chaveDoCache('pessoa', nome);
  const guardado = await db.ler(chave);
  if (estaFresco(guardado, agora, VERSAO_DO_FORMATO)) return { dados: guardado.dados, origem: 'cache' };
  if (!token) return guardado ? { dados: guardado.dados, origem: 'cache-velho' } : { semDados: true };
  try {
    const dados = await buscarPessoaNoTmdb({ fetch, token, nome });
    if (!dados) return guardado ? { dados: guardado.dados, origem: 'cache-velho' } : { semDados: true };
    await db.gravar(chave, { dados, atualizadoEm: agora });
    return { dados, origem: 'tmdb' };
  } catch (e) {
    console.error('TMDB pessoa falhou:', e && e.message);
    return guardado ? { dados: guardado.dados, origem: 'cache-velho' } : { semDados: true };
  }
}

module.exports = { paisesEmLote, MAX_LOTE, classificacaoBR, chaveDoCache, estaFresco, VERSAO_DO_FORMATO, dataBR, normalizar, buscarNoTmdb, obterTitulo, normalizarPessoa, buscarPessoaNoTmdb, obterPessoa, VALIDADE_DIAS };
