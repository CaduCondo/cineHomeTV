/**
 * Baixa manual de pagamentos no servidor (02/jan/2027), contra os emuladores do Firebase (Auth + Firestore).
 * Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { registrarBaixa, estornarBaixa, listarFinanceiro, descartarPedido } = require('../../lib/pagamentos');
const { pedirPlano, meuPedido, cancelarPedido } = require('../../lib/pedidosPlano');
const { DOMINIO } = require('../../lib/criarUsuario');

let auth, db;
const DIA = 86400000;
const agora = new Date('2027-01-15T15:00:00Z');
before(() => {
  if (!admin.apps.length) admin.initializeApp({ projectId: 'cinehometv-teste' });
  auth = admin.auth(); db = admin.firestore();
});
after(async () => { await Promise.all(admin.apps.map((a) => a.delete())); });

async function conta(uid, usuario, papel, periodo, extra) {
  await auth.createUser({ uid, email: usuario + DOMINIO, password: 'x' + usuario });
  await db.doc('usuarios/' + uid).set(Object.assign({ usuario, papel, criadoEm: agora.getTime() - 2 * DIA }, extra || {}));
  if (periodo) await db.doc('usuarios/' + uid + '/periodos/inicial').set(periodo);
}
beforeEach(async () => {
  const lista = await auth.listUsers(1000);
  await Promise.all(lista.users.map((u) => auth.deleteUser(u.uid)));
  await Promise.all((await db.collection('usuarios').listDocuments()).map((d) => db.recursiveDelete(d)));
  await Promise.all((await db.collection('pagamentos').listDocuments()).map((d) => d.delete()));
  await Promise.all((await db.collection('pedidosPlano').listDocuments()).map((d) => d.delete()));
  await conta('adm', '5511982069969', 'admin', { plano: 'gratis', telas: 1, inicio: agora.getTime() - 10 * DIA, fim: null });
  await conta('novo', '5511944444444', 'cliente', null, { planoAte: null });
  await conta('ven', '5511922222222', 'cliente', { plano: 'mensal', telas: 1, inicio: agora.getTime() - 40 * DIA, fim: agora.getTime() - DIA }, { planoAte: new Date(agora.getTime() - DIA) });
});

const baixa = (over) => Object.assign({ uid: 'novo', plano: 'mensal', telas: 2, valor: '49,90', forma: 'pix' }, over);

test('Dado usuário sem plano, quando dou a baixa, então ele ganha o plano, o recibo fica guardado e planoAte é atualizado', async () => {
  const r = await registrarBaixa({ db, adminUid: 'adm', dados: baixa(), agora });
  assert.equal(r.periodo.plano, 'mensal');
  const pag = (await db.doc('pagamentos/' + r.pagamentoId).get()).data();
  assert.equal(pag.centavos, 4990); assert.equal(pag.registradoPor, 'adm'); assert.equal(pag.estornado, false);
  const u = (await db.doc('usuarios/novo').get()).data();
  assert.ok(u.planoAte.toMillis() > agora.getTime(), 'planoAte no futuro');
  const per = await db.doc('usuarios/novo/periodos/' + pag.periodoId).get();
  assert.equal(per.data().telas, 2);
});

test('Dado plano vencido, quando dou a baixa, então o novo período começa agora (não no passado)', async () => {
  const r = await registrarBaixa({ db, adminUid: 'adm', dados: baixa({ uid: 'ven' }), agora });
  assert.equal(r.periodo.inicio, agora.getTime());
});

test('Dado plano ainda ativo, quando dou outra baixa, então o plano empilha depois do atual', async () => {
  const a = await registrarBaixa({ db, adminUid: 'adm', dados: baixa(), agora });
  const b = await registrarBaixa({ db, adminUid: 'adm', dados: baixa(), agora });
  assert.equal(b.periodo.inicio, a.periodo.fim);
});

test('Dado um cliente, quando tenta dar baixa, então é negado e nada é gravado', async () => {
  await assert.rejects(registrarBaixa({ db, adminUid: 'ven', dados: baixa(), agora }), { codigo: 'nao_autorizado' });
  assert.equal((await db.collection('pagamentos').get()).size, 0);
});

test('Dado dados inválidos (admin, plano grátis, valor zero), então recusa sem gravar nada', async () => {
  await assert.rejects(registrarBaixa({ db, adminUid: 'adm', dados: baixa({ uid: 'adm' }), agora }), { codigo: 'admin' });
  await assert.rejects(registrarBaixa({ db, adminUid: 'adm', dados: baixa({ plano: 'gratis' }), agora }), { codigo: 'plano' });
  await assert.rejects(registrarBaixa({ db, adminUid: 'adm', dados: baixa({ valor: '0' }), agora }), { codigo: 'valor' });
  await assert.rejects(registrarBaixa({ db, adminUid: 'adm', dados: baixa({ uid: 'nao-existe' }), agora }), { codigo: 'usuario_inexistente' });
  assert.equal((await db.collection('pagamentos').get()).size, 0);
  assert.equal((await db.collection('usuarios/novo/periodos').get()).size, 0);
});

test('Dado uma baixa, quando estorno, então sai da receita e o usuário volta a ficar sem plano', async () => {
  const r = await registrarBaixa({ db, adminUid: 'adm', dados: baixa(), agora });
  await estornarBaixa({ db, adminUid: 'adm', pagamentoId: r.pagamentoId, agora });
  assert.equal((await db.doc('pagamentos/' + r.pagamentoId).get()).data().estornado, true);
  assert.equal((await db.doc('usuarios/novo').get()).data().planoAte, null);
  const f = await listarFinanceiro({ auth, db, adminUid: 'adm', agora });
  assert.equal(f.resumo.receitaTotal, 0);
  await assert.rejects(estornarBaixa({ db, adminUid: 'adm', pagamentoId: r.pagamentoId, agora }), { codigo: 'ja_estornado' });
});

test('Dado plano empilhado, quando estorno a primeira baixa, então é recusado (só a última)', async () => {
  const a = await registrarBaixa({ db, adminUid: 'adm', dados: baixa(), agora });
  await registrarBaixa({ db, adminUid: 'adm', dados: baixa(), agora });
  await assert.rejects(estornarBaixa({ db, adminUid: 'adm', pagamentoId: a.pagamentoId, agora }), { codigo: 'estorno_so_da_ultima' });
});

test('Financeiro: receita do mês, por plano, vencimentos, e a resposta não tem e-mail interno nem quem registrou', async () => {
  await registrarBaixa({ db, adminUid: 'adm', dados: baixa({ valor: '49,90' }), agora });
  await registrarBaixa({ db, adminUid: 'adm', dados: baixa({ uid: 'ven', plano: 'anual', valor: '400' }), agora });
  const f = await listarFinanceiro({ auth, db, adminUid: 'adm', agora });
  assert.equal(f.resumo.receitaMes, 44990);
  assert.deepEqual(f.resumo.porPlano.map((p) => p.plano), ['anual', 'mensal']);
  assert.equal(f.pagamentos.length, 2);
  const txt = JSON.stringify(f);
  assert.ok(!txt.includes(DOMINIO) && !txt.includes('registradoPor'));
  await assert.rejects(listarFinanceiro({ auth, db, adminUid: 'ven', agora }), { codigo: 'nao_autorizado' });
});

test('Pedido de plano: o preço vem da tabela do servidor, nunca do aparelho; fica pendente e não libera nada', async () => {
  const r = await pedirPlano({ db, uid: 'novo', corpo: { plano: 'anual', telas: 2, centavos: 1 }, agora: agora.getTime() });
  assert.equal(r.pedido.centavos, 49499);
  assert.equal((await meuPedido({ db, uid: 'novo' })).pedido.plano, 'anual');
  assert.equal((await db.doc('usuarios/novo').get()).data().planoAte, null, 'pedir não dá acesso');
  assert.equal((await db.collection('usuarios/novo/periodos').get()).size, 0);
});

test('Pedido de plano: plano de administrador, telas demais e o próprio administrador são recusados', async () => {
  await assert.rejects(pedirPlano({ db, uid: 'novo', corpo: { plano: 'gratis', telas: 1 } }), { codigo: 'plano' });
  await assert.rejects(pedirPlano({ db, uid: 'novo', corpo: { plano: 'mensal', telas: 9 } }), { codigo: 'telas' });
  await assert.rejects(pedirPlano({ db, uid: 'adm', corpo: { plano: 'mensal', telas: 1 } }), { codigo: 'admin' });
  assert.equal((await db.collection('pedidosPlano').get()).size, 0);
});

test('Pedir de novo troca a escolha (um pedido por usuário) e o usuário pode cancelar', async () => {
  await pedirPlano({ db, uid: 'novo', corpo: { plano: 'mensal', telas: 1 } });
  await pedirPlano({ db, uid: 'novo', corpo: { plano: 'semestral', telas: 3 } });
  assert.equal((await db.collection('pedidosPlano').get()).size, 1);
  assert.equal((await meuPedido({ db, uid: 'novo' })).pedido.centavos, 38199);
  await cancelarPedido({ db, uid: 'novo' });
  assert.equal((await meuPedido({ db, uid: 'novo' })).pedido, null);
});

test('Painel: pedido pendente aparece com o preço da tabela; a baixa encerra o pedido; o administrador pode descartar', async () => {
  await pedirPlano({ db, uid: 'novo', corpo: { plano: 'trimestral', telas: 1 }, agora: 1 });
  await pedirPlano({ db, uid: 'ven', corpo: { plano: 'mensal', telas: 5 }, agora: 2 });
  let f = await listarFinanceiro({ auth, db, adminUid: 'adm', agora });
  assert.deepEqual(f.pedidos.map((p) => [p.usuario, p.plano, p.centavos]), [['5511944444444', 'trimestral', 8099], ['5511922222222', 'mensal', 9999]]);
  await registrarBaixa({ db, adminUid: 'adm', dados: baixa({ plano: 'trimestral', telas: 1, valor: '80,99' }), agora });
  f = await listarFinanceiro({ auth, db, adminUid: 'adm', agora });
  assert.deepEqual(f.pedidos.map((p) => p.usuario), ['5511922222222']);
  await descartarPedido({ db, adminUid: 'adm', uid: 'ven' });
  assert.equal((await listarFinanceiro({ auth, db, adminUid: 'adm', agora })).pedidos.length, 0);
  await assert.rejects(descartarPedido({ db, adminUid: 'ven', uid: 'ven' }), { codigo: 'nao_autorizado' });
});
