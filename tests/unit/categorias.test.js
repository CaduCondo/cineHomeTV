// Testes (escritos ANTES do código — TDD) da limpeza de categorias e do "Canais Adulto" (issue #116).
// Pedido do Cadu (13/dez/2026): "aparece muita sujeira, muita categoria em canais e filmes/série, limpe;
// deixe os pornográficos dentro de uma categoria Canais Adulto e as subcategorias XXX do texto".
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../../app/js/categorias.js');

const cat = (id, name) => ({ id: String(id), name });
const item = (id, c, extra) => Object.assign({ id: String(id), n: 'Item ' + id, c: String(c) }, extra || {});

/* ---------- nome limpo ---------- */

test('nome limpo: tira enfeites, bandeira do país e separadores sobrando', () => {
  assert.equal(G.limparNome('⭐ GLOBOS | CAPITAIS ⭐'), 'GLOBOS | CAPITAIS');
  assert.equal(G.limparNome('|BR| ESPORTES'), 'ESPORTES');
  assert.equal(G.limparNome('[BR] Notícias'), 'Notícias');
  assert.equal(G.limparNome('BR: Infantil'), 'Infantil');
  assert.equal(G.limparNome('====== FILMES - AÇÃO ======'), 'AÇÃO'); // "Filmes - " já sai (é o tipo, não informa nada)
  assert.equal(G.limparNome('  Jogos   do  dia  '), 'Jogos do dia');
});

/* ---------- classificar ---------- */

test('adulto: XXX, adulto, +18 e pornô vão para o grupo adulto', () => {
  ['XXX | BRAZZERS', 'XXX: Brasileirinhas', 'Adultos', 'CANAIS ADULTOS', '+18 Filmes', 'Filmes 18+', 'Pornô HD', 'xxx'].forEach((n) => {
    assert.equal(G.classificar(n), 'adulto', n);
  });
  // palavra que só contém "xxx" no meio não é adulto
  assert.equal(G.classificar('XXXTENTACION Shows'), 'normal');
});

test('esconder: categorias que não são conteúdo (área do cliente, avisos, suporte, teste, separador)', () => {
  ['AREA DO CLIENTE', 'Área do Cliente', 'AVISOS', 'Informações', 'SUPORTE 24H', 'CANAL TESTE', 'RENOVAÇÃO', '==========', '★★★', ''].forEach((n) => {
    assert.equal(G.classificar(n), 'esconder', JSON.stringify(n));
  });
  ['GLOBOS | CAPITAIS', 'JOGOS DO DIA - FUTEBOL', 'Esportes', 'Testemunhas'].forEach((n) => assert.equal(G.classificar(n), 'normal', n));
});

test('o ajuste do administrador vence a regra automática (pelo nome, não pelo id que muda a cada importação)', () => {
  const ajustes = { [G.chaveDe('Esportes')]: 'esconder', [G.chaveDe('AREA DO CLIENTE')]: 'mostrar', [G.chaveDe('Noite Quente')]: 'adulto' };
  assert.equal(G.classificar('Esportes', ajustes), 'esconder');
  assert.equal(G.classificar('AREA DO CLIENTE', ajustes), 'normal');
  assert.equal(G.classificar('Noite Quente', ajustes), 'adulto');
  assert.equal(G.classificar('ESPORTES', ajustes), 'esconder'); // maiúscula/acento não importam
});

/* ---------- organizar ---------- */

function listaTV() {
  return {
    cats: [
      cat(1, 'AREA DO CLIENTE'), cat(2, 'GLOBOS | CAPITAIS'), cat(3, 'GLOBOS | SUDESTE'), cat(4, 'JOGOS DO DIA - FUTEBOL'),
      cat(5, 'JOGOS DO DIA - NBA'), cat(6, 'XXX | BRAZZERS'), cat(7, 'XXX: Brasileirinhas'), cat(8, 'Esportes'), cat(9, '⭐ Esportes ⭐'),
      cat(10, 'XXX')
    ],
    itens: [
      item('a', 1), item('b', 2), item('c', 3), item('d', 4), item('e', 5), item('f', 6), item('g', 7), item('h', 8), item('i', 9),
      item('j', 2, { cs: ['2', '8'] }), item('k', 10), item('sem', 'x99')
    ]
  };
}

test('organizar: esconde a categoria e os canais que só estavam nela', () => {
  const { cats, itens } = listaTV();
  const r = G.organizar(cats, itens, { rotuloAdulto: 'Canais Adulto' });
  assert.ok(!r.categorias.some((c) => /cliente/i.test(c.name)));
  assert.ok(!r.itens.some((x) => x.id === 'a'));
  assert.equal(r.escondidos, 1);
});

test('organizar: categorias com o mesmo começo viram uma categoria com subcategorias', () => {
  const { cats, itens } = listaTV();
  const r = G.organizar(cats, itens, { rotuloAdulto: 'Canais Adulto' });
  const globos = r.categorias.find((c) => c.name === 'GLOBOS');
  assert.ok(globos, 'GLOBOS existe');
  assert.deepEqual(r.categorias.filter((c) => c.pai === globos.id).map((c) => c.name).sort(), ['CAPITAIS', 'SUDESTE']);
  const jogos = r.categorias.find((c) => c.name === 'JOGOS DO DIA');
  assert.deepEqual(r.categorias.filter((c) => c.pai === jogos.id).map((c) => c.name).sort(), ['FUTEBOL', 'NBA']);
  // o canal da subcategoria também aparece na categoria-mãe
  const b = r.itens.find((x) => x.id === 'b');
  assert.ok(b.cs.includes('2') && b.cs.includes(globos.id));
});

test('organizar: nome repetido ("Esportes" e "⭐ Esportes ⭐") vira uma categoria só', () => {
  const { cats, itens } = listaTV();
  const r = G.organizar(cats, itens, { rotuloAdulto: 'Canais Adulto' });
  assert.equal(r.categorias.filter((c) => c.name === 'Esportes').length, 1);
  const id = r.categorias.find((c) => c.name === 'Esportes').id;
  assert.ok(r.itens.find((x) => x.id === 'i').cs.includes(id));
});

test('organizar: adulto vira "Canais Adulto" com as subcategorias pelo nome original sem o XXX', () => {
  const { cats, itens } = listaTV();
  const r = G.organizar(cats, itens, { rotuloAdulto: 'Canais Adulto' });
  const pai = r.categorias.find((c) => c.id === G.ID_ADULTO);
  assert.equal(pai.name, 'Canais Adulto');
  assert.ok(pai.adulto);
  assert.deepEqual(r.categorias.filter((c) => c.pai === G.ID_ADULTO).map((c) => c.name).sort(), ['BRAZZERS', 'Brasileirinhas', 'Outros']);
  const f = r.itens.find((x) => x.id === 'f');
  assert.equal(f.adulto, true);
  assert.ok(f.cs.includes(G.ID_ADULTO));
  assert.ok(!r.itens.find((x) => x.id === 'b').adulto);
});

test('organizar: não mexe na lista original (a lista do provedor continua igual)', () => {
  const { cats, itens } = listaTV();
  const antes = JSON.stringify({ cats, itens });
  G.organizar(cats, itens, {});
  assert.equal(JSON.stringify({ cats, itens }), antes);
});

test('organizar: item com categoria desconhecida continua como veio', () => {
  const { cats, itens } = listaTV();
  const r = G.organizar(cats, itens, {});
  assert.equal(r.itens.find((x) => x.id === 'sem').c, 'x99');
});

test('organizar: começo usado por uma categoria só não vira grupo', () => {
  const r = G.organizar([cat(1, 'NOTÍCIAS | 24H'), cat(2, 'Filmes')], [item('a', 1)], {});
  assert.deepEqual(r.categorias.map((c) => c.name), ['NOTÍCIAS | 24H', 'Filmes']);
});

/* ---------- gêneros de Filmes e Séries ---------- */

test('gêneros: inglês e português viram o mesmo, e "X & Y" vira dois', () => {
  assert.deepEqual(G.generos('Action').map((g) => g.nome), ['Ação']);
  assert.deepEqual(G.generos('AÇÃO').map((g) => g.nome), ['Ação']);
  assert.deepEqual(G.generos('Sci-Fi & Fantasy').map((g) => g.nome), ['Ficção científica', 'Fantasia']);
  assert.deepEqual(G.generos('Thriller').map((g) => g.nome), ['Suspense']);
  assert.deepEqual(G.generos('Horror').map((g) => g.nome), ['Terror']);
  assert.equal(G.generos('Ação')[0].chave, G.generos('action')[0].chave);
});

test('gêneros: categoria que não é gênero (lançamentos, 4K, legendados, ano) não vira gênero', () => {
  ['LANÇAMENTOS 2025', 'Lançamentos', '4K', 'FILMES LEGENDADOS', 'Dublados', 'CINEMA', '2024', 'Em alta'].forEach((n) => {
    assert.deepEqual(G.generos(n), [], n);
  });
});

test('gêneros: nome desconhecido tudo em maiúscula fica com só a primeira maiúscula', () => {
  assert.deepEqual(G.generos('NACIONAIS').map((g) => g.nome), ['Nacionais']);
  assert.deepEqual(G.generos('Clássicos').map((g) => g.nome), ['Clássicos']);
});

/* ---------- issue #118 ---------- */
test('símbolo do provedor (⚡ ⏰ ▶ ⛔) sai do nome mas fica guardado para os grupos da TV', () => {
  assert.equal(G.simboloDe('⚡ Band'), '⚡');
  assert.equal(G.simboloDe('▶ Alemanha'), '▶');
  assert.equal(G.simboloDe('Band'), '');
  const r = G.organizar([{ id: '1', name: '⏰ Animes' }, { id: '2', name: 'Noticias' }], [], {});
  assert.deepEqual(r.categorias.map((c) => [c.name, c.simbolo || '']), [['Animes', '⏰'], ['Noticias', '']]);
});

test('"Filmes I Adultos LGBTQ+" (I no lugar da barra) perde o "Filmes I"; o nome adulto completo fica como o provedor mandou', () => {
  assert.equal(G.limparNome('Filmes I Club Do Desejo - Adultos'), 'Club Do Desejo - Adultos');
  assert.equal(G.limparNome('Filmes Infantis'), 'Filmes Infantis'); // "I" só como separador
  const r = G.organizar([{ id: '1', name: 'Filmes I Tufos -Adultos XXX' }], [], { nomeAdultoCompleto: true });
  assert.equal(r.categorias.find((c) => c.pai).name, 'Tufos -Adultos XXX');
  assert.equal(G.ROTULO_ADULTO, 'Adultos');
  assert.equal(G.ROTULO_ADULTO_TV, 'Adultos');
});

test('prefixos repetidos "24 Horas -" e "Canais -" saem mesmo com uma categoria só (#125)', () => {
  const G = require('../../app/js/categorias.js');
  const cats = [{ id: '1', name: '⏰ 24 Horas - Animes' }, { id: '2', name: '▶ Canais - Argentina' }];
  const r = G.organizar(cats, [{ id: 'a', n: 'A', c: '1' }, { id: 'b', n: 'B', c: '2' }], {});
  const nomes = r.categorias.map((c) => c.name);
  assert.ok(nomes.includes('Animes') && nomes.includes('Argentina'));
  assert.ok(!nomes.some((n) => /Canais -|24 Horas -/.test(n)));
});
