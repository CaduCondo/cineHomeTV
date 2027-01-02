/**
 * Integração: o login do app (js/auth-firebase.js) contra o Firebase de verdade em EMULADOR (Auth + Firestore),
 * com as regras de segurança ligadas. A conta é criada pelo servidor (lib/criarUsuario.js), como em produção.
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { criarUsuario } = require('../../lib/criarUsuario');
const { ServicoAuthFirebase } = require('../../app/js/auth-firebase.js');

const PROJETO = 'cinehometv-teste';
const AUTH = 'http://' + (process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099');
const FIRESTORE = 'http://' + (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085');

let auth, db;
before(() => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJETO });
  auth = admin.auth(); db = admin.firestore();
});
after(async () => { await Promise.all(admin.apps.map((a) => a.delete())); });
beforeEach(async () => {
  const lista = await auth.listUsers(1000);
  await Promise.all(lista.users.map((u) => auth.deleteUser(u.uid)));
  const docs = await db.collection('usuarios').listDocuments();
  await Promise.all(docs.map((d) => db.recursiveDelete(d)));
  await db.doc('usuarios/adm').set({ papel: 'admin', usuario: '5511982069969' });
});

/** O app como num aparelho novo, apontando para o emulador. */
function aparelho(relogio) {
  const mem = {};
  const storage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  return new ServicoAuthFirebase({
    storage, relogio, config: { apiKey: 'chave-do-emulador', projectId: PROJETO },
    urls: { auth: AUTH + '/identitytoolkit.googleapis.com', token: AUTH + '/securetoken.googleapis.com', firestore: FIRESTORE }
  });
}

test('Dado um usuário criado pelo servidor, quando entra pelo app, então entra com o plano lido do banco', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario: '5511999990000', plano: 'mensal', telas: 2 } });
  const app = aparelho();
  assert.deepEqual(await app.entrar(r.usuario, r.senha, 'ap-1'), { ok: true, papel: 'cliente', tipo: 'com_plano' });
  assert.equal(app.planoAtual().plano, 'mensal');
  assert.equal(app.planoAtual().telas, 2);
});

test('Dado senha errada e usuário inexistente, quando entra pelo app, então a resposta é a mesma', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario: '5511999990000', plano: 'mensal', telas: 1 } });
  const app = aparelho();
  const a = await app.entrar(r.usuario, r.senha === 'Zz@00000' ? 'Zz@11111' : 'Zz@00000', 'ap-1');
  const b = await app.entrar('5599999999999', 'Zz@00000', 'ap-1');
  assert.deepEqual(a, b);
  assert.equal(a.codigo, 'credenciais');
});

test('Dado um plano vencido no banco, quando entra com a senha certa, então ENTRA como sem plano e a regra do banco fecha a lista (#359)', async () => {
  const r = await criarUsuario({ auth, db, adminUid: 'adm', dados: { usuario: '5511999990000', plano: 'mensal', telas: 1 }, agora: new Date('2020-01-01T00:00:00Z') });
  const e = await aparelho().entrar(r.usuario, r.senha, 'ap-1');
  assert.deepEqual([e.ok, e.tipo], [true, 'sem_plano']);
  const conta = await auth.getUserByEmail(r.usuario + '@cinehometv.app');
  const ate = (await db.doc('usuarios/' + conta.uid).get()).data().planoAte;
  assert.ok(ate === null || ate.toMillis() <= Date.now(), 'planoAte vazio ou vencido: a regra do banco fecha a lista');
});
