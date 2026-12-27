// Testes (escritos ANTES do código — TDD) da logomarca do streaming em filmes e séries.
// Regra: o streaming vem da categoria do provedor ("Netflix", "Filmes - Disney+"...); cada um tem uma marca pequena (cor + símbolo).
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../../app/js/regras-catalogo.js');

const cats = [{ id: 'nf', name: 'Netflix' }, { id: 'ds', name: 'Filmes - Disney+' }, { id: 'dr', name: 'Drama' }, { id: 'zz', name: 'Univer Vídeo' }];

test('marca da Netflix: símbolo N em vermelho', () => {
  const m = K.marcaDoStreaming('Netflix');
  assert.equal(m.chave, 'netflix');
  assert.equal(m.sigla, 'N');
  assert.match(m.cor, /^#[0-9a-f]{6}$/i);
});

test('reconhece o streaming mesmo com prefixo, acento e maiúsculas', () => {
  assert.equal(K.marcaDoStreaming('Filmes - Disney+').chave, 'disney');
  assert.equal(K.marcaDoStreaming('SÉRIES | Prime Video').chave, 'prime');
  assert.equal(K.marcaDoStreaming('Amazon').chave, 'prime');
  assert.equal(K.marcaDoStreaming('HBO Max').chave, 'max');
});

test('streaming sem marca própria ainda ganha uma marca genérica com a inicial', () => {
  const m = K.marcaDoStreaming('Univer Vídeo');
  assert.equal(m.sigla, 'U');
  assert.ok(m.cor);
});

test('categoria que não é streaming (gênero) não tem marca', () => {
  assert.equal(K.marcaDoStreaming('Drama'), null);
  assert.equal(K.marcaDoStreaming(''), null);
});

test('marcas do título: só as plataformas das categorias dele', () => {
  const itens = [{ id: '1', n: 'A', c: 'nf' }, { id: '2', n: 'B', c: 'dr' }, { id: '3', n: 'C', c: 'ds' }];
  assert.deepEqual(K.marcasDoTitulo(itens[0], cats).map((m) => m.chave), ['netflix']);
  assert.deepEqual(K.marcasDoTitulo(itens[1], cats), []);
  assert.deepEqual(K.marcasDoTitulo(itens[2], cats).map((m) => m.chave), ['disney']);
  assert.deepEqual(K.marcasDoTitulo(null, cats), []);
});
