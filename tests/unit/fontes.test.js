/** Busca nas outras fontes (Wikipédia, TVmaze, Wikidata) — js/fontes.js, sem internet: fetch falso. */
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/regras-fontes.js');

let chamadas, respostas, guardado;
function prepara(r) {
  chamadas = []; respostas = r; guardado = {};
  globalThis.window = { CLFontesRegras: R, CL: { get: (k, d) => (guardado[k] !== undefined ? guardado[k] : d), set: (k, v) => { guardado[k] = JSON.parse(JSON.stringify(v)); } } };
  globalThis.CL = globalThis.window.CL; // no navegador window.CL e CL são o mesmo objeto
  globalThis.fetch = async (url) => {
    chamadas.push(url);
    for (const [trecho, corpo] of respostas) if (url.includes(trecho)) return corpo instanceof Error ? Promise.reject(corpo) : corpo.status ? corpo : { ok: true, status: 200, json: async () => corpo };
    return { ok: true, status: 404, json: async () => null };
  };
  delete require.cache[require.resolve('../../app/js/fontes.js')];
  require('../../app/js/fontes.js');
  return globalThis.window.CLFontes;
}
const wp = (titulo, extrato) => ({ query: { pages: { 1: { title: titulo, index: 1, extract: extrato } } } });

test('Dado um filme sem sinopse, quando busco, então vem da Wikipédia em português com o nome limpo', async () => {
  const F = prepara([['pt.wikipedia.org', wp('Jean-Michel Basquiat', 'Jean-Michel Basquiat é um filme documentário de 2026.')]]);
  const r = await F.sinopse('filme', 'Jean-Michel Basquiat - 2026');
  assert.equal(r.fonte, 'Wikipédia'); assert.match(r.texto, /documentário/);
  assert.ok(decodeURIComponent(chamadas[0]).includes('Jean-Michel Basquiat filme') && !chamadas[0].includes('2026'));
});
test('Dado que a Wikipédia pt não tem, quando busco uma série, então o TVmaze responde', async () => {
  const F = prepara([['api.tvmaze.com', { name: 'Série Tal', premiered: '2020-01-01', summary: '<p>Uma <b>história</b>.</p>', _embedded: { cast: [], episodes: [] } }]]);
  const r = await F.sinopse('serie', 'Série Tal (2020)');
  assert.deepEqual([r.texto, r.fonte], ['Uma história.', 'TVmaze']);
});
test('Dado a Wikipédia pt sem resultado, quando busco um filme, então tenta a Wikipédia em inglês', async () => {
  const F = prepara([['en.wikipedia.org', wp('Basquiat', 'Basquiat is a 1996 American biographical film.')]]);
  const r = await F.sinopse('filme', 'Basquiat');
  assert.match(r.texto, /biographical film/);
});
test('Dado uma página de outro assunto, quando busco, então ela é ignorada (não é filme)', async () => {
  const F = prepara([['wikipedia.org', wp('Basquiat', 'Basquiat é uma cidade da Itália.')]]);
  assert.equal(await F.sinopse('filme', 'Basquiat'), null);
});
test('Dado uma série no TVmaze, quando peço elenco e episódios, então vêm personagem e sinopse com UMA chamada', async () => {
  const F = prepara([['api.tvmaze.com', { name: 'Série Tal', premiered: '2020-01-01', summary: '<p>X</p>',
    _embedded: { cast: [{ person: { name: 'Ana', image: { medium: 'http://f/a.jpg' } }, character: { name: 'Lia' } }], episodes: [{ season: 1, number: 2, summary: '<p>Lia foge.</p>' }] } }]]);
  assert.deepEqual(await F.elenco('serie', 'Série Tal'), [{ name: 'Ana', character: 'Lia', img: 'http://f/a.jpg' }]);
  assert.deepEqual(await F.episodios('Série Tal'), { '1:2': 'Lia foge.' });
  assert.equal(chamadas.length, 1);
});
test('Dado TVmaze devolvendo série de outro ano, quando busco, então é ignorada', async () => {
  const F = prepara([['api.tvmaze.com', { name: 'Série Tal', premiered: '1995-01-01', summary: 'Velha.' }]]);
  assert.equal((await F.elenco('serie', 'Série Tal (2022)')).length, 0);
});
test('Dado uma pessoa, quando busco a biografia, então vem da Wikipédia pt e fica guardada (a 2ª vez não chama a rede)', async () => {
  const F = prepara([['pt.wikipedia.org', wp('Ana Souza', 'Ana Souza é uma atriz brasileira.')]]);
  assert.match((await F.biografia('Ana Souza')).texto, /atriz/);
  const n = chamadas.length;
  assert.match((await F.biografia('Ana Souza')).texto, /atriz/);
  assert.equal(chamadas.length, n);
});
test('Dado que a internet falhou, quando busco, então dá erro e NÃO guarda "não existe"', async () => {
  const F = prepara([['wikipedia.org', new Error('offline')]]);
  await assert.rejects(F.biografia('Ana Souza'), /offline/);
  assert.deepEqual(guardado.fontes || {}, {});
});
test('Dado filme no Wikidata com elenco, quando busco o elenco, então vêm os nomes', async () => {
  const F = prepara([
    ['wbsearchentities', { search: [{ id: 'Q1', label: 'Basquiat', description: 'filme de 1996' }] }],
    ['props=claims', { entities: { Q1: { claims: { P161: [{ mainsnak: { datavalue: { value: { id: 'Q2' } } } }] } } } }],
    ['props=labels', { entities: { Q2: { labels: { pt: { value: 'Jeffrey Wright' } } } } }]
  ]);
  assert.deepEqual(await F.elenco('filme', 'Basquiat'), [{ name: 'Jeffrey Wright', character: '', img: '' }]);
});
