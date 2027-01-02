/**
 * Painel do administrador no servidor (issue #95), contra os emuladores do Firebase (Auth + Firestore).
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { listarUsuarios, definirBloqueio } = require('../../lib/adminUsuarios');
const { DOMINIO } = require('../../lib/criarUsuario');

let auth, db;
const DIA = 86400000;
const agora = new Date('2026-12-09T12:00:00Z');
before(() => {
  if (!admin.apps.length) admin.initializeApp({ projectId: 'cinehometv-teste' });
  auth = admin.auth(); db = admin.firestore();
});
after(async () => { await Promise.all(admin.apps.map((a) => a.delete())); });

async function conta(uid, usuario, papel, periodo) {
  await auth.createUser({ uid, email: usuario + DOMINIO, password: 'x' + usuario });
  await db.doc('usuarios/' + uid).set({ usuario, papel, criadoEm: agora.getTime() - 2 * DIA });
  if (periodo) await db.doc('usuarios/' + uid + '/periodos/inicial').set(periodo);
}
beforeEach(async () => {
  const lista = await auth.listUsers(1000);
  await Promise.all(lista.users.map((u) => auth.deleteUser(u.uid)));
  const docs = await db.collection('usuarios').listDocuments();
  await Promise.all(docs.map((d) => db.recursiveDelete(d)));
  await conta('adm', '5511982069969', 'admin', { plano: 'gratis', telas: 1, inicio: agora.getTime() - 10 * DIA, fim: null });
  await conta('cli', '5511911111111', 'cliente', { plano: 'mensal', telas: 2, inicio: agora.getTime() - 5 * DIA, fim: agora.getTime() + 5 * DIA });
  await conta('ven', '5511922222222', 'cliente', { plano: 'mensal', telas: 1, inicio: agora.getTime() - 40 * DIA, fim: agora.getTime() - DIA });
});

test('Dado o administrador, quando lista os usuários, então vê situação, plano e relatório sem senha', async () => {
  const r = await listarUsuarios({ auth, db, adminUid: 'adm', agora });
  assert.deepEqual(r.usuarios.map((u) => [u.usuario, u.situacao]), [['5511911111111', 'ativo'], ['5511922222222', 'vencido'], ['5511982069969', 'admin']]); // ordenado pelo usuário
  const cli = r.usuarios.find((u) => u.uid === 'cli');
  assert.equal(cli.plano, 'mensal'); assert.equal(cli.venceEmDias, 6); // 6: o plano vale até o fim do dia do vencimento (#472)
  assert.equal(r.relatorio.total, 3); assert.equal(r.relatorio.vencendo7, 1);
  assert.ok(!JSON.stringify(r).includes(DOMINIO), 'não expõe o e-mail interno');
});

test('Dado um cliente, quando tenta listar, então é negado', async () => {
  await assert.rejects(listarUsuarios({ auth, db, adminUid: 'cli', agora }), { codigo: 'nao_autorizado' });
});

test('Dado o administrador, quando bloqueia um cliente, então o login é desativado e aparece Bloqueado', async () => {
  await definirBloqueio({ auth, db, adminUid: 'adm', uid: 'cli', bloquear: true });
  assert.equal((await auth.getUser('cli')).disabled, true);
  const r = await listarUsuarios({ auth, db, adminUid: 'adm', agora });
  assert.equal(r.usuarios.find((u) => u.uid === 'cli').situacao, 'bloqueado');
});

test('Dado um cliente bloqueado, quando o administrador libera, então volta a poder entrar', async () => {
  await definirBloqueio({ auth, db, adminUid: 'adm', uid: 'cli', bloquear: true });
  await definirBloqueio({ auth, db, adminUid: 'adm', uid: 'cli', bloquear: false });
  assert.equal((await auth.getUser('cli')).disabled, false);
  assert.equal((await db.doc('usuarios/cli').get()).data().bloqueado, false);
});

test('Dado o administrador, quando tenta bloquear a si mesmo, então é recusado', async () => {
  await assert.rejects(definirBloqueio({ auth, db, adminUid: 'adm', uid: 'adm', bloquear: true }), { codigo: 'nao_bloqueia_admin' });
  assert.equal((await auth.getUser('adm')).disabled, false);
});

test('Dado um cliente comum, quando tenta bloquear outro, então é negado', async () => {
  await assert.rejects(definirBloqueio({ auth, db, adminUid: 'cli', uid: 'ven', bloquear: true }), { codigo: 'nao_autorizado' });
  assert.equal((await auth.getUser('ven')).disabled, false);
});
