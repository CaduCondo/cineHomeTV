/**
 * Limites do plano no servidor, contra os emuladores do Firebase (issue #472). Comando: npm run test:api
 *   1. Telas: plano de X telas aceita X aparelhos ao mesmo tempo e NUNCA X+1 (o mais antigo cai e perde o acesso).
 *   2. Datas-limite: 1 dia antes funciona, no dia funciona (até 23:59 de Brasília), 1 dia depois não funciona.
 */
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { entrar, batimento } = require('../../lib/aparelhos');

let db;
const DIA = 86400000, T0 = Date.parse('2027-01-10T12:00:00Z');
before(() => { if (!admin.apps.length) admin.initializeApp({ projectId: 'cinehometv-teste' }); db = admin.firestore(); });
after(async () => { await Promise.all(admin.apps.map((a) => a.delete())); });
beforeEach(async () => {
  const docs = await db.collection('usuarios').listDocuments();
  await Promise.all(docs.map((d) => db.recursiveDelete(d)));
});
async function conta(uid, telas, fim) {
  await db.doc('usuarios/' + uid).set({ usuario: uid, papel: 'cliente' });
  await db.doc('usuarios/' + uid + '/periodos/p').set({ plano: 'mensal', telas, inicio: T0 - 20 * DIA, fim });
}

for (const X of [1, 2, 3, 4, 5]) {
  test('Dado um plano de ' + X + ' tela(s), quando entram ' + X + ' aparelhos, então todos funcionam; o ' + (X + 1) + 'º derruba só o mais antigo', async () => {
    const uid = 'u' + X;
    await conta(uid, X, T0 + 30 * DIA);
    const ids = [];
    for (let i = 0; i < X; i++) {
      ids.push('aparelho' + i);
      const r = await entrar({ db, uid, aparelhoId: ids[i], agora: T0 + i * 1000 });
      assert.deepEqual(r.derrubados, [], 'até ' + X + ' aparelhos ninguém cai');
    }
    for (const id of ids) assert.equal((await batimento({ db, uid, aparelhoId: id, agora: T0 + 60000 })).ok, true, id + ' segue funcionando');
    const extra = await entrar({ db, uid, aparelhoId: 'extra', agora: T0 + 120000 });
    assert.deepEqual(extra.derrubados, ['aparelho0'], 'o mais antigo cai');
    assert.deepEqual(await batimento({ db, uid, aparelhoId: 'aparelho0', agora: T0 + 121000 }), { ok: false, codigo: 'derrubado' }, 'o que caiu perde o acesso');
    const ativos = (await db.collection('usuarios/' + uid + '/aparelhos').get()).docs.filter((d) => !d.data().derrubado);
    assert.equal(ativos.length, X, 'nunca há ' + (X + 1) + ' aparelhos ativos ao mesmo tempo');
  });
}

// O plano foi contratado no meio do dia: vence em 01/02/2027 às 15:00 de Brasília (18:00 UTC). Vale o dia 01/02 inteiro.
const FIM = Date.parse('2027-02-01T18:00:00Z');
const quando = {
  'um dia antes (31/01, 12:00)': Date.parse('2027-01-31T15:00:00Z'),
  'no dia do vencimento, de manhã (01/02, 00:00)': Date.parse('2027-02-01T03:00:00Z'),
  'no dia do vencimento, depois da hora contratada (01/02, 20:00)': Date.parse('2027-02-01T23:00:00Z'),
  'no último minuto do dia (01/02, 23:59)': Date.parse('2027-02-02T02:59:00Z')
};
for (const [nome, agora] of Object.entries(quando)) {
  test('Dado o plano que vence em 01/02, quando é ' + nome + ', então o acesso funciona e a lista importada segue aberta', async () => {
    await conta('d', 1, FIM);
    const r = await entrar({ db, uid: 'd', aparelhoId: 'tv', agora });
    assert.equal(r.semPlano, undefined, 'entrou COM plano');
    assert.equal((await batimento({ db, uid: 'd', aparelhoId: 'tv', agora: agora + 1000 })).ok, true);
    const ate = (await db.doc('usuarios/d').get()).data().planoAte.toMillis();
    assert.equal(ate, Date.parse('2027-02-02T03:00:00Z'), 'planoAte (o que o banco compara) = 00:00 de 02/02 em Brasília');
  });
}
test('Dado o plano que vence em 01/02, quando chega 02/02 às 00:00 (um dia depois), então NÃO funciona: entra sem plano e o banco fecha a lista', async () => {
  await conta('d', 1, FIM);
  const r = await entrar({ db, uid: 'd', aparelhoId: 'tv', agora: Date.parse('2027-02-02T03:00:00Z') });
  assert.equal(r.semPlano, true);
  assert.equal((await db.doc('usuarios/d').get()).data().planoAte, null);
  assert.equal((await db.collection('usuarios/d/aparelhos').get()).size, 0, 'não ocupa tela');
});
