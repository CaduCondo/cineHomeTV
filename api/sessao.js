/**
 * POST /api/sessao  (função da Vercel) — telas ao mesmo tempo (aparelhos conectados).
 * Cabeçalho: Authorization: Bearer <token de login>
 * Corpo: { acao: 'entrar' | 'batimento' | 'sair', aparelhoId } | { acao: 'pedir-plano', plano, telas } | { acao: 'meu-pedido' } | { acao: 'cancelar-pedido' }
 * Respostas: { ok:true, ... } | { ok:false, codigo:'derrubado' } (aparelho derrubado) | 401 { codigo:'nao_autorizado' }.
 * Quem é o usuário vem do TOKEN (nunca do corpo): ninguém derruba o aparelho de outra conta.
 */
const { iniciar } = require('../lib/firebaseAdmin');
const { entrar, batimento, sair, ErroDeAparelho } = require('../lib/aparelhos');
// Esqueci minha senha vive aqui para não passar de 12 funções na Vercel (plano Hobby); /api/recuperar é reescrito para cá.
const recuperar = require('../lib/recuperarHandler');
// Cadastro feito pelo próprio usuário (WhatsApp = login) mora aqui pelo mesmo motivo (limite de 12 funções).
const { cadastrar, pedirCodigoCadastro, ErroDeCadastro } = require('../lib/cadastro');
const { enviarEmail } = require('../lib/email');
// Pedido de plano do próprio usuário (pagamento por fora + baixa do administrador) também mora aqui: limite de 12 funções.
const { pedirPlano, meuPedido, cancelarPedido } = require('../lib/pedidosPlano');

// Conteúdo grátis cadastrado pelo administrador: qualquer conta logada (com ou sem plano) lê. Só valida licença; nunca toca em catalogo/*.
const { listarGratis } = require('../lib/gratisAdmin');
const gratisListar = async ({ db }) => ({ ok: true, itens: await listarGratis(db) });

const ACOES = { entrar, batimento, sair, 'pedir-plano': pedirPlano, 'meu-pedido': meuPedido, 'cancelar-pedido': cancelarPedido, 'gratis-listar': gratisListar };

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ codigo: 'metodo_invalido' });
  // pedir/confirmar não têm login (é justamente quem esqueceu a senha); salvar-email confere o token dentro do handler
  if (req.body && recuperar.ACOES_RECUPERAR.includes(req.body.acao)) return recuperar.handler(req, res);
  if (req.body && ['cadastrar', 'cadastro-pedir'].includes(req.body.acao)) return cadastro(req, res);
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ codigo: 'nao_autorizado' });
  const corpo = req.body || {};
  const acao = ACOES[corpo.acao];
  if (!acao) return res.status(400).json({ ok: false, codigo: 'acao_invalida' });
  try {
    const admin = iniciar();
    // true = recusa token de conta bloqueada/desativada (o bloqueio do painel vale na hora)
    const token = await admin.auth().verifyIdToken(m[1], true);
    const r = await acao({ db: admin.firestore(), uid: token.uid, aparelhoId: corpo.aparelhoId, corpo });
    return res.status(200).json(r);
  } catch (e) {
    if (e instanceof ErroDeAparelho) return res.status(e.status).json({ ok: false, codigo: e.codigo, erro: e.message });
    // Só desloga quando a conta/token é recusada de verdade. Falha passageira (auth/internal-error, rede ao buscar
    // as chaves do Google) ou token vencido NÃO pode mandar o usuário para o login: o app tenta de novo.
    const c = (e && e.code) || '';
    if (['auth/user-disabled', 'auth/user-not-found', 'auth/id-token-revoked'].includes(c)) return res.status(401).json({ ok: false, codigo: 'nao_autorizado' });
    if (c === 'auth/id-token-expired') return res.status(401).json({ ok: false, codigo: 'token_expirado' });
    if (c.startsWith('auth/')) return res.status(503).json({ ok: false, codigo: 'tente_de_novo' });
    console.error('sessao falhou:', e && e.code, e && e.message); // sem dados sensíveis no log
    return res.status(500).json({ ok: false, codigo: 'erro_interno' });
  }
};

/** Cadastro sem login. O IP vem do cabeçalho da Vercel (não do corpo): o aparelho não escolhe o próprio IP. */
async function cadastro(req, res) {
  try {
    const admin = iniciar();
    const ip = String(req.headers['x-real-ip'] || (req.headers['x-forwarded-for'] || '').split(',')[0] || '').trim();
    const base = { auth: admin.auth(), db: admin.firestore(), ip, agora: Date.now, enviar: enviarEmail };
    const r = req.body.acao === 'cadastro-pedir' ? await pedirCodigoCadastro(base, req.body) : await cadastrar(base, req.body);
    return res.status(200).json(r);
  } catch (e) {
    if (e instanceof ErroDeCadastro) return res.status(e.status).json({ ok: false, codigo: e.codigo, erro: e.message, campo: e.campo });
    console.error('cadastro falhou:', e && e.code, e && e.message); // sem WhatsApp nem senha no log
    return res.status(500).json({ ok: false, codigo: 'erro_interno', erro: 'Não foi possível cadastrar agora. Tente de novo.' });
  }
}
