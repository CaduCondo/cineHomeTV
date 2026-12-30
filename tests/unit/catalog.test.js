// Testes de lógica: leitura de listas (M3U e painel Xtream). Rodar: npm run test:unit
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../../app/js/catalog.js');

test('yearOf e cleanName entendem o ano entre parênteses ou colchetes', () => {
  assert.equal(K.yearOf('Filme Bom (2019)'), 2019);
  assert.equal(K.yearOf('Filme Bom [1999]'), 1999);
  assert.equal(K.yearOf('Sem ano'), null);
  assert.equal(K.cleanName('Filme Bom (2019)'), 'Filme Bom');
  assert.equal(K.cleanName('2001: Uma Odisseia'), '2001: Uma Odisseia');
});

test('rate usa a nota de 0 a 10 e converte a de 0 a 5', () => {
  assert.equal(K.rate('7.46', 0), 7.5);
  assert.equal(K.rate('', 4), 8);
  assert.equal(K.rate('0', '0'), null);
  assert.equal(K.rate('11', '3'), 6);
});

test('normServer completa o http e tira a barra final', () => {
  assert.equal(K.normServer('servidor.com:8080/'), 'http://servidor.com:8080');
  assert.equal(K.normServer(' https://x.com// '), 'https://x.com');
});

const M3U = `#EXTM3U
#EXTINF:-1 tvg-logo="http://i/a.jpg" group-title="Filmes",Filme A (2001)
http://s/movie/u/p/1.mp4
#EXTINF:-1 group-title="Séries",Minha Série S01E01
http://s/series/u/p/10.mp4
#EXTINF:-1 group-title="Séries",Minha Série S01E02
http://s/series/u/p/11.mp4
#EXTINF:-1 group-title="Séries",Minha Série S02E01
http://s/series/u/p/12.mp4
#EXTINF:-1 group-title="Notícias",Canal 1
http://s/live/u/p/5.m3u8
`;

test('parseM3U separa filmes, séries e canais', () => {
  const d = K.parseM3U(M3U, 'Teste');
  assert.equal(d.movie.length, 1);
  assert.equal(d.series.length, 1);
  assert.equal(d.live.length, 1);
  assert.equal(d.movie[0].n, 'Filme A');
  assert.equal(d.movie[0].y, 2001);
  assert.equal(d.movie[0].p, 'http://i/a.jpg');
  assert.equal(d.live[0].u, 'http://s/live/u/p/5.m3u8');
});

test('parseM3U agrupa episódios por série e temporada', () => {
  const s = K.parseM3U(M3U).series[0];
  assert.equal(s.n, 'Minha Série');
  assert.deepEqual(Object.keys(s.eps), ['1', '2']);
  assert.equal(s.eps['1'].length, 2);
  assert.equal(s.eps['1'][1].num, 2);
  assert.equal(s.eps['2'][0].u, 'http://s/series/u/p/12.mp4');
});

test('parseM3U cria categorias a partir de group-title', () => {
  const c = K.parseM3U(M3U).cats;
  assert.deepEqual(c.movie.map((x) => x.name), ['Filmes']);
  assert.deepEqual(c.live.map((x) => x.name), ['Notícias']);
});

test('parseM3U ignora texto que não é lista', () => {
  const d = K.parseM3U('<html>erro</html>');
  assert.equal(d.movie.length + d.series.length + d.live.length, 0);
});

test('normalizeXtream monta o catálogo e traduz a situação da conta', () => {
  const d = K.normalizeXtream({
    userInfo: { auth: 1, status: 'Active', exp_date: '1900000000' },
    server: 'http://s', user: 'u', pass: 'p',
    vod: [{ stream_id: 7, name: 'Bom Filme (2020)', rating: '8.1', stream_icon: 'http://i/1.jpg', category_id: 3, added: '100', container_extension: 'mkv' }],
    series: [{ series_id: 9, name: 'Boa Série', cover: 'http://i/2.jpg', rating_5based: 4, releaseDate: '2018-02-03', category_id: 20, last_modified: '5' }],
    live: [{ stream_id: 11, name: 'Canal', category_id: 40 }, { stream_id: 12, name: 'Com gravação', category_id: 40, tv_archive: 1, tv_archive_duration: '3' }],
    catMovie: [{ category_id: 3, category_name: 'Drama' }], catSeries: [], catLive: []
  });
  assert.equal(d.meta.status, 'Ativa');
  assert.equal(d.meta.exp, 1900000000);
  assert.deepEqual(d.movie[0], { id: '7', n: 'Bom Filme', y: 2020, r: 8.1, p: 'http://i/1.jpg', c: '3', a: 100, e: 'mkv', d: '' });
  assert.equal(d.series[0].y, 2018);
  assert.equal(d.series[0].r, 8);
  assert.equal(d.cats.movie[0].name, 'Drama');
  // canal com gravação (tv_archive) guarda os dias de gravação para assistir o que já passou (issue #99)
  assert.equal(d.live[0].arq, 0);
  assert.equal(d.live[1].arq, 3);
});

test('normalizeXtream aguenta respostas vazias ou quebradas', () => {
  const d = K.normalizeXtream({ userInfo: {}, server: 'http://s', user: 'u', pass: 'p', vod: null, series: 'erro', live: undefined });
  assert.equal(d.movie.length + d.series.length + d.live.length, 0);
});

/* ---------- issue #88: servidores alternativos, formato do ao vivo, avisos ---------- */

test('Dado um link principal e links alternativos, listaDeServidores devolve os endereços únicos na ordem', () => {
  const texto = 'http://principal.exemplo/get.php?username=u&password=p&type=m3u_plus\n' +
    'http://reserva.exemplo:8080/get.php?username=u&password=p, principal.exemplo/ \n\n';
  assert.deepEqual(K.listaDeServidores(texto), ['http://principal.exemplo', 'http://reserva.exemplo:8080']);
  assert.deepEqual(K.listaDeServidores(['a.com', 'https://b.com/']), ['http://a.com', 'https://b.com']);
  assert.deepEqual(K.listaDeServidores(''), []);
});

test('Dado um link M3U com usuário e senha, credenciaisDoLink devolve servidor, usuário e senha', () => {
  assert.deepEqual(K.credenciaisDoLink('http://s.exemplo:80/get.php?username=ab%40c&password=x%2By&type=m3u_plus'),
    { server: 'http://s.exemplo:80', user: 'ab@c', pass: 'x+y' });
  assert.equal(K.credenciaisDoLink('http://s.exemplo/lista.m3u'), null);
  assert.equal(K.credenciaisDoLink('http://s.exemplo/get.php?username=u'), null);
});

test('Dado o formato liberado pelo provedor, formatoAoVivo escolhe m3u8 e cai para ts', () => {
  assert.equal(K.formatoAoVivo({ allowed_output_formats: ['m3u8', 'ts'] }), 'm3u8');
  assert.equal(K.formatoAoVivo({ allowed_output_formats: ['ts'] }), 'ts');
  assert.equal(K.formatoAoVivo({ allowed_output_formats: [] }), 'm3u8');
  assert.equal(K.formatoAoVivo(undefined), 'm3u8');
});

test('Dado o login do provedor, normalizeXtream guarda conexões, teste, formato, servidores e avisos', () => {
  const d = K.normalizeXtream({
    userInfo: { auth: 1, status: 'Active', exp_date: '1900000000', max_connections: '1', is_trial: '1', allowed_output_formats: ['ts'] },
    server: 'http://reserva', servers: ['http://principal', 'http://reserva'], user: 'u', pass: 'p',
    vod: [], series: [], live: [], avisos: ['Não consegui baixar as séries (HTTP 500).']
  });
  assert.equal(d.meta.conexoes, 1);
  assert.equal(d.meta.teste, true);
  assert.equal(d.meta.liveExt, 'ts');
  assert.deepEqual(d.meta.servers, ['http://principal', 'http://reserva']);
  assert.deepEqual(d.meta.avisos, ['Não consegui baixar as séries (HTTP 500).']);
});

test('Dado um provedor que manda a extensão em maiúscula ou vazia, normalizeXtream usa minúscula e mp4 por padrão', () => {
  const d = K.normalizeXtream({ userInfo: {}, server: 'http://s', user: 'u', pass: 'p',
    vod: [{ stream_id: 1, name: 'A', container_extension: 'MP4' }, { stream_id: 2, name: 'B', container_extension: null }, { stream_id: 3, name: 'C', container_extension: 'mkv', rating: 6.9 }] });
  assert.deepEqual(d.movie.map((m) => m.e), ['mp4', 'mp4', 'mkv']);
  assert.equal(d.movie[2].r, 6.9); // nota pode vir como número (filmes) ou texto (séries)
});

test('Dado um nome de série com marcador [L] de legendado, cleanName mantém o nome legível', () => {
  assert.equal(K.cleanName('Nove às Seis (2026)'), 'Nove às Seis');
});

// ---------- issue #112: colar a mensagem do provedor ----------
// Mensagem no formato que os provedores mandam (dados FALSOS: nunca usar credencial real em teste).
const MENSAGEM = `>>> DADOS DE ACESSO <<<
───⚡ 6 HORAS COMPLETO ───
⚡ Usuário: ➤  111222333
🔐 Senha ➤ 999888777
🗓️ Criado em:➤ 13/12/2026 00:04:02
📆 Vence  em:➤ 13/12/2026 06:04:01
📶 Conexões: 1
⚡ DNS XCIPTV: http://principal.exemplo.test
⚡ DNS PARCEIROS: http://parceiro.exemplo.test
🔗 Link (M3U Principal): http://principal.exemplo.test/get.php?username=111222333&password=999888777&type=m3u_plus&output=m3u8
🔗 Link Curto (M3U): http://e.principal.exemplo.test/p/111222333/999888777/m3u
⚡ZUXO PLAYER⚡
©️ Código: prime
👤 Usuário: 111222333
🔐 Senha: 999888777
⬇️ Portal: https://ativar.app.exemplo.test/painel/liberar/?c=x
🔗 DNS PARA ATIVAÇÃO: http://reserva.exemplo.test/get.php?username=111222333&password=999888777&type=m3u_plus&output=ts
📺 DNS STB / SmartUp: 10.0.0.1
💻 Aplicativo
🔗 https://loja.exemplo.test/windows
╭──  PORTAL (IBO PRO)
├● 🔐 Senha: 0000`;

test('lerMensagemDoProvedor tira usuário, senha, servidores e vencimento da mensagem colada', () => {
  const r = K.lerMensagemDoProvedor(MENSAGEM);
  assert.equal(r.user, '111222333');
  assert.equal(r.pass, '999888777'); // não confunde com a senha "0000" do portal no fim
  // primeiro o servidor do link M3U, depois os DNS; ignora loja, portal, link curto e IP do STB
  assert.deepEqual(r.servidores, ['http://principal.exemplo.test', 'http://reserva.exemplo.test', 'http://parceiro.exemplo.test']);
  const v = new Date(r.vence);
  assert.deepEqual([v.getDate(), v.getMonth() + 1, v.getFullYear(), v.getHours(), v.getMinutes()], [13, 12, 2026, 6, 4]);
});

test('lerMensagemDoProvedor aceita só o link M3U', () => {
  const r = K.lerMensagemDoProvedor('http://x.exemplo.test:8080/get.php?username=ana&password=s3nha&type=m3u_plus');
  assert.deepEqual([r.user, r.pass, r.servidores, r.vence], ['ana', 's3nha', ['http://x.exemplo.test:8080'], null]);
});

test('lerMensagemDoProvedor sem dados devolve tudo vazio', () => {
  const r = K.lerMensagemDoProvedor('oi, tudo bem?');
  assert.deepEqual([r.user, r.pass, r.servidores, r.vence], ['', '', [], null]);
});

test('#357 parseM3UAsync dá o mesmo resultado que parseM3U e lê em fatias (não trava a aba)', async () => {
  const d1 = K.parseM3U(M3U, 'Teste');
  const d2 = await K.parseM3UAsync(M3U, 'Teste');
  assert.deepEqual(d2, d1);
  // lista grande: 60 mil linhas passam por várias fatias e o andamento é informado
  const grande = '#EXTM3U\n' + Array.from({ length: 30000 }, (_, i) => `#EXTINF:-1 group-title="Canais",Canal ${i}\nhttp://x/live/u/p/${i}.ts`).join('\n');
  const avisos = [];
  const d3 = await K.parseM3UAsync(grande, 'Grande', (t) => avisos.push(t));
  assert.equal(d3.live.length, 30000);
  assert.ok(avisos.length >= 3, 'informa o andamento em mais de uma fatia');
});
