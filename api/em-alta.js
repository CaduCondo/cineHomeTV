/**
 * /api/em-alta  (função da Vercel) — issue #126. Exige login.
 *  POST { nome }  → soma uma abertura do canal (sem adulto: o aparelho não manda).
 *  GET            → { canais: [{ chave, nome, n }] } os 10 mais abertos nas últimas 3 horas.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { registrar, top10 } = require('../lib/emAlta');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  try {
    const admin = iniciar();
    await admin.auth().verifyIdToken(m[1]);
    const col = admin.firestore().collection('em_alta');
    const FieldValue = admin.firestore.FieldValue;
    const db = {
      somar: (id, d, n) => col.doc(id).set({ ...d, n: FieldValue.increment(n || 1) }, { merge: true }),
      listarDesde: async (hora) => (await col.where('hora', '>=', hora).get()).docs.map((x) => x.data())
    };
    if (req.method === 'POST') return res.status(200).json({ ok: await registrar({ db, nome: (req.body || {}).nome, n: (req.body || {}).n }) });
    return res.status(200).json({ canais: await top10({ db }) });
  } catch (e) {
    if (e && (e.code || '').startsWith('auth/')) return res.status(401).json({ codigo: 'nao_autorizado' });
    console.error('em-alta falhou:', e && e.message);
    return res.status(200).json({ canais: [] }); // sem erro na tela: "Em Alta" fica vazio
  }
};
