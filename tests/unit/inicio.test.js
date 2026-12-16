// Testes (escritos ANTES do código — TDD) do botão Início no topo direito (pedido do Cadu, 14/dez/2026).
// Regra em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Tela do filme e da série".
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

test('o botão Início aparece em todas as telas de dentro do app', () => {
  for (const p of ['filmes.html', 'series.html', 'tv.html', 'detalhe.html', 'ator.html', 'favoritos.html', 'perfil.html',
    'configuracoes.html', 'versao.html', 'contas.html', 'lista.html', 'perfis.html', 'senha-bloqueio.html']) {
    assert.equal(R.mostraInicio(p, { temPerfil: true }), true, p);
  }
});

test('não aparece na própria Home nem nas telas antes de entrar (Entrar, abertura, Esqueci minha senha)', () => {
  for (const p of ['home.html', 'entrar.html', 'index.html', 'recuperar.html', '']) {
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

test('barra: Filmes tem Voltar, TV ao Vivo e Séries (sem Início, que é para onde o Voltar leva, e sem o próprio Filmes)', () => {
  assert.deepEqual(ids('filmes.html'), ['voltar', 'tv', 'series']);
});

test('barra: tela mãe é a Home, então o Início só aparece quando o Voltar leva para outro lugar', () => {
  assert.deepEqual(ids('configuracoes.html'), ['voltar', 'inicio', 'tv', 'filmes', 'series']);
  // voltou pelo histórico: o destino do Voltar não é conhecido, o Início fica
  assert.deepEqual(ids('filmes.html', { anterior: 'tv.html' }), ['voltar', 'inicio', 'tv', 'series']);
});

test('barra: o Voltar do detalhe que leva a Filmes dispensa o botão Filmes', () => {
  assert.deepEqual(ids('detalhe.html', { tipo: 'movie' }), ['voltar', 'inicio', 'tv', 'series']);
  assert.deepEqual(ids('detalhe.html', { tipo: 'series' }), ['voltar', 'inicio', 'tv', 'filmes']);
});

test('barra: na Home não há Voltar nem Início; sem lista não há atalhos de TV/Filmes/Séries', () => {
  assert.deepEqual(ids('home.html'), ['tv', 'filmes', 'series']);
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
