const test = require('node:test');
const assert = require('node:assert/strict');
const { enviarEmail } = require('../../lib/email.js');

const msg = { para: 'a@b.com', assunto: 'Código', texto: 'Seu código: 123456' };

test('Dado GMAIL_USUARIO e GMAIL_SENHA_APP, quando envia, então usa o Gmail (senha sem espaços) e não o Resend', async () => {
  let cred, enviado, chamouResend = false;
  const criarTransporte = (c) => { cred = c; return { sendMail: async (m) => { enviado = m; } }; };
  const env = { GMAIL_USUARIO: 'eu@gmail.com', GMAIL_SENHA_APP: 'abcd efgh ijkl mnop', RESEND_API_KEY: 'x' };
  assert.equal(await enviarEmail(msg, { env, criarTransporte, buscar: async () => { chamouResend = true; } }), true);
  assert.deepEqual(cred, { usuario: 'eu@gmail.com', senha: 'abcdefghijklmnop' });
  assert.equal(enviado.to, 'a@b.com');
  assert.match(enviado.from, /eu@gmail\.com/);
  assert.equal(chamouResend, false);
});

test('Dado o Gmail recusando, quando envia, então o erro não vaza o e-mail da pessoa', async () => {
  const criarTransporte = () => ({ sendMail: async () => { const e = new Error('550 a@b.com rejeitado'); e.responseCode = 535; throw e; } });
  await assert.rejects(enviarEmail(msg, { env: { GMAIL_USUARIO: 'eu@gmail.com', GMAIL_SENHA_APP: 'x' }, criarTransporte }), (e) => /535/.test(e.message) && !/a@b\.com/.test(e.message));
});

test('Dado só RESEND_API_KEY, quando envia, então usa o Resend', async () => {
  let url;
  await enviarEmail(msg, { env: { RESEND_API_KEY: 'k' }, buscar: async (u) => { url = u; return { ok: true }; } });
  assert.match(url, /resend\.com/);
});

test('Dado nenhuma configuração, quando envia, então avisa o que falta', async () => {
  await assert.rejects(enviarEmail(msg, { env: {} }), /GMAIL_USUARIO/);
});
