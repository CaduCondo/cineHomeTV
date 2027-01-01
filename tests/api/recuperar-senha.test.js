/**
 * Esqueci minha senha no servidor, contra os emuladores do Firebase (Auth + Firestore). Nada real é tocado.
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { pedirCodigo, confirmarCodigo, salvarEmail } = require('../../lib/recuperarSenha');
const { DOMINIO } = require('../../lib/criarUsuario');

let auth, db, uid;
const USUARIO = '5511982069969';
before(() => { admin.initializeApp({ projectId: 'cinehometv-teste' }); auth = admin.auth(); db = admin.firestore(); });
after(async () => { await admin.app().delete(); });
beforeEach(async () => {
  const lista = await auth.listUsers(1000);
  await Promise.all(lista.users.map((u) => auth.deleteUser(u.uid)));
  const docs = await db.collection('usuarios').listDocuments();
  await Promise.all(docs.map((d) => db.recursiveDelete(d)));
  await db.recursiveDelete(db.collection('recuperacoes')).catch(() => {});
  uid = (await auth.createUser({ email: USUARIO + DOMINIO, password: 'Teste@123' })).uid;
  await db.doc('usuarios/' + uid).set({ papel: 'cliente', usuario: USUARIO, email: 'cadu@exemplo.com' });
});

function servidor() {
  const enviados = []; let t = Date.now();
  return { enviados, relogio: { passa: (ms) => { t += ms; } }, base: { auth, db, enviar: async (m) => { enviados.push(m); }, agora: () => t } };
}
const codigoDo = (m) => /(\d{6})/.exec(m.texto)[1];

test('Dado usuário com e-mail no banco, quando pede e confirma o código, então recebe o e-mail e o token de entrada do Firebase', async () => {
  const s = servidor();
  await pedirCodigo(s.base, { identificador: USUARIO });
  assert.equal(s.enviados.length, 1); assert.equal(s.enviados[0].para, 'cadu@exemplo.com');
  const r = await confirmarCodigo(s.base, { identificador: USUARIO, codigo: codigoDo(s.enviados[0]) });
  assert.equal(r.ok, true); assert.equal(r.usuario, USUARIO); assert.ok(r.customToken.length > 20);
  assert.equal((await db.doc('recuperacoes/' + uid).get()).exists, false); // uso único
});

test('Dado o e-mail no lugar do usuário, quando pede e confirma, então também entra', async () => {
  const s = servidor();
  await pedirCodigo(s.base, { identificador: 'CADU@exemplo.com' });
  const r = await confirmarCodigo(s.base, { identificador: 'cadu@exemplo.com', codigo: codigoDo(s.enviados[0]) });
  assert.equal(r.ok, true); assert.equal(r.usuario, USUARIO);
});

test('Dado código com mais de 1 minuto ou conta bloqueada, quando confirma, então é recusado', async () => {
  const s = servidor();
  await pedirCodigo(s.base, { identificador: USUARIO });
  s.relogio.passa(61_000);
  assert.equal((await confirmarCodigo(s.base, { identificador: USUARIO, codigo: codigoDo(s.enviados[0]) })).ok, false);
  s.relogio.passa(25_000);
  await pedirCodigo(s.base, { identificador: USUARIO });
  await auth.updateUser(uid, { disabled: true });
  assert.equal((await confirmarCodigo(s.base, { identificador: USUARIO, codigo: codigoDo(s.enviados[1]) })).ok, false);
});

test('Dado usuário inexistente, quando pede, então a resposta é igual e nada é enviado', async () => {
  const s = servidor();
  const a = await pedirCodigo(s.base, { identificador: USUARIO });
  const b = await pedirCodigo(s.base, { identificador: '5599999999999' });
  assert.deepEqual(a, b); assert.equal(s.enviados.length, 1);
});

test('Dado e-mail de outra conta, quando salva o e-mail, então é recusado', async () => {
  const outro = (await auth.createUser({ email: '5511900000000' + DOMINIO, password: 'Teste@123' })).uid;
  await db.doc('usuarios/' + outro).set({ papel: 'cliente', usuario: '5511900000000' });
  assert.equal((await salvarEmail({ db }, { uid: outro, email: 'cadu@exemplo.com' })).codigo, 'email_em_uso');
  assert.equal((await salvarEmail({ db }, { uid: outro, email: 'outro@exemplo.com' })).ok, true);
});
