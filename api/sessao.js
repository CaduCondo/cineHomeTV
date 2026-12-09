/**
 * POST /api/sessao  (função da Vercel) — telas ao mesmo tempo (aparelhos conectados).
 * Cabeçalho: Authorization: Bearer <token de login>
 * Corpo: { acao: 'entrar' | 'batimento' | 'sair', aparelhoId }
 * Respostas: { ok:true, ... } | { ok:false, codigo:'derrubado' } (aparelho derrubado) | 401 { codigo:'nao_autorizado' }.
 * Quem é o usuário vem do TOKEN (nunca do corpo): ninguém derruba o aparelho de outra conta.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { entrar, batimento, sair, ErroDeAparelho } = require('../lib/aparelhos');

const ACOES = { entrar, batimento, sair };

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const corpo = req.body || {};
  const acao = ACOES[corpo.acao];
  if (!acao) return res.status(400).json({ ok: false, codigo: 'acao_invalida' });
  try {
    const admin = iniciar();
    // true = recusa token de conta bloqueada/desativada (o bloqueio do painel vale na hora)
    const token = await admin.auth().verifyIdToken(m[1], true);
    const r = await acao({ db: admin.firestore(), uid: token.uid, aparelhoId: corpo.aparelhoId });
    return res.status(200).json(r);
  } catch (e) {
    if (e instanceof ErroDeAparelho) return res.status(e.status).json({ ok: false, codigo: e.codigo, erro: e.message });
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ ok: false, codigo: 'nao_autorizado' });
    console.error('sessao falhou:', e && e.code, e && e.message); // sem dados sensíveis no log
    return res.status(500).json({ ok: false, codigo: 'erro_interno' });
  }
};
