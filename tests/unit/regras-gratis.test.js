// Testes (escritos ANTES do código) do catálogo GRÁTIS: só entra o que tem licença que permite exibir em outros sistemas.
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../../app/js/regras-gratis.js');

test('Toda fonte do catálogo grátis tem licença permitida, prova (link https), autor e endereço do vídeo https', () => {
  assert.ok(G.FONTES.length >= 1);
  for (const f of G.FONTES) {
    assert.ok(G.LICENCAS_PERMITIDAS.includes(f.licenca), f.id + ': licença não permitida');
    assert.match(f.prova, /^https:\/\//, f.id + ': falta o link que prova a licença');
    assert.ok(f.autor && f.autor.length > 2, f.id + ': falta o autor (CC BY exige crédito)');
    assert.match(f.url, /^https:\/\//, f.id + ': vídeo precisa ser https');
  }
});
test('Licença que só diz "grátis para assistir" NÃO entra', () => {
  const erros = G.validarFonte({ id: 'x', tipo: 'movie', nome: 'X', url: 'https://a.b/x.mp4', licenca: 'gratis', prova: 'https://a.b', autor: 'Fulano' });
  assert.ok(erros.length > 0);
  assert.ok(G.validarFonte({ id: 'x', tipo: 'movie', nome: 'X', url: 'https://a.b/x.mp4', licenca: 'CC BY 3.0', prova: '', autor: 'Fulano' }).length > 0, 'sem prova não entra');
});
test('O catálogo grátis segue o formato do app e mostra o crédito da licença na sinopse', () => {
  const c = G.catalogoGratis();
  assert.ok(c.movie.length >= 1);
  assert.deepEqual(Object.keys(c.cats), ['movie', 'series', 'live']);
  const f = c.movie[0];
  assert.ok(f.u && f.n && f.id);
  assert.match(f.info.plot, /Licença/);
  assert.equal(c.meta.kind, 'gratis');
});
test('O catálogo grátis nunca carrega usuário, senha ou servidor de provedor', () => {
  const texto = JSON.stringify(G.catalogoGratis());
  assert.doesNotMatch(texto, /"pass"|"user"|get\.php|player_api|username=/);
});

test('Endereço de provedor de lista (painel Xtream, usuário/senha no link) NUNCA entra no conteúdo grátis', () => {
  const base = { id: 'x', tipo: 'movie', nome: 'X', licenca: 'CC BY 3.0', prova: 'https://a.b/licenca', autor: 'Fulano' };
  for (const url of ['https://srv.com:8080/get.php?username=a&password=b&type=m3u', 'https://srv.com/player_api.php?username=a', 'https://usuario:senha@srv.com/x.mp4',
    'https://srv.com/live/usuario/senha/123.m3u8', 'https://srv.com/movie/usuario/senha/55.mp4', 'https://srv.com/x.m3u8?token=abc']) {
    assert.ok(G.validarFonte(Object.assign({ url }, base)).some((m) => /provedor/.test(m)), url);
  }
  assert.deepEqual(G.validarFonte(Object.assign({ url: 'https://cdn.exemplo.org/filmes/livre.mp4' }, base)), []);
});
test('Itens extras (cadastrados pelo administrador) entram no catálogo, filmes e canais, só se forem válidos', () => {
  const ok = { id: 'g-a1', tipo: 'live', nome: 'Canal Livre', url: 'https://cdn.exemplo.org/canal.m3u8', licenca: 'CC BY 4.0', prova: 'https://cdn.exemplo.org/licenca', autor: 'Emissora' };
  const ruim = { id: 'g-a2', tipo: 'movie', nome: 'Do provedor', url: 'https://srv.com/get.php?username=a', licenca: 'CC BY 4.0', prova: 'https://cdn.exemplo.org/l', autor: 'X' };
  const c = G.catalogoGratis([ok, ruim]);
  assert.equal(c.live.length, 1);
  assert.ok(!c.movie.some((f) => f.id === 'g-a2'));
});
test('Série do administrador: precisa de episódios https que não sejam de provedor; vira série com detalhe e episódios tocáveis', () => {
  const base = { id: 'g-s1', tipo: 'series', nome: 'Série Livre', licenca: 'CC BY 4.0', prova: 'https://cdn.exemplo.org/l', autor: 'Autora' };
  assert.ok(G.validarFonte(base).length > 0, 'sem episódio não entra');
  assert.ok(G.validarFonte(Object.assign({ episodios: [{ url: 'https://srv.com/series/u/s/1.mp4' }] }, base)).length > 0, 'episódio de provedor não entra');
  const boa = Object.assign({ episodios: [{ titulo: 'Piloto', url: 'https://cdn.exemplo.org/e1.mp4' }] }, base);
  assert.deepEqual(G.validarFonte(boa), []);
  const c = G.itensGratis([boa]);
  assert.equal(c.series.length, 1);
  assert.equal(c.detalhes['g-s1'].eps['1'][0].u, 'https://cdn.exemplo.org/e1.mp4');
  assert.equal(c.series[0].u, undefined);
});
test('itensGratis não carrega "meta" de lista: é só o que se junta a qualquer lista, sem virar a lista', () => {
  assert.equal(G.itensGratis([]).meta, undefined);
});
