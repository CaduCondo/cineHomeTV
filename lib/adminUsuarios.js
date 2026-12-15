/**
 * Painel do administrador no servidor (issue #95): listar usuários e bloquear/liberar.
 * Roda na função da Vercel (api/admin.js). Recebe `auth` e `db` (Firebase Admin) de fora para os testes usarem o emulador.
 *
 * Por que no servidor e não direto no aparelho:
 *  - "último acesso" e "conta desativada" só existem no Firebase Auth, que o aparelho não lê;
 *  - bloquear precisa DESATIVAR o login no Auth (senão o bloqueado continuaria entrando) e isso exige a chave de serviço.
 * A situação e os totais vêm de app/js/rules.js, as mesmas regras do modo de teste.
 */
const R = require('../app/js/rules.js');
const { ErroDeNegocio } = require('./criarUsuario');

async function exigirAdmin(db, uid) {
  const snap = await db.doc('usuarios/' + uid).get();
  if (!snap.exists || snap.data().papel !== 'admin') throw new ErroDeNegocio('nao_autorizado', 403, 'Só o administrador usa o painel.');
}

/** Firestore guarda Timestamp ou número; a regra espera Date/milissegundos. */
const ms = (v) => (v === null || v === undefined ? null : typeof v === 'number' ? v : v.toMillis ? v.toMillis() : Date.parse(v));
const periodoComData = (p) => ({ plano: p.plano, telas: p.telas, inicio: new Date(ms(p.inicio)), fim: p.fim === null || p.fim === undefined ? null : new Date(ms(p.fim)) });

/**
 * Lista todos os usuários com situação, plano e último acesso, e o relatório.
 * Devolve { usuarios: [{ uid, usuario, papel, situacao, situacaoTexto, plano, telas, venceEm, venceEmDias, criadoEm, ultimoAcesso }], relatorio }.
 * Nada de senha nem e-mail interno na resposta.
 */
async function listarUsuarios({ auth, db, adminUid, agora }) {
  await exigirAdmin(db, adminUid);
  agora = agora || new Date();
  const docs = (await db.collection('usuarios').get()).docs;
  // Último acesso vem do Auth; busca em lotes de 100 (limite do getUsers).
  const acessos = {};
  for (let i = 0; i < docs.length; i += 100) {
    const r = await auth.getUsers(docs.slice(i, i + 100).map((d) => ({ uid: d.id })));
    r.users.forEach((u) => { acessos[u.uid] = { ultimo: u.metadata.lastSignInTime ? Date.parse(u.metadata.lastSignInTime) : null, desativado: u.disabled }; });
  }
  const itens = await Promise.all(docs.map(async (d) => {
    const u = d.data();
    const periodos = (await d.ref.collection('periodos').get()).docs.map((p) => periodoComData(p.data()));
    const a = acessos[d.id] || { ultimo: null, desativado: false };
    const base = { papel: u.papel, bloqueado: !!u.bloqueado || a.desativado, periodos, criadoEm: ms(u.criadoEm), ultimoAcesso: a.ultimo };
    const s = R.situacaoDoUsuario(base, agora);
    const ativo = R.planoAtivo(periodos, agora);
    const fim = R.fimDoAcesso(periodos);
    return {
      base,
      saida: {
        uid: d.id, usuario: u.usuario, papel: u.papel, situacao: s.codigo, situacaoTexto: s.texto,
        plano: ativo ? ativo.plano : null, telas: ativo ? ativo.telas : null,
        venceEm: fim ? fim.getTime() : null, venceEmDias: s.venceEmDias, criadoEm: base.criadoEm, ultimoAcesso: a.ultimo
      }
    };
  }));
  const usuarios = itens.map((i) => i.saida).sort((x, y) => String(x.usuario).localeCompare(String(y.usuario)));
  return { usuarios, relatorio: R.relatorioDeUsuarios(itens.map((i) => i.base), agora) };
}

/**
 * Bloqueia (bloquear=true) ou libera um usuário.
 * Bloquear: desativa o login no Auth + derruba as sessões abertas (o token não renova) + marca no Firestore.
 * O bloqueado, ao tentar entrar, vê a MESMA mensagem de usuário/senha errados (não revela que foi bloqueado).
 */
async function definirBloqueio({ auth, db, adminUid, uid, bloquear }) {
  await exigirAdmin(db, adminUid);
  if (typeof uid !== 'string' || !uid) throw new ErroDeNegocio('usuario_inexistente', 404, 'Usuário não encontrado.');
  const snap = await db.doc('usuarios/' + uid).get();
  const v = R.podeAlterarBloqueio({ uid: adminUid }, snap.exists ? Object.assign({ uid }, snap.data()) : null);
  if (!v.ok) throw new ErroDeNegocio(v.codigo, v.codigo === 'usuario_inexistente' ? 404 : 400, v.codigo === 'usuario_inexistente' ? 'Usuário não encontrado.' : 'O administrador não pode ser bloqueado.');
  await auth.updateUser(uid, { disabled: !!bloquear });
  if (bloquear) await auth.revokeRefreshTokens(uid);
  await db.doc('usuarios/' + uid).set({ bloqueado: !!bloquear, bloqueioAlteradoPor: adminUid, bloqueioAlteradoEm: Date.now() }, { merge: true });
  return { uid, bloqueado: !!bloquear };
}

module.exports = { listarUsuarios, definirBloqueio };
