// Testes (escritos ANTES das telas — TDD) da Senha de Bloqueio (issue #118).
// Pedido do Cadu (14/dez/2026): Adultos de TV ao Vivo e de Filmes pedem uma senha de 4 números,
// que começa "0000" e é trocada em Configurações › Senha de Bloqueio.
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../../app/js/bloqueio.js');

test('Dado um aparelho novo, Então a senha é 0000 e Adultos está bloqueada em TV, Filmes e Séries', () => {
  const e = B.estadoPadrao();
  assert.equal(B.conferir(e, '0000'), true);
  assert.equal(B.conferir(e, '1234'), false);
  assert.equal(B.ehPadrao(e), true);
  ['live', 'movie', 'series'].forEach((t) => assert.equal(B.estaBloqueada(e, t, ['adulto']), true, t));
  assert.equal(B.estaBloqueada(e, 'live', ['band']), false);
});

test('Estado guardado vazio ou quebrado vira o padrão (nunca libera tudo por engano)', () => {
  [null, undefined, 'lixo', {}, { bloqueadas: 'x' }].forEach((x) => {
    const e = B.normalizar(x);
    assert.equal(B.conferir(e, '0000'), true);
    assert.equal(B.estaBloqueada(e, 'movie', ['adulto']), true);
  });
});

test('A senha precisa ter exatamente 4 números', () => {
  ['0000', '1234', '9876'].forEach((s) => assert.equal(B.senhaValida(s), true, s));
  ['', '123', '12345', 'abcd', '12a4', ' 1234', null].forEach((s) => assert.equal(B.senhaValida(s), false, String(s)));
  assert.equal(B.conferir(B.estadoPadrao(), '00000'), false);
});

test('Trocar a senha: a nova passa a abrir e a 0000 deixa de abrir', () => {
  const r = B.trocarSenha(B.estadoPadrao(), '4321', '4321');
  assert.equal(r.ok, true);
  assert.equal(B.conferir(r.estado, '4321'), true);
  assert.equal(B.conferir(r.estado, '0000'), false);
  assert.equal(B.ehPadrao(r.estado), false);
});

test('Trocar a senha: repetição diferente ou senha curta não troca e explica o motivo', () => {
  const a = B.trocarSenha(B.estadoPadrao(), '4321', '4322');
  assert.equal(a.ok, false);
  assert.match(a.erro, /não são iguais/);
  assert.equal(B.conferir(a.estado, '0000'), true);
  const b = B.trocarSenha(B.estadoPadrao(), '43', '43');
  assert.match(b.erro, /4 números/);
});

test('A senha não fica escrita: só o resumo (hash) é guardado', () => {
  const r = B.trocarSenha(B.estadoPadrao(), '4321', '4321');
  assert.ok(!JSON.stringify(r.estado).includes('4321'));
  assert.equal(B.hashSenha('4321'), B.hashSenha('4321'));
  assert.notEqual(B.hashSenha('4321'), B.hashSenha('4312'));
});

test('Escolher as categorias: desbloquear Adultos da TV não mexe em Filmes', () => {
  let e = B.alternar(B.estadoPadrao(), 'live', 'adulto', false);
  assert.equal(B.estaBloqueada(e, 'live', ['adulto']), false);
  assert.equal(B.estaBloqueada(e, 'movie', ['adulto']), true);
  e = B.alternar(e, 'live', 'band', true);
  assert.equal(B.estaBloqueada(e, 'live', ['band']), true);
  e = B.alternar(e, 'live', 'band', true); // ligar duas vezes não duplica
  assert.equal(e.bloqueadas.live.filter((k) => k === 'band').length, 1);
});

test('Subcategoria herda o bloqueio da mãe (Adultos › LGBTQ+ pede senha)', () => {
  const menu = [{ id: 'all', rotulo: 'Todos' }, { id: 'c:adulto', rotulo: 'Adultos', adulto: true }, { id: 'c:9', rotulo: 'LGBTQ+', pai: 'c:adulto', adulto: true }];
  assert.deepEqual(B.cadeiaDoMenu(menu, 'c:9'), ['lgbtq+', 'adulto']);
  assert.equal(B.estaBloqueada(B.estadoPadrao(), 'live', B.cadeiaDoMenu(menu, 'c:9')), true);
  assert.deepEqual(B.idsBloqueados(B.estadoPadrao(), 'live', menu), ['c:adulto', 'c:9']);
});

test('Chave da categoria: Adultos é sempre "adulto"; as outras, o nome sem acento e sem enfeite', () => {
  assert.equal(B.chaveDoMenu({ rotulo: 'Adultos', adulto: true }), 'adulto');
  assert.equal(B.chaveDoMenu({ rotulo: '⚡ Notícias' }), 'noticias');
  assert.equal(B.chaveDoMenu({ rotulo: 'Qualquer', chave: 'fixa' }), 'fixa');
});

test('5 erros seguidos: espera 30 segundos; depois volta a aceitar', () => {
  let t = null;
  for (let i = 0; i < 4; i++) t = B.registrarErro(t, 1000);
  assert.equal(B.esperaRestante(t, 1000), 0);
  t = B.registrarErro(t, 1000);
  assert.equal(B.esperaRestante(t, 1000), 30000);
  assert.equal(B.esperaRestante(t, 31000), 0);
  t = B.registrarErro(t, 40000); // passou a espera: conta de novo
  assert.equal(t.erros, 1);
});

test('Senha certa libera por 30 minutos', () => {
  assert.equal(B.liberacaoValida(1000, 1000 + 29 * 60000), true);
  assert.equal(B.liberacaoValida(1000, 1000 + 31 * 60000), false);
  assert.equal(B.liberacaoValida(0, 5), false);
});

test('Configurações oferece só categorias (não "Todos", Favoritos, Minha lista) e mostra o que a mãe já bloqueia', () => {
  const menu = [{ id: 'cont', rotulo: 'Assistidos recentemente' }, { id: 'fav', rotulo: 'Favoritos' }, { id: 'alta', rotulo: 'Conteúdos em Alta', semFonte: true },
    { id: 'all', rotulo: 'Todos' }, { id: 'c:1', rotulo: '⚡ Band', pai: 'all', nivel: 1 },
    { id: 'c:adulto', rotulo: 'Adultos', adulto: true }, { id: 'c:9', rotulo: '⛔ LGBTQ+', pai: 'c:adulto', adulto: true, nivel: 1 }];
  const o = B.opcoesDeBloqueio(B.estadoPadrao(), 'live', menu);
  assert.deepEqual(o.map((x) => x.rotulo), ['⚡ Band', 'Adultos', '⛔ LGBTQ+']);
  assert.deepEqual(o.map((x) => x.bloqueada), [false, true, true]);
  assert.deepEqual(o.map((x) => x.herdada), [false, false, true]);
});

// ---- #189: Mostrar ou não os botões Adultos (Filmes, Séries e TV ao Vivo) ----
test('#189 por padrão os botões Adultos aparecem (com a senha de 4 dígitos para abrir)', () => {
  const e = B.estadoPadrao();
  for (const t of ['live', 'movie', 'series']) assert.equal(B.mostraAdulto(e, t), true, t);
});

test('#189 desligar "Mostrar Adultos em Filmes" só afeta Filmes e sobrevive à normalização', () => {
  let e = B.definirMostrarAdulto(B.estadoPadrao(), 'movie', false);
  assert.equal(B.mostraAdulto(e, 'movie'), false);
  assert.equal(B.mostraAdulto(e, 'live'), true);
  e = B.normalizar(JSON.parse(JSON.stringify(e)));
  assert.equal(B.mostraAdulto(e, 'movie'), false);
  e = B.definirMostrarAdulto(e, 'movie', true);
  assert.equal(B.mostraAdulto(e, 'movie'), true);
});

test('#189 estado antigo (sem o campo) continua mostrando; lixo no campo também', () => {
  assert.equal(B.mostraAdulto({ hash: null, bloqueadas: {} }, 'live'), true);
  assert.equal(B.mostraAdulto(B.normalizar({ mostrarAdulto: 'talvez' }), 'live'), true);
  assert.equal(B.mostraAdulto(null, 'movie'), true);
});
