/**
 * Troca o "usuário" de uma conta já existente (ex.: administrador 010101 -> 5511982069969, issue #309).
 * Mexe em DOIS lugares, sempre juntos: o e-mail interno do Firebase Auth (usuario@cinehometv.app, é por ele que o
 * login acha a conta) e o campo `usuario` do documento em Firestore (é o que o painel mostra). A SENHA não é tocada.
 * Seguro para rodar duas vezes: se a conta já está no usuário novo, não faz nada e diz isso.
 * Recebe `auth` e `db` (Firebase Admin) de fora, assim os testes usam um Firebase falso e o script usa o real.
 */
const R = require('../app/js/rules.js');
const DOMINIO = '@cinehometv.app';

/** Resultado: { situacao: 'migrado' | 'ja_estava' | 'nao_encontrado' | 'novo_ocupado', uid? } */
async function migrarUsuario({ auth, db, de, para }) {
  const v = R.validarUsuario(para);
  if (!v.ok) throw new Error('Usuário novo inválido: ' + v.erro);
  const achar = async (u) => {
    try { return await auth.getUserByEmail(u + DOMINIO); }
    catch (e) { if (e.code === 'auth/user-not-found') return null; throw e; }
  };
  const antiga = await achar(de), nova = await achar(para);
  if (nova && antiga && nova.uid !== antiga.uid) return { situacao: 'novo_ocupado', uid: nova.uid }; // dois donos: não mexe
  if (nova && !antiga) return { situacao: 'ja_estava', uid: nova.uid };
  if (!antiga) return { situacao: 'nao_encontrado' };
  await auth.updateUser(antiga.uid, { email: para + DOMINIO });
  try {
    await db.doc('usuarios/' + antiga.uid).update({ usuario: para });
  } catch (e) {
    await auth.updateUser(antiga.uid, { email: de + DOMINIO }).catch(() => {}); // desfaz: Auth e Firestore nunca ficam diferentes
    throw e;
  }
  return { situacao: 'migrado', uid: antiga.uid };
}

module.exports = { migrarUsuario, DOMINIO };
