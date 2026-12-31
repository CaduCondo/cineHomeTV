/**
 * Envio de e-mail pelo Resend (https://resend.com). A chave vem SÓ da variável RESEND_API_KEY da Vercel,
 * nunca do repositório. Remetente: EMAIL_DE (precisa ser um domínio verificado no Resend); sem ela usa
 * onboarding@resend.dev, que só entrega no e-mail dono da conta Resend (serve para teste).
 * `buscar` (fetch) entra de fora para os testes usarem um Resend falso.
 */
async function enviarEmail({ para, assunto, texto }, { env = process.env, buscar = fetch } = {}) {
  if (!env.RESEND_API_KEY) throw new Error('Falta a variável RESEND_API_KEY na Vercel.');
  const r = await buscar('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_DE || 'CineHomeTV <onboarding@resend.dev>', to: [para], subject: assunto, text: texto })
  });
  if (!r.ok) throw new Error('O Resend recusou o envio (HTTP ' + r.status + ').'); // sem o corpo: pode ter o e-mail da pessoa
  return true;
}
module.exports = { enviarEmail };
