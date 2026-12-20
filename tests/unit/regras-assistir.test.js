// Testes (escritos ANTES do código — TDD) das regras de busca, qualidade e "continuar assistindo" (issue #119).
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../../app/js/regras-assistir.js');

/* ---------- teclado na tela só na TV ---------- */
test('aparelho de TV: reconhece navegadores de TV pelo nome (Tizen, webOS, Android TV, Fire TV, Roku...)', () => {
  const tvs = [
    'Mozilla/5.0 (SMART-TV; Linux; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/4.0 Chrome/76 TV Safari/537.36',
    'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79 Safari/537.36 WebAppManager',
    'Mozilla/5.0 (Linux; Android 11; AFTKA Build/RS8101) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/98 Mobile Safari/537.36', // Fire TV
    'Mozilla/5.0 (Linux; Android 12; BRAVIA 4K VH2 Build/STT1) AppleWebKit/537.36 Chrome/108 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 10; Android TV; MiBOX4) AppleWebKit/537.36 Chrome/96 Safari/537.36',
    'Roku/DVP-9.10 (519.10E04111A)'
  ];
  tvs.forEach((ua) => assert.equal(A.ehTv({ ua: ua }), true, ua));
});

test('aparelho de TV: celular, tablet e computador não são TV', () => {
  const outros = [
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36',
    'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
  ];
  outros.forEach((ua) => assert.equal(A.ehTv({ ua: ua }), false, ua));
});

test('aparelho de TV: sem mouse nem toque (só controle remoto) conta como TV', () => {
  assert.equal(A.ehTv({ ua: 'Mozilla/5.0 (Linux; Android 9; X96) Chrome/90', semPonteiro: true }), true);
});

test('aparelho de TV: a escolha em Configurações vence a detecção (Sempre / Nunca)', () => {
  const pc = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120';
  assert.equal(A.ehTv({ ua: pc, preferencia: 'sempre' }), true);
  assert.equal(A.ehTv({ ua: 'Mozilla/5.0 (SMART-TV; Tizen 6.0)', preferencia: 'nunca' }), false);
  assert.equal(A.ehTv({ ua: pc, preferencia: 'auto' }), false);
});

/* ---------- qualidade da imagem ---------- */
const vs = [
  { id: '4', qualidade: '4K', nivel: 4 }, { id: '3', qualidade: 'FHD', nivel: 3 },
  { id: '2', qualidade: 'HD', nivel: 2 }, { id: '1', qualidade: 'SD', nivel: 1 }
];

test('qualidade: as opções de Configurações começam por Automática', () => {
  assert.deepEqual(A.OPCOES_QUALIDADE.map((o) => o.id), ['auto', '4K', 'FHD', 'HD', 'SD']);
});

test('qualidade automática: melhor que a internet aguenta (mesma regra do ao vivo)', () => {
  assert.equal(A.escolherVersao(vs, 'auto', 0).id, '4');      // sem medida: a melhor
  assert.equal(A.escolherVersao(vs, 'auto', 5000).id, '2');   // 5 Mbit/s: HD
  assert.equal(A.escolherVersao(vs, undefined, 0).id, '4');   // sem escolha = automática
});

test('qualidade fixa: a escolhida; se não tem, a melhor abaixo dela; se só tem acima, a mais leve', () => {
  assert.equal(A.escolherVersao(vs, 'HD', 100000).id, '2');
  assert.equal(A.escolherVersao([vs[0], vs[1], vs[3]], 'HD', 0).id, '1');      // sem HD: SD
  assert.equal(A.escolherVersao([vs[0], vs[1]], 'SD', 0).id, '3');            // só 4K e FHD: a mais leve
  assert.equal(A.escolherVersao([{ id: '9', qualidade: '', nivel: 0 }], 'FHD', 0).id, '9'); // sem qualidade no nome
});

test('qualidade: só a Automática desce sozinha quando trava', () => {
  assert.equal(A.desceSozinha('auto'), true);
  assert.equal(A.desceSozinha(undefined), true);
  assert.equal(A.desceSozinha('HD'), false);
});

test('filme em várias versões: junta as que só mudam a qualidade no nome (e o ano, quando tem)', () => {
  const filmes = [
    { id: '10', n: 'Vingadores 4K', y: 2012, e: 'mkv' }, { id: '11', n: 'Vingadores', y: 2012, e: 'mp4' },
    { id: '12', n: 'Vingadores [HD]', y: 2012 }, { id: '13', n: 'Vingadores', y: 1998 }, { id: '14', n: 'Outro filme' }
  ];
  const v = A.versoesDoFilme(filmes, filmes[1]);
  assert.deepEqual(v.map((x) => x.id), ['10', '12', '11']); // 4K, HD e o sem qualidade (tratado como padrão, no fim)
  assert.equal(v[0].e, 'mkv');
  assert.deepEqual(A.versoesDoFilme(filmes, filmes[4]), []); // uma versão só: nada para trocar
});

/* ---------- voltar para onde estava ---------- */
test('lista de canais: abre no grupo de onde o canal foi assistido (Favoritos, não o grupo do canal)', () => {
  const contem = (cat) => ['fav', 'c:sul'].indexOf(cat) >= 0;
  const base = { atual: 'globo', menuIds: ['all', 'fav', 'c:sul', 'c:esportes'], contem: contem, catDoCanal: 'c:sul', salva: 'c:esportes', noPlayer: true };
  assert.equal(A.categoriaInicialTv(Object.assign({ origem: { canal: 'globo', cat: 'fav' } }, base)), 'fav');
  // origem de outro canal (trocou pelo ← →): usa a guardada se tem o canal; senão a do canal
  assert.equal(A.categoriaInicialTv(Object.assign({ origem: { canal: 'sbt', cat: 'fav' } }, base)), 'c:sul');
  // a categoria de origem sumiu do menu (ex.: tirou dos favoritos): cai na do canal
  assert.equal(A.categoriaInicialTv(Object.assign({}, base, { origem: { canal: 'globo', cat: 'fav' }, contem: (c) => c === 'c:sul' })), 'c:sul');
});

test('lista de canais fora do player: abre na última categoria; sem nada guardado, Todos', () => {
  assert.equal(A.categoriaInicialTv({ menuIds: ['all', 'fav'], salva: 'fav', contem: () => true, noPlayer: false }), 'fav');
  assert.equal(A.categoriaInicialTv({ menuIds: ['all'], salva: 'x', contem: () => true, noPlayer: false }), 'all');
});

test('voltar para Filmes/Séries: restaura pelo botão Voltar do navegador ou vindo do detalhe/player', () => {
  assert.equal(A.voltouParaLista('back_forward', ''), true);
  assert.equal(A.voltouParaLista('navigate', 'http://localhost:8080/detalhe.html?t=movie&id=1'), true);
  assert.equal(A.voltouParaLista('navigate', 'http://localhost:8080/player.html?t=movie'), true);
  assert.equal(A.voltouParaLista('navigate', 'http://localhost:8080/home.html'), false);
  assert.equal(A.voltouParaLista('reload', ''), false);
});

/* ---------- continuar assistindo ---------- */
const hist = [ // como CL.history(): mais recente primeiro
  { key: 'series:7:72', t: 'series', id: '7', pos: 300, dur: 1200, ep: { s: '2', n: 3, eid: '72' }, at: 30 },
  { key: 'movie:5', t: 'movie', id: '5', pos: 3000, dur: 6000, at: 20 },
  { key: 'series:7:71', t: 'series', id: '7', pos: 1190, dur: 1200, ep: { s: '1', n: 1, eid: '71' }, at: 10 },
  { key: 'live:9', t: 'live', id: '9', at: 5 }
];

test('progresso: filme pelo minuto guardado; série pelo último episódio assistido', () => {
  assert.equal(A.progressoDoTitulo(hist, 'movie', '5').pct, 50);
  assert.equal(A.progressoDoTitulo(hist, 'series', '7').pct, 25);
  assert.equal(A.progressoDoTitulo(hist, 'series', '7').ep.eid, '72');
  assert.equal(A.progressoDoTitulo(hist, 'movie', '99'), null);
  assert.equal(A.progressoDoTitulo([{ key: 'movie:1', t: 'movie', id: '1', pos: 10, dur: 0 }], 'movie', '1'), null); // sem duração
});

test('progresso: mapa por id para desenhar as capas de uma vez (canal ao vivo não entra)', () => {
  assert.deepEqual(A.mapaDeProgresso(hist, 'movie'), { 5: 50 });
  assert.deepEqual(A.mapaDeProgresso(hist, 'series'), { 7: 25 });
  assert.deepEqual(A.mapaDeProgresso(hist, 'live'), {});
});

test('progresso: o texto do botão diz de onde continua', () => {
  assert.equal(A.textoContinuar(754), 'Continuar de 12:34');
  assert.equal(A.textoContinuar(3725), 'Continuar de 1:02:05');
  assert.equal(A.textoContinuar(1), 'Assistir'); // menos de 2 s: começa do zero
});

test('série: abre na temporada do último episódio assistido', () => {
  assert.equal(A.temporadaInicial(['1', '2', '3'], hist[0]), 1);
  assert.equal(A.temporadaInicial(['1', '2', '3'], null), 0);
  assert.equal(A.temporadaInicial(['1', '2'], { ep: { s: '9' } }), 0);
});

/* ---------- Continuar assistindo: só o começado e não terminado (#185) ---------- */
test('#185 emAndamento: começou e ainda não terminou (95% ou mais conta como terminado)', () => {
  assert.equal(A.emAndamento({ pos: 600, dur: 6000 }), true);
  assert.equal(A.emAndamento({ pos: 0, dur: 6000 }), false);      // nem começou
  assert.equal(A.emAndamento({ pos: 5800, dur: 6000 }), false);   // 96,6%: terminou
  assert.equal(A.emAndamento({ pos: 5600, dur: 6000 }), true);    // 93,3%: ainda falta
  assert.equal(A.emAndamento({ pos: 120 }), true);                // sem duração conhecida: conta como começado
  assert.equal(A.emAndamento(null), false);
});

test('#185 idsParaContinuar: o mais recente de cada título, sem os terminados e sem repetir série', () => {
  const hist = [
    { t: 'series', id: 's1', key: 's1:e2', pos: 100, dur: 1000 },   // série: episódio mais recente em andamento
    { t: 'movie', id: 'm1', key: 'm1', pos: 5900, dur: 6000 },      // filme terminado: sai
    { t: 'movie', id: 'm2', key: 'm2', pos: 900, dur: 6000 },
    { t: 'series', id: 's1', key: 's1:e1', pos: 990, dur: 1000 },   // episódio antigo da mesma série: ignorado
    { t: 'live', id: 'c1', key: 'live:c1', pos: 5, dur: 0 }
  ];
  assert.deepEqual(A.idsParaContinuar(hist, 'series'), ['s1']);
  assert.deepEqual(A.idsParaContinuar(hist, 'movie'), ['m2']);
});
