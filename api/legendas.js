/**
 * GET /api/legendas?acao=buscar&tipo=filme|episodio&tmdb=ID&titulo=...&ano=2020&temporada=1&episodio=2
 * GET /api/legendas?acao=baixar&id=FILE_ID   → { vtt }
 * Cabeçalho: Authorization: Bearer <token de login>. Função de servidor (issue #392): a chave do OpenSubtitles
 * (API_TRADUCTION_KEY) fica só aqui. Erros viram { codigo } que a tela traduz; nunca vazam chave nem detalhe interno.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { buscar, baixar } = require('../lib/legendas');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const q = req.query || {};
  const chave = process.env.API_TRADUCTION_KEY;
  try {
    const admin = iniciar();
    await admin.auth().verifyIdToken(m[1]);
    if (q.acao === 'buscar') {
      const tipo = q.tipo === 'episodio' ? 'episodio' : 'filme';
      if (!q.tmdb && !q.titulo) return res.status(400).json({ codigo: 'pedido_invalido' });
      const r = await buscar({ fetch, chave, pedido: { tipo, tmdbId: q.tmdb && Number(q.tmdb), titulo: String(q.titulo || '').slice(0, 200), ano: q.ano && Number(q.ano), temporada: Number(q.temporada) || 1, episodio: Number(q.episodio) || 1 } });
      return res.status(200).json(r);
    }
    if (q.acao === 'baixar') {
      if (!/^\d{1,12}$/.test(String(q.id || ''))) return res.status(400).json({ codigo: 'pedido_invalido' });
      const db = admin.firestore();
      const colecao = (nome) => ({ ler: async (k) => { const s = await db.collection(nome).doc(k).get(); return s.exists ? s.data() : null; }, gravar: (k, v) => db.collection(nome).doc(k).set(v) });
      const r = await baixar({ fetch, chave, fileId: q.id, cache: colecao('cache_legendas'), cota: colecao('cota_legendas'), hoje: new Date().toISOString().slice(0, 10),
        limite: Number(process.env.LEGENDAS_LIMITE_DIARIO) || undefined, usuario: process.env.OPENSUBTITLES_USER, senha: process.env.OPENSUBTITLES_PASSWORD });
      return res.status(200).json(r);
    }
    return res.status(400).json({ codigo: 'pedido_invalido' });
  } catch (e) {
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ codigo: 'nao_autorizado' });
    console.error('legendas falhou:', e && e.message);
    return res.status(200).json({ ok: false, codigo: 'indisponivel' });
  }
};
