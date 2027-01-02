/**
 * A programação pelo servidor usa o provedor da lista IMPORTADA, que é só do administrador (02/jan/2027).
 * Contra o emulador do Firebase. Comando: npm run test:api
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { exigirAdmin } = require('../../lib/epgProxy');

let db;
before(async () => {
  admin.initializeApp({ projectId: 'cinehometv-teste' }); db = admin.firestore();
  await db.doc('usuarios/adm').set({ papel: 'admin' });
  await db.doc('usuarios/cli').set({ papel: 'cliente', planoAte: new Date(Date.now() + 86400000) });
});
after(async () => { await admin.app().delete(); });

test('Dado o administrador, quando pede a programação, então passa', async () => { await exigirAdmin(db, 'adm'); });
test('Dado um cliente (até com plano ativo), quando pede a programação, então 403 e nada do provedor sai', async () => {
  await assert.rejects(() => exigirAdmin(db, 'cli'), (e) => e.codigo === 'so_admin' && e.status === 403);
});
test('Dado uma conta que não existe no banco, quando pede a programação, então 403', async () => {
  await assert.rejects(() => exigirAdmin(db, 'fantasma'), (e) => e.status === 403);
});
