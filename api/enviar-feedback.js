/**
 * POST /api/enviar-feedback  (função da Vercel) — issue #86
 * Cabeçalho: Authorization: Bearer <token de login>
 * Corpo: { tipo: 'sugestao'|'problema'|'elogio', mensagem }
 *
 * Variáveis da Vercel (nunca no código): RESEND_API_KEY, FEEDBACK_EMAIL_PARA e, opcional, FEEDBACK_EMAIL_DE.
 * Só quem está logado envia (sem login = 401): impede que qualquer um na internet use a nossa cota do Resend.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { ErroDeNegocio } = require('../lib/erros');
const { enviarFeedback, usuarioDoToken, LimiteFirestore } = require('../lib/feedback');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  try {
    const admin = iniciar();
    const token = await admin.auth().verifyIdToken(m[1]);
    const dados = req.body || {};
    const r = await enviarFeedback({
      env: process.env, fetch: globalThis.fetch, limitador: new LimiteFirestore(admin.firestore()),
      uid: token.uid, usuario: usuarioDoToken(token), dados: { tipo: dados.tipo, mensagem: dados.mensagem },
    });
    return res.status(200).json({ ok: true, id: r.id });
  } catch (e) {
    if (e instanceof ErroDeNegocio) return res.status(e.status).json({ ok: false, codigo: e.codigo, erro: e.message });
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ ok: false, codigo: 'nao_autorizado' });
    console.error('enviar-feedback falhou:', e && e.code, e && e.message); // nunca a mensagem nem a chave no log
    return res.status(500).json({ ok: false, codigo: 'erro_interno', erro: 'Não foi possível enviar o feedback.' });
  }
};
