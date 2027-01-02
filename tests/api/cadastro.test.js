/**
 * Cadastro feito pelo próprio usuário (WhatsApp = login) e trava de acesso à lista, contra os emuladores do Firebase.
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { cadastrar, pedirCodigoCadastro, ErroDeCadastro } = require('../../lib/cadastro');
const { sincronizarAcesso } = require('../../lib/acesso');
const { DOMINIO } = require('../../lib/criarUsuario');

let auth, db;
const ZAP = '5511999998888', SENHA = 'Abc@1234';
before(() => { admin.initializeApp({ projectId: 'cinehometv-teste' }); auth = admin.auth(); db = admin.firestore(); });
after(async () => { await admin.app().delete(); });
beforeEach(async () => {
  const lista = await auth.listUsers(1000);
  await Promise.all(lista.users.map((u) => auth.deleteUser(u.uid)));
  for (const c of ['usuarios', 'limites_cadastro', 'cadastros_pendentes']) {
    const docs = await db.collection(c).listDocuments();
    await Promise.all(docs.map((d) => db.recursiveDelete(d)));
  }
});
const EMAIL = 'cadu@exemplo.com';
const pedido = (o) => Object.assign({ usuario: ZAP, senha: SENHA, confirmar: SENHA, email: EMAIL }, o);
let enviados;
const base = (o) => Object.assign({ auth, db, ip: '1.2.3.4', agora: () => T.t, enviar: async (m) => { enviados.push(m); }, sortear: () => '123456' }, o);
const T = { t: Date.parse('2027-01-10T12:00:00Z') };
beforeEach(() => { enviados = []; T.t = Date.parse('2027-01-10T12:00:00Z'); });
/** Passo 1 + 2 juntos, como o app faz. */
async function cadastrarComCodigo(o, codigo) {
  const p = pedido(o);
  await pedirCodigoCadastro(base(o && o.__base), p);
  return cadastrar(base(o && o.__base), Object.assign({}, p, { codigo: codigo || '123456' }));
}

test('Dado um WhatsApp novo, quando pede o código e o digita certo, então nasce cliente SEM plano, com e-mail confirmado', async () => {
  const r = await cadastrarComCodigo();
  assert.equal(r.ok, true);
  assert.equal(enviados.length, 1);
  assert.equal(enviados[0].para, EMAIL);
  assert.match(enviados[0].texto, /123456/);
  const conta = await auth.getUserByEmail(ZAP + DOMINIO);
  const u = (await db.doc('usuarios/' + conta.uid).get()).data();
  assert.equal(u.papel, 'cliente');
  assert.equal(u.usuario, ZAP);
  assert.equal(u.email, EMAIL);
  assert.equal(u.emailConfirmado, true);
  assert.equal(u.planoAte, null, 'sem plano: a trava do banco nega a lista importada');
  assert.equal((await db.collection('usuarios/' + conta.uid + '/periodos').get()).size, 0);
});
test('Sem o código certo NÃO cria conta (erro único), e o código não fica guardado em texto', async () => {
  await pedirCodigoCadastro(base(), pedido());
  const guardado = JSON.stringify((await db.collection('cadastros_pendentes').get()).docs.map((d) => d.data()));
  assert.ok(!guardado.includes('123456'), 'só o resumo (HMAC) fica no banco');
  for (const ruim of ['000000', 'abc', '']) {
    await assert.rejects(() => cadastrar(base(), Object.assign(pedido(), { codigo: ruim })), (e) => e.codigo === 'codigo_invalido');
  }
  assert.equal((await auth.listUsers(10)).users.length, 0);
});
test('Sem pedir o código antes, cadastrar é recusado', async () => {
  await assert.rejects(() => cadastrar(base(), Object.assign(pedido(), { codigo: '123456' })), (e) => e.codigo === 'codigo_invalido');
});
test('Código vale 10 minutos, 5 tentativas e uso único', async () => {
  await pedirCodigoCadastro(base(), pedido());
  T.t += 11 * 60 * 1000;
  await assert.rejects(() => cadastrar(base(), Object.assign(pedido(), { codigo: '123456' })), (e) => e.codigo === 'codigo_invalido');
  T.t = Date.parse('2027-01-10T12:00:00Z') + 60000;
  await pedirCodigoCadastro(base(), pedido());
  for (let i = 0; i < 5; i++) await assert.rejects(() => cadastrar(base(), Object.assign(pedido(), { codigo: '111111' })), (e) => e.codigo === 'codigo_invalido');
  await assert.rejects(() => cadastrar(base(), Object.assign(pedido(), { codigo: '123456' })), (e) => e.codigo === 'codigo_invalido', 'estourou as tentativas: nem o certo vale');
  T.t += 60000;
  await cadastrarComCodigo();
  await assert.rejects(() => cadastrar(base(), Object.assign(pedido(), { codigo: '123456' })), (e) => e.codigo === 'usuario_existente' || e.codigo === 'codigo_invalido');
});
test('O código vale só para o e-mail pedido (trocar o e-mail no passo 2 não passa)', async () => {
  await pedirCodigoCadastro(base(), pedido());
  await assert.rejects(() => cadastrar(base(), Object.assign(pedido({ email: 'outro@exemplo.com' }), { codigo: '123456' })), (e) => e.codigo === 'codigo_invalido');
});
test('O cadastro NUNCA cria administrador nem aceita papel/plano vindos do aparelho', async () => {
  await pedirCodigoCadastro(base(), pedido());
  await cadastrar(base(), Object.assign(pedido(), { codigo: '123456', papel: 'admin', plano: 'gratis', planoAte: '2099-01-01' }));
  const conta = await auth.getUserByEmail(ZAP + DOMINIO);
  const u = (await db.doc('usuarios/' + conta.uid).get()).data();
  assert.equal(u.papel, 'cliente');
  assert.equal(u.planoAte, null);
});
test('Sem WhatsApp válido ou e-mail válido: nem manda código', async () => {
  for (const ruim of [{ usuario: '' }, { usuario: '1199' }, { email: '' }, { email: 'xis' }]) {
    await assert.rejects(() => pedirCodigoCadastro(base(), pedido(ruim)), (e) => e instanceof ErroDeCadastro && e.codigo === 'dados_invalidos');
  }
  assert.equal(enviados.length, 0);
});
test('Senha fraca ou senhas diferentes: recusa no passo 2 e não cria conta', async () => {
  await pedirCodigoCadastro(base(), pedido());
  for (const ruim of [{ senha: 'abc', confirmar: 'abc' }, { confirmar: 'Outra@123' }]) {
    await assert.rejects(() => cadastrar(base(), Object.assign(pedido(ruim), { codigo: '123456' })), (e) => e.codigo === 'dados_invalidos');
  }
  assert.equal((await auth.listUsers(10)).users.length, 0);
});
test('WhatsApp que já tem cadastro ou e-mail de outra conta: recusa sem mandar código', async () => {
  await cadastrarComCodigo();
  enviados.length = 0; T.t += 60000;
  await assert.rejects(() => pedirCodigoCadastro(base({ ip: '9.9.9.9' }), pedido({ email: 'novo@exemplo.com' })), (e) => e.codigo === 'usuario_existente' && e.status === 409);
  await assert.rejects(() => pedirCodigoCadastro(base({ ip: '9.9.9.9' }), pedido({ usuario: '5511999998800' })), (e) => e.codigo === 'email_em_uso' && e.status === 409);
  assert.equal(enviados.length, 0);
});
test('Outro pedido em menos de 20 s é recusado; falha no envio vira erro claro e não deixa pedido pendente', async () => {
  await pedirCodigoCadastro(base(), pedido());
  await assert.rejects(() => pedirCodigoCadastro(base(), pedido()), (e) => e.codigo === 'aguarde');
  T.t += 30000;
  await assert.rejects(() => pedirCodigoCadastro(base({ enviar: async () => { throw new Error('gmail fora'); } }), pedido()), (e) => e.codigo === 'envio_falhou' && e.status === 502);
  assert.equal((await db.collection('cadastros_pendentes').get()).size, 0);
});
test('Limite por rede: 8 pedidos por hora, o nono é recusado; outra rede não é afetada', async () => {
  for (let i = 0; i < 8; i++) { T.t += 30000; await pedirCodigoCadastro(base(), pedido({ usuario: '55119999988' + String(10 + i) })); }
  T.t += 30000;
  await assert.rejects(() => pedirCodigoCadastro(base(), pedido({ usuario: '5511999998899' })), (e) => e.codigo === 'muitas_tentativas' && e.status === 429);
  await pedirCodigoCadastro(base({ ip: '8.8.8.8' }), pedido({ usuario: '5511999998899' }));
});

test('sincronizarAcesso: plano ativo grava o fim; vencido ou nenhum grava null; admin não depende disso', async () => {
  const agora = Date.parse('2027-01-10T12:00:00Z');
  const c = await auth.createUser({ email: '5511911111111' + DOMINIO, password: SENHA });
  await db.doc('usuarios/' + c.uid).set({ papel: 'cliente', usuario: '5511911111111' });
  await sincronizarAcesso({ db, uid: c.uid, agora });
  assert.equal((await db.doc('usuarios/' + c.uid).get()).data().planoAte, null);
  await db.doc('usuarios/' + c.uid + '/periodos/a').set({ plano: 'mensal', telas: 1, inicio: new Date('2027-01-01T00:00:00Z'), fim: new Date('2027-02-01T00:00:00Z') });
  await sincronizarAcesso({ db, uid: c.uid, agora });
  assert.equal((await db.doc('usuarios/' + c.uid).get()).data().planoAte.toMillis(), Date.parse('2027-02-01T03:00:00Z')); // vale o dia do vencimento inteiro (#472);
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
