/**
 * GET /api/titulo?tipo=filme|serie&titulo=...&ano=2020  (função da Vercel) — issues #160/#161
 * Cabeçalho: Authorization: Bearer <token de login>. Devolve os dados do TMDB (com cache no Firestore)
 * ou { semDados: true }; nunca erro por causa do TMDB.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { obterTitulo } = require('../lib/tmdb');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const { tipo, titulo, ano } = req.query || {};
  if (!['filme', 'serie'].includes(tipo) || !titulo || String(titulo).length > 200) return res.status(400).json({ codigo: 'pedido_invalido' });
  try {
    const admin = iniciar();
    await admin.auth().verifyIdToken(m[1]);
    const col = admin.firestore().collection('cache_titulos');
    const db = {
      ler: async (k) => { const s = await col.doc(k).get(); return s.exists ? s.data() : null; },
      gravar: (k, v) => col.doc(k).set(v)
    };
    const r = await obterTitulo({ db, fetch, token: process.env.TMDB_READ_TOKEN, tipo, titulo: String(titulo), ano: ano ? Number(ano) : undefined });
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.status(200).json(r);
  } catch (e) {
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ codigo: 'nao_autorizado' });
    console.error('titulo falhou:', e && e.message);
    return res.status(200).json({ semDados: true });
  }
};
