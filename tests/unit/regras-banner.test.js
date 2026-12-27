// Testes da nota e da data sobre os banners (pedido do Cadu, 27/dez/2026).
// Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Nota e data nos banners".
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../../app/js/regras-banner.js');
const C = require('../../app/js/catalog.js');

test('data de lançamento sempre DD/MM/AAAA, venha como vier do provedor', () => {
  assert.equal(B.dataBR('2007-10-05'), '05/10/2007');
  assert.equal(B.dataBR('2007-10-05 00:00:00'), '05/10/2007');
  assert.equal(B.dataBR('5/10/2007'), '05/10/2007');
  assert.equal(B.dataBR('2007'), '');
  assert.equal(B.dataBR('0000-00-00'), '');
});

test('banner: data completa vira DD/MM/AAAA; sem ela, cai no ano; sem nada, vazio', () => {
  assert.equal(B.dataDoBanner({ d: '2019-03-08', y: 2018 }), '08/03/2019');
  assert.equal(B.dataDoBanner({ d: '', y: 2018 }), '2018');
  assert.equal(B.dataDoBanner({ y: null }), '');
  assert.equal(B.dataDoBanner(null), '');
});

test('preferência começa com nota e data ligadas', () => {
  assert.deepEqual(B.normalizarPreferencia(null), { nota: true, data: true });
});

test('preferência guardada vale; a opção antiga "Nota nas capas" desligada continua valendo', () => {
  assert.deepEqual(B.normalizarPreferencia({ nota: false, data: true }), { nota: false, data: true });
  assert.deepEqual(B.normalizarPreferencia({ nota: true, data: false }), { nota: true, data: false });
  assert.deepEqual(B.normalizarPreferencia(null, false), { nota: false, data: true });
  assert.deepEqual(B.normalizarPreferencia({ data: false }, false), { nota: false, data: false });
});

test('atributos do <html>: desligado vira "off", ligado tira o atributo', () => {
  assert.deepEqual(B.atributosDoHtml({ nota: false, data: true }), { 'data-nota': 'off', 'data-data': null });
  assert.deepEqual(B.atributosDoHtml({ nota: true, data: false }), { 'data-nota': null, 'data-data': 'off' });
});

test('a lista do provedor traz a data de lançamento do filme e da série', () => {
  const r = C.normalizeXtream({
    vod: [{ stream_id: 1, name: 'Filme (2010)', releasedate: '2010-07-16' }],
    series: [{ series_id: 2, name: 'Serie', releaseDate: '2015-04-12' }, { series_id: 3, name: 'Sem data' }]
  });
  assert.equal(r.movie[0].d, '2010-07-16');
  assert.equal(r.series[0].d, '2015-04-12');
  assert.equal(r.series[1].d, '');
});
