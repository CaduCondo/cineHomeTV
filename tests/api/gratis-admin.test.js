/** Conteúdo grátis cadastrado pelo administrador: só admin grava, licença e prova obrigatórias, provedor recusado. Emulador: npm run test:api */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');
const { salvarGratis, apagarGratis, listarGratis } = require('../../lib/gratisAdmin');

let db;
const ok = { tipo: 'movie', nome: 'Filme Livre', ano: 2020, url: 'https://cdn.exemplo.org/livre.mp4', licenca: 'CC BY 4.0', prova: 'https://cdn.exemplo.org/licenca', autor: 'Autora' };
before(async () => {
  admin.initializeApp({ projectId: 'cinehometv-teste' }); db = admin.firestore();
  await db.doc('usuarios/adm').set({ papel: 'admin' });
  await db.doc('usuarios/cli').set({ papel: 'cliente', planoAte: new Date(Date.now() + 86400000) });
});
after(async () => { await admin.app().delete(); });

test('Dado o administrador, quando inclui item com licença e prova, então grava e todos veem na lista', async () => {
  const r = await salvarGratis({ db, adminUid: 'adm', item: ok });
  assert.ok(/^g-/.test(r.id)); assert.equal(r.criado, true);
  assert.ok((await listarGratis(db)).some((i) => i.id === r.id && i.nome === 'Filme Livre'));
});
test('Dado um cliente (até com plano ativo), quando tenta incluir ou apagar, então 403', async () => {
  await assert.rejects(() => salvarGratis({ db, adminUid: 'cli', item: ok }), (e) => e.status === 403);
  await assert.rejects(() => apagarGratis({ db, adminUid: 'cli', id: 'g-abc' }), (e) => e.status === 403);
});
test('Dado item sem licença permitida ou sem prova, então recusa', async () => {
  await assert.rejects(() => salvarGratis({ db, adminUid: 'adm', item: Object.assign({}, ok, { licenca: 'grátis' }) }), (e) => e.codigo === 'item_invalido');
  await assert.rejects(() => salvarGratis({ db, adminUid: 'adm', item: Object.assign({}, ok, { prova: '' }) }), (e) => e.codigo === 'item_invalido');
  await assert.rejects(() => salvarGratis({ db, adminUid: 'adm', item: Object.assign({}, ok, { autor: '' }) }), (e) => e.codigo === 'item_invalido');
});
test('Dado endereço no formato de provedor (painel Xtream, usuário e senha), então recusa e nada é gravado', async () => {
  const antes = (await db.collection('gratis').get()).size;
  for (const url of ['https://srv.com:8080/get.php?username=a&password=b', 'https://srv.com/live/usuario/senha/1.m3u8', 'https://u:s@srv.com/x.mp4']) {
    await assert.rejects(() => salvarGratis({ db, adminUid: 'adm', item: Object.assign({}, ok, { url }) }), (e) => e.codigo === 'item_invalido', url);
  }
  assert.equal((await db.collection('gratis').get()).size, antes);
});
test('Dado item gravado, quando o administrador edita e depois apaga, então a lista acompanha', async () => {
  const { id } = await salvarGratis({ db, adminUid: 'adm', item: Object.assign({}, ok, { nome: 'Outro' }) });
  const r = await salvarGratis({ db, adminUid: 'adm', item: Object.assign({}, ok, { id, nome: 'Outro editado' }) });
  assert.equal(r.criado, false);
  assert.ok((await listarGratis(db)).some((i) => i.nome === 'Outro editado'));
  await apagarGratis({ db, adminUid: 'adm', id });
  assert.ok(!(await listarGratis(db)).some((i) => i.id === id));
});
test('Item gravado à força com dados ruins nunca é entregue aos usuários', async () => {
  await db.doc('gratis/g-ruim').set(Object.assign({}, ok, { url: 'https://srv.com/get.php?username=a', criadoEm: new Date() }));
  assert.ok(!(await listarGratis(db)).some((i) => i.id === 'g-ruim'));
});
test('Série: grava com episódios e recusa episódio de provedor', async () => {
  const serie = { tipo: 'series', nome: 'Série Livre', licenca: 'CC BY 4.0', prova: 'https://cdn.exemplo.org/l', autor: 'Autora', episodios: [{ titulo: 'Piloto', url: 'https://cdn.exemplo.org/e1.mp4' }] };
  const r = await salvarGratis({ db, adminUid: 'adm', item: serie });
  assert.ok((await listarGratis(db)).some((i) => i.id === r.id && i.episodios.length === 1));
  await assert.rejects(() => salvarGratis({ db, adminUid: 'adm', item: Object.assign({}, serie, { episodios: [{ titulo: 'x', url: 'https://srv.com/series/u/s/1.mp4' }] }) }), (e) => e.codigo === 'item_invalido');
});
