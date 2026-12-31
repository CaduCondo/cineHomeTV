// Testes (BDD, escritos junto do código) da Área Kids: o que conta como infantil e o que nunca entra.
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../../app/js/kids.js');
const R = require('../../app/js/rules.js');

test('Dado nomes de categoria, Quando pergunto se são infantis, Então Kids/Infantil/Desenhos sim e Ação/Animação adulta não', () => {
  for (const n of ['KIDS', 'Filmes | Infantil', 'Desenhos Animados', 'Crianças', 'Pixar', 'Cartoon', 'Animação', 'FILMES | ANIMAÇÃO', 'Família']) assert.equal(K.categoriaEhInfantil(n), true, n);
  for (const n of ['Ação', 'Drama', 'Animação Adulta', 'Desenhos Adultos', 'XXX', 'Anime', 'Disney+', 'Netflix', '']) assert.equal(K.categoriaEhInfantil(n), false, n);
});

const cats = [{ id: 1, name: 'Kids' }, { id: 2, name: 'Ação' }, { id: 3, name: 'Infantil' }];

test('Dado filmes de várias categorias, Quando filtro, Então só os infantis ficam e adulto nunca entra', () => {
  const itens = [{ id: 'a', c: 1 }, { id: 'b', c: 2 }, { id: 'c', cs: [2, 3] }, { id: 'd', c: 1, adulto: true }];
  assert.deepEqual(K.itensInfantis(itens, cats).map((x) => x.id), ['a', 'c']);
});

test('Dado categoria bloqueada pela senha, Quando não liberada, Então some; liberada, aparece', () => {
  const itens = [{ id: 'a', c: 1 }, { id: 'b', c: 3 }];
  const op = { bloqueadas: ['infantil'], chaveDe: (n) => n.toLowerCase() };
  assert.deepEqual(K.itensInfantis(itens, cats, op).map((x) => x.id), ['a']);
  assert.deepEqual(K.itensInfantis(itens, cats, Object.assign({ liberado: true }, op)).map((x) => x.id), ['a', 'b']);
});

test('Dado o menu lateral, Então tem o item Kids colorido depois de Séries, e a Home não o repete como atual', () => {
  const ids = R.itensDoMenuLateral('home.html').map((i) => i.id);
  assert.deepEqual(ids, ['inicio', 'tv', 'filmes', 'series', 'kids', 'esportes', 'perfil', 'configuracoes', 'sair']);
  const kids = R.itensDoMenuLateral('kids.html').filter((i) => i.atual);
  assert.deepEqual(kids.map((i) => i.id), ['kids']);
  assert.equal(R.itensDoMenuLateral('kids.html').find((i) => i.id === 'kids').colorido, true);
});

test('Dado filme sem categoria infantil mas com gênero Animação/Família, Então entra no Kids; com gênero comum, não', () => {
  const itens = [{ id: 'a', c: 2, g: 'Animação, Aventura' }, { id: 'b', c: 2, info: { genre: 'Família' } }, { id: 'c', c: 2, g: 'Ação, Drama' }, { id: 'd', c: 2, g: 'Animação', adulto: true }];
  assert.deepEqual(K.itensInfantis(itens, cats).map((x) => x.id), ['a', 'b']);
});
