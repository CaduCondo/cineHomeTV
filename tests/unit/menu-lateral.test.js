// Testes (escritos ANTES do código — TDD) do menu lateral de ícones (issues #241 a #246).
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

test('o menu lateral aparece em TODAS as telas de dentro do app, só com perfil escolhido (pedido de 27/dez)', () => {
  const dentro = ['tv.html', 'filmes.html', 'series.html', 'detalhe.html', 'ator.html', 'perfil.html', 'configuracoes.html', 'lista.html',
    'plano.html', 'favoritos.html', 'versao.html', 'preferencia.html', 'categorias.html', 'exibir-categorias.html',
    'apresentacao-dados.html', 'senha-bloqueio.html', 'criar-usuario.html', 'embreve.html', 'admin.html'];
  for (const p of dentro) assert.equal(R.mostraMenuLateral(p, { temPerfil: true }), true, p);
  for (const p of dentro) assert.equal(R.mostraMenuLateral(p, { temPerfil: false }), false, p + ' sem perfil');
});

test('só a Home, o player/trailer e as telas de antes de entrar ficam sem a coluna lateral', () => {
  for (const p of ['home.html', 'player.html', 'trailer.html', 'entrar.html', 'index.html', 'recuperar.html', 'perfis.html', '']) assert.equal(R.mostraMenuLateral(p, { temPerfil: true }), false, p);
});

test('a Home tem a barra de cima com os mesmos ícones da coluna, com o Início azul', () => {
  assert.equal(R.mostraBarraDaHome('home.html', { temPerfil: true }), true);
  assert.equal(R.mostraBarraDaHome('home.html', { temPerfil: false }), false);
  assert.equal(R.mostraBarraDaHome('filmes.html', { temPerfil: true }), false);
  const itens = R.itensDoMenuLateral('home.html', {});
  assert.deepEqual(itens.map((i) => i.id), ['inicio', 'tv', 'filmes', 'series', 'kids', 'esportes', 'perfil', 'configuracoes', 'sair']);
  assert.deepEqual(itens.filter((i) => i.atual).map((i) => i.id), ['inicio']);
});

test('em Perfil e Configurações o ícone da própria tela fica azul', () => {
  const ativos = (p) => R.itensDoMenuLateral(p, {}).filter((i) => i.atual).map((i) => i.id);
  assert.deepEqual(ativos('perfil.html'), ['perfil']);
  assert.deepEqual(ativos('configuracoes.html'), ['configuracoes']);
});

test('a coluna tem Início, TV ao Vivo, Filmes, Séries, Kids, Esportes, Perfil, Configurações e Sair, nessa ordem', () => {
  assert.deepEqual(R.itensDoMenuLateral('filmes.html').map((i) => i.id), ['inicio', 'tv', 'filmes', 'series', 'kids', 'esportes', 'perfil', 'configuracoes', 'sair']);
});

test('só o ícone da seção atual fica habilitado; os outros ficam apagados', () => {
  const ativos = (p) => R.itensDoMenuLateral(p).filter((i) => i.atual).map((i) => i.id);
  assert.deepEqual(ativos('tv.html'), ['tv']);
  assert.deepEqual(ativos('filmes.html'), ['filmes']);
  assert.deepEqual(ativos('series.html'), ['series']);
});

test('Sair não leva a uma tela (abre o alerta de confirmação) e os demais levam', () => {
  const m = Object.fromEntries(R.itensDoMenuLateral('tv.html').map((i) => [i.id, i]));
  assert.equal(m.sair.url, undefined);
  assert.equal(m.inicio.url, 'home.html');
  assert.equal(m.configuracoes.url, 'configuracoes.html');
});

test('na tela do filme/série a seção azul é Filmes ou Séries conforme o tipo; no ator nenhuma (#254)', () => {
  const ativos = (p, ctx) => R.itensDoMenuLateral(p, ctx).filter((i) => i.atual).map((i) => i.id);
  assert.deepEqual(ativos('detalhe.html', { tipo: 'movie' }), ['filmes']);
  assert.deepEqual(ativos('detalhe.html', { tipo: 'series' }), ['series']);
  assert.deepEqual(ativos('ator.html', {}), []);
});

// Issue #302: ao abrir/fechar a coluna, o "CH" pequeno e o logo completo não podem aparecer juntos (ficavam encavalados).
test('o logo pequeno some na hora ao abrir e o completo entra com atraso (nunca os dois juntos)', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../../app/css/app.css'), 'utf8');
  const aberto = /\.cl-menu\.is-aberto \.cl-menu__logo[^{]*\{([^}]*)\}/.exec(css)[1];
  assert.match(aberto, /transition:[^;]*\.1\d?s ease \.1\d?s/, 'o completo entra depois de um atraso');
  const miniAberto = /\.cl-menu\.is-aberto \.cl-menu__mini\s*\{([^}]*)\}/.exec(css)[1];
  assert.match(miniAberto, /opacity: 0/); assert.match(miniAberto, /transition: opacity \.0\ds/, 'o CH some rápido');
});
