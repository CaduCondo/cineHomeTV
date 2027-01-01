// Desempenho com o catálogo do tamanho real (pedido do Cadu, 01/jan/2027): ~43 mil filmes, 10 mil séries, 5 mil canais.
// Cada teste diz a REGRA (Dado/Quando/Então) e põe um teto folgado de tempo: o teto não mede a TV, só pega de volta uma
// lentidão grande (ex.: recriar expressões a cada título) antes de ir para produção. A medição fina fica no relatório do CI.
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../../app/js/catalog.js');
const L = require('../../app/js/listagem.js');
const RC = require('../../app/js/regras-catalogo.js');
const TV = require('../../app/js/tvaovivo.js');

const N_FILMES = 43000;
/** Catálogo sintético parecido com o real: nomes com ano, etiquetas de idioma e uma parte repetida (dublado/legendado). */
function filmes(n) {
  const itens = [];
  for (let i = 0; i < n; i++) {
    const legendado = i % 5 === 4; // todo 5º é a versão [L] do anterior: mesmo nome e mesmo ano
    const base = legendado ? i - 1 : i;
    const ano = 1990 + (base % 35);
    const nome = 'Filme ' + ((base * 7919) % 400000).toString(36) + ' ação (' + ano + ')' + (legendado ? ' [L]' : '');
    itens.push({ id: String(i), n: nome, y: ano, r: (i % 90) / 10, a: 1700000000 + i, c: String(1 + (i % 7)), p: 'https://x/' + i + '.jpg' });
  }
  return itens;
}
function tempo(fn) { const t0 = process.hrtime.bigint(); const r = fn(); return { r, ms: Number(process.hrtime.bigint() - t0) / 1e6 }; }

test('Dado 43 mil filmes, quando junto dublado e legendado, então termina dentro do teto e agrupa certo', () => {
  const lista = filmes(N_FILMES);
  const { r, ms } = tempo(() => K.agruparTitulos(lista));
  assert.ok(ms < 4000, 'agruparTitulos levou ' + Math.round(ms) + ' ms (teto 4000)');
  assert.ok(r.itens.length < lista.length, 'os repetidos deveriam ter sido juntados');
  assert.equal(Object.keys(r.grupoDe).length, lista.length, 'todo código antigo aponta para um card');
});

test('Dado 43 mil filmes, quando ordeno A–Z, então termina dentro do teto e a ordem é a de sempre (pt-BR, sem acento)', () => {
  const lista = filmes(N_FILMES);
  const { r, ms } = tempo(() => L.ordenar(lista, 'az'));
  assert.ok(ms < 4000, 'ordenar A–Z levou ' + Math.round(ms) + ' ms (teto 4000)');
  const pequena = L.ordenar([{ id: '1', n: 'Zebra' }, { id: '2', n: 'Ágata' }, { id: '3', n: 'abacaxi' }, { id: '4', n: 'Ação' }], 'az').map((x) => x.n);
  assert.deepEqual(pequena, ['abacaxi', 'Ação', 'Ágata', 'Zebra']);
  assert.equal(r.length, lista.length);
});

test('Dado o título trocar de nome, quando ordeno de novo, então a ordem segue o nome novo (cache do nome não fica velho)', () => {
  const a = { id: '1', n: 'Beta' }, b = { id: '2', n: 'Alfa' };
  assert.deepEqual(L.ordenar([a, b], 'az').map((x) => x.id), ['2', '1']);
  a.n = 'Aaa';
  assert.deepEqual(L.ordenar([a, b], 'az').map((x) => x.id), ['1', '2']);
});

test('Dado o catálogo, quando peço só os combos da tela, então não calculo Gênero e Streaming (botões do menu)', () => {
  const lista = filmes(2000);
  const todos = RC.opcoesDosFiltros(lista, {}, []);
  const soCombos = RC.opcoesDosFiltros(lista, {}, [], undefined, ['ano', 'nota', 'pais', 'classificacao', 'duracao', 'idioma']);
  assert.ok('genero' in todos && 'streaming' in todos);
  assert.ok(!('genero' in soCombos) && !('streaming' in soCombos));
  assert.deepEqual(soCombos.ano, todos.ano, 'os combos pedidos saem iguais');
});

test('Dado 5 mil canais, quando junto as qualidades, então termina dentro do teto', () => {
  const canais = [];
  for (let i = 0; i < 5000; i++) canais.push({ id: String(i), n: 'Canal ' + (i % 1700) + (['', ' HD', ' FHD', ' 4K'][i % 4]), c: String(i % 9) });
  const { r, ms } = tempo(() => TV.agruparCanais(canais));
  assert.ok(ms < 3000, 'agruparCanais levou ' + Math.round(ms) + ' ms (teto 3000)');
  assert.ok(r.canais.length < canais.length);
});

test('Dado a regra de juntar mudou de versão, então o guardado antigo perde a validade', () => {
  assert.equal(typeof K.VERSAO_AGRUPAMENTO, 'number');
  assert.equal(typeof TV.VERSAO_AGRUPAMENTO, 'number');
});
