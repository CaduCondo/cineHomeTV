/**
 * Datas-limite do plano e linha de aviso para quem está sem plano (issue #472). Regras em app/js/rules.js.
 * "1 dia antes funciona, no dia funciona (até 23:59 de Brasília), um dia depois não funciona."
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

// Brasília = UTC-3. Plano mensal contratado em 01/01/2027 às 15:00 de Brasília → "fim" guardado: 01/02/2027 15:00 de Brasília.
const B = (s) => new Date(s + '-03:00');
const periodo = { plano: 'mensal', telas: 2, inicio: B('2027-01-01T15:00:00'), fim: B('2027-02-01T15:00:00') };

test('Dado o plano que vence em 01/02, quando é 31/01 (1 dia antes), então funciona', () => {
  assert.ok(R.planoAtivo([periodo], B('2027-01-31T12:00:00')));
});
test('Dado o plano que vence em 01/02, quando é o dia do vencimento (de 00:00 a 23:59), então funciona', () => {
  for (const h of ['2027-02-01T00:00:00', '2027-02-01T15:00:00', '2027-02-01T15:00:01', '2027-02-01T23:59:59']) assert.ok(R.planoAtivo([periodo], B(h)), h);
});
test('Dado o plano que vence em 01/02, quando é 02/02 às 00:00 (1 dia a mais), então NÃO funciona', () => {
  for (const h of ['2027-02-02T00:00:00', '2027-02-02T10:00:00', '2027-02-03T00:00:00']) assert.equal(R.planoAtivo([periodo], B(h)), null, h);
});
test('Dado o plano, o fim do acesso (planoAte) é 00:00 de Brasília do dia seguinte ao vencimento', () => {
  assert.equal(R.fimDoAcesso([periodo]).getTime(), B('2027-02-02T00:00:00').getTime());
  assert.equal(R.fimDoPeriodo(periodo).getTime(), B('2027-02-02T00:00:00').getTime());
});
test('Dado um fim que já é 00:00 de Brasília, então ele não é empurrado de novo (regra idempotente)', () => {
  const p = Object.assign({}, periodo, { fim: B('2027-02-02T00:00:00') });
  assert.equal(R.fimDoPeriodo(p).getTime(), B('2027-02-02T00:00:00').getTime());
  assert.equal(R.fimDoPeriodo({ plano: 'mensal', fim: R.fimDoPeriodo(periodo) }).getTime(), B('2027-02-02T00:00:00').getTime());
});
test('Dado plano sem fim (Grátis do administrador), então nunca vence', () => {
  const p = { plano: 'gratis', telas: 1, inicio: B('2027-01-01T00:00:00'), fim: null };
  assert.equal(R.fimDoPeriodo(p), null);
  assert.ok(R.planoAtivo([p], B('2040-01-01T00:00:00')));
});
test('Dado a Degustação (2 horas), então NÃO é esticada até o fim do dia', () => {
  const p = R.novoPeriodo([], 'degustacao', 1, B('2027-01-01T10:00:00'));
  assert.ok(R.planoAtivo([p], B('2027-01-01T11:59:00')));
  assert.equal(R.planoAtivo([p], B('2027-01-01T12:01:00')), null);
});
test('Dado um plano ainda ativo, quando contrata outro, então o novo começa no fim do dia do vencimento (sem buraco e sem sobrepor)', () => {
  const novo = R.novoPeriodo([periodo], 'mensal', 1, B('2027-01-20T10:00:00'));
  assert.equal(novo.inicio.getTime(), B('2027-02-02T00:00:00').getTime());
  assert.equal(novo.fim.getTime(), B('2027-03-02T00:00:00').getTime());
  assert.ok(R.planoAtivo([periodo, novo], B('2027-02-02T00:00:00')), 'no minuto seguinte ao primeiro já vale o segundo');
  assert.ok(R.planoAtivo([periodo, novo], B('2027-03-01T23:59:00')));
  assert.equal(R.planoAtivo([periodo, novo], B('2027-03-02T00:00:00')), null);
});
test('Dado o plano vencido há pouco, quando contrata de novo, então começa agora', () => {
  const novo = R.novoPeriodo([periodo], 'mensal', 1, B('2027-02-05T10:00:00'));
  assert.equal(novo.inicio.getTime(), B('2027-02-05T10:00:00').getTime());
});
test('Dado o painel, quando é o dia do vencimento, então o usuário ainda aparece como ativo (vence em 1 dia)', () => {
  const s = R.situacaoDoUsuario({ papel: 'cliente', periodos: [periodo] }, B('2027-02-01T20:00:00'));
  assert.equal(s.codigo, 'ativo');
  assert.equal(R.situacaoDoUsuario({ papel: 'cliente', periodos: [periodo] }, B('2027-02-02T00:00:01')).codigo, 'vencido');
});

test('Linha de aviso: plano que venceu pede para atualizar; o "aqui" é o link', () => {
  const a = R.avisoDoPlano('cliente', [periodo], B('2027-02-02T00:00:00'));
  assert.equal(a.tipo, 'vencido');
  assert.equal(a.antes + a.link + a.depois, 'Não deixe de ter acesso a todo o conteúdo, atualize seu plano agora clicando aqui.');
  assert.equal(a.link, 'aqui');
});
test('Linha de aviso: quem nunca teve plano pede para escolher', () => {
  const a = R.avisoDoPlano('cliente', [], B('2027-02-02T00:00:00'));
  assert.equal(a.tipo, 'nunca');
  assert.equal(a.antes + a.link + a.depois, 'Não deixe de ter acesso a todo o conteúdo, escolha seu plano agora clicando aqui.');
});
test('Linha de aviso: não aparece com plano ativo (nem no dia do vencimento) nem para o administrador', () => {
  assert.equal(R.avisoDoPlano('cliente', [periodo], B('2027-01-31T12:00:00')), null);
  assert.equal(R.avisoDoPlano('cliente', [periodo], B('2027-02-01T23:59:00')), null);
  assert.equal(R.avisoDoPlano('admin', [], B('2027-02-05T00:00:00')), null);
  assert.equal(R.avisoDoPlano('admin', [periodo], B('2027-02-05T00:00:00')), null);
});
