/**
 * Cadastro feito pelo próprio usuário (WhatsApp = login) e trava de acesso à lista, contra os emuladores do Firebase.
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { cadastrar, ErroDeCadastro } = require('../../lib/cadastro');
const { sincronizarAcesso } = require('../../lib/acesso');
const { DOMINIO } = require('../../lib/criarUsuario');

let auth, db;
const ZAP = '5511999998888', SENHA = 'Abc@1234';
before(() => { admin.initializeApp({ projectId: 'cinehometv-teste' }); auth = admin.auth(); db = admin.firestore(); });
after(async () => { await admin.app().delete(); });
beforeEach(async () => {
  const lista = await auth.listUsers(1000);
  await Promise.all(lista.users.map((u) => auth.deleteUser(u.uid)));
  for (const c of ['usuarios', 'limites_cadastro']) {
    const docs = await db.collection(c).listDocuments();
    await Promise.all(docs.map((d) => db.recursiveDelete(d)));
  }
});
const pedido = (o) => Object.assign({ usuario: ZAP, senha: SENHA, confirmar: SENHA }, o);
const base = (o) => Object.assign({ auth, db, ip: '1.2.3.4', agora: () => Date.parse('2027-01-10T12:00:00Z') }, o);

test('Dado um WhatsApp novo, quando se cadastra, então nasce cliente SEM plano e sem acesso à lista', async () => {
  const r = await cadastrar(base(), pedido());
  assert.equal(r.ok, true);
  const conta = await auth.getUserByEmail(ZAP + DOMINIO);
  const u = (await db.doc('usuarios/' + conta.uid).get()).data();
  assert.equal(u.papel, 'cliente');
  assert.equal(u.usuario, ZAP);
  assert.equal(u.planoAte, null, 'sem plano: a trava do banco nega a lista importada');
  assert.equal((await db.collection('usuarios/' + conta.uid + '/periodos').get()).size, 0);
});
test('O cadastro NUNCA cria administrador nem aceita papel/plano vindos do aparelho', async () => {
  await cadastrar(base(), Object.assign(pedido(), { papel: 'admin', plano: 'gratis', planoAte: '2099-01-01' }));
  const conta = await auth.getUserByEmail(ZAP + DOMINIO);
  const u = (await db.doc('usuarios/' + conta.uid).get()).data();
  assert.equal(u.papel, 'cliente');
  assert.equal(u.planoAte, null);
});
test('Sem WhatsApp válido, senha fraca ou senhas diferentes: recusa e não cria conta', async () => {
  for (const ruim of [{ usuario: '' }, { usuario: '1199' }, { senha: 'abc', confirmar: 'abc' }, { confirmar: 'Outra@123' }]) {
    await assert.rejects(() => cadastrar(base(), pedido(ruim)), (e) => e instanceof ErroDeCadastro && e.codigo === 'dados_invalidos');
  }
  assert.equal((await auth.listUsers(10)).users.length, 0);
});
test('WhatsApp que já tem cadastro: recusa sem mexer na conta existente', async () => {
  await cadastrar(base(), pedido());
  await assert.rejects(() => cadastrar(base({ ip: '9.9.9.9' }), pedido({ senha: 'Nova@1234', confirmar: 'Nova@1234' })), (e) => e.codigo === 'usuario_existente' && e.status === 409);
});
test('Limite por aparelho/rede: 5 cadastros por hora, o sexto é recusado', async () => {
  for (let i = 0; i < 5; i++) await cadastrar(base(), pedido({ usuario: '55119999988' + String(10 + i) }));
  await assert.rejects(() => cadastrar(base(), pedido({ usuario: '5511999998899' })), (e) => e.codigo === 'muitas_tentativas' && e.status === 429);
  // outra rede não é afetada
  await cadastrar(base({ ip: '8.8.8.8' }), pedido({ usuario: '5511999998899' }));
});
test('E-mail opcional vai para a conta (para o Esqueci minha senha)', async () => {
  await cadastrar(base(), pedido({ email: 'Zé@Exemplo.com ' }));
  const conta = await auth.getUserByEmail(ZAP + DOMINIO);
  assert.equal((await db.doc('usuarios/' + conta.uid).get()).data().email, 'zé@exemplo.com');
});

test('sincronizarAcesso: plano ativo grava o fim; vencido ou nenhum grava null; admin não depende disso', async () => {
  const agora = Date.parse('2027-01-10T12:00:00Z');
  const c = await auth.createUser({ email: '5511911111111' + DOMINIO, password: SENHA });
  await db.doc('usuarios/' + c.uid).set({ papel: 'cliente', usuario: '5511911111111' });
  await sincronizarAcesso({ db, uid: c.uid, agora });
  assert.equal((await db.doc('usuarios/' + c.uid).get()).data().planoAte, null);
  await db.doc('usuarios/' + c.uid + '/periodos/a').set({ plano: 'mensal', telas: 1, inicio: new Date('2027-01-01T00:00:00Z'), fim: new Date('2027-02-01T00:00:00Z') });
  await sincronizarAcesso({ db, uid: c.uid, agora });
  assert.equal((await db.doc('usuarios/' + c.uid).get()).data().planoAte.toMillis(), Date.parse('2027-02-01T00:00:00Z'));
  await sincronizarAcesso({ db, uid: c.uid, agora: Date.parse('2027-03-01T00:00:00Z') });
  assert.equal((await db.doc('usuarios/' + c.uid).get()).data().planoAte, null);
});
test('sincronizarAcesso: plano que não vence (Grátis do admin) grava data bem distante', async () => {
  const c = await auth.createUser({ email: '5511922222222' + DOMINIO, password: SENHA });
  await db.doc('usuarios/' + c.uid).set({ papel: 'cliente', usuario: '5511922222222' });
  await db.doc('usuarios/' + c.uid + '/periodos/a').set({ plano: 'gratis', telas: 1, inicio: new Date('2027-01-01T00:00:00Z'), fim: null });
  await sincronizarAcesso({ db, uid: c.uid, agora: Date.parse('2027-01-10T12:00:00Z') });
  assert.ok((await db.doc('usuarios/' + c.uid).get()).data().planoAte.toMillis() > Date.parse('2099-01-01T00:00:00Z'));
});
