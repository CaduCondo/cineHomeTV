/**
 * POST /api/recuperar (a Vercel encaminha para api/sessao.js; o plano Hobby só aceita 12 funções) — Esqueci minha senha e e-mail da conta.
 * Corpo: { acao:'pedir', identificador } | { acao:'confirmar', identificador, codigo }
 *      | { acao:'salvar-email', email }  (esta exige Authorization: Bearer <token de login>)
 * 'pedir' responde SEMPRE o mesmo; 'confirmar' errado responde SEMPRE o mesmo (não revela cadastros).
 */
const { iniciar } = require('./firebaseAdmin');
const { enviarEmail } = require('./email');
const { pedirCodigo, confirmarCodigo, salvarEmail } = require('./recuperarSenha');

const ACOES_RECUPERAR = ['pedir', 'confirmar', 'salvar-email'];

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, codigo: 'metodo_invalido' });
  const corpo = req.body || {};
  try {
    const admin = iniciar(), auth = admin.auth(), db = admin.firestore();
    if (corpo.acao === 'pedir') return res.status(200).json(await pedirCodigo({ auth, db, enviar: enviarEmail }, corpo));
    if (corpo.acao === 'confirmar') return res.status(200).json(await confirmarCodigo({ auth, db }, corpo));
    if (corpo.acao === 'salvar-email') {
      const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
      if (!m) return res.status(401).json({ ok: false, codigo: 'nao_autorizado' });
      const token = await auth.verifyIdToken(m[1], true);
      return res.status(200).json(await salvarEmail({ db }, { uid: token.uid, email: corpo.email }));
    }
    return res.status(400).json({ ok: false, codigo: 'acao_invalida' });
  } catch (e) {
    const c = (e && e.code) || '';
    if (c.startsWith('auth/id-token') || c === 'auth/user-disabled') return res.status(401).json({ ok: false, codigo: 'nao_autorizado' });
    console.error('recuperar falhou:', c, e && e.message); // sem e-mail, código ou token no log
    return res.status(500).json({ ok: false, codigo: 'erro_interno' });
  }
}

module.exports = { handler, ACOES_RECUPERAR };
