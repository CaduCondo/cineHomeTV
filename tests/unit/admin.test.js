/**
 * Painel do administrador (issue #95): regras puras de situação do usuário, relatório e bloqueio.
 * Escritas ANTES do código (TDD). Comando: npm run test:unit
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

const DIA = 86400000;
const agora = new Date('2026-12-09T12:00:00Z');
const per = (iniDias, fimDias, plano) => ({ plano: plano || 'mensal', telas: 1, inicio: new Date(agora.getTime() + iniDias * DIA), fim: fimDias === null ? null : new Date(agora.getTime() + fimDias * DIA) });

test('Dado um cliente com plano em dia, quando vejo a situação, então é "ativo" e mostra em quantos dias vence', () => {
  const s = R.situacaoDoUsuario({ papel: 'cliente', periodos: [per(-5, 25)] }, agora);
  assert.equal(s.codigo, 'ativo'); assert.equal(s.texto, 'Ativo'); assert.equal(s.venceEmDias, 26); // o plano vale até o fim do dia do vencimento (00:00 de Brasília do dia seguinte), então sobra 1 dia a mais (issue #472)
});

test('Dado um cliente com plano vencido, quando vejo a situação, então é "vencido"', () => {
  assert.equal(R.situacaoDoUsuario({ papel: 'cliente', periodos: [per(-40, -1)] }, agora).codigo, 'vencido');
  assert.equal(R.situacaoDoUsuario({ papel: 'cliente', periodos: [] }, agora).codigo, 'vencido');
});

test('Dado um cliente bloqueado, quando vejo a situação, então "Bloqueado" vale mais que o plano', () => {
  const s = R.situacaoDoUsuario({ papel: 'cliente', bloqueado: true, periodos: [per(-5, 25)] }, agora);
  assert.equal(s.codigo, 'bloqueado'); assert.equal(s.texto, 'Bloqueado');
});

test('Dado o administrador, quando vejo a situação, então é "Administrador" e não vence', () => {
  const s = R.situacaoDoUsuario({ papel: 'admin', periodos: [per(-1, null, 'gratis')] }, agora);
  assert.equal(s.codigo, 'admin'); assert.equal(s.venceEmDias, null);
});

test('Dado usuários variados, quando abro Relatórios, então vejo os totais certos', () => {
  const lista = [
    { papel: 'admin', periodos: [per(-100, null, 'gratis')], criadoEm: agora.getTime() - 100 * DIA, ultimoAcesso: agora.getTime() - DIA },
    { papel: 'cliente', periodos: [per(-5, 25)], criadoEm: agora.getTime() - 5 * DIA, ultimoAcesso: agora.getTime() - 2 * DIA },
    { papel: 'cliente', periodos: [per(-20, 5)], criadoEm: agora.getTime() - 20 * DIA, ultimoAcesso: agora.getTime() - 10 * DIA },
    { papel: 'cliente', periodos: [per(-40, -1)], criadoEm: agora.getTime() - 40 * DIA, ultimoAcesso: null },
    { papel: 'cliente', bloqueado: true, periodos: [per(-5, 25)], criadoEm: agora.getTime() - 3 * DIA, ultimoAcesso: agora.getTime() - 3 * DIA }
  ];
  assert.deepEqual(R.relatorioDeUsuarios(lista, agora), {
    total: 5, clientes: 4, ativos: 2, vencidos: 1, bloqueados: 1, vencendo7: 1, criadosNoMes: 2, acessaram24h: 1, acessaram7: 3, nuncaAcessaram: 1
  });
});

test('Dado o administrador, quando tenta bloquear a si mesmo ou outro administrador, então é recusado', () => {
  assert.deepEqual(R.podeAlterarBloqueio({ uid: 'a' }, { uid: 'a', papel: 'admin' }), { ok: false, codigo: 'nao_bloqueia_admin' });
  assert.deepEqual(R.podeAlterarBloqueio({ uid: 'a' }, { uid: 'b', papel: 'admin' }), { ok: false, codigo: 'nao_bloqueia_admin' });
  assert.deepEqual(R.podeAlterarBloqueio({ uid: 'a' }, { uid: 'c', papel: 'cliente' }), { ok: true });
  assert.deepEqual(R.podeAlterarBloqueio({ uid: 'a' }, null), { ok: false, codigo: 'usuario_inexistente' });
});

test('Dado uma busca, quando filtro usuários, então acha por parte do número e por situação', () => {
  const lista = [{ usuario: '123456', situacao: 'ativo' }, { usuario: '11999998888', situacao: 'bloqueado' }, { usuario: '654321', situacao: 'vencido' }];
  assert.deepEqual(R.filtrarUsuarios(lista, '9999', 'todos').map((u) => u.usuario), ['11999998888']);
  assert.deepEqual(R.filtrarUsuarios(lista, '', 'vencido').map((u) => u.usuario), ['654321']);
  assert.equal(R.filtrarUsuarios(lista, '', 'todos').length, 3);
});
