// BDD: títulos repetidos (dublado/legendado) viram um só; ano e etiqueta somem do nome. Rodar: npm run test:unit
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../../app/js/catalog.js');

test('Dado o mesmo filme dublado e legendado, Quando agrupo, Então fica um card só com as duas versões', () => {
  const r = K.agruparTitulos([
    { id: '1', n: '(Des)encanto (2018) [L]', y: 2018, p: 'a', c: '10' },
    { id: '2', n: '(Des)encanto (2018)', y: 2018, p: 'a', c: '11' }
  ]);
  assert.equal(r.itens.length, 1);
  assert.equal(r.itens[0].id, '2', 'o dublado/padrão fica na frente do legendado');
  assert.equal(r.itens[0].n, '(Des)encanto');
  assert.deepEqual(r.itens[0].idiomas.map(i => i.rotulo), ['Dublado', 'Legendado']);
  assert.deepEqual(r.itens[0].cs.sort(), ['10', '11']);
  assert.equal(r.grupoDe['1'], '2', 'favorito antigo do legendado aponta para o card que ficou');
});

test('Dado filmes com o mesmo nome mas anos diferentes (refilmagem), Então NÃO se juntam', () => {
  const r = K.agruparTitulos([{ id: '1', n: 'Duna (1984)', y: 1984 }, { id: '2', n: 'Duna (2021)', y: 2021 }]);
  assert.equal(r.itens.length, 2);
});

test('Dado um sem ano e dois com anos diferentes, Então o sem ano fica separado (ambíguo)', () => {
  const r = K.agruparTitulos([{ id: '1', n: 'Duna', p: 'x' }, { id: '2', n: 'Duna (1984)', y: 1984, p: 'x' }, { id: '3', n: 'Duna (2021)', y: 2021, p: 'x' }]);
  assert.equal(r.itens.length, 3);
});

test('Dado um sem ano e um com ano e o mesmo pôster, Então se juntam; sem o mesmo pôster, não', () => {
  assert.equal(K.agruparTitulos([{ id: '1', n: 'Luca', p: 'x' }, { id: '2', n: 'Luca (2021)', y: 2021, p: 'x' }]).itens.length, 1);
  assert.equal(K.agruparTitulos([{ id: '1', n: 'Luca', p: 'x' }, { id: '2', n: 'Luca (2021)', y: 2021, p: 'z' }]).itens.length, 2);
});

test('Quando mostro o nome, Então o ano e a etiqueta de idioma somem, mas números do título ficam', () => {
  assert.equal(K.nomeDoTitulo('Filme Bom (2019)'), 'Filme Bom');
  assert.equal(K.nomeDoTitulo('Filme Bom [2019]'), 'Filme Bom');
  assert.equal(K.nomeDoTitulo('Filme Bom - 2019'), 'Filme Bom');
  assert.equal(K.nomeDoTitulo('Filme Bom (Dublado)'), 'Filme Bom');
  assert.equal(K.nomeDoTitulo('Filme Bom - Legendado'), 'Filme Bom');
  assert.equal(K.nomeDoTitulo('2012'), '2012');
  assert.equal(K.nomeDoTitulo('Blade Runner 2049'), 'Blade Runner 2049');
});

test('Dado duas cópias do mesmo idioma, Então só a primeira vira opção de idioma', () => {
  const r = K.agruparTitulos([{ id: '1', n: 'X (2020)', y: 2020 }, { id: '2', n: 'X (2020)', y: 2020 }]);
  assert.equal(r.itens.length, 1);
  assert.equal(r.itens[0].idiomas, undefined);
  assert.deepEqual(r.itens[0].ids, ['1', '2']);
});

test('idiomasDe acha as versões de um título na lista crua; sozinho devolve []', () => {
  const lista = [{ id: '1', n: 'A (2020) [L]', y: 2020 }, { id: '2', n: 'A (2020)', y: 2020 }, { id: '3', n: 'B', y: 2020 }];
  assert.equal(K.idiomasDe(lista, lista[0]).length, 2);
  assert.deepEqual(K.idiomasDe(lista, lista[2]), []);
});

test('idsDoGrupoTitulos troca ids antigos, sem repetir', () => {
  assert.deepEqual(K.idsDoGrupoTitulos(['1', '2', '9'], { 1: '2', 2: '2' }), ['2']);
});

test('Exemplo do CaDu: as 4 versões de "O Morro dos Ventos Uivantes" viram um card só, sem ano, qualidade nem etiqueta', () => {
  const lista = [
    { id: '1', n: 'O Morro dos Ventos Uivantes', y: 2026, p: 'a' },
    { id: '2', n: 'O Morro dos Ventos Uivantes - 2026', y: 2026, p: 'a' },
    { id: '3', n: 'O Morro dos Ventos Uivantes [L] - 2026', y: 2026, p: 'b' },
    { id: '4', n: 'O Morro dos Ventos Uivantes 4K [HDR] - 2026', y: 2026, p: 'c' }
  ];
  const r = K.agruparTitulos(lista);
  assert.equal(r.itens.length, 1);
  assert.equal(r.itens[0].n, 'O Morro dos Ventos Uivantes');
  assert.equal(r.itens[0].id, '1', 'abre pela versão dublada mais leve');
  const v = r.itens[0].variantes.map(x => `${x.rotulo}${x.qualidade ? ' ' + x.qualidade : ''}`);
  assert.deepEqual(v, ['Dublado', 'Dublado 4K', 'Legendado']);
});

test('Quando o nome tem qualidade, ano e etiquetas, Então só o título sobra (com ou sem hífen)', () => {
  assert.equal(K.nomeDoTitulo('Filme 4K [HDR] - 2026'), 'Filme');
  assert.equal(K.nomeDoTitulo('Filme [D] - 2026'), 'Filme');
  assert.equal(K.nomeDoTitulo('Filme [L] 1080p'), 'Filme');
  assert.equal(K.nomeDoTitulo('Duna 2'), 'Duna 2');
  assert.equal(K.nomeDoTitulo('HD Contra [HD]'), 'HD Contra');
});

test('Filmes 4K de nomes iguais mas anos diferentes continuam separados', () => {
  assert.equal(K.agruparTitulos([{ id: '1', n: 'Duna 4K - 1984', y: 1984 }, { id: '2', n: 'Duna 4K - 2021', y: 2021 }]).itens.length, 2);
});

// ---- Ano solto no fim do nome (série "(Des)encanto 2018", "DC Super Hero Girls 2019") ----
test('ano solto no fim do nome sai do título quando a ficha confere ou não existe', () => {
  assert.equal(K.nomeDoTitulo('(Des)encanto 2018', null), '(Des)encanto');
  assert.equal(K.nomeDoTitulo('DC Super Hero Girls 2019', 2019), 'DC Super Hero Girls');
});

test('ano solto NÃO sai quando faz parte do nome ou a ficha diz outro ano', () => {
  assert.equal(K.nomeDoTitulo('2012', null), '2012');
  assert.equal(K.nomeDoTitulo('Blade Runner 2049', null), 'Blade Runner 2049');
  assert.equal(K.nomeDoTitulo('Wonder Woman 1984', 2020), 'Wonder Woman 1984');
});

test('"(Des)encanto" com data e "(Des)encanto 2018" sem data viram um card só', () => {
  const r = K.agruparTitulos([
    { id: '1', n: '(Des)encanto', y: 2018, p: 'http://a/x.jpg', a: 1 },
    { id: '2', n: '(Des)encanto 2018', y: null, p: 'http://b/y.jpg', a: 2 }
  ]);
  assert.equal(r.itens.length, 1);
  assert.equal(r.itens[0].n, '(Des)encanto');
});

test('mesmo nome com ano solto diferente continua separado', () => {
  const r = K.agruparTitulos([
    { id: '1', n: 'Duna', y: 1984, p: 'http://a/1.jpg', a: 1 },
    { id: '2', n: 'Duna 2021', y: null, p: 'http://a/2.jpg', a: 2 }
  ]);
  assert.equal(r.itens.length, 2);
});

test('sem ano, o mesmo pôster com endereço de servidor diferente ainda junta', () => {
  const r = K.agruparTitulos([
    { id: '1', n: '100% Lobo', y: 2020, p: 'http://s1.com/img/lobo_capa.jpg?x=1', a: 1 },
    { id: '2', n: '100% Lobo', y: null, p: 'http://s2.com/outra/lobo_capa.jpg', a: 2 }
  ]);
  assert.equal(r.itens.length, 1);
});
