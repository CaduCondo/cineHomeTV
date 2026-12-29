/** Testes do cache do TMDB (issues #160/#161) — sem internet e sem banco: tudo falso. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../../lib/tmdb.js');

const DET = { id: 7, title: 'Filme Teste', overview: 'Sinopse.', release_date: '2020-03-07', vote_average: 7.456, genres: [{ name: 'Drama' }],
  production_countries: [{ name: 'Brasil' }], runtime: 100, poster_path: '/p.jpg',
  credits: { cast: [{ id: 1, name: 'Ana', character: 'Mãe', profile_path: '/a.jpg' }], crew: [{ job: 'Director', name: 'Dir' }] },
  videos: { results: [{ site: 'YouTube', type: 'Trailer', key: 'abc' }] }, 'watch/providers': { results: { BR: { flatrate: [{ provider_name: 'Netflix', logo_path: '/n.jpg' }] } } } };
function fetchFalso(contagem) {
  return async (url) => { contagem.n++; return url.includes('/search/') ? { ok: true, json: async () => ({ results: [{ id: 7 }] }) } : { ok: true, json: async () => DET }; };
}
function bancoFalso() { const m = {}; return { m, ler: async (k) => m[k] || null, gravar: async (k, v) => { m[k] = v; } }; }

test('Dado um filme do TMDB, quando normaliza, então vêm data DD/MM/AAAA, nota X,XX, elenco com papel e foto, trailer e plataforma', () => {
  const d = T.normalizar('filme', DET);
  assert.equal(d.dataLancamento, '07/03/2020');
  assert.equal(d.nota, 7.46);
  assert.deepEqual(d.elenco[0], { id: 1, nome: 'Ana', papel: 'Mãe', foto: 'https://image.tmdb.org/t/p/w185/a.jpg' });
  assert.equal(d.trailer, 'https://www.youtube.com/watch?v=abc');
  assert.deepEqual(d.plataformas, ['Netflix']);
  assert.deepEqual(d.plataformasLogos, [{ nome: 'Netflix', logo: 'https://image.tmdb.org/t/p/w92/n.jpg' }]);
  assert.equal(d.diretor, 'Dir');
});

test('Dado um filme nunca aberto, quando abro, então busca no TMDB e grava; o mesmo filme depois vem do cache sem nova chamada', async () => {
  const db = bancoFalso(), c = { n: 0 };
  const a = await T.obterTitulo({ db, fetch: fetchFalso(c), token: 't', tipo: 'filme', titulo: 'Filme Teste', ano: 2020, agora: 1000 });
  assert.equal(a.origem, 'tmdb'); assert.equal(c.n, 2);
  const b = await T.obterTitulo({ db, fetch: fetchFalso(c), token: 't', tipo: 'filme', titulo: 'Filme Teste', ano: 2020, agora: 2000 });
  assert.equal(b.origem, 'cache'); assert.equal(c.n, 2);
});

test('Dado cache com mais de 30 dias, quando abro, então renova no TMDB', async () => {
  const db = bancoFalso(), c = { n: 0 };
  await T.obterTitulo({ db, fetch: fetchFalso(c), token: 't', tipo: 'filme', titulo: 'Filme Teste', agora: 1000 });
  const r = await T.obterTitulo({ db, fetch: fetchFalso(c), token: 't', tipo: 'filme', titulo: 'Filme Teste', agora: 1000 + 31 * 86400000 });
  assert.equal(r.origem, 'tmdb'); assert.equal(c.n, 4);
});

test('Dado cache gravado antes do personagem existir (sem versão), quando abro, então busca de novo e o elenco vem com papel (#342)', async () => {
  const db = bancoFalso(), c = { n: 0 };
  db.m[T.chaveDoCache('filme', 'Filme Teste')] = { dados: { titulo: 'Filme Teste', elenco: [{ nome: 'Ator', papel: '' }] }, atualizadoEm: 1000 };
  const r = await T.obterTitulo({ db, fetch: fetchFalso(c), token: 't', tipo: 'filme', titulo: 'Filme Teste', agora: 2000 });
  assert.equal(r.origem, 'tmdb'); assert.equal(c.n, 2);
  assert.equal(r.dados.v, T.VERSAO_DO_FORMATO);
});

test('Dado TMDB fora do ar ou sem token, então não dá erro: devolve o cache velho ou semDados', async () => {
  const db = bancoFalso(), caiu = async () => { throw new Error('rede'); };
  assert.deepEqual(await T.obterTitulo({ db, fetch: caiu, token: 't', tipo: 'serie', titulo: 'X' }), { semDados: true });
  assert.deepEqual(await T.obterTitulo({ db, fetch: caiu, token: '', tipo: 'serie', titulo: 'X' }), { semDados: true });
  db.m[T.chaveDoCache('filme', 'Velho')] = { dados: { titulo: 'Velho' }, atualizadoEm: 1 };
  const r = await T.obterTitulo({ db, fetch: caiu, token: 't', tipo: 'filme', titulo: 'Velho', agora: 99 * 86400000 });
  assert.equal(r.origem, 'cache-velho');
});

test('Dado o repositório, então nenhum token do TMDB (JWT) nem chave aparece em arquivo versionado', () => {
  const raiz = path.join(__dirname, '..', '..');
  const re = /eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/;
  const lista = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    if (['node_modules', '.git', 'results'].includes(e.name)) return [];
    const p = path.join(d, e.name);
    return e.isDirectory() ? lista(p) : [p];
  });
  const achados = lista(raiz).filter((f) => /\.(js|json|md|html|py|robot|resource|yml|rules|bat)$/.test(f) && !/hls\.min|react.*\.min|package-lock/.test(f) && re.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(achados, []);
});

test('#208 Dado filme com classificação do Brasil, série com rating do Brasil e título sem nada, então vem 14, 16 e vazio (nada inventado)', () => {
  const filme = T.normalizar('filme', Object.assign({}, DET, { original_language: 'en', release_dates: { results: [{ iso_3166_1: 'US', release_dates: [{ certification: 'R' }] }, { iso_3166_1: 'BR', release_dates: [{ certification: '' }, { certification: '14' }] }] } }));
  assert.equal(filme.classificacao, '14'); assert.equal(filme.idioma, 'en'); assert.equal(filme.duracao, 100);
  const serie = T.normalizar('serie', { id: 1, name: 'S', content_ratings: { results: [{ iso_3166_1: 'BR', rating: '16' }] } });
  assert.equal(serie.classificacao, '16');
  assert.equal(T.normalizar('filme', DET).classificacao, ''); assert.equal(T.normalizar('filme', DET).idioma, '');
  assert.equal(T.classificacaoBR({ content_ratings: { results: [{ iso_3166_1: 'BR', rating: 'TV-MA' }] } }), '');
});

/* ---------------- pessoas (página do ator) ---------------- */
const PESSOA = { id: 9, name: 'Ana Souza', birthday: '1984-11-22', place_of_birth: 'São Paulo, Brasil', biography: 'Atriz brasileira.', profile_path: '/ana.jpg',
  movie_credits: { cast: [{ title: 'Filme Teste', original_title: 'Test Movie', character: 'Mãe', release_date: '2020-03-07', vote_average: 7.456, vote_count: 10 }] },
  tv_credits: { cast: [{ name: 'Série X', character: 'Juíza', first_air_date: '2018-05-01', vote_average: 0, vote_count: 0 }] } };
function fetchPessoa(contagem) {
  return async (url) => { contagem.n++; return url.includes('/search/person') ? { ok: true, json: async () => ({ results: [{ id: 8, name: 'Outra Ana' }, { id: 9, name: 'Ana Souza' }] }) } : { ok: true, json: async () => PESSOA }; };
}

test('Dado uma pessoa do TMDB, quando normaliza, então vêm nascimento DD/MM/AAAA, local, bio, foto e filmografia com papel, nota X,XX e data', () => {
  const p = T.normalizarPessoa(PESSOA);
  assert.equal(p.nascimento, '22/11/1984'); assert.equal(p.local, 'São Paulo, Brasil'); assert.equal(p.bio, 'Atriz brasileira.');
  assert.equal(p.foto, 'https://image.tmdb.org/t/p/w342/ana.jpg');
  assert.deepEqual(p.filmografia[0], { tipo: 'filme', titulo: 'Filme Teste', original: 'Test Movie', papel: 'Mãe', ano: 2020, data: '07/03/2020', nota: 7.46 });
  assert.equal(p.filmografia[1].nota, null); // sem votos = sem nota (nada inventado)
});

test('Dado um nome, quando busco a pessoa, então pega a de nome igual, grava no cache e a 2ª vez não chama o TMDB', async () => {
  const db = bancoFalso(), c = { n: 0 };
  const a = await T.obterPessoa({ db, fetch: fetchPessoa(c), token: 't', nome: 'Ana Souza', agora: 1000 });
  assert.equal(a.origem, 'tmdb'); assert.equal(a.dados.tmdb_id, 9); assert.equal(c.n, 2);
  const b = await T.obterPessoa({ db, fetch: fetchPessoa(c), token: 't', nome: 'Ana Souza', agora: 2000 });
  assert.equal(b.origem, 'cache'); assert.equal(c.n, 2);
});

test('Dado TMDB fora do ar ou sem token, quando busco a pessoa, então não dá erro: devolve semDados', async () => {
  const db = bancoFalso();
  assert.deepEqual(await T.obterPessoa({ db, fetch: async () => { throw new Error('caiu'); }, token: 't', nome: 'Ana Souza' }), { semDados: true });
  assert.deepEqual(await T.obterPessoa({ db, fetch: async () => ({}), token: '', nome: 'Ana Souza' }), { semDados: true });
});
