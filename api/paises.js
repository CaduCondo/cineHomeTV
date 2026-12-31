/**
 * POST /api/paises  { tipo: 'filme'|'serie', itens: [{ id, titulo, ano }] }  (função da Vercel)
 * Exige login. Devolve { fichas: { [id]: { pais, idioma, ... } } } com o país e o idioma original de até 24 títulos,
 * direto do TMDB e sem gravar no banco (preenche o filtro País do catálogo inteiro aos poucos). Sem token do TMDB: { fichas: {} }.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { paisesEmLote, MAX_LOTE } = require('../lib/tmdb');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const { tipo, itens } = req.body || {};
  if (!['filme', 'serie'].includes(tipo) || !Array.isArray(itens) || !itens.length || itens.length > MAX_LOTE) return res.status(400).json({ codigo: 'pedido_invalido' });
  const limpos = itens.map((x) => ({ id: String((x || {}).id || '').slice(0, 40), titulo: String((x || {}).titulo || '').slice(0, 200), ano: Number((x || {}).ano) || undefined })).filter((x) => x.id && x.titulo);
  try {
    await iniciar().auth().verifyIdToken(m[1]);
    if (!process.env.TMDB_READ_TOKEN) return res.status(200).json({ fichas: {} });
    return res.status(200).json({ fichas: await paisesEmLote({ fetch, token: process.env.TMDB_READ_TOKEN, tipo, itens: limpos }) });
  } catch (e) {
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ codigo: 'nao_autorizado' });
    console.error('paises falhou:', e && e.message);
    return res.status(200).json({ fichas: {} });
  }
};
