/**
 * POST /api/admin  (função da Vercel) — painel do administrador (issue #95).
 * Cabeçalho: Authorization: Bearer <token de login do administrador>
 * Corpo: { acao: 'listar' } | { acao: 'bloquear' | 'liberar', uid }
 * Uma função só para as ações do painel (o plano Hobby da Vercel limita o número de funções).
 */
const { iniciar, projetoEmUso } = require('../lib/firebaseAdmin');
const { ErroDeNegocio } = require('../lib/criarUsuario');
const { listarUsuarios, definirBloqueio } = require('../lib/adminUsuarios');
const { salvarGratis, apagarGratis } = require('../lib/gratisAdmin'); // conteúdo grátis que o admin cadastra para todos

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); // dados de usuários: nada de cache
  if (req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const corpo = req.body || {};
  try {
    const admin = iniciar();
    const token = await admin.auth().verifyIdToken(m[1], true); // true = recusa token de sessão derrubada
    const ctx = { auth: admin.auth(), db: admin.firestore(), adminUid: token.uid };
    if (corpo.acao === 'listar') return res.status(200).json(Object.assign({ ok: true }, await listarUsuarios(ctx)));
    if (corpo.acao === 'bloquear' || corpo.acao === 'liberar') {
      const r = await definirBloqueio(Object.assign(ctx, { uid: corpo.uid, bloquear: corpo.acao === 'bloquear' }));
      return res.status(200).json(Object.assign({ ok: true }, r));
    }
    if (corpo.acao === 'gratis-salvar') return res.status(200).json(Object.assign({ ok: true }, await salvarGratis({ db: ctx.db, adminUid: ctx.adminUid, item: corpo.item })));
    if (corpo.acao === 'gratis-apagar') return res.status(200).json(Object.assign({ ok: true }, await apagarGratis({ db: ctx.db, adminUid: ctx.adminUid, id: corpo.id })));
    return res.status(400).json({ ok: false, codigo: 'acao_invalida' });
  } catch (e) {
    if (e instanceof ErroDeNegocio) return res.status(e.status).json({ ok: false, codigo: e.codigo, erro: e.message });
    if (e && (e.code || '').startsWith('auth/')) {
      // Login recusado pelo servidor (token de outro projeto, vencido ou derrubado). Log sem dados sensíveis: só o código e o projeto da chave.
      console.error('admin: login recusado', e.code, 'projeto da chave:', projetoEmUso());
      return res.status(401).json({ ok: false, codigo: 'sessao_invalida' });
    }
    console.error('admin falhou:', e && e.code, e && e.message); // sem dados sensíveis no log
    return res.status(500).json({ ok: false, codigo: 'erro_interno', erro: 'Não foi possível concluir. Tente de novo.' });
  }
};
