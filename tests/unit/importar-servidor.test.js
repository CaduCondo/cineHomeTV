/**
 * Importar a lista no servidor e publicar para todos (lib/importarServidor.js). Sem rede e sem Firebase: banco e provedor falsos.
 * Comando: npm run test:unit
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const I = require('../../lib/importarServidor');
const K = require('../../app/js/catalog.js');
const { ErroDeNegocio } = require('../../lib/criarUsuario');

const VERSAO = '1767120000000';
const dados = { servidores: 'http://prov.exemplo:8080', user: 'u1', pass: 's1' };

/** Banco falso com o mínimo do Firebase Admin usado pela lib. */
function bancoFalso(inicial) {
  const docs = new Map(Object.entries(inicial || {}));
  return {
    docs,
    doc: (caminho) => ({ get: async () => ({ exists: docs.has(caminho), data: () => docs.get(caminho) }), set: async (v) => { docs.set(caminho, v); } }),
    collection: () => ({ listDocuments: async () => [...docs.keys()].filter((k) => k.startsWith('catalogo/')).map((k) => ({ id: k.slice(9), delete: async () => { docs.delete(k); } })) })
  };
}

/** Provedor falso: responde por "action=". Opções para simular falhas. */
function provedor(opcoes) {
  const o = Object.assign({ auth: 1, status: 'Active', vod: [{ stream_id: 1, name: 'Filme A (2020)', category_id: 5, container_extension: 'mp4' }], series: [{ series_id: 9, name: 'Serie B', category_id: 6 }], live: [{ stream_id: 3, name: 'Canal C', category_id: 7 }] }, opcoes || {});
  const chamadas = [];
  const buscar = async (url) => {
    chamadas.push(url);
    if (o.cai) throw Object.assign(new Error('ECONNREFUSED'), { name: 'TypeError' });
    const resp = (corpo, status) => ({ ok: (status || 200) < 400, status: status || 200, json: async () => corpo, text: async () => (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)) });
    const acao = /action=([a-z_]+)/.exec(url);
    if (!acao) return resp({ user_info: { auth: o.auth, status: o.status, exp_date: '1900000000', max_connections: '2' } });
    if (o.falha && o.falha === acao[1]) return resp('erro', 500);
    const mapa = { get_vod_categories: [{ category_id: 5, category_name: 'Ação' }], get_series_categories: [{ category_id: 6, category_name: 'Drama' }], get_live_categories: [{ category_id: 7, category_name: 'Notícias' }], get_vod_streams: o.vod, get_series: o.series, get_live_streams: o.live };
    return resp(mapa[acao[1]]);
  };
  return { buscar, chamadas };
}

async function importarTudo(db, deps, extra) {
  let ids = [], qtd = {}, avisos = [];
  const chave = { filmes: 'movie', series: 'series', canais: 'live' };
  for (const p of ['categorias', 'filmes', 'series', 'canais']) {
    const r = await I.parte({ db, deps, dados, parte: p, versao: VERSAO, inicio: ids.length });
    ids = ids.concat(r.ids);
    if (chave[p]) qtd[chave[p]] = r.qtd;
    if (r.aviso) avisos.push(r.aviso);
  }
  return { ids, qtd, avisos };
}

test('Dado o provedor no ar, quando importo todas as partes e concluo, então a lista publicada é a mesma de importar no computador', async () => {
  const db = bancoFalso(), deps = { buscar: provedor().buscar };
  const { ids, qtd, avisos } = await importarTudo(db, deps);
  const r = await I.concluir({ db, deps, dados, versao: VERSAO, ids, qtd, avisos });
  assert.deepEqual(r.counts, { movie: 1, series: 1, live: 1 });
  const atual = db.docs.get('catalogo/atual');
  assert.equal(atual.versao, VERSAO);
  const pedacos = JSON.parse(atual.pedacos).map((id) => JSON.parse(db.docs.get('catalogo/' + id).json));
  const lista = K.juntarCatalogo(JSON.parse(atual.meta), pedacos, pedacos.length); // o aparelho junta assim (total vem do tamanho da lista)
  assert.equal(lista.movie[0].n, 'Filme A'); assert.equal(lista.movie[0].y, 2020);
  assert.equal(lista.series[0].n, 'Serie B'); assert.equal(lista.live[0].n, 'Canal C');
  assert.equal(lista.cats.movie[0].name, 'Ação');
  assert.equal(JSON.parse(atual.meta).kind, 'xtream');
});

test('Dado uma lista já publicada, quando concluo a nova, então os pedaços antigos e soltos são apagados e os novos ficam', async () => {
  const db = bancoFalso({ 'catalogo/atual': { versao: '1', meta: '{}', pedacos: '["p-1-0"]' }, 'catalogo/p-1-0': { json: '{}' }, 'catalogo/p-solto-3': { json: '{}' } });
  const deps = { buscar: provedor().buscar };
  const { ids, qtd } = await importarTudo(db, deps);
  await I.concluir({ db, deps, dados, versao: VERSAO, ids, qtd, avisos: [] });
  assert.deepEqual([...db.docs.keys()].filter((k) => k.startsWith('catalogo/')).sort(), ['catalogo/atual'].concat(ids.map((i) => 'catalogo/' + i)).sort());
});

test('Dado o provedor devolvendo lista vazia (assinatura vencida), quando concluo, então recuso e mantenho a lista publicada', async () => {
  const db = bancoFalso({ 'catalogo/atual': { versao: '1', meta: '{}', pedacos: '[]' } });
  const deps = { buscar: provedor({ vod: [], series: [], live: [] }).buscar };
  const { ids, qtd } = await importarTudo(db, deps);
  await assert.rejects(I.concluir({ db, deps, dados, versao: VERSAO, ids, qtd, avisos: [] }), (e) => e instanceof ErroDeNegocio && e.codigo === 'lista_vazia');
  assert.equal(db.docs.get('catalogo/atual').versao, '1');
});

test('Dado usuário ou senha errados, quando testo, então a mensagem é clara e não mostra a senha', async () => {
  const deps = { buscar: provedor({ auth: 0 }).buscar };
  await assert.rejects(I.testar(dados, deps), (e) => e.codigo === 'login_recusado' && !/s1/.test(e.message));
});

test('Dado o provedor fora do ar para a nuvem, quando testo, então explica sem vazar o endereço com senha', async () => {
  const deps = { buscar: provedor({ cai: true }).buscar };
  await assert.rejects(I.testar(dados, deps), (e) => e.codigo === 'provedor_inalcancavel' && !/s1|player_api/.test(e.message));
});

test('Dado o primeiro servidor fora do ar, quando testo, então usa o reserva', async () => {
  const chamadas = [];
  const buscar = async (url) => { chamadas.push(url); if (url.startsWith('http://a.exemplo')) throw new Error('fora'); return { ok: true, status: 200, json: async () => ({ user_info: { auth: 1, status: 'Active' } }) }; };
  const r = await I.testar({ servidores: 'http://a.exemplo:80, http://b.exemplo:80', user: 'u', pass: 'p' }, { buscar });
  assert.equal(r.servidor, 'http://b.exemplo:80'); assert.equal(r.status, 'Ativa');
});

test('Dado que só as séries falham no provedor, quando importo, então vira aviso e o resto segue', async () => {
  const db = bancoFalso(), deps = { buscar: provedor({ falha: 'get_series' }).buscar };
  const { ids, qtd, avisos } = await importarTudo(db, deps);
  assert.equal(qtd.series, 0); assert.equal(qtd.movie, 1);
  assert.match(avisos[0], /as séries/);
  const r = await I.concluir({ db, deps, dados, versao: VERSAO, ids, qtd, avisos });
  assert.deepEqual(JSON.parse(db.docs.get('catalogo/atual').meta).avisos.length, 1); assert.equal(r.counts.movie, 1);
});

test('Dado uma versão ou ids malucos, quando concluo, então recuso (ninguém grava fora do combinado)', async () => {
  const db = bancoFalso(), deps = { buscar: provedor().buscar };
  await assert.rejects(I.concluir({ db, deps, dados, versao: '../x', ids: ['a'], qtd: { movie: 1 } }), (e) => e.codigo === 'versao_invalida');
  await assert.rejects(I.concluir({ db, deps, dados, versao: VERSAO, ids: ['atual'], qtd: { movie: 1 } }), (e) => e.codigo === 'pedacos_invalidos');
  await assert.rejects(I.parte({ db, deps, dados, parte: 'filmes', versao: 'x', inicio: 0 }), (e) => e.codigo === 'versao_invalida');
});

test('Dado um link M3U comum, quando importo no servidor, então lê e publica numa etapa só', async () => {
  const db = bancoFalso();
  const m3u = '#EXTM3U\n#EXTINF:-1 group-title="Canais",Canal X\nhttp://x/1.ts\n#EXTINF:-1 group-title="Filmes",Filme Y\nhttp://x/movie/2.mp4\n';
  const r = await I.importarM3u({ db, deps: { buscar: async () => ({ ok: true, status: 200, text: async () => m3u }) }, url: 'http://x/lista.m3u', versao: VERSAO });
  assert.equal(r.counts.live, 1); assert.equal(r.counts.movie, 1);
  assert.equal(JSON.parse(db.docs.get('catalogo/atual').pedacos).length, 3);
  await assert.rejects(I.importarM3u({ db, deps: { buscar: async () => ({ ok: true, status: 200, text: async () => '<html>' }) }, url: 'http://x/l', versao: VERSAO }), (e) => e.codigo === 'lista_invalida');
  await assert.rejects(I.importarM3u({ db, deps: {}, url: 'file:///etc/passwd', versao: VERSAO }), (e) => e.codigo === 'dados_incompletos');
});

test('Dado alguém que não é administrador, quando tenta importar, então é barrado', async () => {
  const db = bancoFalso({ 'usuarios/c1': { papel: 'cliente' }, 'usuarios/a1': { papel: 'admin' } });
  await assert.rejects(I.exigirAdmin(db, 'c1'), (e) => e.codigo === 'nao_autorizado' && e.status === 403);
  await assert.rejects(I.exigirAdmin(db, 'nao-existe'), (e) => e.codigo === 'nao_autorizado');
  await I.exigirAdmin(db, 'a1');
});
