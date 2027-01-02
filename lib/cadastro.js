/**
 * Cadastro feito pelo PRÓPRIO usuário (sem o administrador). Roda no servidor (função da Vercel, api/sessao.js).
 *
 * - O WhatsApp (13 números) é obrigatório: ele é o usuário/login.
 * - A conta nasce SEMPRE como cliente, sem plano (tipo "sem_plano"): vê só o conteúdo grátis e licenciado.
 *   Papel, plano e `planoAte` nunca vêm do aparelho: o servidor ignora qualquer campo além dos 4 abaixo.
 * - Confirmação por E-MAIL (decisão do CaDu, 02/jan/2027): em dois passos. 1) `pedirCodigoCadastro` manda um código de 6
 *   números para o e-mail informado; 2) `cadastrar` só cria a conta com o código certo. Isso confirma o E-MAIL, NÃO o
 *   número de WhatsApp (confirmar o número exigiria enviar WhatsApp/SMS, serviço pago). O e-mail da conta fica marcado
 *   como confirmado e serve para o Esqueci minha senha.
 * - O código nunca é guardado em texto (só um resumo HMAC amarrado ao WhatsApp e ao e-mail), vale 10 min, 5 tentativas, uso único.
 * - Limite: 8 pedidos de código por hora por rede (IP), guardado como hash (não guardamos o IP em claro).
 */
const crypto = require('crypto');
const R = require('../app/js/rules.js');
const { DOMINIO } = require('./criarUsuario');

const MAX_POR_HORA = 8;
const VALIDADE_MS = 10 * 60 * 1000, REENVIO_MS = 20 * 1000, MAX_TENTATIVAS = 5;
const resumo = (usuario, email, codigo) => crypto.createHmac('sha256', 'cinehometv-cadastro:' + usuario + ':' + email).update(String(codigo)).digest('hex');
const HORA_MS = 3600 * 1000;

class ErroDeCadastro extends Error {
  constructor(codigo, status, mensagem, campo) { super(mensagem || codigo); this.codigo = codigo; this.status = status || 400; this.campo = campo; }
}

/** Conta o cadastro desta rede na hora atual; passou do limite, recusa. Transação: dois cliques juntos não furam o limite. */
async function contarTentativa(db, ip, agora) {
  const quem = crypto.createHash('sha256').update(String(ip || 'desconhecido')).digest('hex').slice(0, 32);
  const ref = db.doc('limites_cadastro/' + quem + '-' + Math.floor(agora / HORA_MS));
  await db.runTransaction(async (t) => {
    const s = await t.get(ref);
    const n = s.exists ? s.data().n : 0;
    if (n >= MAX_POR_HORA) throw new ErroDeCadastro('muitas_tentativas', 429, 'Muitos cadastros desta rede. Tente de novo daqui a 1 hora.');
    t.set(ref, { n: n + 1, expira: new Date(agora + 2 * HORA_MS) });
  });
}

/** Acha alguma conta com este e-mail (uma conta só por e-mail, como no Esqueci minha senha). */
async function emailEmUso(db, email) {
  return !(await db.collection('usuarios').where('email', '==', email).limit(1).get()).empty;
}
async function usuarioExiste(auth, usuario) {
  try { await auth.getUserByEmail(usuario + DOMINIO); return true; }
  catch (e) { if (e.code === 'auth/user-not-found') return false; throw e; }
}
const limpar = (d) => ({ usuario: String((d && d.usuario) || ''), senha: String((d && d.senha) || ''), confirmar: String((d && d.confirmar) || ''), email: String((d && d.email) || '').trim().toLowerCase(), codigo: String((d && d.codigo) || '') });

/**
 * Passo 1: valida WhatsApp e e-mail e manda o código para o e-mail. Retorna { ok:true, validadeSegundos, reenviarEmSegundos }.
 * Falha de envio é ERRO para a tela (a pessoa precisa saber que o código não saiu), sem e-mail nem código no log.
 */
async function pedirCodigoCadastro({ auth, db, enviar, ip, agora = Date.now, sortear = R.gerarCodigo }, dados) {
  const d = limpar(dados);
  if (!R.validarUsuario(d.usuario).ok) throw new ErroDeCadastro('dados_invalidos', 400, 'Informe o seu WhatsApp com DDD. ' + R.MSG_USUARIO, 'usuario');
  if (!R.validarEmail(d.email)) throw new ErroDeCadastro('dados_invalidos', 400, 'Informe um e-mail válido: enviamos um código para confirmar.', 'email');
  const t = agora();
  await contarTentativa(db, ip, t);
  if (await usuarioExiste(auth, d.usuario)) throw new ErroDeCadastro('usuario_existente', 409, 'Esse WhatsApp já tem cadastro. Use Entrar ou Esqueci minha senha.', 'usuario');
  if (await emailEmUso(db, d.email)) throw new ErroDeCadastro('email_em_uso', 409, 'Esse e-mail já está cadastrado em outra conta.', 'email');

  const ref = db.doc('cadastros_pendentes/' + crypto.createHash('sha256').update(d.usuario).digest('hex').slice(0, 32));
  const atual = (await ref.get()).data() || {};
  if (atual.enviadoEm && t - atual.enviadoEm < REENVIO_MS) throw new ErroDeCadastro('aguarde', 429, 'Aguarde alguns segundos para pedir outro código.');
  const codigo = sortear();
  await ref.set({ hash: resumo(d.usuario, d.email, codigo), email: d.email, expira: t + VALIDADE_MS, tentativas: 0, enviadoEm: t });
  try {
    await enviar({ para: d.email, assunto: 'Seu código do CineHomeTV',
      texto: 'Seu código para criar a conta no CineHomeTV é ' + codigo + '.\nEle vale por 10 minutos. Se não foi você que pediu, ignore este e-mail.' });
  } catch (e) {
    console.error('cadastro: envio de e-mail falhou:', e && e.message); // sem e-mail nem código no log
    await ref.delete().catch(() => {});
    throw new ErroDeCadastro('envio_falhou', 502, 'Não foi possível enviar o código agora. Confira o e-mail ou tente de novo em instantes.', 'email');
  }
  return { ok: true, validadeSegundos: VALIDADE_MS / 1000, reenviarEmSegundos: REENVIO_MS / 1000 };
}

/**
 * Passo 2: dados = { usuario, senha, confirmar, email, codigo } — qualquer outro campo é ignorado.
 * Retorna { ok:true } (o app em seguida entra com o mesmo usuário e senha).
 */
async function cadastrar({ auth, db, agora = Date.now }, dados) {
  const d = limpar(dados);
  const v = R.validarCadastro(d);
  if (!v.ok) throw new ErroDeCadastro('dados_invalidos', 400, v.erro, v.campo);
  const t = agora();
  const invalido = () => new ErroDeCadastro('codigo_invalido', 400, 'Código inválido ou vencido. Confira os números ou peça outro código.', 'codigo');
  if (!/^\d{6}$/.test(d.codigo)) throw invalido();
  const ref = db.doc('cadastros_pendentes/' + crypto.createHash('sha256').update(d.usuario).digest('hex').slice(0, 32));
  const snap = await ref.get();
  if (!snap.exists) throw invalido();
  const p = snap.data();
  if (t > p.expira || p.tentativas >= MAX_TENTATIVAS || p.email !== d.email) { await ref.delete().catch(() => {}); throw invalido(); }
  const certo = crypto.timingSafeEqual(Buffer.from(resumo(d.usuario, d.email, d.codigo)), Buffer.from(p.hash));
  if (!certo) { await ref.update({ tentativas: p.tentativas + 1 }); throw invalido(); }
  await ref.delete(); // uso único

  let conta;
  try { conta = await auth.createUser({ email: d.usuario + DOMINIO, password: d.senha }); }
  catch (e) {
    if (e.code === 'auth/email-already-exists') throw new ErroDeCadastro('usuario_existente', 409, 'Esse WhatsApp já tem cadastro. Use Entrar ou Esqueci minha senha.', 'usuario');
    throw e;
  }
  try {
    await db.doc('usuarios/' + conta.uid).set({ usuario: d.usuario, papel: 'cliente', criadoPor: 'cadastro', criadoEm: new Date(t), planoAte: null, email: d.email, emailConfirmado: true });
  } catch (e) {
    await auth.deleteUser(conta.uid).catch(() => {}); // não deixa conta sem cadastro no banco
    throw e;
  }
  return { ok: true };
}

module.exports = { cadastrar, pedirCodigoCadastro, ErroDeCadastro, MAX_POR_HORA };
