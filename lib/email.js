/**
 * Envio de e-mail do "Esqueci minha senha". Duas formas, escolhidas pelas variáveis da Vercel (nunca do repositório):
 *  1) GMAIL (grátis, entrega para qualquer pessoa): GMAIL_USUARIO (o endereço @gmail.com) + GMAIL_SENHA_APP
 *     (senha de app de 16 letras; exige a verificação em duas etapas ligada na conta Google). Limite de uma conta
 *     pessoal: cerca de 500 e-mails por dia, mais que suficiente para códigos de recuperação.
 *  2) RESEND (https://resend.com): RESEND_API_KEY (+ EMAIL_DE com domínio verificado; sem ela só entrega no dono da conta).
 * Se as duas existirem, o Gmail vence. `buscar` (fetch) e `criarTransporte` entram de fora para os testes usarem falsos.
 */
function criarTransporteGmail({ usuario, senha }) {
  const nodemailer = require('nodemailer'); // carregado só quando usa Gmail
  return nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: usuario, pass: senha }, connectionTimeout: 10000, socketTimeout: 15000 });
}

async function enviarEmail({ para, assunto, texto }, { env = process.env, buscar = fetch, criarTransporte = criarTransporteGmail } = {}) {
  if (env.GMAIL_USUARIO && env.GMAIL_SENHA_APP) {
    const senha = String(env.GMAIL_SENHA_APP).replace(/\s+/g, ''); // o Google mostra a senha em blocos de 4; espaços não valem
    const t = criarTransporte({ usuario: env.GMAIL_USUARIO, senha });
    try {
      await t.sendMail({ from: '"CineHomeTV" <' + env.GMAIL_USUARIO + '>', to: para, subject: assunto, text: texto });
    } catch (e) {
      // sem a mensagem original: ela pode trazer o e-mail da pessoa. Só o código do erro ajuda a achar o problema.
      throw new Error('O Gmail recusou o envio (' + ((e && (e.responseCode || e.code)) || 'erro') + ').');
    }
    return true;
  }
  if (!env.RESEND_API_KEY) throw new Error('Falta configurar o envio de e-mail na Vercel (GMAIL_USUARIO e GMAIL_SENHA_APP, ou RESEND_API_KEY).');
  const r = await buscar('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_DE || 'CineHomeTV <onboarding@resend.dev>', to: [para], subject: assunto, text: texto })
  });
  if (!r.ok) throw new Error('O Resend recusou o envio (HTTP ' + r.status + ').'); // sem o corpo: pode ter o e-mail da pessoa
  return true;
}
module.exports = { enviarEmail };
