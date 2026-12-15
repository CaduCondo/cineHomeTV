/**
 * Lista publicada para todos (issue #97): fatiar o catálogo em pedaços que cabem no Firestore e juntar de volta.
 * Escrito ANTES do código (TDD). Comando: npm run test:unit
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const K = require('../../app/js/catalog.js');

function catalogo(nFilmes) {
  const movie = Array.from({ length: nFilmes }, (_, i) => ({ id: String(i), n: 'Filme ação ' + i, y: 2020, r: 7.5, p: 'http://img/' + i + '.jpg', c: '1', a: i, e: 'mp4' }));
  return {
    meta: { kind: 'xtream', server: 'http://srv', user: 'u', pass: 'p', name: 'u', status: 'Ativa', exp: 0, updated: 1, counts: {}, recent: { movie: [], series: [] } },
    movie, series: [{ id: 's1', n: 'Série', c: '2', a: 1, eps: [] }], live: [{ id: 'l1', n: 'Canal', c: '3', a: 1 }],
    cats: { movie: [{ id: '1', name: 'Ação' }], series: [{ id: '2', name: 'Drama' }], live: [{ id: '3', name: 'Notícias' }] }
  };
}

test('Dado um catálogo grande, quando fatio, então nenhum pedaço passa do limite (bytes em UTF-8)', () => {
  const partes = K.fatiarCatalogo(catalogo(5000), 50000);
  assert.ok(partes.length > 5);
  for (const p of partes) assert.ok(Buffer.byteLength(p, 'utf8') <= 50000, 'pedaço com ' + Buffer.byteLength(p, 'utf8') + ' bytes');
});

test('Dado os pedaços, quando junto, então volta o mesmo catálogo (filmes, séries, canais e categorias)', () => {
  const c = catalogo(3000);
  const volta = K.juntarCatalogo(K.metaParaPublicar(c.meta), K.fatiarCatalogo(c, 40000));
  assert.deepEqual(volta.movie, c.movie);
  assert.deepEqual(volta.series, c.series);
  assert.deepEqual(volta.live, c.live);
  assert.deepEqual(volta.cats, c.cats);
  assert.equal(volta.meta.server, 'http://srv');
});

test('Dado o meta da lista, quando preparo para publicar, então tiro o que o aparelho recalcula', () => {
  const m = K.metaParaPublicar(catalogo(1).meta);
  assert.equal(m.recent, undefined); assert.equal(m.counts, undefined); assert.equal(m.updated, undefined);
  assert.equal(m.kind, 'xtream');
});

test('Dado um item maior que o limite sozinho, quando fatio, então avisa em vez de gravar pedaço que o banco recusa', () => {
  const c = catalogo(1); c.movie[0].n = 'x'.repeat(2000);
  assert.throws(() => K.fatiarCatalogo(c, 500), /grande demais/);
});

test('Dado um pedaço faltando, quando junto, então recusa (não grava lista pela metade)', () => {
  const c = catalogo(2000);
  const partes = K.fatiarCatalogo(c, 40000);
  assert.throws(() => K.juntarCatalogo(K.metaParaPublicar(c.meta), partes.slice(1)), /incompleta/);
});
