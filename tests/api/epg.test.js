// Programação pelo servidor (30/dez/2026). BDD: Dado um usuário logado e a lista publicada, Quando pede a programação de um canal,
// Então o servidor consulta SÓ o provedor da lista, com limite por minuto e sem aceitar endereço de fora.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../lib/epgProxy.js');

const meta = { kind: 'xtream', server: 'http://prov.exemplo:8080', servers: ['http://reserva.exemplo'], user: 'u1', pass: 'p1' };
const resposta = (status, corpo) => ({ status, ok: status < 400, text: async () => corpo });

test('consulta o provedor da lista publicada, com o usuário dela, e devolve o JSON', async () => {
  E._zerar();
  const vistos = [];
  const corpo = await E.programacao({ acao: 'curta', id: '123', limite: '12' }, 'ana', { meta, buscar: async (u) => { vistos.push(u); return resposta(200, '{"epg_listings":[]}'); } });
  assert.equal(corpo, '{"epg_listings":[]}');
  assert.equal(vistos[0], 'http://prov.exemplo:8080/player_api.php?username=u1&password=p1&action=get_short_epg&stream_id=123&limit=12');
});

test('não aceita ação nem canal fora da lista permitida (nada de proxy aberto)', async () => {
  E._zerar();
  const nunca = async () => { throw new Error('não podia buscar'); };
  for (const q of [{ acao: 'get_live_streams', id: '1' }, { acao: 'curta', id: '1/../x' }, { acao: 'curta', id: 'http://x' }, {}]) {
    await assert.rejects(E.programacao(q, 'ana', { meta, buscar: nunca }), (e) => e.codigo === 'pedido_invalido');
  }
});

test('o endereço vem só da lista publicada: o pedido não consegue trocar o servidor', async () => {
  E._zerar();
  let url = '';
  await E.programacao({ acao: 'tabela', id: '9', servidor: 'http://mal.exemplo', server: 'http://mal.exemplo' }, 'ana', { meta, buscar: async (u) => { url = u; return resposta(200, '[]'); } });
  assert.ok(!url.includes('mal.exemplo'));
});

test('limite por minuto: passou de 120 pedidos do mesmo usuário, 429', async () => {
  E._zerar();
  const b = async () => resposta(200, '[]');
  for (let i = 0; i < E.POR_MINUTO; i++) await E.programacao({ acao: 'curta', id: String(i) }, 'bia', { meta, buscar: b, agora: 60000 });
  await assert.rejects(E.programacao({ acao: 'curta', id: '999' }, 'bia', { meta, buscar: b, agora: 60001 }), (e) => e.status === 429);
  await E.programacao({ acao: 'curta', id: '999' }, 'caio', { meta, buscar: b, agora: 60001 }); // outro usuário não é afetado
});

test('guarda a resposta por 5 minutos (o provedor não é perguntado de novo)', async () => {
  E._zerar();
  let n = 0;
  const b = async () => { n++; return resposta(200, '[1]'); };
  await E.programacao({ acao: 'tabela', id: '5' }, 'ana', { meta, buscar: b, agora: 1000 });
  await E.programacao({ acao: 'tabela', id: '5' }, 'ana', { meta, buscar: b, agora: 2000 });
  assert.equal(n, 1);
});

test('provedor recusando o login ou fora do ar vira erro claro, sem o endereço na mensagem', async () => {
  E._zerar();
  await assert.rejects(E.programacao({ acao: 'curta', id: '1' }, 'ana', { meta, buscar: async () => resposta(403, '') }), (e) => e.codigo === 'login_recusado');
  E._zerar();
  await assert.rejects(E.programacao({ acao: 'curta', id: '1' }, 'ana', { meta, buscar: async () => { throw new Error('boom http://prov.exemplo?password=p1'); } }),
    (e) => e.codigo === 'provedor_inalcancavel' && !/prov\.exemplo|p1/.test(e.message));
});

test('lista sem Xtream (M3U) não tem programação', async () => {
  E._zerar();
  await assert.rejects(E.programacao({ acao: 'curta', id: '1' }, 'ana', { meta: { kind: 'm3u' }, buscar: async () => resposta(200, '') }), (e) => e.codigo === 'sem_lista');
});

test('detalhes de série e filme (temporadas e episódios) pelo mesmo caminho seguro', async () => {
  E._zerar();
  const vistos = [];
  const b = async (u) => { vistos.push(u); return resposta(200, '{"episodes":{}}'); };
  await E.programacao({ acao: 'serie', id: '77' }, 'ana', { meta, buscar: b });
  await E.programacao({ acao: 'filme', id: '88' }, 'ana', { meta, buscar: b });
  assert.equal(vistos[0], 'http://prov.exemplo:8080/player_api.php?username=u1&password=p1&action=get_series_info&series_id=77');
  assert.equal(vistos[1], 'http://prov.exemplo:8080/player_api.php?username=u1&password=p1&action=get_vod_info&vod_id=88');
});
