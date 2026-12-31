/**
 * GET /api/jogo?casa=...&fora=...&inicio=<ms>  (função da Vercel) — tudo sobre um jogo de futebol: campeonato, estádio, placar, lances, estatísticas e escalação (issues #368 e Mais informações)
 * Cabeçalho: Authorization: Bearer <token de login>. Devolve { dados } ou { semDados: true, motivo }.
 * A chave da API-Football fica só na variável API_FOOTBALL_KEY da Vercel. Nunca erro 500 por causa da API.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { obterJogo } = require('../lib/esportes');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const { casa, fora, inicio } = req.query || {};
  const ms = Number(inicio);
  if (!casa || !fora || String(casa).length > 80 || String(fora).length > 80 || !(ms > 0)) return res.status(400).json({ codigo: 'pedido_invalido' });
  try {
    const admin = iniciar();
    await admin.auth().verifyIdToken(m[1]);
    const col = admin.firestore().collection('cache_titulos');
    const db = {
      ler: async (k) => { const s = await col.doc(k).get(); return s.exists ? s.data() : null; },
      gravar: (k, v) => col.doc(k).set(v)
    };
    const r = await obterJogo({ db, fetch, chave: process.env.API_FOOTBALL_KEY, casa: String(casa), fora: String(fora), inicio: ms });
    res.setHeader('Cache-Control', 'private, max-age=120');
    return res.status(200).json(r);
  } catch (e) {
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ codigo: 'nao_autorizado' });
    console.error('jogo falhou:', e && e.message);
    return res.status(200).json({ semDados: true, motivo: 'indisponivel' });
  }
};
