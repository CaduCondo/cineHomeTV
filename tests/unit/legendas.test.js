// Testes (TDD) da busca de legendas na internet — issue #392. Sem internet: o fetch e o banco são falsos.
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../../lib/legendas.js');
const I = require('../../app/js/regras-idiomas.js');

const resp = (corpo, status = 200, texto) => ({ ok: status < 400, status, json: async () => corpo, text: async () => texto || '' });
const banco = () => { const m = {}; return { m, ler: async (k) => m[k] || null, gravar: async (k, v) => { m[k] = v; } }; };

test('SRT vira WebVTT: cabeçalho, vírgula do tempo vira ponto, número do bloco some', () => {
  const v = L.srtParaVtt('\uFEFF1\r\n00:00:01,500 --> 00:00:03,000\r\nOlá\r\n\r\n2\r\n00:00:04,000 --> 00:00:05,000\r\nTchau\r\n');
  assert.equal(v, 'WEBVTT\n\n00:00:01.500 --> 00:00:03.000\nOlá\n\n00:00:04.000 --> 00:00:05.000\nTchau\n');
});
test('pedido de filme usa o id do TMDB; sem id cai no nome e ano', () => {
  assert.equal(L.pedidoDeBusca({ tipo: 'filme', tmdbId: 603 }), 'tmdb_id=603&type=movie&languages=en%2Ces%2Cpt-br%2Cpt-pt');
  const q = new URLSearchParams(L.pedidoDeBusca({ tipo: 'filme', titulo: 'Matrix', ano: 1999 }));
  assert.equal(q.get('query'), 'Matrix'); assert.equal(q.get('year'), '1999'); assert.equal(q.get('tmdb_id'), null);
});
test('pedido de episódio usa o id da série, temporada e episódio', () => {
  const q = new URLSearchParams(L.pedidoDeBusca({ tipo: 'episodio', tmdbId: 1399, temporada: 2, episodio: 5 }));
  assert.deepEqual([q.get('parent_tmdb_id'), q.get('season_number'), q.get('episode_number'), q.get('type')], ['1399', '2', '5', 'episode']);
});
test('busca: normaliza, põe a comum antes da para surdos e limita 3 por idioma', () => {
  const d = (id, lang, n, surdos) => ({ attributes: { language: lang, download_count: n, release: 'R' + id, hearing_impaired: surdos, files: [{ file_id: id }] } });
  const r = L.normalizarBusca({ data: [d(1, 'pt-br', 10, true), d(2, 'pt-br', 5, false), d(3, 'pt-br', 1, false), d(4, 'pt-br', 0, false), d(5, 'en', 3, false), { attributes: { language: 'en', files: [] } }] });
  assert.deepEqual(r.map((x) => x.id), [2, 5, 3, 4]);
  assert.equal(r[0].nomeIdioma, 'Português (Brasil)');
});
test('buscar sem chave não chama a rede; 429 vira cota_esgotada', async () => {
  let chamou = false;
  assert.equal((await L.buscar({ fetch: async () => { chamou = true; }, chave: '', pedido: { tipo: 'filme', tmdbId: 1 } })).codigo, 'sem_chave');
  assert.equal(chamou, false);
  assert.equal((await L.buscar({ fetch: async () => resp({}, 429), chave: 'k', pedido: { tipo: 'filme', tmdbId: 1 } })).codigo, 'cota_esgotada');
});
test('buscar manda a chave e o User-Agent do app só no cabeçalho', async () => {
  let visto;
  await L.buscar({ fetch: async (u, o) => { visto = { u, o }; return resp({ data: [] }); }, chave: 'SEGREDO', pedido: { tipo: 'filme', tmdbId: 1 } });
  assert.equal(visto.o.headers['Api-Key'], 'SEGREDO'); assert.match(visto.o.headers['User-Agent'], /CineHomeTV/); assert.ok(!visto.u.includes('SEGREDO'));
});
test('baixar: converte, guarda no cache e conta 1 download; a segunda vez vem do cache sem gastar cota', async () => {
  const cache = banco(), cota = banco(); let n = 0;
  const fetch = async (u) => { n++; return u.endsWith('/download') ? resp({ link: 'https://x/a.srt', remaining: 3 }) : resp({}, 200, '1\n00:00:01,000 --> 00:00:02,000\nOi\n'); };
  const a = await L.baixar({ fetch, chave: 'k', fileId: 77, cache, cota, hoje: '2026-12-31' });
  assert.equal(a.ok, true); assert.match(a.vtt, /^WEBVTT/); assert.equal(cota.m['2026-12-31'].usados, 1);
  const antes = n, b = await L.baixar({ fetch, chave: 'k', fileId: 77, cache, cota, hoje: '2026-12-31' });
  assert.equal(b.doCache, true); assert.equal(n, antes); assert.equal(cota.m['2026-12-31'].usados, 1);
});
test('baixar: limite diário próprio impede nova chamada ao serviço', async () => {
  const cota = banco(); cota.m['2026-12-31'] = { usados: 4 }; let chamou = false;
  const r = await L.baixar({ fetch: async () => { chamou = true; }, chave: 'k', fileId: 1, cache: banco(), cota, hoje: '2026-12-31' });
  assert.equal(r.codigo, 'cota_esgotada'); assert.equal(chamou, false);
});
test('baixar: o serviço dizer que acabou (remaining 0 ou 406) fecha o dia; 401 pede login', async () => {
  const cota = banco();
  await L.baixar({ fetch: async (u) => (u.endsWith('/download') ? resp({ link: 'https://x', remaining: 0 }) : resp({}, 200, '1\n00:00:01,000 --> 00:00:02,000\nOi')), chave: 'k', fileId: 1, cache: banco(), cota, hoje: 'd' });
  assert.equal(cota.m.d.usados, L.LIMITE_DIARIO_PADRAO);
  assert.equal((await L.baixar({ fetch: async () => resp({}, 406), chave: 'k', fileId: 2, cache: banco(), cota: banco(), hoje: 'd' })).codigo, 'cota_esgotada');
  assert.equal((await L.baixar({ fetch: async () => resp({}, 401), chave: 'k', fileId: 3, cache: banco(), cota: banco(), hoje: 'd' })).codigo, 'precisa_login');
});
test('mensagens em português para cada código', () => {
  assert.match(I.mensagemDeLegenda('cota_esgotada'), /limite/);
  assert.match(I.mensagemDeLegenda('qualquer'), /Não foi possível/);
  assert.equal(I.rotuloDaLegendaNet({ nomeIdioma: 'Inglês', nome: 'Rls' }), 'Inglês · Rls');
});
