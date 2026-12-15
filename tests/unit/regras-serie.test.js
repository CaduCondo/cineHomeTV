// Testes (escritos ANTES do código — TDD) das regras da tela da série (issue #106).
// Ver docs/REGRAS_DE_NEGOCIO.md, seção "Tela da série".
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../../app/js/regras-serie.js');

// ---------- código TXXEXX ----------
test('código do episódio é TXXEXX com dois dígitos', () => {
  assert.equal(S.codigoDoEpisodio(1, 1), 'T01E01');
  assert.equal(S.codigoDoEpisodio('2', '9'), 'T02E09');
  assert.equal(S.codigoDoEpisodio(12, 24), 'T12E24');
});

test('código com episódio acima de 99 não corta o número', () => {
  assert.equal(S.codigoDoEpisodio(1, 105), 'T01E105');
});

test('código sem número válido fica vazio (a tela não mostra código errado)', () => {
  assert.equal(S.codigoDoEpisodio(1, 0), '');
  assert.equal(S.codigoDoEpisodio('', 3), '');
  assert.equal(S.codigoDoEpisodio(1, 'abc'), '');
});

// ---------- abas das temporadas ----------
test('abas em ordem numérica com rótulo longo (TV) e curto (celular)', () => {
  const t = { '10': [{}], '2': [{}, {}], '1': [{}, {}, {}] };
  assert.deepEqual(S.abasDasTemporadas(t), [
    { chave: '1', rotulo: 'Temporada 1', curto: '1', episodios: 3 },
    { chave: '2', rotulo: 'Temporada 2', curto: '2', episodios: 2 },
    { chave: '10', rotulo: 'Temporada 10', curto: '10', episodios: 1 }
  ]);
});

test('temporada vinda como "01" do provedor vira "Temporada 1"', () => {
  assert.equal(S.abasDasTemporadas({ '01': [] })[0].rotulo, 'Temporada 1');
});

test('sem temporadas não há abas', () => {
  assert.deepEqual(S.abasDasTemporadas(null), []);
  assert.deepEqual(S.abasDasTemporadas({}), []);
});

// ---------- nota do episódio ----------
test('nota do episódio aceita número ou texto na escala 0 a 10', () => {
  assert.equal(S.notaDoEpisodio({ rating: '7.8' }), 7.8);
  assert.equal(S.notaDoEpisodio({ rating: 8.25 }), 8.25);
  assert.equal(S.notaDoEpisodio({ rating: '6,5' }), 6.5);
});

test('nota zero, vazia ou fora da escala não aparece', () => {
  assert.equal(S.notaDoEpisodio({ rating: '0' }), null);
  assert.equal(S.notaDoEpisodio({ rating: '' }), null);
  assert.equal(S.notaDoEpisodio({ rating: '42' }), null);
  assert.equal(S.notaDoEpisodio({}), null);
  assert.equal(S.notaDoEpisodio(null), null);
});

// ---------- elenco ----------
test('elenco em texto vira lista de atores sem foto nem personagem', () => {
  assert.deepEqual(S.elencoDaSerie('Diego Rocha, Elisa Prado ,'), [
    { name: 'Diego Rocha', character: '', img: '' },
    { name: 'Elisa Prado', character: '', img: '' }
  ]);
});

test('elenco em lista mantém foto e personagem e tira repetidos', () => {
  const e = S.elencoDaSerie([
    { name: 'Tom Hardy', character: 'Harry', img: 'a.jpg' },
    { name: 'Tom Hardy', character: 'Harry', img: 'a.jpg' },
    { name: '' }
  ]);
  assert.deepEqual(e, [{ name: 'Tom Hardy', character: 'Harry', img: 'a.jpg' }]);
});

test('elenco mostra no máximo 16 atores', () => {
  const nomes = Array.from({ length: 30 }, (_, i) => 'Ator ' + i).join(', ');
  assert.equal(S.elencoDaSerie(nomes).length, 16);
});

// ---------- dicas da mesma categoria (pedido do Cadu, 12/dez) ----------
test('dicas trazem só títulos da mesma categoria, sem o próprio título', () => {
  const lista = [
    { id: '1', c: 'a', p: 'x.jpg' }, { id: '2', c: 'a', p: 'y.jpg' }, { id: '3', c: 'b', p: 'z.jpg' }, { id: '4', c: 'a', p: '' }
  ];
  assert.deepEqual(S.titulosParecidos(lista, lista[0]).map((x) => x.id), ['2', '4']);
});

test('dicas com pôster vêm antes das sem pôster e respeitam o limite', () => {
  const lista = [{ id: '0', c: 'a' }].concat(Array.from({ length: 30 }, (_, i) => ({ id: 'n' + i, c: 'a', p: i % 2 ? 'p.jpg' : '' })));
  const d = S.titulosParecidos(lista, lista[0], 4);
  assert.equal(d.length, 4);
  assert.ok(d.every((x) => x.p));
  assert.equal(S.titulosParecidos(lista, lista[0]).length, S.MAX_DICAS);
});

test('sem título ou sem categoria não há dicas', () => {
  assert.deepEqual(S.titulosParecidos([{ id: '1', c: 'a' }], null), []);
  assert.deepEqual(S.titulosParecidos([{ id: '1', c: '' }, { id: '2', c: '' }], { id: '1', c: '' }), []);
});
