/**
 * Esqueci minha senha (issues #439, #440, #441): código de 6 números por e-mail, válido por 1 minuto.
 * Roda no servidor (função da Vercel). Recebe `auth`, `db` (Firebase Admin), `enviar` (e-mail) e o relógio de fora,
 * assim os testes usam um Firebase falso ou o emulador.
 *
 * Segurança (docs/SEGURANCA.md):
 *  - a resposta de "pedir" é SEMPRE a mesma, exista ou não a conta, tenha ou não e-mail (não revela cadastros);
 *  - o código nunca é guardado em texto: só um resumo (HMAC) amarrado à conta; vale 60 s, 5 tentativas, uso único;
 *  - limite de envios: pelo menos 20 s entre um e outro e no máximo 5 por hora por conta;
 *  - o código certo devolve um "token de entrada" do Firebase (custom token) para o app entrar; conta bloqueada não entra.
 * O documento `recuperacoes/{uid}` só existe para o servidor (as regras do banco negam tudo para o aparelho).
 */
const crypto = require('node:crypto');
const R = require('../app/js/rules.js');
const { DOMINIO } = require('./criarUsuario');

const MENSAGEM_PEDIR = 'Se houver um cadastro com e-mail, enviamos um código. Ele vale 1 minuto.';
const resumo = (uid, codigo) => crypto.createHmac('sha256', 'cinehometv-recuperacao:' + uid).update(String(codigo)).digest('hex');

/** Acha a conta pelo usuário (13 números) ou pelo e-mail cadastrado. Devolve { uid, usuario, email } ou null. */
async function acharConta({ auth, db }, ident) {
  if (ident.tipo === 'usuario') {
    let conta;
    try { conta = await auth.getUserByEmail(ident.valor + DOMINIO); }
    catch (e) { if (e.code === 'auth/user-not-found') return null; throw e; }
    if (conta.disabled) return null;
    const d = await db.doc('usuarios/' + conta.uid).get();
    return d.exists ? { uid: conta.uid, usuario: ident.valor, email: (d.data() || {}).email || null } : null;
  }
  if (ident.tipo === 'email') {
    const q = await db.collection('usuarios').where('email', '==', ident.valor).limit(1).get();
    if (q.empty) return null;
    const d = q.docs[0], dados = d.data() || {};
    let conta;
    try { conta = await auth.getUser(d.id); } catch (e) { return null; }
    return conta.disabled ? null : { uid: d.id, usuario: dados.usuario || null, email: dados.email };
  }
  return null;
}

/** Pede o código. Sempre { ok:true, mensagem, validadeSegundos, reenviarEmSegundos } (a menos que faltem dados). */
async function pedirCodigo({ auth, db, enviar, agora = () => Date.now(), sortear = R.gerarCodigo }, { identificador }) {
  const resposta = { ok: true, mensagem: MENSAGEM_PEDIR, validadeSegundos: R.CODIGO.VALIDADE_S, reenviarEmSegundos: R.CODIGO.REENVIO_S };
  const ident = R.identificarRecuperacao(identificador);
  if (!ident.tipo) return resposta; // formato errado: mesma resposta, nada enviado
  const conta = await acharConta({ auth, db }, ident);
  if (!conta || !conta.email) return resposta;

  const ref = db.doc('recuperacoes/' + conta.uid), t = agora();
  const atual = (await ref.get()).data() || {};
  const envios = (atual.envios || []).filter((x) => t - x < 3600000);
  if (atual.enviadoEm && t - atual.enviadoEm < R.CODIGO.REENVIO_S * 1000) return resposta; // muito cedo para outro
  if (envios.length >= R.CODIGO.MAX_ENVIOS_HORA) return resposta;

  const codigo = sortear();
  await ref.set({ hash: resumo(conta.uid, codigo), expira: t + R.CODIGO.VALIDADE_S * 1000, tentativas: 0, enviadoEm: t, envios: envios.concat(t) });
  try {
    await enviar({
      para: conta.email,
      assunto: 'Seu código do CineHomeTV',
      texto: 'Seu código para entrar no CineHomeTV é ' + codigo + '.\nEle vale por 1 minuto. Se não foi você que pediu, ignore este e-mail.'
    });
  } catch (e) {
    console.error('recuperar: envio de e-mail falhou:', e && e.message); // sem e-mail nem código no log
    await ref.delete().catch(() => {});
  }
  return resposta;
}

/** Confere o código. Certo: { ok:true, customToken, usuario }. Qualquer problema: { ok:false, codigo:'codigo_invalido' } (mensagem única). */
async function confirmarCodigo({ auth, db, agora = () => Date.now() }, { identificador, codigo }) {
  const invalido = { ok: false, codigo: 'codigo_invalido' };
  const ident = R.identificarRecuperacao(identificador);
  if (!ident.tipo || !/^\d{6}$/.test(String(codigo || ''))) return invalido;
  const conta = await acharConta({ auth, db }, ident);
  if (!conta) return invalido;
  const ref = db.doc('recuperacoes/' + conta.uid), snap = await ref.get();
  if (!snap.exists) return invalido;
  const d = snap.data();
  if (agora() > d.expira || d.tentativas >= R.CODIGO.MAX_TENTATIVAS) { await ref.delete().catch(() => {}); return invalido; }
  const certo = crypto.timingSafeEqual(Buffer.from(resumo(conta.uid, codigo)), Buffer.from(d.hash));
  if (!certo) { await ref.update({ tentativas: d.tentativas + 1 }); return invalido; }
  await ref.delete(); // uso único
  const customToken = await auth.createCustomToken(conta.uid);
  return { ok: true, customToken, usuario: conta.usuario || ident.valor };
}

/** Guarda (ou troca) o e-mail da própria conta. E-mail já usado por outra conta é recusado. */
async function salvarEmail({ db }, { uid, email }) {
  const e = String(email || '').trim().toLowerCase();
  if (!R.validarEmail(e)) return { ok: false, codigo: 'email_invalido', erro: 'Digite um e-mail válido, como nome@exemplo.com.' };
  const q = await db.collection('usuarios').where('email', '==', e).limit(2).get();
  if (q.docs.some((d) => d.id !== uid)) return { ok: false, codigo: 'email_em_uso', erro: 'Esse e-mail já está cadastrado em outra conta.' };
  await db.doc('usuarios/' + uid).update({ email: e });
  return { ok: true, email: e };
}

module.exports = { pedirCodigo, confirmarCodigo, salvarEmail, MENSAGEM_PEDIR };
