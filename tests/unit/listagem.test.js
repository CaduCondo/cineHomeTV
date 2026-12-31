// Testes (escritos ANTES do código — TDD) da lógica das listagens de Filmes/Séries/TV (issue #46).
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../../app/js/listagem.js');

const it = (id, n, extra) => Object.assign({ id: String(id), n: n, y: null, r: null, a: 0, c: '1' }, extra || {});

test('normalizar texto: minúsculas e sem acento', () => {
  assert.equal(L.normalizarTexto('  Ação Épica  '), 'acao epica');
});

test('busca só filtra a partir da terceira letra e procura em qualquer parte do nome', () => {
  const lista = [it(1, 'Amor te amo'), it(2, 'amo esperar'), it(3, 'Amorzinho'), it(4, 'Eu falei amor'), it(5, 'Esse amor verdadeiro'), it(6, 'Guerra')];
  assert.equal(L.filtrarPorBusca(lista, 'am').ativo, false);
  assert.equal(L.filtrarPorBusca(lista, 'am').itens.length, 6);
  const r = L.filtrarPorBusca(lista, 'amo');
  assert.equal(r.ativo, true);
  assert.deepEqual(r.itens.map((x) => x.id), ['1', '2', '3', '4', '5']);
  assert.deepEqual(L.filtrarPorBusca(lista, 'AMOR').itens.map((x) => x.id), ['1', '3', '4', '5']);
  assert.deepEqual(L.filtrarPorBusca(lista, 'ação').itens, []);
});

test('busca ignora acentos', () => {
  assert.equal(L.filtrarPorBusca([it(1, 'Ação Total')], 'acao').itens.length, 1);
});

test('ordenar: A–Z, Z–A, lançamento, nota e recentes', () => {
  const lista = [it(1, 'Bravo', { y: 2020, r: 7, a: 5 }), it(2, 'alfa', { y: 2024, r: 9, a: 1 }), it(3, 'Charlie', { y: null, r: null, a: 9 }), it(4, 'Álamo', { y: 2024, r: 8, a: 3 })];
  const nomes = (c) => L.ordenar(lista, c).map((x) => x.n);
  assert.deepEqual(nomes('az'), ['Álamo', 'alfa', 'Bravo', 'Charlie']);
  assert.deepEqual(nomes('za'), ['Charlie', 'Bravo', 'alfa', 'Álamo']);
  assert.deepEqual(nomes('lancamento'), ['Álamo', 'alfa', 'Bravo', 'Charlie']); // 2024, 2024 (empate: por nome), 2020, sem ano por último
  assert.deepEqual(nomes('nota'), ['alfa', 'Álamo', 'Bravo', 'Charlie']);
  assert.deepEqual(nomes('recentes'), ['Charlie', 'Bravo', 'Álamo', 'alfa']);
});

test('ordenar não altera a lista original', () => {
  const lista = [it(1, 'B'), it(2, 'A')];
  L.ordenar(lista, 'az');
  assert.equal(lista[0].n, 'B');
});

test('limpar o nome da categoria tira o prefixo Filmes/Séries', () => {
  assert.equal(L.limparNomeCategoria('Series - Netflix'), 'Netflix');
  assert.equal(L.limparNomeCategoria('FILMES | Ação'), 'Ação');
  assert.equal(L.limparNomeCategoria('Drama'), 'Drama');
});

test('streamings são reconhecidos pelo nome', () => {
  ['Netflix', 'Series - Disney+', 'Apple TV+', 'AMC+', 'Prime Video', 'HBO Max', 'Max', 'Globoplay', 'Paramount+'].forEach((n) =>
    assert.equal(L.ehStreaming(n), true, n));
  ['Ação', 'Comédia', 'Drama', 'Maximum Fear', 'Lançamentos'].forEach((n) => assert.equal(L.ehStreaming(n), false, n));
});

test('categorias: gêneros A–Z e depois streamings A–Z', () => {
  const cats = [{ id: '1', name: 'Series - Netflix' }, { id: '2', name: 'Drama' }, { id: '3', name: 'Apple TV+' }, { id: '4', name: 'Ação' }, { id: '5', name: 'Comédia' }, { id: '6', name: 'AMC+' }];
  assert.deepEqual(L.ordenarCategorias(cats).map((c) => c.name), ['Ação', 'Comédia', 'Drama', 'AMC+', 'Apple TV+', 'Series - Netflix']);
});

function base() {
  const itens = [];
  for (let i = 0; i < 130; i++) itens.push(it(i, 'Filme ' + i, { y: 2026, a: i, c: '1' }));
  itens.push(it(500, 'Velho', { y: 2025, a: 1, c: '2' }), it(501, 'Velho 2', { y: 2024, a: 2, c: '2' }), it(502, 'Netflix 1', { y: 2023, a: 3, c: '3' }));
  return { itens, categorias: [{ id: '1', name: 'Ação' }, { id: '2', name: 'Drama' }, { id: '3', name: 'Series - Netflix' }, { id: '9', name: 'Vazia' }], favoritos: ['1', '2'], historico: ['7'], anoAtual: 2026 };
}

test('menu: ordem fixa, contagens e limites de 100', () => {
  const m = L.montarMenu(base());
  assert.deepEqual(m.map((x) => x.id), ['cont', 'fav', 'new', 'all', 'ano:2026', 'ano:2025', 'c:1', 'c:2', 'c:3']);
  const n = (id) => m.find((x) => x.id === id).n;
  assert.equal(n('cont'), 1);
  assert.equal(n('fav'), 2);
  assert.equal(n('new'), 100);
  assert.equal(n('all'), 133);
  assert.equal(n('ano:2026'), 100);
  assert.equal(n('ano:2025'), 1);
  assert.equal(n('c:3'), 1);
  assert.equal(m.find((x) => x.id === 'c:3').rotulo, 'Netflix');
});

test('menu sem anos (TV ao Vivo) e categorias vazias não aparecem', () => {
  const m = L.montarMenu(Object.assign(base(), { semAnos: true }));
  assert.ok(!m.some((x) => x.id.indexOf('ano:') === 0));
  assert.ok(!m.some((x) => x.id === 'c:9'));
});

test('itens de cada botão do menu', () => {
  const b = base();
  assert.deepEqual(L.itensDoMenu('fav', b).map((x) => x.id), ['1', '2']);
  assert.deepEqual(L.itensDoMenu('cont', b).map((x) => x.id), ['7']);
  assert.equal(L.itensDoMenu('new', b).length, 100);
  assert.equal(L.itensDoMenu('all', b).length, 133);
  assert.equal(L.itensDoMenu('ano:2026', b).length, 100);
  assert.deepEqual(L.itensDoMenu('c:2', b).map((x) => x.id).sort(), ['500', '501']);
});

test('"Adicionados recentemente" traz os mais novos primeiro', () => {
  const b = base();
  assert.equal(L.itensDoMenu('new', b)[0].a, 129);
});

// ---------- voltar para a lista no mesmo lugar (issue #54) ----------
test('só restaura a lista quando se está VOLTANDO e havia um título aberto, e é recente', () => {
  const salvo = { cat: 'c:1', q: 'cas', ordem: 'za', limit: 120, scroll: 900, pendente: true, em: 1000 };
  const agora = 1000 + 60000;
  assert.deepEqual(L.estadoParaRestaurar(salvo, true, agora), salvo);
  assert.equal(L.estadoParaRestaurar(salvo, false, agora), null);                       // entrou pelo Início: começa do topo
  assert.equal(L.estadoParaRestaurar(Object.assign({}, salvo, { pendente: false }), true, agora), null); // não abriu título
  assert.equal(L.estadoParaRestaurar(salvo, true, 1000 + 2 * 3600 * 1000), null);       // guardado há mais de 30 min
  assert.equal(L.estadoParaRestaurar(null, true, agora), null);
});

test('o limite de itens restaurado cobre a altura da rolagem', () => {
  // 5 colunas, ~300 px por linha: para chegar em 3000 px precisa de pelo menos 50 itens na tela
  assert.ok(L.limiteParaRolagem(3000, 5, 300, 40) >= 50);
  assert.equal(L.limiteParaRolagem(0, 5, 300, 40), 40);
});

/* ---------- TV ao Vivo: Canais vistos recentemente e prévia (issue #61) — escritos ANTES do código ---------- */

test('TV ao Vivo: o primeiro botão do menu é "Canais vistos recentemente", com a contagem', () => {
  const ctx = { itens: [it(1, 'Canal 1'), it(2, 'Canal 2'), it(3, 'Canal 3')], categorias: [], historico: ['3', '1'], aoVivo: true, semAnos: true };
  const m = L.montarMenu(ctx);
  assert.equal(m[0].id, 'cont');
  assert.equal(m[0].rotulo, 'Canais vistos recentemente');
  assert.equal(m[0].n, 2);
});

test('Filmes e Séries continuam com "Continuar assistindo"', () => {
  const m = L.montarMenu({ itens: [it(1, 'A')], categorias: [], historico: [], anoAtual: 2026 });
  assert.equal(m[0].rotulo, 'Continuar assistindo');
});

test('Canais vistos recentemente: do mais recente para o mais antigo, no máximo 20', () => {
  const itens = Array.from({ length: 30 }, (_, i) => it(i, 'Canal ' + i));
  const historico = Array.from({ length: 25 }, (_, i) => String(29 - i)); // 29 é o mais recente
  const r = L.itensDoMenu('cont', { itens, historico, aoVivo: true });
  assert.equal(r.length, L.LIMITE_VISTOS);
  assert.equal(r[0].id, '29');
  assert.equal(r[19].id, '10');
});

test('ordem padrão: Continuar/Canais vistos mantém a ordem do histórico; Recentes por data; o resto A–Z', () => {
  assert.equal(L.ordemPadrao('cont'), 'historico');
  assert.equal(L.ordemPadrao('new'), 'recentes');
  assert.equal(L.ordemPadrao('all'), 'az');
  assert.equal(L.ordemPadrao('c:1'), 'az');
});

test('ordenar por "historico" não mexe na ordem (o mais recente continua primeiro)', () => {
  const lista = [it(1, 'Zeta'), it(2, 'Alfa'), it(3, 'Meio')];
  assert.deepEqual(L.ordenar(lista, 'historico').map((x) => x.n), ['Zeta', 'Alfa', 'Meio']);
});

test('prévia do canal: espera o foco parar um instante antes de carregar o vídeo', () => {
  assert.ok(L.ATRASO_PREVIA_MS >= 300 && L.ATRASO_PREVIA_MS <= 1500);
});

test('TV ao Vivo: canal agrupado aparece em todas as categorias das suas versões (issue #101) e a ordem padrão é a da lista', () => {
  const lista = [it(1, 'B', { c: '1', cs: ['1', '2'] }), it(2, 'A', { c: '2' })];
  assert.deepEqual(L.itensDoMenu('c:2', { itens: lista }).map((x) => x.id), ['1', '2']);
  assert.equal(L.ordemPadrao('all', true), 'lista');
  assert.equal(L.ordemPadrao('all'), 'az');
  assert.deepEqual(L.ordenar(lista, 'lista').map((x) => x.n), ['B', 'A']);
});

/* ---------- issue #116: subcategorias e conteúdo adulto ---------- */
test('menu da TV: mãe seguida das filhas, adulto por último, e Todos sem conteúdo adulto', () => {
  const G = require('../../app/js/categorias.js');
  const r = G.organizar(
    [{ id: '1', name: 'GLOBOS | SUDESTE' }, { id: '2', name: 'GLOBOS | CAPITAIS' }, { id: '3', name: 'XXX | Canal A' }, { id: '4', name: 'Abertos' }, { id: '5', name: 'AREA DO CLIENTE' }],
    [{ id: 'a', n: 'A', c: '1' }, { id: 'b', n: 'B', c: '2' }, { id: 'x', n: 'X', c: '3' }, { id: 'o', n: 'O', c: '4' }, { id: 'z', n: 'Z', c: '5' }],
    { rotuloAdulto: 'Canais Adulto' });
  const ctx = { itens: r.itens, categorias: r.categorias, favoritos: [], historico: [], semAnos: true, aoVivo: true };
  const m = L.montarMenu(ctx);
  const cats = m.slice(4).map((x) => (x.pai ? '  ' : '') + x.rotulo);
  assert.deepEqual(cats, ['Abertos', 'GLOBOS', '  CAPITAIS', '  SUDESTE', 'Canais Adulto', '  Canal A']);
  assert.equal(m.find((x) => x.id === 'all').n, 3); // A, B, O (adulto e área do cliente fora)
  assert.equal(m.find((x) => x.rotulo === 'GLOBOS').n, 2);
  assert.ok(m.find((x) => x.rotulo === 'GLOBOS').temFilhas);
  assert.equal(m.find((x) => x.rotulo === 'Canais Adulto').n, 1);
  assert.ok(!L.itensDoMenu('new', ctx).some((x) => x.adulto));
});

/* ---------- issue #118: TV ao Vivo em árvore ---------- */
function arvoreTV() {
  const G = require('../../app/js/categorias.js');
  const nomes = ['⚡ Band', '⚽ ESPN', '⚡ Globo Sul', 'Noticias', '⏰ Animes', '⏰ Discovery+', '⚡ HBO', '⚽ Disney+', '▶ Alemanha', 'Portugal',
    '✨ BBB', '⛹♂ Canais - NBA League Pass', 'XXX | Brasileirinhas', '⛔ Onlyfans - Privacy Adultos', 'AREA DO CLIENTE'];
  const cats = nomes.map((n, i) => ({ id: String(i), name: n }));
  const itens = nomes.map((n, i) => ({ id: 'k' + i, n: 'Canal ' + i, c: String(i) }));
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO_TV });
  return { itens: r.itens, categorias: r.categorias, favoritos: [], historico: [], aoVivo: true };
}

test('TV ao Vivo: menu em árvore do Cadu — fixos, Todos, 24 Horas, Plataforma de streaming, Outros Países, especiais e Adultos', () => {
  const ctx = arvoreTV();
  const m = L.montarMenuAoVivo(ctx);
  const raiz = m.filter((x) => x.nivel === 0).map((x) => x.rotulo);
  assert.deepEqual(raiz, ['Assistidos recentemente', 'Favoritos', 'Conteúdos em Alta', 'Eventos do Dia', 'Indicações da Semana',
    'Esportes', 'Todos', '24 Horas', 'Plataforma de streaming', 'Outros Países', '⛹ NBA League Pass', '✨ BBB', 'Adultos']);
  const filhas = (id) => m.filter((x) => x.pai === id).map((x) => x.rotulo);
  assert.deepEqual(filhas('all'), ['⚡ Band', '⚡ Globo Sul', 'Noticias']);
  assert.deepEqual(filhas('esportes'), ['⚽ ESPN']);
  assert.deepEqual(filhas('24h'), ['⏰ Animes']);
  assert.deepEqual(filhas('streaming'), ['⏰ Discovery+', '⚡ HBO', '⚽ Disney+']);
  assert.deepEqual(filhas('paises'), ['▶ Alemanha', 'Portugal']);
  assert.deepEqual(filhas('c:adulto'), ['⛔ Brasileirinhas', '⛔ Onlyfans - Privacy']);
  const n = (id) => m.find((x) => x.id === id).n;
  assert.equal(n('all'), 12);          // todos menos os 2 adultos e a área do cliente
  assert.equal(n('streaming'), 3);
  assert.equal(n('c:adulto'), 2);
  assert.equal(m.find((x) => x.id === 'c:adulto').chave, 'adulto');
  assert.equal(n('alta'), 0);
  assert.ok(m.find((x) => x.id === 'alta').semFonte);
});

test('TV ao Vivo: as filhas só aparecem com a mãe aberta (a árvore abre onde a pessoa está)', () => {
  const ctx = arvoreTV();
  const m = L.montarMenuAoVivo(ctx);
  const v = (ativo) => L.visiveisNoMenu(m, ativo).map((x) => x.id);
  assert.ok(!v('fav').includes('c:0'));
  assert.ok(v('all').includes('c:0'));
  assert.ok(v('c:0').includes('c:2'), 'escolher uma filha mantém as irmãs à vista');
  assert.ok(!v('c:0').includes('c:4'), 'outro grupo continua fechado');
  assert.equal(L.visiveisNoMenu(m, 'fav', 'x').length, m.length);
});

test('TV ao Vivo: nomes reais "⏰ 24 Horas - Animes" viram 24 Horas › ⏰ Animes (sem "24 Horas" duas vezes); streaming vai para Plataforma', () => {
  const G = require('../../app/js/categorias.js');
  const nomes = ['⏰ 24 Horas - Animes', '⏰ 24 Horas - Bíblicos', '⏰ 24 Horas - Discovery+', '⚡ Band'];
  const cats = nomes.map((n, i) => ({ id: String(i), name: n }));
  const itens = nomes.map((n, i) => ({ id: 'k' + i, n: 'Canal ' + i, c: String(i) }));
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO_TV });
  const ctx = { itens: r.itens, categorias: r.categorias, favoritos: [], historico: [] };
  const m = L.montarMenuAoVivo(ctx);
  const filhas = (id) => m.filter((x) => x.pai === id).map((x) => x.rotulo);
  assert.deepEqual(filhas('24h'), ['⏰ Animes', '⏰ Bíblicos']);
  assert.deepEqual(filhas('streaming'), ['⏰ Discovery+']);
  assert.ok(!m.some((x) => x.rotulo === '24 Horas' && x.pai), '24 Horas não aparece dentro de 24 Horas');
  assert.equal(m.find((x) => x.id === '24h').n, 2);
  assert.equal(m.find((x) => x.id === 'streaming').n, 1);
});

test('TV ao Vivo (15/dez): "⚽ Canais - X" vai para o grupo Esportes (em cima de Todos); "⚡ Canais - X" e "▶ Canais - X" perdem o trecho repetido', () => {
  const G = require('../../app/js/categorias.js');
  const nomes = ['⚡ Canais - 4K', '⚡ Canais - Band', '⚽ Canais - ESPN', '⚽ Canais - Premiere', '▶ Canais - Alemanha', '▶ Canais - Portugal', '⏰ 24 Horas - Animes', '⛔ Canais - Sexy Hot'];
  const cats = nomes.map((n, i) => ({ id: String(i), name: n }));
  const itens = nomes.map((n, i) => ({ id: 'k' + i, n: 'Canal ' + i, c: String(i) }));
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO_TV });
  const m = L.montarMenuAoVivo({ itens: r.itens, categorias: r.categorias, favoritos: [], historico: [] });
  const filhas = (id) => m.filter((x) => x.pai === id).map((x) => x.rotulo);
  assert.deepEqual(filhas('esportes'), ['⚽ ESPN', '⚽ Premiere']);
  assert.deepEqual(filhas('all'), ['⚡ 4K', '⚡ Band']);
  assert.deepEqual(filhas('paises'), ['▶ Alemanha', '▶ Portugal']);
  const ordem = m.filter((x) => x.nivel === 0).map((x) => x.id);
  assert.ok(ordem.indexOf('esportes') < ordem.indexOf('all'), 'Esportes fica antes de Todos');
  assert.ok(!m.some((x) => /Canais - /i.test(x.rotulo)), 'nenhum botão com "Canais - " repetido');
  assert.ok(m.find((x) => x.chave === 'adulto'), 'o canal ⛔ foi para Adultos');
});

test('TV ao Vivo: "JOGOS DO DIA - FUTEBOL" (sem símbolo) também é Esportes', () => {
  const G = require('../../app/js/categorias.js');
  const nomes = ['JOGOS DO DIA - FUTEBOL', 'JOGOS DO DIA - NBA', 'GLOBOS | CAPITAIS'];
  const cats = nomes.map((n, i) => ({ id: String(i), name: n }));
  const itens = nomes.map((n, i) => ({ id: 'k' + i, n: 'Canal ' + i, c: String(i) }));
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO_TV });
  const m = L.montarMenuAoVivo({ itens: r.itens, categorias: r.categorias, favoritos: [], historico: [] });
  assert.equal(m.filter((x) => x.pai === 'esportes').length >= 2, true);
});

test('Canal Adulto nunca entra em Assistidos recentemente', () => {
  const G = require('../../app/js/categorias.js');
  const cats = [{ id: '1', name: 'XXX | Canais' }, { id: '2', name: 'Band' }];
  const itens = [{ id: 'a', n: 'Canal X', c: '1' }, { id: 'b', n: 'Band', c: '2' }];
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO_TV });
  const adulto = r.itens.find((x) => x.id === 'a'), normal = r.itens.find((x) => x.id === 'b');
  assert.equal(G.itemEhAdulto(adulto), true);
  assert.equal(G.itemEhAdulto(normal), false);
  const m = L.montarMenuAoVivo({ itens: r.itens, categorias: r.categorias, favoritos: [], historico: ['a', 'b'], aoVivo: true });
  assert.equal(m.find((x) => x.id === 'cont').n, 1);
});

test('TV ao Vivo (#124): streaming na ordem do pedido, NBA antes de A Fazenda/BBB/UFC e Jogos do Dia por último em Esportes', () => {
  const G = require('../../app/js/categorias.js');
  const nomes = ['Prime Video', 'Paramount+', 'Hbo Max', 'Disney+', 'Telecine', 'HBO', 'Discovery+',
    '⚽ Jogos Do Dia', '⚽ SporTV', '⚽ Caze TV', '✨ UFC Fight Pass', '✨ BBB', '✨ A Fazenda', '⛹♂ Canais - NBA League Pass'];
  const cats = nomes.map((n, i) => ({ id: String(i), name: n }));
  const itens = nomes.map((n, i) => ({ id: 'k' + i, n: 'Canal ' + i, c: String(i) }));
  const r = G.organizar(cats, itens, { rotuloAdulto: G.ROTULO_ADULTO_TV });
  const m = L.montarMenuAoVivo({ itens: r.itens, categorias: r.categorias, favoritos: [], historico: [], aoVivo: true });
  const filhas = (id) => m.filter((x) => x.pai === id).map((x) => x.rotulo);
  assert.deepEqual(filhas('streaming'), ['Discovery+', 'HBO', 'Telecine', 'Disney+', 'Hbo Max', 'Paramount+', 'Prime Video']);
  assert.deepEqual(filhas('esportes'), ['⚽ Caze TV', '⚽ SporTV', '⚽ Jogos Do Dia']);
  const raiz = m.filter((x) => x.nivel === 0).map((x) => x.rotulo).slice(-4);
  assert.deepEqual(raiz, ['⛹ NBA League Pass', '✨ A Fazenda', '✨ BBB', '✨ UFC Fight Pass']);
});

test('TV ao Vivo (#126): Eventos do Dia = canais de "Jogos do dia"; Em Alta = nomes do servidor; adulto nunca', () => {
  const canais = [{ id: 'a', n: 'Premiere 1', c: '1' }, { id: 'b', n: 'Globo', c: '2' }, { id: 'c', n: 'Noite', c: '1', adulto: true }];
  const cats = [{ id: '1', name: 'Jogos do Dia' }, { id: '2', name: 'Abertos' }];
  assert.deepEqual(L.fontesDaTV(canais, cats, null), { eventos: ['a'] });                 // sem servidor: sem "alta"
  const f = L.fontesDaTV(canais, cats, ['Globo', 'Noite', 'Canal que não existe']);
  assert.deepEqual(f.alta, ['b']);
});

test('TV ao Vivo (#126): Indicações da Semana = canais que o administrador escolheu (por nome), sem adulto', () => {
  const canais = [{ id: 'a', n: 'Globo', c: '1' }, { id: 'n', n: 'Noite', c: '1', adulto: true }];
  const f = L.fontesDaTV(canais, [], null, ['GLOBO', 'Noite', 'Outro']);
  assert.deepEqual(f.indica, ['a']);
  assert.equal(L.fontesDaTV(canais, [], null, null).indica, undefined);
});

// ---- #184: busca de categoria na coluna da esquerda ----
test('#184 buscar por categoria: só filtra a partir de 3 letras e ignora acento e maiúscula', () => {
  const menu = [
    { id: 'cont', rotulo: 'Continuar assistindo', n: 0 }, { id: 'gen', rotulo: 'Gênero', n: 9, temFilhas: true },
    { id: 'g:acao', rotulo: 'Ação', pai: 'gen', nivel: 1 }, { id: 'g:comedia', rotulo: 'Comédia', pai: 'gen', nivel: 1 },
    { id: 'o:marvel', rotulo: 'Marvel', pai: 'g:outros', nivel: 2 }
  ];
  assert.equal(L.filtrarMenuPorTexto(menu, 'ac').length, menu.length);          // menos de 3 letras: menu inteiro
  assert.deepEqual(L.filtrarMenuPorTexto(menu, 'ACA').map((m) => m.id), ['g:acao']);   // sem acento e em maiúscula acha "Ação"
  assert.deepEqual(L.filtrarMenuPorTexto(menu, 'açã').map((m) => m.id), ['g:acao']);
  assert.deepEqual(L.filtrarMenuPorTexto(menu, 'com').map((m) => m.id), ['g:comedia']);
  assert.deepEqual(L.filtrarMenuPorTexto(menu, 'zzz'), []);
});

test('A busca ainda acha o título pelo nome original (4K, [L]) mesmo com o nome mostrado limpo', () => {
  const L = require('../../app/js/listagem.js');
  const itens = [{ id: '1', n: 'Morro Teste', nb: 'Morro Teste Morro Teste 4K [HDR] - 2026' }, { id: '2', n: 'Outro' }];
  assert.deepEqual(L.filtrarPorBusca(itens, 'Morro Teste 4K').itens.map(x => x.id), ['1']);
});
