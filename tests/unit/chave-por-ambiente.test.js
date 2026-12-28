// Issue #301: o servidor escolhe a chave do Firebase pelo ambiente da Vercel (DEV = Preview, oficial = Production).
// Sem isso o DEV lia o banco do PROD e o administrador via "sem permissão". Comando: npm run test:unit
const test = require('node:test');
const assert = require('node:assert/strict');
const { escolherChave } = require('../../lib/firebaseAdmin.js');

test('Dado Preview com chave DEV, quando escolho a chave, então usa a DEV', () => {
  const r = escolherChave({ VERCEL_ENV: 'preview', FIREBASE_SERVICE_ACCOUNT: 'prod', FIREBASE_SERVICE_ACCOUNT_DEV: 'dev' });
  assert.equal(r.texto, 'dev'); assert.equal(r.variavel, 'FIREBASE_SERVICE_ACCOUNT_DEV');
});
test('Dado Production, quando escolho a chave, então usa a PROD mesmo existindo a DEV', () => {
  const r = escolherChave({ VERCEL_ENV: 'production', FIREBASE_SERVICE_ACCOUNT: 'prod', FIREBASE_SERVICE_ACCOUNT_DEV: 'dev' });
  assert.equal(r.texto, 'prod');
});
test('Dado Preview sem chave DEV, quando escolho a chave, então cai na chave única (como antes)', () => {
  const r = escolherChave({ VERCEL_ENV: 'preview', FIREBASE_SERVICE_ACCOUNT: 'unica' });
  assert.equal(r.texto, 'unica'); assert.equal(r.variavel, 'FIREBASE_SERVICE_ACCOUNT');
});
test('Dado nenhuma chave, quando escolho, então devolve texto vazio (o servidor avisa qual variável falta)', () => {
  assert.equal(escolherChave({ VERCEL_ENV: 'preview' }).texto, '');
});
