// Testes (escritos ANTES do código — TDD) da seta Voltar do topo (issue #108).
// Regra em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção 21.
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

const HIST = { acao: 'historico' };
const ir = (url) => ({ acao: 'ir', url });

test('Home, Entrar e a abertura do app não têm botão Voltar (são as telas de partida)', () => {
  for (const p of ['home.html', 'entrar.html', 'index.html', '']) {
    assert.equal(R.destinoDoVoltar(p, { anterior: 'filmes.html', temPerfil: true, temLista: true }), null, p);
  }
});

test('veio de outra tela do app: volta exatamente para ela (pelo histórico do navegador)', () => {
  assert.deepEqual(R.destinoDoVoltar('detalhe.html', { anterior: 'home.html', tipo: 'movie' }), HIST);
  assert.deepEqual(R.destinoDoVoltar('versao.html', { anterior: 'configuracoes.html' }), HIST);
  assert.deepEqual(R.destinoDoVoltar('detalhe.html', { anterior: 'detalhe.html', tipo: 'series' }), HIST); // "Relacionadas"
});

test('a tela anterior foi Entrar ou a abertura: não volta para lá (vai para a tela "mãe")', () => {
  assert.deepEqual(R.destinoDoVoltar('perfis.html', { anterior: 'entrar.html', temPerfil: true }), ir('home.html'));
  assert.deepEqual(R.destinoDoVoltar('filmes.html', { anterior: 'index.html' }), ir('home.html'));
});

test('abriu a tela direto (link salvo, F5 em aba nova): vai para a tela "mãe" do desenho de fluxo', () => {
  const casos = {
    'filmes.html': 'home.html', 'series.html': 'home.html', 'tv.html': 'home.html', 'favoritos.html': 'home.html',
    'perfil.html': 'home.html', 'configuracoes.html': 'perfil.html', 'plano.html': 'perfil.html', 'criar-usuario.html': 'perfil.html',
    'versao.html': 'configuracoes.html', 'minhas-informacoes.html': 'configuracoes.html', 'contas.html': 'configuracoes.html',
    'embreve.html': 'configuracoes.html', 'recuperar.html': 'entrar.html', 'player.html': 'home.html', 'trailer.html': 'home.html'
  };
  for (const [pagina, mae] of Object.entries(casos)) {
    assert.deepEqual(R.destinoDoVoltar(pagina, { anterior: '', temPerfil: true, temLista: true }), ir(mae), pagina);
  }
});

test('detalhe aberto direto volta para Filmes ou Séries conforme o tipo', () => {
  assert.deepEqual(R.destinoDoVoltar('detalhe.html', { tipo: 'movie' }), ir('filmes.html'));
  assert.deepEqual(R.destinoDoVoltar('detalhe.html', { tipo: 'series' }), ir('series.html'));
});

test('Perfis logo depois de entrar, sem perfil escolhido: não há para onde voltar (sem botão)', () => {
  assert.equal(R.destinoDoVoltar('perfis.html', { anterior: 'entrar.html', temPerfil: false }), null);
  assert.deepEqual(R.destinoDoVoltar('perfis.html', { anterior: 'contas.html', temPerfil: false }), HIST); // "Trocar perfil"
});

test('Importar lista: sem lista ainda não há para onde voltar; com lista, a mãe é Conta e lista', () => {
  assert.equal(R.destinoDoVoltar('lista.html', { anterior: 'entrar.html', temLista: false }), null);
  assert.deepEqual(R.destinoDoVoltar('lista.html', { anterior: '', temLista: true }), ir('contas.html'));
  assert.deepEqual(R.destinoDoVoltar('lista.html', { anterior: 'contas.html', temLista: true }), HIST);
});

test('tela desconhecida aberta direto volta para a Home', () => {
  assert.deepEqual(R.destinoDoVoltar('nova-tela.html', {}), ir('home.html'));
});

test('paginaDoEndereco pega só o nome do arquivo e só se for do mesmo site', () => {
  assert.equal(R.paginaDoEndereco('http://localhost:8080/app/detalhe.html?t=movie&id=1', 'http://localhost:8080'), 'detalhe.html');
  assert.equal(R.paginaDoEndereco('https://outro.site/home.html', 'http://localhost:8080'), '');
  assert.equal(R.paginaDoEndereco('', 'http://localhost:8080'), '');
  assert.equal(R.paginaDoEndereco('http://localhost:8080/', 'http://localhost:8080'), 'index.html');
});
