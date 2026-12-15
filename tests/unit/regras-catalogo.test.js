// Testes (escritos ANTES do código — TDD) do menu e dos filtros de Filmes e Séries (issue #110):
// menu em árvore do Cadu (issue #118): Continuar assistindo, Minha Lista, Gênero (lista fixa + Outros), Adultos e os filtros de "Todos".
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../../app/js/regras-catalogo.js');

const it = (id, n, extra) => Object.assign({ id: String(id), n: n, y: null, r: null, a: 0, c: '1' }, extra || {});

function base(tipo) {
  const itens = [
    it(1, 'Duro de Matar', { y: 2024, r: 8.2, a: 5, c: 'acao' }),
    it(2, 'Cartas', { y: 2023, r: 7.1, a: 4, c: 'drama' }),
    it(3, 'Ilha', { y: 2024, r: 9.0, a: 3, c: 'nf', g: 'Drama, Aventura' }),
    it(4, 'Risos', { y: 2022, r: 6.0, a: 2, c: 'comedia' }),
    it(5, 'Velho', { y: 2024, r: null, a: 1, c: 'acao', g: 'Ação, Ficção científica' })
  ];
  return {
    tipo: tipo || 'movie', itens,
    categorias: [{ id: 'drama', name: 'Filmes - Drama' }, { id: 'acao', name: 'Ação' }, { id: 'comedia', name: 'Comédia' }, { id: 'nf', name: 'Netflix' }, { id: 'vazia', name: 'Terror' }],
    minhaLista: ['3', '1']
  };
}

test('menu de Filmes na ordem da árvore do Cadu (issue #118), com contagem em cada botão', () => {
  const m = K.montarMenu(base());
  assert.deepEqual(m.slice(0, 5).map((x) => x.rotulo), ['Continuar assistindo', 'Minha Lista de Filmes', 'Adicionados recentemente', 'Todos', 'Gênero']);
  assert.deepEqual(m.slice(0, 5).map((x) => x.id), ['cont', 'lista', 'new', 'all', 'gen']);
  const n = (id) => m.find((x) => x.id === id).n;
  assert.equal(n('all'), 5);
  assert.equal(n('lista'), 2);
  assert.equal(n('new'), 5);
  assert.equal(n('cont'), 0);
  assert.ok(!m.some((x) => /Top|Oscar|Cinemas|Emmy/.test(x.rotulo)), 'Top/Oscar/Nos Cinemas saíram do menu');
});

test('menu de Séries: "Minha Lista de Séries" e Continuar assistindo com os 10 últimos', () => {
  const b = base('series');
  b.itens = Array.from({ length: 12 }, (_, i) => it(i + 1, 'S' + (i + 1)));
  b.historico = b.itens.map((x) => x.id);
  const m = K.montarMenu(b);
  assert.equal(m[1].rotulo, 'Minha Lista de Séries');
  assert.equal(m.find((x) => x.id === 'cont').n, 10);
  assert.deepEqual(K.itensDoMenu('cont', b).slice(0, 2).map((x) => x.id), ['1', '2']); // mais recente primeiro
});

test('Gênero: a lista fixa do Cadu, na ordem dele, dentro de "Gênero"; título com 2 gêneros aparece nos 2', () => {
  const m = K.montarMenu(base());
  const generos = m.filter((x) => x.pai === 'gen' && x.id !== 'g:outros');
  assert.deepEqual(generos.map((x) => x.rotulo), ['Ação', 'Animação | Infantil', 'Aventura', 'Clássicos', 'Comédia', 'Documentários',
    'Drama/Romance', 'Fantasia', 'Faroeste', 'Ficção', 'Guerra', 'Nacional', 'Terror/Suspense', 'Religiosos']);
  assert.ok(generos.every((x) => x.nivel === 1));
  const n = (r) => generos.find((x) => x.rotulo === r).n;
  assert.equal(n('Drama/Romance'), 2); // "Cartas" (categoria) + "Ilha" (gênero que veio com o título)
  assert.equal(n('Aventura'), 1);
  assert.equal(n('Ficção'), 1);
  assert.equal(n('Terror/Suspense'), 0); // gênero do Cadu sem título na lista: aparece com (0)
  assert.ok(!m.some((x) => /Netflix/.test(x.rotulo)), 'streaming é filtro, não gênero');
});

test('Gênero › Outros: categorias do provedor que não são gênero (Marvel, Legendados, KIDS Desenhos); Lançamentos e 4K não entram', () => {
  const b = base();
  b.categorias = b.categorias.concat([{ id: 'mv', name: 'Filmes | Marvel' }, { id: 'lg', name: 'Legendados' }, { id: 'kd', name: 'KIDS Desenhos' },
    { id: 'ln', name: 'Lançamentos 2025' }, { id: '4k', name: '4K' }]);
  b.itens = b.itens.concat([it(6, 'Herói', { c: 'mv' }), it(7, 'Leg', { c: 'lg' }), it(8, 'Kid', { c: 'kd' }), it(9, 'Novo', { c: 'ln' }), it(10, 'Nítido', { c: '4k' })]);
  const m = K.montarMenu(b);
  const outros = m.filter((x) => x.pai === 'g:outros');
  assert.deepEqual(outros.map((x) => x.rotulo), ['KIDS Desenhos', 'Legendados', 'Marvel']);
  assert.ok(outros.every((x) => x.nivel === 2));
  assert.equal(m.find((x) => x.id === 'g:outros').n, 3);
  assert.equal(m.find((x) => x.id === 'all').n, 10); // Lançamentos e 4K continuam em Todos
});

test('Minha lista mostra a ordem em que a pessoa adicionou (o último primeiro)', () => {
  const b = base();
  assert.deepEqual(K.itensDoMenu('lista', b).map((x) => x.id), ['1', '3']);
  assert.equal(K.ordemPadrao('lista'), 'historico');
  assert.equal(K.ordemPadrao('cont'), 'historico');
  assert.equal(K.ordemPadrao('new'), 'recentes');
  assert.equal(K.ordemPadrao('all'), 'az');
});

test('categoria guardada pela versão antiga do menu continua abrindo o lugar certo', () => {
  assert.equal(K.idDoMenu('fav'), 'lista');
  assert.equal(K.idDoMenu('cont'), 'cont');
  assert.equal(K.idDoMenu('ano:2025'), 'all');
  assert.equal(K.idDoMenu('c:drama'), 'g:drama');
  assert.equal(K.idDoMenu('g:adulto'), 'adulto');
  assert.equal(K.idDoMenu('new'), 'new');
});

test('filtros de Todos: cada escolha restringe mais a lista', () => {
  const b = base();
  assert.equal(K.aplicarFiltros(b.itens, {}, b.categorias).length, 5);
  assert.deepEqual(K.aplicarFiltros(b.itens, { ano: '2024' }, b.categorias).map((x) => x.id), ['1', '3', '5']);
  assert.deepEqual(K.aplicarFiltros(b.itens, { ano: '2024', genero: 'acao' }, b.categorias).map((x) => x.id), ['1', '5']);
  assert.deepEqual(K.aplicarFiltros(b.itens, { ano: '2024', genero: 'acao', nota: '8' }, b.categorias).map((x) => x.id), ['1']);
  assert.deepEqual(K.aplicarFiltros(b.itens, { streaming: 'netflix' }, b.categorias).map((x) => x.id), ['3']);
});

test('opções dos combos: só valores que ainda têm título com os outros filtros escolhidos', () => {
  const b = base();
  const o = K.opcoesDosFiltros(b.itens, { genero: 'drama' }, b.categorias);
  assert.deepEqual(o.ano.map((x) => x.valor), ['2024', '2023']); // mais novo primeiro
  assert.deepEqual(o.streaming.map((x) => x.rotulo), ['Netflix']);
  assert.deepEqual(o.nota.map((x) => x.rotulo), ['9,00 ou mais', '8,00 ou mais', '7,00 ou mais', '6,00 ou mais', '5,00 ou mais']);
  assert.deepEqual(o.nota.map((x) => x.n), [1, 1, 2, 2, 2]);
  // o próprio combo não se restringe: Gênero continua oferecendo todos os gêneros
  assert.ok(o.genero.length >= 4);
  assert.equal(o.pais.length, 0); // a lista do provedor não traz país
});

test('país: quando o título traz o país (fonte futura), o filtro funciona', () => {
  const itens = [it(1, 'A', { pais: ['Brasil'] }), it(2, 'B', { pais: ['Estados Unidos', 'Brasil'] }), it(3, 'C')];
  assert.deepEqual(K.aplicarFiltros(itens, { pais: 'brasil' }, []).map((x) => x.id), ['1', '2']);
  assert.deepEqual(K.opcoesDosFiltros(itens, {}, []).pais.map((x) => x.rotulo), ['Brasil', 'Estados Unidos']);
});

/* ---------- issues #116 e #118: Adultos ---------- */
test('Filmes › Adultos: as subcategorias do Cadu com o nome do provedor, por último e fora de Todos', () => {
  const G = require('../../app/js/categorias.js');
  const nomes = ['Adultos XXX', 'Filmes I Adultos LGBTQ+', 'Filmes I Club Do Desejo - Adultos', 'Filmes I Paródias Eróticas-Adultos XXX',
    'Filmes I Tufos -Adultos XXX', 'Filmes I Onlyfans/Privacy Adultos XXX'];
  const cats = [{ id: '1', name: 'FILMES | ACTION' }, { id: '2', name: 'Ação' }, { id: '3', name: 'AREA DO CLIENTE' }]
    .concat(nomes.map((n, i) => ({ id: 'x' + i, name: n })));
  const itens = [it(1, 'A', { c: '1' }), it(2, 'B', { c: '2' }), it(3, 'C', { c: '3' })].concat(nomes.map((n, i) => it('a' + i, 'Adulto ' + i, { c: 'x' + i })));
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO, nomeAdultoCompleto: true });
  const ctx = { tipo: 'movie', itens: r.itens, categorias: r.categorias, minhaLista: [] };
  const m = K.montarMenu(ctx);
  const ad = m.find((x) => x.id === 'adulto');
  assert.equal(ad.rotulo, 'Adultos');
  assert.equal(ad.n, 6);
  assert.equal(ad.chave, 'adulto');
  assert.deepEqual(m.filter((x) => x.pai === 'adulto').map((x) => x.rotulo),
    ['Adultos XXX', 'Adultos LGBTQ+', 'Club Do Desejo - Adultos', 'Paródias Eróticas-Adultos XXX', 'Tufos -Adultos XXX', 'Onlyfans/Privacy Adultos XXX']);
  assert.equal(m[m.length - 7].id, 'adulto', 'Adultos é o último grupo do menu');
  assert.equal(m.find((x) => x.id === 'all').n, 2); // A e B (adulto e área do cliente fora)
  assert.equal(m.find((x) => x.id === 'g:acao').n, 2);
  const op = K.opcoesDosFiltros(r.itens, {}, r.categorias);
  assert.deepEqual(op.genero.map((o) => o.valor), ['acao']);
});
