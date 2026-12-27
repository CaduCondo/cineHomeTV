// Testes (escritos ANTES do código — TDD) do menu lateral de ícones (issues #241 a #246).
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

test('o menu lateral aparece em TV, Filmes, Séries, filme/série e ator, e só com perfil escolhido (#253 #256)', () => {
  for (const p of ['tv.html', 'filmes.html', 'series.html', 'detalhe.html', 'ator.html']) assert.equal(R.mostraMenuLateral(p, { temPerfil: true }), true, p);
  for (const p of ['home.html', 'configuracoes.html', 'player.html', 'entrar.html']) assert.equal(R.mostraMenuLateral(p, { temPerfil: true }), false, p);
  assert.equal(R.mostraMenuLateral('filmes.html', { temPerfil: false }), false);
});

test('a coluna tem Início, TV ao Vivo, Filmes, Séries, Perfil, Configurações e Sair, nessa ordem', () => {
  assert.deepEqual(R.itensDoMenuLateral('filmes.html').map((i) => i.id), ['inicio', 'tv', 'filmes', 'series', 'perfil', 'configuracoes', 'sair']);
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
