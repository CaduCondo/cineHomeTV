// Testes (escritos ANTES do código — TDD) do botão Início no topo direito (pedido do Cadu, 14/dez/2026).
// Regra em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Tela do filme e da série".
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

test('o botão Início aparece em todas as telas de dentro do app', () => {
  for (const p of ['filmes.html', 'series.html', 'tv.html', 'detalhe.html', 'ator.html', 'favoritos.html', 'perfil.html',
    'configuracoes.html', 'versao.html', 'lista.html', 'perfis.html', 'senha-bloqueio.html']) {
    assert.equal(R.mostraInicio(p, { temPerfil: true }), true, p);
  }
});

test('não aparece na própria Home nem nas telas antes de entrar (Entrar, abertura, Esqueci minha senha)', () => {
  for (const p of ['home.html', 'entrar.html', 'index.html', 'recuperar.html', 'cadastro.html', '']) {
    assert.equal(R.mostraInicio(p, { temPerfil: true }), false, p);
  }
});

test('sem perfil escolhido o Início não tem para onde levar: não aparece', () => {
  assert.equal(R.mostraInicio('perfis.html', { temPerfil: false }), false);
  assert.equal(R.mostraInicio('lista.html', { temPerfil: false }), false);
});

test('ator aberto direto (link salvo): a seta Voltar leva para a Home', () => {
  assert.deepEqual(R.destinoDoVoltar('ator.html', { anterior: '' }), { acao: 'ir', url: 'home.html' });
});

// ---- Barra padrão do topo (#171, #172): quais botões aparecem, sem repetir destino ----
const ids = (p, ctx) => R.botoesDaBarra(p, Object.assign({ temPerfil: true, temLista: true }, ctx)).map((b) => b.id);

test('barra: Filmes tem Voltar, TV ao Vivo, Filmes (destacado) e Séries, sem Início (é para onde o Voltar leva)', () => {
  assert.deepEqual(ids('filmes.html'), ['voltar', 'tv', 'filmes', 'series']);
});

test('barra: só o botão da página atual vem com o destaque (TV ao Vivo, Filmes, Séries) — #182', () => {
  const atuais = (p) => R.botoesDaBarra(p, { temPerfil: true, temLista: true }).filter((b) => b.atual).map((b) => b.id);
  assert.deepEqual(atuais('tv.html'), ['tv']);
  assert.deepEqual(atuais('filmes.html'), ['filmes']);
  assert.deepEqual(atuais('series.html'), ['series']);
  assert.deepEqual(atuais('configuracoes.html'), []);
});

test('barra: tela mãe é a Home, então o Início só aparece quando o Voltar leva para outro lugar', () => {
  assert.deepEqual(ids('configuracoes.html'), ['voltar', 'inicio', 'tv', 'filmes', 'series']);
  // voltou pelo histórico: o destino do Voltar não é conhecido, o Início fica
  assert.deepEqual(ids('filmes.html', { anterior: 'tv.html' }), ['voltar', 'inicio', 'tv', 'filmes', 'series']);
});

test('barra: a tela do filme/série mantém a barra e marca Filmes ou Séries como seção atual — #205', () => {
  const atuais = (ctx) => R.botoesDaBarra('detalhe.html', Object.assign({ temPerfil: true, temLista: true }, ctx)).filter((b) => b.atual).map((b) => b.id);
  assert.deepEqual(ids('detalhe.html', { tipo: 'movie' }), ['voltar', 'inicio', 'tv', 'filmes', 'series']);
  assert.deepEqual(ids('detalhe.html', { tipo: 'series' }), ['voltar', 'inicio', 'tv', 'filmes', 'series']);
  assert.deepEqual(atuais({ tipo: 'movie' }), ['filmes']);
  assert.deepEqual(atuais({ tipo: 'series' }), ['series']);
});

test('barra: na Home não há Voltar; o Início é grande, fica no lugar do Voltar e já é a página atual — #183', () => {
  assert.deepEqual(ids('home.html'), ['inicio', 'tv', 'filmes', 'series']);
  const inicio = R.botoesDaBarra('home.html', { temPerfil: true, temLista: true })[0];
  assert.equal(inicio.grande, true);
  assert.equal(inicio.atual, true);
  // nas outras telas o Início é normal e sem destaque
  const outro = R.botoesDaBarra('configuracoes.html', { temPerfil: true, temLista: true }).filter((b) => b.id === 'inicio')[0];
  assert.ok(!outro.grande && !outro.atual);
});

test('barra: sem lista não há atalhos de TV/Filmes/Séries', () => {
  assert.deepEqual(ids('perfil.html', { temLista: false }), ['voltar']);
});

test('barra: não aparece em Entrar, player e trailer; Esqueci minha senha só tem o Voltar', () => {
  for (const p of ['entrar.html', 'index.html', 'player.html', 'trailer.html']) assert.equal(R.mostraBarra(p, { temPerfil: true }), false, p);
  assert.equal(R.mostraBarra('recuperar.html', { temPerfil: false }), true);
  assert.equal(R.mostraBarra('perfis.html', { temPerfil: false }), false);
});

test('menu do Perfil: Perfil, Configurações e Sair, sem repetir a tela atual', () => {
  assert.deepEqual(R.itensDoMenuPerfil('home.html').map((i) => i.id), ['perfil', 'configuracoes', 'sair']);
  assert.deepEqual(R.itensDoMenuPerfil('perfil.html').map((i) => i.id), ['configuracoes', 'sair']);
  assert.deepEqual(R.itensDoMenuPerfil('configuracoes.html').map((i) => i.id), ['perfil', 'sair']);
});

test('menu do Perfil: cada item tem o seu ícone — pessoa, engrenagem e porta com seta (#179)', () => {
  const icones = Object.fromEntries(R.itensDoMenuPerfil('home.html').map((i) => [i.id, i.icone]));
  assert.deepEqual(icones, { perfil: 'user', configuracoes: 'settings', sair: 'logout' });
});
