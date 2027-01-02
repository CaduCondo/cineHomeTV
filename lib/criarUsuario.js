/**
 * Criar usuário no servidor (Firebase Auth + Firestore). Roda na função da Vercel.
 * Recebe `auth` e `db` (Firebase Admin) de fora para os testes usarem o emulador.
 * Por quê no servidor: só ele tem a chave de serviço; o aparelho nunca pode criar conta nem dar plano.
 * Regras (usuário = celular de 13 números, senha de 6 a 10 caracteres, plano) vêm de js/rules.js, as mesmas do app.
 */
const R = require('../app/js/rules.js');

const DOMINIO = '@cinehometv.app'; // o usuário numérico vira um e-mail "de mentira" só para o Firebase Auth

/** Erro com código estável (o app traduz para mensagem em português). */
class ErroDeNegocio extends Error {
  constructor(codigo, status, mensagem) { super(mensagem || codigo); this.codigo = codigo; this.status = status || 400; }
}

async function exigirAdmin(db, uid) {
  const snap = await db.doc('usuarios/' + uid).get();
  if (!snap.exists || snap.data().papel !== 'admin') throw new ErroDeNegocio('nao_autorizado', 403, 'Só o administrador cria usuários.');
}

async function usuarioExiste(auth, usuario) {
  try { await auth.getUserByEmail(usuario + DOMINIO); return true; }
  catch (e) { if (e.code === 'auth/user-not-found') return false; throw e; }
}

/**
 * dados = { usuario (13 números), plano, telas }
 * Retorna { usuario, senha, periodo } — a senha só existe aqui e na resposta (nunca é guardada em texto).
 */
async function criarUsuario({ auth, db, adminUid, dados, agora }) {
  await exigirAdmin(db, adminUid);
  if (!R.PLANOS[dados.plano]) throw new ErroDeNegocio('plano_invalido', 400, 'Plano inválido.');

  // O usuário é sempre o celular com 13 números (55 + DDD + número). Não há mais usuário sorteado.
  const v = R.validarUsuario(dados.usuario);
  if (!v.ok) throw new ErroDeNegocio('usuario_invalido', 400, v.erro);
  if (await usuarioExiste(auth, dados.usuario)) throw new ErroDeNegocio('usuario_existente', 409, 'Esse usuário já existe.');
  const usuario = dados.usuario;

  let periodo;
  try { periodo = R.novoPeriodo([], dados.plano, dados.telas, agora || new Date()); }
  catch (e) { throw new ErroDeNegocio('telas_invalidas', 400, 'Número de telas inválido.'); }

  const senha = R.gerarSenha(); // sempre cumpre a regra da senha (R.validarSenha)
  const conta = await auth.createUser({ email: usuario + DOMINIO, password: senha });
  // Se algo falhar depois de criar a conta, desfaz para não sobrar usuário sem plano.
  try {
    await db.doc('usuarios/' + conta.uid).set({ usuario, papel: 'cliente', criadoPor: adminUid, criadoEm: periodo.inicio, planoAte: R.fimDoPeriodo(periodo) || new Date('9999-12-31T00:00:00Z') }); // planoAte: a regra do banco usa para abrir a lista importada (#359)
    await db.doc('usuarios/' + conta.uid + '/periodos/inicial').set({ plano: periodo.plano, telas: periodo.telas, inicio: periodo.inicio, fim: periodo.fim });
  } catch (e) {
    await auth.deleteUser(conta.uid).catch(() => {});
    throw e;
  }
  return { usuario, senha, periodo };
}

module.exports = { criarUsuario, ErroDeNegocio, DOMINIO };
