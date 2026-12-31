/** Testes do nome do país e do preenchimento em lote (filtro País das séries e filmes). Sem internet. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../app/js/regras-paises.js');
const K = require('../../app/js/regras-catalogo.js');
const T = require('../../lib/tmdb.js');

test('Dado "United States of America" e a sigla "US", quando normaliza, então vira UM país só: Estados Unidos', () => {
  assert.deepEqual(P.nomesDosPaises(['United States of America', 'US']), ['Estados Unidos']);
  assert.deepEqual(P.nomesDosPaises(['US', 'United States', 'Brasil', 'BR', 'Japan']), ['Estados Unidos', 'Brasil', 'Japão']);
});

test('Dado um nome que não reconhece, quando normaliza, então fica como veio (nada é inventado)', () => {
  assert.deepEqual(P.nomesDosPaises(['Terra Média']), ['Terra Média']);
  assert.deepEqual(P.nomesDosPaises([]), []);
});

test('Dado o TMDB com production_countries e origin_country, quando normaliza o título, então o país vem em português e sem repetir', () => {
  const d = T.normalizar('serie', { id: 1, name: 'S', production_countries: [{ iso_3166_1: 'US', name: 'United States of America' }], origin_country: ['US', 'GB'] });
  assert.deepEqual(d.pais, ['Estados Unidos', 'Reino Unido']);
});

test('Dado fichas antigas com "US" e "United States", quando abre o combo País, então aparece "Estados Unidos" uma vez só, com a soma', () => {
  const it = (id, pais) => ({ id: String(id), n: 'T' + id, pais });
  const itens = [it(1, ['United States']), it(2, ['US']), it(3, ['United States of America', 'US'])];
  const op = K.opcoesDosFiltros(itens, {}, []).pais;
  assert.deepEqual(op.map((o) => [o.rotulo, o.n]), [['Estados Unidos', 3]]);
  assert.equal(K.aplicarFiltros(itens, { pais: op[0].valor }, []).length, 3);
});

test('Dado séries com e sem ficha, quando pede o próximo lote, então só vêm as sem ficha, sem adulto, as com capa e nota primeiro', () => {
  const itens = [{ id: '1', n: 'A' }, { id: '2', n: 'B', p: 'x', r: 8 }, { id: '3', n: 'C', adulto: true }, { id: '4', n: 'D', p: 'x', r: 9, y: 2020 }];
  const lote = K.proximoLote(itens, { 1: { pais: [] } }, 24);
  assert.deepEqual(lote, [{ id: '4', titulo: 'D', ano: 2020 }, { id: '2', titulo: 'B', ano: undefined }]);
});

test('Dado um lote de séries, quando o TMDB responde, então volta o país em português; título não achado vem marcado, falha de rede fica de fora', async () => {
  const fetch = async (url) => {
    if (url.includes('query=Achada')) return { ok: true, json: async () => ({ results: [{ id: 9, origin_country: ['US'], original_language: 'en' }] }) };
    if (url.includes('query=Sumiu')) return { ok: true, json: async () => ({ results: [] }) };
    throw new Error('rede');
  };
  const r = await T.paisesEmLote({ fetch, token: 't', tipo: 'serie', itens: [{ id: 'a', titulo: 'Achada' }, { id: 'b', titulo: 'Sumiu' }, { id: 'c', titulo: 'Quebrou' }] });
  assert.deepEqual(r.a, { pais: ['Estados Unidos'], idioma: 'en' });
  assert.deepEqual(r.b, { pais: [], idioma: '', semFicha: true });
  assert.equal('c' in r, false);
});
