// Testes (BDD, escritos junto do código) da tela Esportes do dia (#367): esporte certo para cada jogo, nunca chutar futebol.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/js/esportes.js');
const R = require('../../app/js/rules.js');

test('Dado jogos de vários esportes, Quando classifico, Então cada um cai no seu esporte (hóquei e NBA NUNCA viram futebol)', () => {
  const casos = [
    ['Brasileirão: Flamengo x Palmeiras', 'futebol'], ['Flamengo x Palmeiras', 'futebol'], ['Premier League: Arsenal x Chelsea', 'futebol'],
    ['NBA: Lakers x Celtics', 'basquete'], ['Lakers vs Celtics - NBA', 'basquete'], ['NHL: Bruins x Rangers', 'hoquei'],
    ['NFL: Chiefs x Eagles', 'americano'], ['Futebol Americano: Cowboys x Giants', 'americano'], ['MLB: Yankees x Red Sox', 'beisebol'],
    ['ATP Roland Garros: Alcaraz x Sinner', 'tenis'], ['Superliga Feminina de Vôlei: Osasco x Minas', 'volei'],
    ['Fórmula 1: GP do Brasil', 'automobilismo'], ['UFC 300: Evento principal', 'luta'], ['Rugby: Six Nations', 'rugby'], ['PGA Tour: The Masters', 'golfe']
  ];
  for (const [t, esperado] of casos) assert.equal(E.modalidadeDe(t, ''), esperado, t);
});

test('Dado um confronto sem pista do esporte, Quando classifico, Então vai para Outros (nunca chuta futebol)', () => {
  assert.equal(E.modalidadeDe('Tigres x Leões', ''), 'outros');
  assert.equal(E.modalidadeDe('Time A vs Time B', 'Canal Esportes'), 'outros');
});

test('Dado canal de uma liga, Quando o programa não diz o esporte, Então o nome do canal ajuda (NBA TV = basquete)', () => {
  assert.equal(E.modalidadeDe('Tigres x Leões', 'NBA TV'), 'basquete');
  assert.equal(E.modalidadeDe('Hawks x Wolves', 'NHL Network'), 'hoquei');
});

test('Dado títulos, Quando separo os times, Então acho casa e fora com x, vs ou ×, ignorando o prefixo do campeonato', () => {
  assert.deepEqual(E.separarTimes('Brasileirão: Flamengo x Palmeiras'), { casa: 'Flamengo', fora: 'Palmeiras' });
  assert.deepEqual(E.separarTimes('Lakers vs. Celtics'), { casa: 'Lakers', fora: 'Celtics' });
  assert.deepEqual(E.separarTimes('Copa - Brasil × Argentina'), { casa: 'Brasil', fora: 'Argentina' });
  assert.equal(E.separarTimes('Globo Esporte'), null);
});

test('Dado programas, Quando pergunto se é evento, Então jogo ao vivo sim; repetição, debate e estúdio não', () => {
  const p = (titulo) => ({ titulo });
  for (const t of ['Flamengo x Palmeiras', 'NBA ao vivo', 'GP de Mônaco', 'Final da Copa']) assert.equal(E.ehEvento(p(t)), true, t);
  for (const t of ['Reprise: Flamengo x Palmeiras', 'Melhores momentos', 'Mesa Redonda', 'SportsCenter', 'Programa de agora', 'Globo Esporte', '']) assert.equal(E.ehEvento(p(t)), false, t);
});

test('Dado canais, Quando separo os de esporte, Então só esporte entra e adulto nunca', () => {
  const cats = [{ id: 1, name: '⚽ Jogos Do Dia' }, { id: 2, name: 'Filmes' }, { id: 3, name: 'XXX Sport' }];
  const canais = [{ id: 'a', n: 'Jogo da Rodada', c: 1 }, { id: 'b', n: 'Cine Ação', c: 2 }, { id: 'c', n: 'Noite', c: 3 }, { id: 'd', n: 'ESPN Brasil', c: 2 }, { id: 'e', n: 'Sport Z', c: 1, adulto: true }];
  assert.deepEqual(E.canaisDeEsporte(canais, cats).map((x) => x.id), ['a', 'd']);
  assert.equal(E.canaisDeEsporte(canais, cats, 1).length, 1);
});

test('Dado programas de hoje em dois canais, Quando monto os jogos, Então o mesmo jogo vira um só, com os dois canais, e a ordem é agora > depois > encerrado', () => {
  const agora = new Date(2026, 11, 31, 15, 0).getTime(), h = (n) => new Date(2026, 11, 31, n, 0).getTime();
  const e = [
    { canal: { id: '1', n: 'ESPN' }, categoria: 'Esportes', programas: [{ titulo: 'NBA: Lakers x Celtics', inicio: h(14), fim: h(17) }, { titulo: 'Flamengo x Vasco', inicio: h(20), fim: h(22) }, { titulo: 'NHL: Bruins x Rangers', inicio: h(10), fim: h(12) }] },
    { canal: { id: '2', n: 'SporTV' }, categoria: 'Esportes', programas: [{ titulo: 'NBA: Lakers x Celtics', inicio: h(14), fim: h(17) }, { titulo: 'Jogo de ontem x Outro', inicio: h(14) - 86400000, fim: h(17) - 86400000 }] }
  ];
  const j = E.montarJogos(e, agora);
  assert.deepEqual(j.map((x) => [x.modalidade, x.situacao]), [['basquete', 'agora'], ['futebol', 'depois'], ['hoquei', 'encerrado']]);
  assert.deepEqual(j[0].canais.map((c) => c.id), ['1', '2']);
  assert.deepEqual(E.agruparPorModalidade(j).map((g) => g.id), ['basquete', 'hoquei', 'futebol']);
});

test('Dado o menu lateral, Então Esportes vem logo depois de Kids e fica azul só na tela dele', () => {
  assert.deepEqual(R.itensDoMenuLateral('home.html').map((i) => i.id), ['inicio', 'tv', 'filmes', 'series', 'kids', 'esportes', 'perfil', 'configuracoes', 'sair']);
  assert.deepEqual(R.itensDoMenuLateral('esportes.html').filter((i) => i.atual).map((i) => i.id), ['esportes']);
});

test('Dado um jogo que começou ontem às 23h e acaba hoje à 1h, Quando são 0h30, Então aparece ao vivo; jogo de amanhã não aparece (#447)', () => {
  const agora = new Date(2027, 0, 1, 0, 30).getTime();
  const e = [{ canal: { id: '1', n: 'ESPN' }, categoria: 'Esportes', programas: [
    { titulo: 'NBA: Lakers x Celtics', inicio: new Date(2026, 11, 31, 23, 0).getTime(), fim: new Date(2027, 0, 1, 1, 0).getTime() },
    { titulo: 'Flamengo x Vasco', inicio: new Date(2027, 0, 2, 20, 0).getTime(), fim: new Date(2027, 0, 2, 22, 0).getTime() },
    { titulo: 'NHL: Bruins x Rangers', inicio: new Date(2026, 11, 31, 20, 0).getTime(), fim: new Date(2026, 11, 31, 22, 0).getTime() }] }];
  const j = E.montarJogos(e, agora);
  assert.deepEqual(j.map((x) => [x.titulo, x.situacao]), [['NBA: Lakers x Celtics', 'agora']]);
});
