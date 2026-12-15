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
