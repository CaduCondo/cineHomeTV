// Testes (escritos ANTES do código — TDD) da tela do filme/série e da página do ator (pedido do Cadu, 14/dez/2026).
// Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Tela do filme e da série (refeita)".
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../../app/js/regras-detalhe.js');
const K = require('../../app/js/regras-catalogo.js');

/* ---------- data DD/MM/AAAA ---------- */
test('data de lançamento sempre no formato DD/MM/AAAA, venha como vier do provedor', () => {
  assert.equal(D.dataBR('2007-10-05'), '05/10/2007');
  assert.equal(D.dataBR('2007-10-05 00:00:00'), '05/10/2007');
  assert.equal(D.dataBR('5/10/2007'), '05/10/2007');
  assert.equal(D.dataBR('2007'), ''); // só o ano: a tela mostra o ano
  assert.equal(D.dataBR(''), '');
  assert.equal(D.dataBR('0000-00-00'), '');
  assert.equal(D.dataBR('lixo'), '');
});

test('ano da data (o botão da data filtra por esse ano)', () => {
  assert.equal(D.anoDe('2007-10-05'), 2007);
  assert.equal(D.anoDe('05/10/2007'), 2007);
  assert.equal(D.anoDe('2007'), 2007);
  assert.equal(D.anoDe(''), null);
});

/* ---------- ano, nota e gênero levam à listagem filtrada ---------- */
test('ano e data abrem Todos com o filtro Ano de lançamento', () => {
  assert.equal(D.linkDoAno('movie', 2007), 'filmes.html?c=all&ano=2007');
  assert.equal(D.linkDoAno('series', '2019'), 'series.html?c=all&ano=2019');
  assert.equal(D.linkDoAno('movie', null), '');
});

test('nota abre Todos com o filtro Nota "a partir de" a parte inteira (6,50 → 6,00 ou mais)', () => {
  assert.equal(D.linkDaNota('movie', 6.5), 'filmes.html?c=all&nota=6');
  assert.equal(D.linkDaNota('series', 9.99), 'series.html?c=all&nota=9');
  assert.equal(D.linkDaNota('movie', 0.4), 'filmes.html?c=all&nota=0');
  assert.equal(D.linkDaNota('movie', null), '');
});

test('gênero abre a listagem com a categoria do gênero já escolhida no menu', () => {
  assert.equal(D.linkDoGenero('movie', 'Terror'), 'filmes.html?c=g%3Aterror');
  assert.equal(D.linkDoGenero('movie', 'Mistério'), 'filmes.html?c=g%3Aterror'); // Terror/Suspense
  assert.equal(D.linkDoGenero('series', 'Comédia'), 'series.html?c=g%3Acomedia');
  assert.equal(D.linkDoGenero('movie', 'Crime'), 'filmes.html?c=g%3Aterror'); // policial fica em Terror/Suspense
  assert.equal(D.linkDoGenero('movie', 'Ficção científica'), 'filmes.html?c=g%3Aficcao');
  assert.equal(D.linkDoGenero('movie', 'Xyz'), ''); // gênero que não existe no menu: chip sem link
});

test('a listagem entende o endereço que o detalhe montou (categoria + filtros)', () => {
  assert.deepEqual(K.pedidoDoEndereco('?c=all&ano=2007'), { cat: 'all', filtros: { ano: '2007' } });
  assert.deepEqual(K.pedidoDoEndereco('?c=all&nota=6'), { cat: 'all', filtros: { nota: '6' } });
  assert.deepEqual(K.pedidoDoEndereco('?c=g%3Aterror'), { cat: 'g:terror', filtros: {} });
  assert.equal(K.pedidoDoEndereco(''), null);
  assert.equal(K.pedidoDoEndereco('?x=1'), null);
});

test('combo Nota mostra a opção pedida pelo link mesmo fora das faixas 9 a 5 (ex.: 3,00 ou mais)', () => {
  const itens = [{ id: '1', n: 'A', r: 3.4, c: 'x' }, { id: '2', n: 'B', r: 8, c: 'x' }];
  const op = K.opcoesDosFiltros(itens, { nota: '3' }, []);
  assert.ok(op.nota.some((o) => o.valor === '3' && o.rotulo === '3,00 ou mais' && o.n === 2));
});

/* ---------- Você também pode gostar: mesmo tipo e mesmo gênero ---------- */
test('"Você também pode gostar": só títulos do mesmo gênero, os que mais combinam primeiro, sem o próprio título', () => {
  const cats = [{ id: 't', name: 'Terror' }, { id: 'c', name: 'Comédia' }, { id: 'a', name: 'Ação' }];
  const lista = [
    { id: '1', n: 'Aberto', c: 't', g: 'Terror, Mistério', p: 'x.jpg' },
    { id: '2', n: 'Riso', c: 'c', p: 'x.jpg' },
    { id: '3', n: 'Medo', c: 't', p: 'x.jpg', r: 7 },
    { id: '4', n: 'Susto sem capa', c: 't' },
    { id: '5', n: 'Pancada de medo', c: 'a', g: 'Ação, Terror', p: 'x.jpg', r: 9 },
    { id: '6', n: 'Adulto', c: 't', adulto: true, p: 'x.jpg' }
  ];
  const r = K.vocePodeGostar(lista, lista[0], cats).map((x) => x.id);
  assert.deepEqual(r, ['5', '3', '4']); // nota maior primeiro entre os com capa; sem capa no fim; sem adulto, sem comédia
});

test('"Você também pode gostar" sem gênero conhecido: cai nos títulos da mesma categoria', () => {
  const lista = [{ id: '1', n: 'A', c: 'z' }, { id: '2', n: 'B', c: 'z', p: 'p' }, { id: '3', n: 'C', c: 'y' }];
  assert.deepEqual(K.vocePodeGostar(lista, lista[0], [{ id: 'z', name: 'Coisas' }]).map((x) => x.id), ['2']);
  assert.deepEqual(K.vocePodeGostar(lista, null, []), []);
});

/* ---------- página do ator ---------- */
test('escolhe na busca do Wikidata a pessoa que é do cinema (não o homônimo jogador de futebol)', () => {
  const cand = [
    { id: 'Q1', label: 'Ben Messmer', description: 'jogador de futebol' },
    { id: 'Q2', label: 'Ben Messmer', description: 'American actor' },
    { id: 'Q3', label: 'Ben Messmer', description: 'ator' }
  ];
  assert.equal(D.escolherPessoa(cand, 'Ben Messmer').id, 'Q2');
  assert.equal(D.escolherPessoa([{ id: 'Q9', label: 'Outro Nome', description: 'actor' }], 'Ben Messmer'), null); // nome diferente
  assert.equal(D.escolherPessoa([], 'X'), null);
});

test('foto do ator vem do Wikimedia Commons em tamanho pequeno', () => {
  assert.equal(D.urlDaFoto('Ben Messmer 2019.jpg', 300), 'https://commons.wikimedia.org/wiki/Special:FilePath/Ben%20Messmer%202019.jpg?width=300');
  assert.equal(D.urlDaFoto('', 300), '');
});

test('"Filmes que <ator> participou": títulos da lista com o ator no elenco ou na filmografia (mesmo nome e ano)', () => {
  const itens = [
    { id: '1', n: 'As Fitas de Poughkeepsie', y: 2007 },
    { id: '2', n: 'Outro Filme', y: 2010, cast: 'Fulano, Ben Messmer' },
    { id: '3', n: 'Sem Ele', y: 2011, cast: 'Fulano' },
    { id: '4', n: 'Homônimo (2020)', y: 2020 },
    { id: '5', n: 'Homônimo', y: 1990 }
  ];
  const infos = { 3: 'Ciclano' };
  const filmografia = [{ titulo: 'As Fitas de Poughkeepsie', ano: 2007 }, { titulo: 'Homônimo', ano: 2020 }];
  const r = D.filmesDoAtor('ben messmer', itens, { infos: infos, filmografia: filmografia }).map((x) => x.id);
  assert.deepEqual(r, ['1', '2', '4']);
});

test('nome do ator no elenco vale sem acento e sem diferença de maiúsculas', () => {
  assert.equal(D.temNoElenco('Fulano, JOSÉ Wilker', 'Jose Wilker'), true);
  assert.equal(D.temNoElenco('Fulano, José Wilker Filho', 'José Wilker'), false);
  assert.equal(D.temNoElenco('', 'José'), false);
});

// ---------------------------------------------------------------------------------------------
// Rodada de 20/dez/2026 (#193 fundo promocional, #194 colunas da série, #195 cliques na prévia)
// ---------------------------------------------------------------------------------------------
const D2 = require('../../app/js/regras-detalhe.js');

test('#193 fundo promocional: a foto do TMDB vem primeiro; depois a do provedor; sem nenhuma, vazio (fundo padrão)', () => {
  assert.equal(D2.fundoPromocional({ backdrop: 'https://p.exemplo/fundo.jpg' }, { fundo: 'https://image.tmdb.org/t/p/w1280/abc.jpg' }), 'https://image.tmdb.org/t/p/w1280/abc.jpg');
  assert.equal(D2.fundoPromocional({ backdrop: 'https://p.exemplo/fundo.jpg' }, null), 'https://p.exemplo/fundo.jpg');
  assert.equal(D2.fundoPromocional({}, {}), '');
  assert.equal(D2.fundoPromocional(null, null), '');
});

test('#193 fundo promocional: só aceita endereço http(s) (nada de javascript: nem data:)', () => {
  assert.equal(D2.fundoPromocional({ backdrop: 'javascript:alert(1)' }, null), '');
  assert.equal(D2.fundoPromocional({ backdrop: 'data:text/html,x' }, { fundo: '' }), '');
  assert.equal(D2.fundoPromocional({ backdrop: 'http://p.exemplo/a.jpg' }, null), 'http://p.exemplo/a.jpg');
});

test('#193/#255 colunas: filme e série = texto + vídeo (sem foto lateral)', () => {
  assert.deepEqual(D2.colunasDoDetalhe('movie'), ['texto', 'previa']);
  assert.deepEqual(D2.colunasDoDetalhe('series'), ['texto', 'previa']);
});

test('#253 data do título: provedor primeiro, depois TMDB, sem data completa → vazio', () => {
  assert.equal(D2.dataDoTitulo({ date: '2007-10-05' }, {}, { dataLancamento: '01/01/2000' }), '05/10/2007');
  assert.equal(D2.dataDoTitulo({}, {}, { dataLancamento: '01/02/2000' }), '01/02/2000');
  assert.equal(D2.dataDoTitulo({ date: '2007' }, { date: '' }, null), '');
});

test('#286 data do título: a data da lista do provedor (campo d) é a última reserva, depois do detalhe e do TMDB', () => {
  assert.equal(D2.dataDoTitulo({}, { d: '2010-07-16', y: 2010 }, null), '16/07/2010');
  assert.equal(D2.dataDoTitulo({ date: '2007-10-05' }, { d: '2010-07-16' }, null), '05/10/2007'); // o detalhe do provedor é mais completo
  assert.equal(D2.dataDoTitulo({}, { d: '2010-07-16' }, { dataLancamento: '01/02/2000' }), '01/02/2000'); // o TMDB vem antes da lista
  assert.equal(D2.dataDoTitulo({}, { d: '2010' }, { dataLancamento: '01/02/2000' }), '01/02/2000');
  assert.equal(D2.dataDoTitulo({}, { d: '2010' }, null), '');
});

test('#254 data de cada temporada: TMDB; sem ele, o episódio mais antigo; data do episódio em DD/MM/AAAA', () => {
  const tmdb = { temporadas: [{ numero: 1, data: '10/03/2022' }, { numero: 2, data: '01/08/2023' }] };
  assert.equal(D2.dataDaTemporada('2', tmdb, []), '01/08/2023');
  assert.equal(D2.dataDaTemporada('02', tmdb, []), '01/08/2023');
  assert.equal(D2.dataDaTemporada('3', tmdb, [{ date: '2024-05-09' }, { date: '2024-04-30' }]), '30/04/2024');
  assert.equal(D2.dataDaTemporada('3', null, [{ date: '' }]), '');
  assert.equal(D2.dataDoEpisodio({ date: '2022-03-10' }), '10/03/2022');
  assert.equal(D2.dataDoEpisodio({}), '');
});

test('#195 clique na prévia: parada → toca; tocando → tela cheia', () => {
  assert.equal(D2.acaoDoCliqueNaPrevia({ tocando: false, agora: 10000, ultimoCliqueEm: 0 }), 'tocar');
  assert.equal(D2.acaoDoCliqueNaPrevia({ tocando: true, agora: 20000, ultimoCliqueEm: 10000 }), 'telaCheia');
});

test('#195 dois cliques rápidos seguidos vão direto para a tela cheia, mesmo com a prévia parada', () => {
  assert.equal(D2.acaoDoCliqueNaPrevia({ tocando: false, agora: 10300, ultimoCliqueEm: 10000 }), 'telaCheia');
  assert.equal(D2.acaoDoCliqueNaPrevia({ tocando: false, agora: 10000 + D2.DUPLO_CLIQUE_MS, ultimoCliqueEm: 10000 }), 'telaCheia');
  assert.equal(D2.acaoDoCliqueNaPrevia({ tocando: false, agora: 10000 + D2.DUPLO_CLIQUE_MS + 1, ultimoCliqueEm: 10000 }), 'tocar');
});

test('#195 OK do controle remoto segue a mesma regra: OK toca, OK de novo abre em tela cheia', () => {
  let ultimo = 0, tocando = false;
  const ok = (agora) => { const a = D2.acaoDoCliqueNaPrevia({ tocando, agora, ultimoCliqueEm: ultimo }); ultimo = agora; if (a === 'tocar') tocando = true; return a; };
  assert.equal(ok(5000), 'tocar');
  assert.equal(ok(15000), 'telaCheia');
});

/* ---------------- página do ator: papel, nota, data e ficha (TMDB + Wikidata) ---------------- */
test('Dado a filmografia do TMDB, quando procuro um título da lista, então acho papel, nota e data (nome ou nome original, mesmo ano)', () => {
  const D = require('../../app/js/regras-detalhe.js');
  const filmog = [{ titulo: 'Vingadores', original: 'The Avengers', ano: 2012, papel: 'Viúva Negra', nota: 7.7, data: '25/04/2012' }];
  assert.deepEqual(D.dadosDaObra(filmog, { n: 'The Avengers [4K]', y: 2012 }), { papel: 'Viúva Negra', nota: 7.7, data: '25/04/2012' });
  assert.deepEqual(D.dadosDaObra(filmog, { n: 'Vingadores', y: 1999 }), {}); // homônimo de outro ano não serve
  assert.deepEqual(D.dadosDaObra(filmog, { n: 'Outro filme', y: 2012 }), {});
  assert.deepEqual(D.dadosDaObra(null, { n: 'x' }), {});
});

test('Dado TMDB e Wikidata, quando junto a ficha, então o TMDB vale primeiro e o Wikidata completa nacionalidade e foto', () => {
  const D = require('../../app/js/regras-detalhe.js');
  const f = D.fichaDoAtor({ foto: 'tmdb.jpg', nascimento: '22/11/1984', local: 'Nova York, EUA', bio: 'Bio TMDB' }, { foto: 'wd.jpg', nacionalidade: 'Estados Unidos', nascimento: '01/01/1900', link: 'https://w' });
  assert.equal(f.foto, 'tmdb.jpg'); assert.equal(f.nascimento, '22/11/1984'); assert.equal(f.local, 'Nova York, EUA');
  assert.equal(f.nacionalidade, 'Estados Unidos'); assert.equal(f.bio, 'Bio TMDB'); assert.equal(f.link, 'https://w');
  assert.equal(D.fichaDoAtor(null, { foto: 'wd.jpg' }).foto, 'wd.jpg');
  assert.equal(D.fichaDoAtor(null, null), null);
});

test('Dado filmografia do TMDB, quando procuro filmes do ator, então ela também casa títulos (como a do Wikidata)', () => {
  const D = require('../../app/js/regras-detalhe.js');
  const itens = [{ id: '1', n: 'Filme A', y: 2020 }, { id: '2', n: 'Filme B', y: 2019 }];
  const r = D.filmesDoAtor('Ana', itens, { filmografia: [{ titulo: 'Filme A', ano: 2020 }] });
  assert.deepEqual(r.map((x) => x.id), ['1']);
});

/* ---------- país e streaming levam à listagem filtrada (#401, #403) ---------- */
test('país de origem abre Todos com o filtro País (nome sem acento e minúsculo)', () => {
  assert.equal(D.linkDoPais('movie', 'Brasil'), 'filmes.html?c=all&pais=brasil');
  assert.equal(D.linkDoPais('series', 'Estados Unidos'), 'series.html?c=all&pais=estados%20unidos');
  assert.equal(D.linkDoPais('movie', ''), '');
});

test('logo do streaming abre a listagem com o botão da plataforma; plataforma que a lista não tem fica sem link', () => {
  const itens = [{ id: '1', c: '62', n: 'Filme A' }];
  const cats = [{ id: '62', name: 'Netflix' }];
  const link = D.linkDoStreaming('movie', 'Netflix', itens, cats);
  assert.ok(/^filmes\.html\?c=s%3A/.test(link), link);
  assert.equal(D.linkDoStreaming('movie', 'Disney Plus', itens, cats), '');
});
