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
