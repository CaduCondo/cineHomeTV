// Testes (escritos ANTES do código — TDD) do menu e dos filtros de Filmes e Séries (issue #110):
// Minha lista, Últimos Incluídos, Top Semanal/Mensal, Nos Cinemas, Oscar/Emmy, gêneros A–Z e os filtros de "Todos".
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

test('menu de Filmes na ordem pedida pelo Cadu, com contagem em cada botão', () => {
  const m = K.montarMenu(base());
  assert.deepEqual(m.slice(0, 7).map((x) => x.rotulo), ['Todos', 'Minha lista', 'Últimos Incluídos', 'Top Semanal', 'Top Mensal', 'Nos Cinemas', 'Oscar 2026']);
  assert.deepEqual(m.slice(0, 7).map((x) => x.id), ['all', 'lista', 'new', 'top7', 'top30', 'cine', 'premio']);
  const n = (id) => m.find((x) => x.id === id).n;
  assert.equal(n('all'), 5);
  assert.equal(n('lista'), 2);
  assert.equal(n('new'), 5);
  assert.equal(n('top7'), 0); // sem fonte de dados ainda: aparece com (0), nada inventado
});

test('menu de Séries: sem "Nos Cinemas" e com "Emmy Awards" no lugar do Oscar', () => {
  const m = K.montarMenu(base('series'));
  assert.deepEqual(m.slice(0, 6).map((x) => x.rotulo), ['Todos', 'Minha lista', 'Últimos Incluídos', 'Top Semanal', 'Top Mensal', 'Emmy Awards']);
  assert.ok(!m.some((x) => x.id === 'cine'));
});

test('gêneros depois dos fixos, em ordem alfabética, sem streamings e sem vazios; título com 2 gêneros aparece nos 2', () => {
  const m = K.montarMenu(base());
  const generos = m.filter((x) => x.id.indexOf('g:') === 0);
  assert.deepEqual(generos.map((x) => x.rotulo), ['Ação', 'Aventura', 'Comédia', 'Drama', 'Ficção científica']);
  const n = (r) => generos.find((x) => x.rotulo === r).n;
  assert.equal(n('Drama'), 2);    // "Cartas" (categoria) + "Ilha" (gênero que veio com o título)
  assert.equal(n('Aventura'), 1);
  assert.ok(!m.some((x) => /Netflix|Terror/.test(x.rotulo)));
});

test('Minha lista mostra a ordem em que a pessoa adicionou (o último primeiro)', () => {
  const b = base();
  assert.deepEqual(K.itensDoMenu('lista', b).map((x) => x.id), ['1', '3']);
  assert.equal(K.ordemPadrao('lista'), 'historico');
  assert.equal(K.ordemPadrao('new'), 'recentes');
  assert.equal(K.ordemPadrao('all'), 'az');
});

test('categoria antiga "Favoritos" guardada no aparelho continua abrindo a Minha lista', () => {
  assert.equal(K.idDoMenu('fav'), 'lista');
  assert.equal(K.idDoMenu('cont'), 'all');
  assert.equal(K.idDoMenu('ano:2025'), 'all');
  assert.equal(K.idDoMenu('c:drama'), 'g:drama');
  assert.equal(K.idDoMenu('new'), 'new');
});

test('Top/Cinemas/Prêmio usam a fonte de fora quando existir (ids na ordem dela) e ignoram o que não está na lista', () => {
  const b = Object.assign(base(), { externos: { top7: ['4', '99', '2'] } });
  assert.deepEqual(K.itensDoMenu('top7', b).map((x) => x.id), ['4', '2']);
  assert.equal(K.ordemPadrao('top7'), 'historico');
  assert.equal(K.temFonte('top7', b), true);
  assert.equal(K.temFonte('top30', b), false);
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

/* ---------- issue #116: gêneros limpos e Adulto ---------- */
test('Filmes: Action e Ação viram um gênero só, Lançamentos sai do menu e Adulto fica por último, fora de Todos', () => {
  const G = require('../../app/js/categorias.js');
  const r = G.organizar(
    [{ id: '1', name: 'FILMES | ACTION' }, { id: '2', name: 'Ação' }, { id: '3', name: 'LANÇAMENTOS 2025' }, { id: '4', name: 'XXX | Filmes Adultos' }, { id: '5', name: 'AREA DO CLIENTE' }],
    [it(1, 'A', { c: '1' }), it(2, 'B', { c: '2' }), it(3, 'C', { c: '3', g: 'Drama' }), it(4, 'D', { c: '4' }), it(5, 'E', { c: '5' })],
    {});
  const ctx = { tipo: 'movie', itens: r.itens, categorias: r.categorias, minhaLista: [] };
  const m = K.montarMenu(ctx);
  const generos = m.slice(7).map((x) => x.rotulo);
  assert.deepEqual(generos, ['Ação', 'Drama', 'Adulto']);
  assert.equal(m.find((x) => x.rotulo === 'Ação').n, 2);
  assert.equal(m.find((x) => x.id === 'all').n, 3); // A, B, C (adulto e área do cliente fora)
  assert.equal(K.itensDoMenu('g:adulto', ctx).length, 1);
  const op = K.opcoesDosFiltros(r.itens, {}, r.categorias);
  assert.ok(!op.genero.some((o) => o.valor === 'adulto'));
});
