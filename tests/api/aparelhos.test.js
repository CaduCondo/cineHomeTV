/**
 * Telas ao mesmo tempo no servidor, contra os emuladores do Firebase. Comando: npm run test:api
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { entrar, batimento, sair } = require('../../lib/aparelhos');

let db;
const DIA = 86400000, T0 = Date.parse('2026-12-09T12:00:00Z');
before(() => { if (!admin.apps.length) admin.initializeApp({ projectId: 'cinehometv-teste' }); db = admin.firestore(); });
after(async () => { await Promise.all(admin.apps.map((a) => a.delete())); });
async function limpar() {
  const docs = await db.collection('usuarios').listDocuments();
  await Promise.all(docs.map((d) => db.recursiveDelete(d)));
}
async function conta(uid, papel, telas) {
  await db.doc('usuarios/' + uid).set({ usuario: uid, papel });
  if (telas) await db.doc('usuarios/' + uid + '/periodos/p').set({ plano: 'mensal', telas, inicio: T0 - DIA, fim: T0 + 30 * DIA });
}
beforeEach(async () => { await limpar(); await conta('um', 'cliente', 1); await conta('dois', 'cliente', 2); await conta('adm', 'admin'); await conta('vencido', 'cliente'); });

test('Dado plano de 1 tela, quando um segundo aparelho entra, então o primeiro é derrubado e o segundo segue', async () => {
  await entrar({ db, uid: 'um', aparelhoId: 'tv', agora: T0 });
  assert.deepEqual(await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 1000 }), { ok: true });
  const r = await entrar({ db, uid: 'um', aparelhoId: 'celular', agora: T0 + 2000 });
  assert.deepEqual(r.derrubados, ['tv']);
  assert.deepEqual(await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 3000 }), { ok: false, codigo: 'derrubado' });
  assert.deepEqual(await batimento({ db, uid: 'um', aparelhoId: 'celular', agora: T0 + 3000 }), { ok: true });
});

test('Dado plano de 2 telas, quando entram 3 aparelhos, então cai só o mais antigo', async () => {
  await entrar({ db, uid: 'dois', aparelhoId: 'a', agora: T0 });
  await entrar({ db, uid: 'dois', aparelhoId: 'b', agora: T0 + 1000 });
  const r = await entrar({ db, uid: 'dois', aparelhoId: 'c', agora: T0 + 2000 });
  assert.deepEqual(r.derrubados, ['a']);
  assert.equal((await batimento({ db, uid: 'dois', aparelhoId: 'b', agora: T0 + 3000 })).ok, true);
});

test('Dado um aparelho derrubado, quando ele entra de novo, então volta e derruba o outro', async () => {
  await entrar({ db, uid: 'um', aparelhoId: 'tv', agora: T0 });
  await entrar({ db, uid: 'um', aparelhoId: 'celular', agora: T0 + 1000 });
  const r = await entrar({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 2000 });
  assert.deepEqual(r.derrubados, ['celular']);
  assert.equal((await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 3000 })).ok, true);
});

test('Dado o administrador, quando entra em vários aparelhos, então ninguém é derrubado', async () => {
  for (const id of ['a', 'b', 'c']) assert.deepEqual((await entrar({ db, uid: 'adm', aparelhoId: id, agora: T0 })).derrubados, []);
});

test('Dado plano vencido (tipo sem_plano), quando entra, então ENTRA sem ocupar tela e o acesso à lista fica fechado', async () => {
  const r = await entrar({ db, uid: 'vencido', aparelhoId: 'a', agora: T0 });
  assert.equal(r.ok, true);
  assert.equal(r.semPlano, true);
  assert.equal((await db.collection('usuarios/vencido/aparelhos').get()).size, 0, 'sem plano não ocupa vaga de tela');
  assert.equal((await db.doc('usuarios/vencido').get()).data().planoAte, null);
});
test('Dado plano ativo, quando entra, então o servidor grava até quando vale (planoAte), que a regra do banco usa', async () => {
  await entrar({ db, uid: 'um', aparelhoId: 'tv', agora: T0 });
  assert.ok((await db.doc('usuarios/um').get()).data().planoAte, 'planoAte gravado');
});

test('Dado o batimento, quando passa menos de 2 minutos, então não grava no banco (poupa a cota do Firestore)', async () => {
  await entrar({ db, uid: 'um', aparelhoId: 'tv', agora: T0 });
  await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 60000 });
  assert.equal((await db.doc('usuarios/um/aparelhos/tv').get()).data().ultimoSinal, T0);
  await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 121000 });
  assert.equal((await db.doc('usuarios/um/aparelhos/tv').get()).data().ultimoSinal, T0 + 121000);
});

test('Dado um aparelho que sai, quando sai, então a vaga é liberada e ninguém é derrubado pelo próximo', async () => {
  await entrar({ db, uid: 'um', aparelhoId: 'tv', agora: T0 });
  await sair({ db, uid: 'um', aparelhoId: 'tv' });
  assert.deepEqual((await entrar({ db, uid: 'um', aparelhoId: 'celular', agora: T0 + 1000 })).derrubados, []);
});

test('Dado um aparelho nunca registrado e conta sem plano, quando dá batimento, então segue sem criar vaga', async () => {
  const r = await batimento({ db, uid: 'vencido', aparelhoId: 'fantasma', agora: T0 });
  assert.equal(r.ok, true);
  assert.equal((await db.collection('usuarios/vencido/aparelhos').get()).size, 0);
});

test('Dado um código de aparelho esquisito, quando registra, então é recusado (nada de caminho de banco forjado)', async () => {
  await assert.rejects(entrar({ db, uid: 'um', aparelhoId: '../outro', agora: T0 }), { codigo: 'aparelho_invalido' });
  await assert.rejects(entrar({ db, uid: 'um', aparelhoId: '', agora: T0 }), { codigo: 'aparelho_invalido' });
});

test('Dado duas contas, quando uma entra, então não derruba aparelhos da outra', async () => {
  await entrar({ db, uid: 'um', aparelhoId: 'tv', agora: T0 });
  await entrar({ db, uid: 'dois', aparelhoId: 'tv', agora: T0 + 1000 });
  assert.equal((await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 2000 })).ok, true);
});

test('Dado um aparelho que logou mas o servidor não registrou, quando dá o batimento, então volta sozinho e não é derrubado', async () => {
  assert.deepEqual((await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 })).ok, true);
  assert.equal((await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 1000 })).ok, true);
});

test('Dado plano de 1 tela e aparelho sem registro, quando ele volta, então respeita o limite e derruba o mais antigo', async () => {
  await entrar({ db, uid: 'um', aparelhoId: 'celular', agora: T0 });
  const r = await batimento({ db, uid: 'um', aparelhoId: 'tv', agora: T0 + 1000 });
  assert.deepEqual(r.derrubados, ['celular']);
  assert.deepEqual(await batimento({ db, uid: 'um', aparelhoId: 'celular', agora: T0 + 2000 }), { ok: false, codigo: 'derrubado' });
});

test('Dado um aparelho parado além da janela de online, quando acorda, então volta pela regra do limite e não sai do login', async () => {
  await entrar({ db, uid: 'dois', aparelhoId: 'a', agora: T0 });
  assert.equal((await batimento({ db, uid: 'dois', aparelhoId: 'a', agora: T0 + 10 * 60000 })).ok, true);
});

test('Dado o administrador, quando o aparelho some e volta, então nunca é derrubado', async () => {
  assert.equal((await batimento({ db, uid: 'adm', aparelhoId: 'x', agora: T0 })).ok, true);
});
