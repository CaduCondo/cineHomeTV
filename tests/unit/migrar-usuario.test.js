/** Migração do usuário (issue #309): Firebase falso em memória. Cenários em BDD no nome de cada teste. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { migrarUsuario, DOMINIO } = require('../../lib/migrarUsuario');

function firebaseFalso(contas, { falhaNoFirestore } = {}) {
  const porEmail = new Map(Object.entries(contas)); // email -> uid
  const docs = {};
  Object.values(contas).forEach((uid) => { docs['usuarios/' + uid] = { usuario: 'antigo', papel: 'admin' }; });
  const auth = {
    getUserByEmail: async (e) => { if (!porEmail.has(e)) { const x = new Error('nf'); x.code = 'auth/user-not-found'; throw x; } return { uid: porEmail.get(e) }; },
    updateUser: async (uid, { email }) => { for (const [k, v] of porEmail) if (v === uid) porEmail.delete(k); porEmail.set(email, uid); }
  };
  const db = { doc: (c) => ({ update: async (d) => { if (falhaNoFirestore) throw new Error('firestore fora'); Object.assign(docs[c], d); } }) };
  return { auth, db, porEmail, docs };
}

test('Dado o admin com o usuário antigo, quando migra, então e-mail e campo usuario trocam e a conta (uid) é a mesma', async () => {
  const f = firebaseFalso({ ['010101' + DOMINIO]: 'adm' });
  const r = await migrarUsuario({ ...f, de: '010101', para: '5511982069969' });
  assert.deepEqual(r, { situacao: 'migrado', uid: 'adm' });
  assert.equal(f.porEmail.get('5511982069969' + DOMINIO), 'adm');
  assert.equal(f.porEmail.has('010101' + DOMINIO), false);
  assert.equal(f.docs['usuarios/adm'].usuario, '5511982069969');
});

test('Dado que já migrou, quando roda de novo, então não faz nada', async () => {
  const f = firebaseFalso({ ['5511982069969' + DOMINIO]: 'adm' });
  assert.equal((await migrarUsuario({ ...f, de: '010101', para: '5511982069969' })).situacao, 'ja_estava');
});

test('Dado o usuário novo de outra conta, quando migra, então recusa e não mexe em nada', async () => {
  const f = firebaseFalso({ ['010101' + DOMINIO]: 'adm', ['5511982069969' + DOMINIO]: 'outro' });
  assert.equal((await migrarUsuario({ ...f, de: '010101', para: '5511982069969' })).situacao, 'novo_ocupado');
  assert.equal(f.porEmail.get('010101' + DOMINIO), 'adm');
});

test('Dado que o Firestore falha, quando migra, então o e-mail volta ao antigo (nada pela metade)', async () => {
  const f = firebaseFalso({ ['010101' + DOMINIO]: 'adm' }, { falhaNoFirestore: true });
  await assert.rejects(migrarUsuario({ ...f, de: '010101', para: '5511982069969' }), /firestore fora/);
  assert.equal(f.porEmail.get('010101' + DOMINIO), 'adm');
  assert.equal(f.porEmail.has('5511982069969' + DOMINIO), false);
});

test('Dado um usuário novo que não tem 13 números, quando migra, então recusa', async () => {
  const f = firebaseFalso({ ['010101' + DOMINIO]: 'adm' });
  await assert.rejects(migrarUsuario({ ...f, de: '010101', para: '123' }), /13 números/);
});

test('Dado que o usuário antigo não existe no projeto, quando migra, então avisa e não inventa conta', async () => {
  const f = firebaseFalso({});
  assert.equal((await migrarUsuario({ ...f, de: '010101', para: '5511982069969' })).situacao, 'nao_encontrado');
});
