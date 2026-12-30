/** Outras fontes de sinopse, elenco e biografia (30/dez/2026) — sem internet: tudo falso. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/regras-fontes.js');
const T = require('../../lib/tmdb.js');

test('Dado "Jean-Michel Basquiat - 2026", quando limpo o nome, então o ano sai do título e o hífen do nome fica', () => {
  assert.deepEqual(R.tituloParaBusca('Jean-Michel Basquiat - 2026'), { titulo: 'Jean-Michel Basquiat', ano: 2026 });
});
test('Dado nomes com etiquetas da lista, quando limpo, então ficam só título e ano', () => {
  assert.deepEqual(R.tituloParaBusca('Filme Bom (2019) [4K]'), { titulo: 'Filme Bom', ano: 2019 });
  assert.deepEqual(R.tituloParaBusca('Série Tal (Legendado)'), { titulo: 'Série Tal', ano: null });
  assert.deepEqual(R.tituloParaBusca('Filme Bom - 4K'), { titulo: 'Filme Bom', ano: null });
});
test('Dado um título que tem número no nome, quando limpo, então o número fica', () => {
  assert.deepEqual(R.tituloParaBusca('Blade Runner 2049'), { titulo: 'Blade Runner 2049', ano: null });
  assert.deepEqual(R.tituloParaBusca('2001: Uma Odisseia'), { titulo: '2001: Uma Odisseia', ano: null });
});
test('Dado resultados da Wikipédia, quando confiro, então só o título certo e do tipo certo passa', () => {
  assert.ok(R.tituloBate('Amélie', 'amelie'));
  assert.ok(R.tituloBate('Matrix', 'Matrix'));
  assert.ok(R.tituloBate('Matrix Reloaded', 'Matrix')); // começa com o título procurado: mesma família
  assert.ok(!R.tituloBate('Matrixx', 'Matrix'));
  assert.ok(R.pareceObra('Basquiat é um filme biográfico de 1996.'));
  assert.ok(!R.pareceObra('Basquiat é uma cidade da Itália.'));
  assert.ok(R.parecePessoa('Ana Souza é uma atriz brasileira.'));
  assert.ok(!R.parecePessoa('Ana é um bairro de Lisboa.'));
});
test('Dado HTML do TVmaze, quando limpo, então sai texto puro', () => {
  assert.equal(R.semHtml('<p><b>Ana</b> &amp; Rui chegam.</p>'), 'Ana & Rui chegam.');
});
test('Dado texto longo, quando apara, então termina numa frase inteira', () => {
  const t = 'Primeira frase longa o bastante. ' + 'Segunda frase também comprida. '.repeat(30);
  const r = R.resumir(t, 100);
  assert.ok(r.length <= 100 && r.endsWith('.'));
  assert.equal(R.resumir('curto.', 100), 'curto.');
});
test('Dado anos próximos, quando confiro, então 1 ano de diferença vale e 2 não', () => {
  assert.ok(R.anoCombina('2019', 2020)); assert.ok(!R.anoCombina('2015', 2020)); assert.ok(R.anoCombina('', 2020));
});

/* ---------- TMDB: sinopse e biografia em inglês quando o português vem vazio ---------- */
function tmdbFalso(det, ptVazio, achados) {
  const chamadas = [];
  const f = async (url) => {
    chamadas.push(url);
    if (url.includes('/search/')) return { ok: true, json: async () => ({ results: achados === undefined ? [{ id: 7 }] : achados(url) }) };
    if (url.includes('language=en-US')) return { ok: true, json: async () => ({ overview: 'English plot.', biography: 'English bio.' }) };
    return { ok: true, json: async () => (ptVazio ? Object.assign({}, det, { overview: '', biography: '' }) : det) };
  };
  f.chamadas = chamadas; return f;
}
const DET = { id: 7, title: 'Basquiat', overview: 'Sinopse.', release_date: '2026-01-01', credits: { cast: [] } };

test('Dado sinopse vazia em português, quando busco no TMDB, então completa com a de inglês', async () => {
  const f = tmdbFalso(DET, true);
  const d = await T.buscarNoTmdb({ fetch: f, token: 't', tipo: 'filme', titulo: 'Basquiat' });
  assert.equal(d.sinopse, 'English plot.');
  assert.equal(f.chamadas.filter((u) => u.includes('language=en-US')).length, 1);
});
test('Dado sinopse em português, quando busco, então NÃO gasta a chamada em inglês', async () => {
  const f = tmdbFalso(DET, false);
  await T.buscarNoTmdb({ fetch: f, token: 't', tipo: 'filme', titulo: 'Basquiat' });
  assert.equal(f.chamadas.filter((u) => u.includes('language=en-US')).length, 0);
});
test('Dado "Jean-Michel Basquiat - 2026", quando busco no TMDB, então pesquisa pelo nome limpo e usa o ano do nome', async () => {
  const f = tmdbFalso(DET, false);
  await T.buscarNoTmdb({ fetch: f, token: 't', tipo: 'filme', titulo: 'Jean-Michel Basquiat - 2026' });
  const busca = new URL(f.chamadas[0]);
  assert.equal(busca.searchParams.get('query'), 'Jean-Michel Basquiat');
  assert.equal(busca.searchParams.get('year'), '2026');
});
test('Dado que com o ano não há resultado, quando busco, então tenta de novo sem o ano', async () => {
  const f = tmdbFalso(DET, false, (url) => (url.includes('year=') ? [] : [{ id: 7 }]));
  const d = await T.buscarNoTmdb({ fetch: f, token: 't', tipo: 'filme', titulo: 'Basquiat', ano: 2030 });
  assert.equal(d.titulo, 'Basquiat');
  assert.equal(f.chamadas.filter((u) => u.includes('/search/')).length, 2);
});
test('Dado biografia vazia em português, quando busco a pessoa, então completa com a de inglês', async () => {
  const f = tmdbFalso({ id: 9, name: 'Ana Souza', biography: '' }, true, () => [{ id: 9, name: 'Ana Souza' }]);
  const d = await T.buscarPessoaNoTmdb({ fetch: f, token: 't', nome: 'Ana Souza' });
  assert.equal(d.bio, 'English bio.');
});
test('Dado ficha de pessoa guardada antes desta versão, quando abro, então busca de novo', async () => {
  const db = { m: {}, ler: async function (k) { return this.m[k] || null; }, gravar: async function (k, v) { this.m[k] = v; } };
  db.m[T.chaveDoCache('pessoa', 'Ana Souza')] = { dados: { nome: 'Ana Souza', bio: '' }, atualizadoEm: 1000 };
  const f = tmdbFalso({ id: 9, name: 'Ana Souza', biography: 'Pt.' }, false, () => [{ id: 9, name: 'Ana Souza' }]);
  const r = await T.obterPessoa({ db, fetch: f, token: 't', nome: 'Ana Souza', agora: 2000 });
  assert.equal(r.origem, 'tmdb');
});
