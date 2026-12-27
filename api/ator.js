/**
 * GET /api/ator?nome=...  (função da Vercel) — página do ator
 * Cabeçalho: Authorization: Bearer <token de login>. Devolve foto, nascimento, local, biografia e filmografia
 * (com o papel de cada obra) do TMDB, com cache no Firestore; ou { semDados: true }. Nunca erro por causa do TMDB.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { obterPessoa } = require('../lib/tmdb');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const { nome } = req.query || {};
  if (!nome || String(nome).length > 120) return res.status(400).json({ codigo: 'pedido_invalido' });
  try {
    const admin = iniciar();
    await admin.auth().verifyIdToken(m[1]);
    const col = admin.firestore().collection('cache_titulos');
    const db = {
      ler: async (k) => { const s = await col.doc(k).get(); return s.exists ? s.data() : null; },
      gravar: (k, v) => col.doc(k).set(v)
    };
    const r = await obterPessoa({ db, fetch, token: process.env.TMDB_READ_TOKEN, nome: String(nome) });
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.status(200).json(r);
  } catch (e) {
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ codigo: 'nao_autorizado' });
    console.error('ator falhou:', e && e.message);
    return res.status(200).json({ semDados: true });
  }
};
