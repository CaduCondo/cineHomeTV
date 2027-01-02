/**
 * GET /api/epg?acao=curta|tabela|serie|filme&id=NUMERO_DO_CANAL[&limite=12]  (função da Vercel). Exige login de administrador.
 * Só o ADMINISTRADOR (a lista importada é só da conta dele). Busca a programação do canal no provedor da lista publicada (o aparelho não escolhe o endereço).
 * Regras e segurança em lib/epgProxy.js. Resposta: o JSON do provedor, como veio.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { programacao, exigirAdmin, ErroEpg } = require('../lib/epgProxy');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  if (req.method !== 'GET') return res.status(405).json({ codigo: 'metodo_invalido' });
  try {
    const admin = iniciar();
    const { uid } = await admin.auth().verifyIdToken(m[1]);
    await exigirAdmin(admin.firestore(), uid); // a lista importada é só do administrador (02/jan/2027)
    const snap = await admin.firestore().doc('catalogo/atual').get();
    let meta = null;
    try { meta = snap.exists ? JSON.parse(snap.data().meta) : null; } catch (e) { meta = null; }
    const corpo = await programacao(req.query || {}, uid, { buscar: fetch, meta });
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).send(corpo);
  } catch (e) {
    if (e instanceof ErroEpg) return res.status(e.status).json({ codigo: e.codigo });
    if (e && String(e.code || '').startsWith('auth/')) return res.status(401).json({ codigo: 'nao_autorizado' });
    console.error('epg falhou:', e && e.message); // sem endereço nem senha no log
    return res.status(502).json({ codigo: 'provedor_erro' });
  }
};
