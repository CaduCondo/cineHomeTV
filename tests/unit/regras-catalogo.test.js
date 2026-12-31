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
  // #186: depois de Adicionados recentemente vem o botão do ano atual (hoje fixo em 2026 nestes testes)
  const m = K.montarMenu(Object.assign(base(), { hoje: new Date(2026, 11, 20) }));
  // #207: "Minhas notas" vem acima de todas, antes de Continuar assistindo
  assert.deepEqual(m.slice(0, 7).map((x) => x.rotulo), ['Minhas notas', 'Continuar assistindo', 'Minha Lista de Filmes', 'Adicionados recentemente', '2026', 'Todos', 'Gênero']);
  assert.deepEqual(m.slice(0, 7).map((x) => x.id), ['notas', 'cont', 'lista', 'new', 'ano:2026', 'all', 'gen']);
  const n = (id) => m.find((x) => x.id === id).n;
  assert.equal(n('all'), 5);
  assert.equal(n('lista'), 2);
  assert.equal(n('new'), 5);
  assert.equal(n('cont'), 0);
  assert.ok(!m.some((x) => /Top|Oscar|Cinemas|Emmy/.test(x.rotulo)), 'Top/Oscar/Nos Cinemas saíram do menu');
});

test('#207 Minhas notas lista só os títulos que o perfil avaliou, com a contagem', () => {
  const b = base(); b.minhasNotas = ['2', '4'];
  const m = K.montarMenu(b);
  assert.equal(m[0].id, 'notas');
  assert.equal(m[0].n, 2);
  assert.deepEqual(K.itensDoMenu('notas', b).map((x) => x.id).sort(), ['2', '4']);
  assert.equal(K.montarMenu(base()).find((x) => x.id === 'notas').n, 0); // sem nota: botão aparece com (0) e a mensagem explica
  assert.match(K.mensagemVazia('notas', base()), /Dar nota/);
});

test('menu de Séries: "Minha Lista de Séries" e Continuar assistindo com os 10 últimos', () => {
  const b = base('series');
  b.itens = Array.from({ length: 12 }, (_, i) => it(i + 1, 'S' + (i + 1)));
  b.historico = b.itens.map((x) => x.id);
  const m = K.montarMenu(b);
  assert.equal(m[2].rotulo, 'Minha Lista de Séries');
  assert.equal(m.find((x) => x.id === 'cont').n, 10);
  assert.deepEqual(K.itensDoMenu('cont', b).slice(0, 2).map((x) => x.id), ['1', '2']); // mais recente primeiro
});

test('Gênero: a lista fixa do Cadu, na ordem dele, dentro de "Gênero"; título com 2 gêneros aparece nos 2', () => {
  const m = K.montarMenu(base());
  const generos = m.filter((x) => x.pai === 'gen' && x.id !== 'g:outros');
  // #187: só aparecem os gêneros que têm pelo menos 1 título, na ordem da lista fixa do Cadu
  assert.deepEqual(generos.map((x) => x.rotulo), ['Ação', 'Aventura', 'Comédia', 'Drama/Romance', 'Ficção']);
  assert.ok(generos.every((x) => x.nivel === 1));
  const n = (r) => generos.find((x) => x.rotulo === r).n;
  assert.equal(n('Drama/Romance'), 2); // "Cartas" (categoria) + "Ilha" (gênero que veio com o título)
  assert.equal(n('Aventura'), 1);
  assert.equal(n('Ficção'), 1);
  assert.ok(!m.some((x) => x.rotulo === 'Terror/Suspense'), 'gênero sem nenhum título não vira botão (#187)');
  assert.ok(!m.filter((x) => x.pai === 'gen').some((x) => /Netflix/.test(x.rotulo)), 'streaming não é gênero: tem o próprio botão (#187)');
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
  assert.equal(K.idDoMenu('ano:2025'), 'ano:2025'); // #186: o botão de ano existe; se o ano não estiver no menu, a tela cai em Todos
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


// ---------------------------------------------------------------------------------------------
// Rodada de 20/dez/2026 (issues #185, #186, #187, #192)
// ---------------------------------------------------------------------------------------------

test('#186 botões de ano: só o ano atual; de janeiro a março também o ano anterior', () => {
  assert.deepEqual(K.anosDoMenu(new Date(2026, 11, 20)), [2026]);
  assert.deepEqual(K.anosDoMenu(new Date(2027, 1, 10)), [2027, 2026]);
  assert.deepEqual(K.anosDoMenu(new Date(2027, 0, 1)), [2027, 2026]);
  assert.deepEqual(K.anosDoMenu(new Date(2027, 2, 31)), [2027, 2026]);
  assert.deepEqual(K.anosDoMenu(new Date(2027, 3, 1)), [2027]);   // 1º de abril: só o ano atual
});

test('#186 o menu mostra "2027 (n)" e "2026 (n)" em fevereiro e conta os títulos de cada ano', () => {
  const b = base(); b.hoje = new Date(2027, 1, 10);
  b.itens = [it(1, 'A', { y: 2027 }), it(2, 'B', { y: 2026 }), it(3, 'C', { y: 2026 }), it(4, 'D', { y: 2020 })];
  const m = K.montarMenu(b);
  assert.deepEqual(m.filter((x) => x.id.indexOf('ano:') === 0).map((x) => [x.id, x.n]), [['ano:2027', 1], ['ano:2026', 2]]);
  assert.deepEqual(K.itensDoMenu('ano:2026', b).map((x) => x.id), ['2', '3']);
});

test('#186 em abril só aparece o ano atual', () => {
  const b = base(); b.hoje = new Date(2027, 3, 1);
  assert.deepEqual(K.montarMenu(b).filter((x) => x.id.indexOf('ano:') === 0).map((x) => x.id), ['ano:2027']);
});

test('#186 o ano guardado de uma visita antiga não some do menu à toa: "ano:2019" continua sendo um id válido', () => {
  assert.equal(K.idDoMenu('ano:2019'), 'ano:2019');
});

test('#187 Streaming: botão-mãe com os streamings que têm filmes; filhas só com n > 0', () => {
  const b = base();
  b.categorias = b.categorias.concat([{ id: 'dn', name: 'Disney+' }, { id: 'gp', name: 'Globoplay' }]);
  b.itens = b.itens.concat([it(6, 'Mickey', { c: 'dn' })]);
  const m = K.montarMenu(b);
  const mae = m.find((x) => x.id === 'str');
  assert.ok(mae && mae.temFilhas && mae.rotulo === 'Streaming');
  assert.equal(mae.n, 2);                       // Ilha (Netflix) + Mickey (Disney+)
  const filhas = m.filter((x) => x.pai === 'str');
  assert.deepEqual(filhas.map((x) => x.rotulo).sort(), ['Disney+', 'Netflix']);   // Globoplay não tem filme: sem botão
  assert.ok(filhas.every((x) => x.n >= 1 && x.nivel === 1));
  assert.deepEqual(K.itensDoMenu('str', b).map((x) => x.id).sort(), ['3', '6']);
  const disney = filhas.find((x) => x.rotulo === 'Disney+');
  assert.deepEqual(K.itensDoMenu(disney.id, b).map((x) => x.id), ['6']);
});

test('#187 sem nenhum streaming na lista o botão Streaming não existe', () => {
  const b = base(); b.categorias = b.categorias.filter((c) => c.id !== 'nf');
  assert.ok(!K.montarMenu(b).some((x) => x.id === 'str'));
});

test('#187 Gênero mostra os filmes que têm algum gênero (título sem nenhum fica de fora)', () => {
  const b = base(); b.itens = b.itens.concat([it(7, 'Sem gênero', { c: 'zzz' })]);
  const ids = K.itensDoMenu('gen', b).map((x) => x.id);
  assert.ok(ids.indexOf('7') < 0 && ids.indexOf('1') >= 0);
});

test('#187 a ordem do menu: fixos, ano, Todos, Gênero (com filhas), Streaming (com filhas), Adultos', () => {
  const b = base(); b.hoje = new Date(2026, 11, 20);
  b.categorias = b.categorias.concat([{ id: 'ad', name: 'Adultos', adulto: true, pai: null }, { id: 'ad1', name: 'Hot', adulto: true, pai: 'ad' }]);
  b.itens = b.itens.concat([it(9, 'Proibido', { c: 'ad1', adulto: true })]);
  const ids = K.montarMenu(b).filter((x) => !x.nivel).map((x) => x.id);
  assert.deepEqual(ids, ['notas', 'cont', 'lista', 'new', 'ano:2026', 'all', 'gen', 'str', 'adulto']);
});

test('#189 "Mostrar Adultos" desligado: o botão Adultos e as filhas somem do menu', () => {
  const b = base();
  b.categorias = b.categorias.concat([{ id: 'ad', name: 'Adultos', adulto: true, pai: null }, { id: 'ad1', name: 'Hot', adulto: true, pai: 'ad' }]);
  b.itens = b.itens.concat([it(9, 'Proibido', { c: 'ad1', adulto: true })]);
  assert.ok(K.montarMenu(b).some((x) => x.id === 'adulto'));
  b.mostrarAdulto = false;
  const m = K.montarMenu(b);
  assert.ok(!m.some((x) => x.id === 'adulto' || x.adulto));
});

test('#192 o endereço do detalhe com ?genero= abre o botão do gênero (o combo de Gênero saiu)', () => {
  assert.deepEqual(K.pedidoDoEndereco('?c=all&genero=drama'), { cat: 'g:drama', filtros: {} });
  assert.deepEqual(K.pedidoDoEndereco('?c=all&streaming=netflix'), { cat: 'all', filtros: {} });
  assert.deepEqual(K.pedidoDoEndereco('?c=all&ano=2007&nota=8'), { cat: 'all', filtros: { ano: '2007', nota: '8' } });
});

test('#192 os combos da lista são só Ano de lançamento, Nota e País', () => {
  assert.deepEqual(K.CAMPOS_DOS_COMBOS, ['ano', 'nota', 'pais', 'classificacao', 'duracao', 'idioma']);
});

test('#208 Dado fichas do TMDB, quando junto à lista, então só os títulos com ficha ganham país, classificação, duração e idioma', () => {
  const itens = [it(1, 'A'), it(2, 'B'), it(3, 'C')];
  const r = K.comFichasDoTmdb(itens, { 1: { pais: ['Brasil'], classificacao: '14', duracao: 95, idioma: 'pt' }, 2: { pais: [], classificacao: '', duracao: 0, idioma: '' } });
  assert.deepEqual([r[0].cla, r[0].dur, r[0].idi, r[0].pais], ['14', 95, 'pt', ['Brasil']]);
  assert.equal(r[2], itens[2]); // sem ficha: o mesmo objeto, nada muda
  assert.equal(K.comFichasDoTmdb(itens, null), itens);
});

test('#208 Dado títulos com ficha, quando filtro por classificação, duração e idioma, então cada filtro restringe e as opções vêm em ordem útil', () => {
  const itens = K.comFichasDoTmdb([it(1, 'A'), it(2, 'B'), it(3, 'C'), it(4, 'D')], {
    1: { classificacao: '16', duracao: 100, idioma: 'en' }, 2: { classificacao: 'L', duracao: 25, idioma: 'pt' }, 3: { classificacao: '16', duracao: 150, idioma: 'ja' } });
  const o = K.opcoesDosFiltros(itens, {}, []);
  assert.deepEqual(o.classificacao.map((x) => x.rotulo), ['Livre', '16 anos']);
  assert.deepEqual(o.duracao.map((x) => x.rotulo), ['Até 30 min', '60 a 120 min', 'Mais de 120 min']);
  assert.deepEqual(o.idioma.map((x) => x.rotulo), ['Inglês', 'Japonês', 'Português']);
  assert.deepEqual(K.aplicarFiltros(itens, { classificacao: '16' }, []).map((x) => x.id), ['1', '3']);
  assert.deepEqual(K.aplicarFiltros(itens, { classificacao: '16', duracao: 'mais120' }, []).map((x) => x.id), ['3']);
  assert.deepEqual(K.aplicarFiltros(itens, { idioma: 'pt' }, []).map((x) => x.id), ['2']);
  // sem nenhuma ficha, nenhuma opção (o combo some, #209)
  const vazio = K.opcoesDosFiltros([it(1, 'A')], {}, []);
  assert.equal(vazio.classificacao.length + vazio.duracao.length + vazio.idioma.length, 0);
});

// ---- Tela Filmes lenta com lista grande (30/dez/2026) ----
// BDD: Dado uma lista de 43 mil filmes, Quando o menu é montado, Então leva menos de 2 s e as contagens são as mesmas de antes.
test('menu: a contagem rápida dá o mesmo número que contar botão por botão, e é rápida com 43 mil filmes', () => {
  const cats = [{ id: 'drama', name: 'Filmes - Drama' }, { id: 'acao', name: 'Ação' }, { id: 'nf', name: 'Netflix' }, { id: 'marvel', name: 'Marvel' }, { id: 'ad', name: 'Adultos', adulto: true, pai: 'x' }];
  const ids = ['drama', 'acao', 'nf', 'marvel', 'ad'];
  const itens = [];
  for (let i = 0; i < 43000; i++) itens.push({ id: String(i), n: 'Filme ' + i, y: 2025 + (i % 2), r: 5, a: i, c: ids[i % 5], adulto: ids[i % 5] === 'ad' });
  const ctx = { tipo: 'movie', itens, categorias: cats, hoje: new Date(2026, 5, 1), minhaLista: [], historico: [], minhasNotas: [], mostrarAdulto: true };
  const t0 = Date.now();
  const menu = K.montarMenu(ctx);
  assert.ok(Date.now() - t0 < 2000, 'montar o menu levou ' + (Date.now() - t0) + ' ms');
  // cada botão tem de contar exatamente o que a tela mostra ao clicar nele
  menu.forEach((m) => assert.equal(m.n, K.itensDoMenu(m.id, ctx).length, 'contagem do botão ' + m.id));
});

/* ---------- #376: Adultos grande é repartido em faixas do alfabeto (⤷ A–C, D–F...) ---------- */
test('#376 Dado uma categoria adulta enorme, Então o menu ganha faixas A–C, D–F... sem misturar títulos e sem perder nenhum', () => {
  const G = require('../../app/js/categorias.js');
  const nomes = ['Álamo', 'Bela', 'Casa', 'Dado', 'Eva', 'Foco', 'Gol', 'Zebra', '7 Dias', '"Zorro"'];
  const cats = [{ id: '1', name: 'Ação' }, { id: 'x', name: 'Filmes I Adultos +18' }];
  const itens = [it(1, 'Normal', { c: '1' })];
  for (let i = 0; i < 700; i++) itens.push(it('a' + i, nomes[i % nomes.length] + ' ' + i, { c: 'x' }));
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO, nomeAdultoCompleto: true });
  const ctx = { tipo: 'movie', itens: r.itens, categorias: r.categorias, minhaLista: [] };
  const m = K.montarMenu(ctx);
  const sub = m.find((x) => x.pai === 'adulto');
  assert.equal(sub.temFilhas, true);
  const faixas = m.filter((x) => x.pai === sub.id);
  assert.ok(faixas.length >= 4 && faixas.every((f) => f.nivel === 2));
  assert.equal(faixas.reduce((t, f) => t + f.n, 0), 700, 'a soma das faixas é a categoria inteira');
  assert.deepEqual(faixas.map((f) => f.n), faixas.map((f) => K.itensDoMenu(f.id, ctx).length), 'contagem do menu = itens da faixa');
  const ac = K.itensDoMenu(sub.id + '|AC', ctx).map((x) => x.n[0]);
  assert.ok(ac.every((l) => 'ÁBC'.includes(l)), 'A–C só tem A, B, C (com acento também)');
  assert.ok(K.itensDoMenu(sub.id + '|VZ', ctx).every((x) => /^"?Z/.test(x.n)), 'aspas na frente do nome não contam');
  assert.ok(K.itensDoMenu(sub.id + '|09', ctx).every((x) => /^7/.test(x.n)));
});

test('#376 Dado uma categoria adulta pequena, Então não ganha faixas', () => {
  const G = require('../../app/js/categorias.js');
  const cats = [{ id: 'x', name: 'Filmes I Adultos +18' }];
  const itens = [it('a1', 'Bela', { c: 'x' }), it('a2', 'Zeca', { c: 'x' })];
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO, nomeAdultoCompleto: true });
  const m = K.montarMenu({ tipo: 'movie', itens: r.itens, categorias: r.categorias, minhaLista: [] });
  assert.equal(m.filter((x) => x.nivel === 2).length, 0);
});
