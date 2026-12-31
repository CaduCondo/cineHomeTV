/** Esqueci minha senha no servidor (issues #439-#441), com Firebase e e-mail falsos em memória. BDD no nome de cada teste. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { pedirCodigo, confirmarCodigo, salvarEmail } = require('../../lib/recuperarSenha');
const { DOMINIO } = require('../../lib/criarUsuario');

function mundo({ contas } = {}) {
  const docs = new Map(), emailsAuth = new Map(), desativadas = new Set(), enviados = [];
  (contas || [{ uid: 'u1', usuario: '5511982069969', email: 'cadu@exemplo.com' }]).forEach((c) => {
    emailsAuth.set(c.usuario + DOMINIO, c.uid);
    docs.set('usuarios/' + c.uid, { usuario: c.usuario, ...(c.email ? { email: c.email } : {}) });
    if (c.desativada) desativadas.add(c.uid);
  });
  const snapDe = (caminho) => ({ id: caminho.split('/').pop(), exists: docs.has(caminho), data: () => docs.get(caminho) });
  const db = {
    doc: (c) => ({
      get: async () => snapDe(c),
      set: async (d) => { docs.set(c, { ...d }); },
      update: async (d) => { docs.set(c, { ...docs.get(c), ...d }); },
      delete: async () => { docs.delete(c); }
    }),
    collection: (nome) => ({
      where: (campo, _op, valor) => ({
        limit: () => ({ get: async () => {
          const achados = [...docs.entries()].filter(([k, v]) => k.startsWith(nome + '/') && k.split('/').length === 2 && v[campo] === valor).map(([k]) => snapDe(k));
          return { empty: achados.length === 0, docs: achados };
        } })
      })
    })
  };
  const auth = {
    getUserByEmail: async (e) => { if (!emailsAuth.has(e)) { const x = new Error('nf'); x.code = 'auth/user-not-found'; throw x; } const uid = emailsAuth.get(e); return { uid, disabled: desativadas.has(uid) }; },
    getUser: async (uid) => ({ uid, disabled: desativadas.has(uid) }),
    createCustomToken: async (uid) => 'token-de-' + uid
  };
  let t = 1_000_000;
  const relogio = { agora: () => t, passa: (ms) => { t += ms; } };
  const base = { auth, db, enviar: async (m) => { enviados.push(m); }, agora: relogio.agora, sortear: () => '123456' };
  return { base, docs, enviados, relogio, desativadas };
}
const USUARIO = '5511982069969';

test('Dado um usuário com e-mail, quando pede o código, então chega um e-mail com 6 números e o código não fica guardado em texto', async () => {
  const w = mundo();
  const r = await pedirCodigo(w.base, { identificador: USUARIO });
  assert.equal(r.ok, true); assert.equal(r.validadeSegundos, 60);
  assert.equal(w.enviados.length, 1);
  assert.equal(w.enviados[0].para, 'cadu@exemplo.com');
  assert.match(w.enviados[0].texto, /123456/);
  assert.equal(JSON.stringify([...w.docs.values()]).includes('123456'), false);
});

test('Dado o e-mail no lugar do usuário, quando pede o código, então também envia', async () => {
  const w = mundo();
  await pedirCodigo(w.base, { identificador: 'Cadu@Exemplo.com' });
  assert.equal(w.enviados.length, 1);
});

test('Dado usuário inexistente, sem e-mail ou formato errado, quando pede, então a resposta é IGUAL e nada é enviado', async () => {
  const w = mundo({ contas: [{ uid: 'u1', usuario: USUARIO }, { uid: 'u2', usuario: '5511900000000', email: 'x@y.com' }] });
  const certo = await pedirCodigo(w.base, { identificador: 'x@y.com' });
  w.enviados.length = 0;
  for (const id of [USUARIO, '5599999999999', 'nao-existe@y.com', '123', '', undefined]) {
    assert.deepEqual(await pedirCodigo(w.base, { identificador: id }), certo, String(id));
  }
  assert.equal(w.enviados.length, 0);
});

test('Dado o código certo dentro de 1 minuto, quando confirma, então devolve o token de entrada e o código morre (uso único)', async () => {
  const w = mundo();
  await pedirCodigo(w.base, { identificador: USUARIO });
  w.relogio.passa(59_000);
  const r = await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '123456' });
  assert.deepEqual(r, { ok: true, customToken: 'token-de-u1', usuario: USUARIO });
  assert.deepEqual(await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '123456' }), { ok: false, codigo: 'codigo_invalido' });
});

test('Dado o código com mais de 1 minuto, quando confirma, então é recusado', async () => {
  const w = mundo();
  await pedirCodigo(w.base, { identificador: USUARIO });
  w.relogio.passa(61_000);
  assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '123456' })).codigo, 'codigo_invalido');
});

test('Dado 5 códigos errados, quando acerta na sexta, então já é tarde: o código morreu', async () => {
  const w = mundo();
  await pedirCodigo(w.base, { identificador: USUARIO });
  for (let i = 0; i < 5; i++) assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '00000' + i })).ok, false);
  assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '123456' })).ok, false);
});

test('Dado pedidos seguidos, quando pede antes de 20 s, então não manda outro; depois de 20 s manda o novo (e o antigo deixa de valer)', async () => {
  const w = mundo();
  let n = 0; w.base.sortear = () => String(111111 * (++n));
  await pedirCodigo(w.base, { identificador: USUARIO });
  w.relogio.passa(5_000);
  await pedirCodigo(w.base, { identificador: USUARIO });
  assert.equal(w.enviados.length, 1);
  w.relogio.passa(16_000);
  await pedirCodigo(w.base, { identificador: USUARIO });
  assert.equal(w.enviados.length, 2);
  assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '111111' })).ok, false); // o primeiro
  assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '222222' })).ok, true);  // o segundo
});

test('Dado 5 envios na mesma hora, quando pede o sexto, então não envia', async () => {
  const w = mundo();
  for (let i = 0; i < 7; i++) { await pedirCodigo(w.base, { identificador: USUARIO }); w.relogio.passa(21_000); }
  assert.equal(w.enviados.length, 5);
});

test('Dado conta bloqueada (desativada), quando pede ou confirma, então nada é enviado nem entra', async () => {
  const w = mundo({ contas: [{ uid: 'u1', usuario: USUARIO, email: 'c@e.com', desativada: true }] });
  await pedirCodigo(w.base, { identificador: USUARIO });
  assert.equal(w.enviados.length, 0);
  assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '123456' })).ok, false);
});

test('Dado que o e-mail falha ao enviar, quando pede, então a resposta é a mesma e o código não fica valendo', async () => {
  const w = mundo();
  w.base.enviar = async () => { throw new Error('resend fora'); };
  const silencio = console.error; console.error = () => {};
  try { assert.equal((await pedirCodigo(w.base, { identificador: USUARIO })).ok, true); } finally { console.error = silencio; }
  assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: '123456' })).ok, false);
});

test('Dado código com formato errado, quando confirma, então é recusado sem consultar nada', async () => {
  const w = mundo();
  await pedirCodigo(w.base, { identificador: USUARIO });
  for (const c of ['12345', '1234567', 'abcdef', '', undefined]) assert.equal((await confirmarCodigo(w.base, { identificador: USUARIO, codigo: c })).ok, false);
});

test('Salvar e-mail: guarda em minúsculas, recusa inválido e recusa e-mail de outra conta', async () => {
  const w = mundo({ contas: [{ uid: 'u1', usuario: USUARIO }, { uid: 'u2', usuario: '5511900000000', email: 'outro@e.com' }] });
  assert.deepEqual(await salvarEmail(w.base, { uid: 'u1', email: ' Cadu@Exemplo.COM ' }), { ok: true, email: 'cadu@exemplo.com' });
  assert.equal(w.docs.get('usuarios/u1').email, 'cadu@exemplo.com');
  assert.equal((await salvarEmail(w.base, { uid: 'u1', email: 'sem-arroba' })).codigo, 'email_invalido');
  assert.equal((await salvarEmail(w.base, { uid: 'u1', email: 'outro@e.com' })).codigo, 'email_em_uso');
  assert.equal((await salvarEmail(w.base, { uid: 'u1', email: 'cadu@exemplo.com' })).ok, true); // o próprio e-mail de novo: ok
});
