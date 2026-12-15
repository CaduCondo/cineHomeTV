/**
 * Criar usuário no servidor, contra os emuladores do Firebase (Auth + Firestore). Nada real é tocado.
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { criarUsuario, DOMINIO } = require('../../lib/criarUsuario');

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
  await db.doc('usuarios/adm').set({ papel: 'admin', usuario: '010101' });
  await db.doc('usuarios/cli').set({ papel: 'cliente', usuario: '111111' });
});
const agora = new Date('2026-12-02T12:00:00Z');

test('Dado o administrador, quando cria usuário automático, então nasce com 6 números, senha de 6 números e plano', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { modo: 'auto', plano: 'mensal', telas: 2 }, agora });
  assert.match(r.usuario, /^\d{6}$/); assert.match(r.senha, /^\d{6}$/);
  const conta = await auth.getUserByEmail(r.usuario + DOMINIO);
  const u = (await db.doc('usuarios/' + conta.uid).get()).data();
  assert.equal(u.papel, 'cliente');
  const p = (await db.doc('usuarios/' + conta.uid + '/periodos/inicial').get()).data();
  assert.equal(p.plano, 'mensal'); assert.equal(p.telas, 2);
});

test('Dado o administrador, quando cria usuário manual com 11 números, então usa o telefone', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { modo: 'manual', usuario: '11999998888', plano: 'anual', telas: 1 }, agora });
  assert.equal(r.usuario, '11999998888');
});

test('Dado um usuário manual que já existe, quando cria de novo, então é recusado', async () => {
  const d = { modo: 'manual', usuario: '11999998888', plano: 'mensal', telas: 1 };
  await criarUsuario({ auth, db, adminUid: 'adm', dados: d, agora });
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: d, agora }), { codigo: 'usuario_existente' });
});

test('Dado um cliente comum, quando tenta criar usuário, então é negado e nada é criado', async () => {
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'cli', dados: { modo: 'auto', plano: 'mensal', telas: 1 }, agora }), { codigo: 'nao_autorizado' });
  assert.equal((await auth.listUsers()).users.length, 0);
});

test('Dado um telefone com menos de 11 números, quando cria manual, então é recusado', async () => {
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: { modo: 'manual', usuario: '123', plano: 'mensal', telas: 1 }, agora }), { codigo: 'usuario_invalido' });
});

test('Dado plano ou telas inválidos, quando cria, então é recusado sem criar conta', async () => {
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: { modo: 'auto', plano: 'inexistente', telas: 1 }, agora }), { codigo: 'plano_invalido' });
  await assert.rejects(criarUsuario({ auth, db, adminUid: 'adm', dados: { modo: 'auto', plano: 'mensal', telas: 9 }, agora }), { codigo: 'telas_invalidas' });
  assert.equal((await auth.listUsers()).users.length, 0);
});

test('Dado o plano Degustação, quando cria, então dura 2 horas com 1 tela', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { modo: 'auto', plano: 'degustacao' }, agora });
  assert.equal(r.periodo.telas, 1);
  assert.equal(new Date(r.periodo.fim).getTime() - agora.getTime(), 2 * 3600 * 1000);
});

// ---------- limite do feedback no banco de verdade (issue #86) ----------
const { LimiteFirestore } = require('../../lib/feedback');

test('Dado o limite no Firestore, quando o mesmo usuário manda 6 feedbacks na hora, então o 6º é negado', async () => {
  const limite = new LimiteFirestore(db);
  const resultados = [];
  for (let i = 0; i < 6; i++) resultados.push(await limite.consumir('cli', agora));
  assert.deepEqual(resultados, [true, true, true, true, true, false]);
  const outro = await limite.consumir('adm', agora); // o limite é por usuário
  assert.equal(outro, true);
});
