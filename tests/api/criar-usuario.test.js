/**
 * Criar usuário no servidor, contra os emuladores do Firebase (Auth + Firestore). Nada real é tocado.
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { criarUsuario, DOMINIO } = require('../../lib/criarUsuario');
const R = require('../../app/js/rules.js');

let auth, db;
before(() => {
  admin.initializeApp({ projectId: 'cinehometv-teste' });
  auth = admin.auth(); db = admin.firestore();
});
after(async () => { await admin.app().delete(); });
beforeEach(async () => {
  const lista = await auth.listUsers(1000);
  await Promise.all(lista.users.map((u) => auth.deleteUser(u.uid)));
  const docs = await db.collection('usuarios').listDocuments();
  await Promise.all(docs.map((d) => db.recursiveDelete(d)));
  await db.doc('usuarios/adm').set({ papel: 'admin', usuario: '5511982069969' });
  await db.doc('usuarios/cli').set({ papel: 'cliente', usuario: '5511911111111' });
});
const agora = new Date('2026-12-02T12:00:00Z');

test('Dado o administrador, quando cria usuário com o celular de 13 números, então usa o celular, a senha cumpre a regra e nasce o plano', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario: '5511999998888', plano: 'mensal', telas: 2 }, agora });
  assert.equal(r.usuario, '5511999998888');
  assert.equal(R.validarSenha(r.senha).ok, true);
  const conta = await auth.getUserByEmail(r.usuario + DOMINIO);
  const u = (await db.doc('usuarios/' + conta.uid).get()).data();
  assert.equal(u.papel, 'cliente');
  const p = (await db.doc('usuarios/' + conta.uid + '/periodos/inicial').get()).data();
  assert.equal(p.plano, 'mensal'); assert.equal(p.telas, 2);
});

test('Dado um usuário que já existe, quando cria de novo, então é recusado', async () => {
  const d = { usuario: '5511999998888', plano: 'mensal', telas: 1 };
  await criarUsuario({ auth, db, adminUid: 'adm', dados: d, agora });
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: d, agora }), { codigo: 'usuario_existente' });
});

test('Dado um cliente comum, quando tenta criar usuário, então é negado e nada é criado', async () => {
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'cli', dados: { usuario: '5511999990000', plano: 'mensal', telas: 1 }, agora }), { codigo: 'nao_autorizado' });
  assert.equal((await auth.listUsers()).users.length, 0);
});

test('Dado um usuário que não tem 13 números (ou nenhum), quando cria, então é recusado e nada é criado', async () => {
  for (const usuario of ['123', '11999998888', '55119999988889', 'abcdefghijklm', undefined]) {
    await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario, plano: 'mensal', telas: 1 }, agora }), { codigo: 'usuario_invalido' }, String(usuario));
  }
  assert.equal((await auth.listUsers()).users.length, 0);
});

test('Dado plano ou telas inválidos, quando cria, então é recusado sem criar conta', async () => {
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario: '5511999990000', plano: 'inexistente', telas: 1 }, agora }), { codigo: 'plano_invalido' });
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario: '5511999990000', plano: 'mensal', telas: 9 }, agora }), { codigo: 'telas_invalidas' });
  assert.equal((await auth.listUsers()).users.length, 0);
});

test('Dado o plano Degustação, quando cria, então dura 2 horas com 1 tela', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario: '5511999990000', plano: 'degustacao' }, agora });
  assert.equal(r.periodo.telas, 1);
  assert.equal(new Date(r.periodo.fim).getTime() - agora.getTime(), 2 * 3600 * 1000);
});
