/**
 * Cadastro feito pelo PRÓPRIO usuário (sem o administrador). Roda no servidor (função da Vercel, api/sessao.js).
 *
 * - O WhatsApp (13 números) é obrigatório: ele é o usuário/login.
 * - A conta nasce SEMPRE como cliente, sem plano (tipo "sem_plano"): vê só o conteúdo grátis e licenciado.
 *   Papel, plano e `planoAte` nunca vêm do aparelho: o servidor ignora qualquer campo além dos 4 abaixo.
 * - Limite: 5 cadastros por hora por rede (IP), guardado como hash (não guardamos o IP em claro).
 * - Atenção (decisão pendente do CaDu): o sistema NÃO confirma que o WhatsApp é da pessoa. Quem digitar o número
 *   de outro cria a conta "no nome" dele. Confirmação por código exige envio de WhatsApp/SMS (serviço pago) ou e-mail.
 */
const crypto = require('crypto');
const R = require('../app/js/rules.js');
const { DOMINIO } = require('./criarUsuario');

const MAX_POR_HORA = 5;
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

/**
 * dados = { usuario, senha, confirmar, email? } — qualquer outro campo é ignorado.
 * Retorna { ok:true } (o app em seguida entra com o mesmo usuário e senha).
 */
async function cadastrar({ auth, db, ip, agora }, dados) {
  const d = { usuario: String((dados && dados.usuario) || ''), senha: String((dados && dados.senha) || ''), confirmar: String((dados && dados.confirmar) || ''), email: String((dados && dados.email) || '').trim().toLowerCase() };
  const v = R.validarCadastro(d);
  if (!v.ok) throw new ErroDeCadastro('dados_invalidos', 400, v.erro, v.campo);
  const t = (agora || Date.now)();
  await contarTentativa(db, ip, t);

  let conta;
  try { conta = await auth.createUser({ email: d.usuario + DOMINIO, password: d.senha }); }
  catch (e) {
    if (e.code === 'auth/email-already-exists') throw new ErroDeCadastro('usuario_existente', 409, 'Esse WhatsApp já tem cadastro. Use Entrar ou Esqueci minha senha.', 'usuario');
    throw e;
  }
  try {
    const doc = { usuario: d.usuario, papel: 'cliente', criadoPor: 'cadastro', criadoEm: new Date(t), planoAte: null };
    if (d.email) doc.email = d.email; // e-mail repetido em outra conta não bloqueia o cadastro; o Esqueci minha senha trata ao usar
    await db.doc('usuarios/' + conta.uid).set(doc);
  } catch (e) {
    await auth.deleteUser(conta.uid).catch(() => {}); // não deixa conta sem cadastro no banco
    throw e;
  }
  return { ok: true };
}

module.exports = { cadastrar, ErroDeCadastro, MAX_POR_HORA };
