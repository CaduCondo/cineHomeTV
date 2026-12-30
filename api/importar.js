/**
 * POST /api/importar  (função da Vercel) — importa a lista do provedor NO SERVIDOR e publica para todos.
 * Cabeçalho: Authorization: Bearer <token de login do administrador>
 * Corpo: { acao: 'testar' | 'parte' | 'concluir' | 'm3u', ... } (detalhes em lib/importarServidor.js)
 * Só administrador. Usuário e senha do provedor vêm no corpo, são usados e nunca gravados nem escritos em log.
 */
const { iniciar, projetoEmUso } = require('../lib/firebaseAdmin');
const { ErroDeNegocio } = require('../lib/criarUsuario');
const I = require('../lib/importarServidor');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const c = req.body || {};
  const dados = { servidores: c.servidores, user: String(c.user || ''), pass: String(c.pass || '') };
  try {
    const admin = iniciar();
    const token = await admin.auth().verifyIdToken(m[1], true);
    const db = admin.firestore();
    await I.exigirAdmin(db, token.uid);
    const deps = { buscar: fetch };
    let r;
    if (c.acao === 'testar') r = await I.testar(dados, deps);
    else if (c.acao === 'parte') r = await I.parte({ db, deps, dados, parte: c.parte, versao: c.versao, inicio: c.inicio });
    else if (c.acao === 'concluir') r = await I.concluir({ db, deps, dados, versao: c.versao, ids: c.ids, qtd: c.qtd, avisos: c.avisos });
    else if (c.acao === 'm3u') r = await I.importarM3u({ db, deps, url: c.url, versao: c.versao });
    else return res.status(400).json({ ok: false, codigo: 'acao_invalida' });
    return res.status(200).json(Object.assign({ ok: true }, r));
  } catch (e) {
    if (e instanceof ErroDeNegocio) return res.status(e.status).json({ ok: false, codigo: e.codigo, erro: e.message });
    if (e && (e.code || '').startsWith('auth/')) {
      console.error('importar: login recusado', e.code, 'projeto da chave:', projetoEmUso());
      return res.status(401).json({ ok: false, codigo: 'sessao_invalida' });
    }
    console.error('importar falhou:', e && e.code, e && e.message); // sem dados sensíveis: a mensagem não leva o endereço do provedor
    return res.status(500).json({ ok: false, codigo: 'erro_interno', erro: 'Não foi possível concluir. Tente de novo.' });
  }
};
