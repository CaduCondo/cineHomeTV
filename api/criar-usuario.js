/**
 * POST /api/criar-usuario  (função da Vercel)
 * Cabeçalho: Authorization: Bearer <token de login do administrador>
 * Corpo: { modo: 'auto'|'manual', usuario?, plano, telas }
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { criarUsuario, ErroDeNegocio } = require('../lib/criarUsuario');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); // a resposta tem a senha: nada de cache
  if (req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  try {
    const admin = iniciar();
    const token = await admin.auth().verifyIdToken(m[1]);
    const r = await criarUsuario({ auth: admin.auth(), db: admin.firestore(), adminUid: token.uid, dados: req.body || {} });
    return res.status(200).json({ ok: true, usuario: r.usuario, senha: r.senha, periodo: r.periodo });
  } catch (e) {
    if (e instanceof ErroDeNegocio) return res.status(e.status).json({ ok: false, codigo: e.codigo, erro: e.message });
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ ok: false, codigo: 'nao_autorizado' });
    console.error('criar-usuario falhou:', e && e.code, e && e.message); // sem dados sensíveis no log
    return res.status(500).json({ ok: false, codigo: 'erro_interno', erro: 'Não foi possível criar o usuário.' });
  }
};
