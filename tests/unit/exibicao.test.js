// Categorias que aparecem (#258): regras puras de ocultar/mostrar categorias do menu.
const test = require('node:test'), assert = require('node:assert/strict');
const E = require('../../app/js/exibicao.js'), B = require('../../app/js/bloqueio.js');

const menu = [
  { id: 'all', rotulo: 'Todos' },
  { id: 'c1', rotulo: 'Ação' },
  { id: 'c1a', rotulo: 'Ação Clássica', pai: 'c1', nivel: 1 },
  { id: 'c2', rotulo: 'Drama' },
  { id: 'adulto', rotulo: 'Adultos', adulto: true }
];

test('quem nunca mexeu não tem nada oculto', () => {
  assert.deepEqual(E.normalizar(null), { live: [], movie: [], series: [] });
  assert.equal(E.filtrarMenu(null, 'movie', menu, B).length, menu.length);
});

test('desmarcar uma categoria tira ela e as filhas do menu; Todos e Adultos ficam', () => {
  const e = E.definirVisivel(null, 'movie', 'acao', false);
  assert.deepEqual(E.filtrarMenu(e, 'movie', menu, B).map(m => m.id), ['all', 'c2', 'adulto']);
});

test('marcar de novo volta a aparecer', () => {
  let e = E.definirVisivel(null, 'movie', 'drama', false);
  e = E.definirVisivel(e, 'movie', 'drama', true);
  assert.deepEqual(e.movie, []);
});

test('uma categoria oculta em Filmes não afeta Séries', () => {
  const e = E.definirVisivel(null, 'movie', 'drama', false);
  assert.equal(E.filtrarMenu(e, 'series', menu, B).length, menu.length);
});

test('as linhas da tela: filha herda o oculto da mãe e Adultos segue "Mostrar Adultos"', () => {
  const e = E.definirVisivel(null, 'movie', 'acao', false);
  const l = E.opcoes(e, 'movie', menu, B, false);
  assert.deepEqual(l.map(x => x.id), ['c1', 'c1a', 'c2', 'adulto']); // Todos, Minhas notas e anos não são categoria
  assert.equal(l[0].visivel, false);
  assert.equal(l[1].visivel, false); assert.equal(l[1].herdada, true);
  assert.equal(l[2].visivel, true);
  assert.equal(l[3].adulto, true); assert.equal(l[3].visivel, false);
});

test('categoria oculta também tira os itens dela de "Todos" (semOcultos)', () => {
  const itens = [{ id: 1, cat: 'acao' }, { id: 2, cat: 'drama' }];
  const montar = () => menu;
  const doMenu = (id) => (id === 'c1' ? itens.filter(x => x.cat === 'acao') : id === 'c1a' ? [] : itens);
  const e = E.definirVisivel(null, 'movie', 'acao', false);
  const r = E.semOcultos(e, 'movie', { itens }, montar, doMenu, B);
  assert.deepEqual(r.itens.map(x => x.id), [2]);
  assert.equal(E.semOcultos(null, 'movie', { itens }, montar, doMenu, B).itens.length, 2);
});
