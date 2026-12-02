/**
 * Firebase Admin na Vercel. A chave de serviço vem SÓ da variável de ambiente FIREBASE_SERVICE_ACCOUNT
 * (JSON em uma linha), configurada no painel da Vercel. Nunca no repositório.
 * No emulador (testes) não precisa de chave.
 */
const admin = require('firebase-admin');

function iniciar() {
  if (admin.apps.length) return admin;
  const emulador = process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST;
  if (emulador) {
    admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'cinehometv-teste' });
  } else {
    if (!process.env.FIREBASE_SERVICE_ACCOUNT) throw new Error('Falta a variável FIREBASE_SERVICE_ACCOUNT na Vercel.');
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  }
  return admin;
}
module.exports = { iniciar };
