// Testes do controle financeiro (pedido do CaDu, 02/jan/2027). Regras em linguagem simples:
// docs/REGRAS_DE_NEGOCIO.md, seção "Pagamentos e baixa manual".
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../app/js/regras-financeiro.js');

const agora = new Date('2027-01-15T15:00:00Z');
const ok = (o) => Object.assign({ uid: 'u1', usuarioPapel: 'cliente', plano: 'mensal', telas: 2, valor: '49,90', forma: 'pix' }, o);

test('Valor digitado em vários jeitos vira centavos certos', () => {
  assert.equal(F.paraCentavos('49,90'), 4990);
  assert.equal(F.paraCentavos('R$ 1.234,56'), 123456);
  assert.equal(F.paraCentavos('49.9'), 4990);
  assert.equal(F.paraCentavos(10), 1000);
  assert.equal(F.paraCentavos('50'), 5000);
  assert.ok(Number.isNaN(F.paraCentavos('abc')));
  assert.ok(Number.isNaN(F.paraCentavos('1,234')));
  assert.equal(F.dinheiroBR(123456), 'R$ 1.234,56');
  assert.equal(F.dinheiroBR(5), 'R$ 0,05');
});

test('Dado uma baixa correta, Então é aceita com o valor em centavos', () => {
  const r = F.validarBaixa(ok(), agora);
  assert.equal(r.ok, true);
  assert.deepEqual([r.dados.plano, r.dados.telas, r.dados.centavos, r.dados.forma], ['mensal', 2, 4990, 'pix']);
});

test('Dado plano de administrador (Grátis/Degustação), Então a baixa é recusada', () => {
  assert.equal(F.validarBaixa(ok({ plano: 'gratis' }), agora).codigo, 'plano');
  assert.equal(F.validarBaixa(ok({ plano: 'degustacao' }), agora).codigo, 'plano');
});

test('Dado baixa para o administrador, Então é recusada', () => {
  assert.equal(F.validarBaixa(ok({ usuarioPapel: 'admin' }), agora).codigo, 'admin');
});

test('Dado telas, valor ou forma inválidos, Então cada um tem a sua mensagem', () => {
  assert.equal(F.validarBaixa(ok({ telas: 0 }), agora).codigo, 'telas');
  assert.equal(F.validarBaixa(ok({ telas: 6 }), agora).codigo, 'telas');
  assert.equal(F.validarBaixa(ok({ valor: '0' }), agora).codigo, 'valor');
  assert.equal(F.validarBaixa(ok({ valor: '-5' }), agora).codigo, 'valor');
  assert.equal(F.validarBaixa(ok({ valor: '20000' }), agora).codigo, 'valorAlto');
  assert.equal(F.validarBaixa(ok({ forma: 'boleto' }), agora).codigo, 'forma');
  assert.equal(F.validarBaixa(ok({ uid: '' }), agora).codigo, 'usuario');
});

test('Dado data do pagamento no futuro ou de mais de 1 ano, Então é recusada; no passado recente vale', () => {
  assert.equal(F.validarBaixa(ok({ pagoEm: agora.getTime() + 86400000 }), agora).codigo, 'data');
  assert.equal(F.validarBaixa(ok({ pagoEm: agora.getTime() - 400 * 86400000 }), agora).codigo, 'data');
  const r = F.validarBaixa(ok({ pagoEm: agora.getTime() - 3 * 86400000 }), agora);
  assert.equal(r.ok, true); assert.equal(r.dados.pagoEm, agora.getTime() - 3 * 86400000);
});

const pg = (id, plano, centavos, iso, extra) => Object.assign({ id, uid: 'u' + id, usuario: '5511' + id, plano, telas: 1, centavos, forma: 'pix', pagoEm: Date.parse(iso) }, extra);

test('Receita do mês, do mês anterior e total; estornado não conta', () => {
  const r = F.resumoFinanceiro([
    pg('1', 'mensal', 5000, '2027-01-03T12:00:00Z'),
    pg('2', 'anual', 40000, '2027-01-10T12:00:00Z'),
    pg('3', 'mensal', 5000, '2026-12-20T12:00:00Z'),
    pg('4', 'mensal', 5000, '2027-01-05T12:00:00Z', { estornado: true })
  ], [], agora);
  assert.equal(r.receitaMes, 45000); assert.equal(r.baixasMes, 2);
  assert.equal(r.receitaMesAnterior, 5000);
  assert.equal(r.receitaTotal, 50000); assert.equal(r.baixasTotal, 3);
  assert.equal(r.ticketMedio, Math.round(50000 / 3));
  assert.deepEqual(r.porPlano.map((p) => [p.plano, p.qtd, p.centavos]), [['anual', 1, 40000], ['mensal', 2, 10000]]);
});

test('Virada do mês é à meia-noite de Brasília (01/jan 01:00 UTC ainda é dezembro aqui)', () => {
  assert.equal(F.mesDe(Date.parse('2027-01-01T01:00:00Z')), '2026-12');
  assert.equal(F.mesDe(Date.parse('2027-01-01T03:00:00Z')), '2027-01');
});

test('Últimos 6 meses sempre aparecem, os sem pagamento zerados', () => {
  const r = F.resumoFinanceiro([pg('1', 'mensal', 5000, '2026-11-20T12:00:00Z')], [], agora);
  assert.deepEqual(r.porMes.map((m) => m.mes), ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01']);
  assert.equal(r.porMes[3].centavos, 5000); assert.equal(r.porMes[5].centavos, 0);
});

test('Assinaturas vencendo em 7 e 30 dias e vencidas, sem o administrador, mais urgentes primeiro', () => {
  const u = (usuario, situacao, dias, extra) => Object.assign({ usuario, papel: 'cliente', situacao, plano: 'mensal', venceEmDias: dias, venceEm: agora.getTime() + dias * 86400000 }, extra);
  const r = F.resumoFinanceiro([], [u('a', 'ativo', 20), u('b', 'ativo', 3), u('c', 'ativo', 60), u('d', 'vencido', -4, { venceEmDias: null }), u('adm', 'admin', null, { papel: 'admin' }), u('e', 'bloqueado', 2)], agora);
  assert.deepEqual(r.vencendo7.map((x) => x.usuario), ['b']);
  assert.deepEqual(r.vencendo30.map((x) => x.usuario), ['b', 'a']);
  assert.deepEqual(r.vencidos.map((x) => [x.usuario, x.vencidoHaDias]), [['d', 4]]);
});

test('Estorno só da última baixa do usuário e só uma vez', () => {
  const d = (s) => Date.parse(s);
  const periodos = [{ id: 'p1', inicio: d('2027-01-01'), fim: d('2027-02-01') }, { id: 'p2', inicio: d('2027-02-01'), fim: d('2027-03-01') }];
  assert.equal(F.podeEstornar({ periodoId: 'p2' }, periodos).ok, true);
  assert.equal(F.podeEstornar({ periodoId: 'p1' }, periodos).codigo, 'estorno_so_da_ultima');
  assert.equal(F.podeEstornar({ periodoId: 'p2', estornado: true }, periodos).codigo, 'ja_estornado');
  assert.equal(F.podeEstornar({ periodoId: 'pX' }, periodos).codigo, 'periodo_inexistente');
});

test('Data digitada DD/MM/AAAA vira dia certo; data que não existe é recusada', () => {
  assert.equal(new Date(F.dataBRparaMs('15/01/2027')).toISOString(), '2027-01-15T15:00:00.000Z');
  assert.ok(Number.isNaN(F.dataBRparaMs('31/02/2027')));
  assert.ok(Number.isNaN(F.dataBRparaMs('2027-01-15')));
  assert.ok(Number.isNaN(F.dataBRparaMs('')));
});

test('Tabela de preços do CaDu, valores exatos (sem recalcular pelo desconto)', () => {
  assert.equal(F.precoDoPlano('mensal', 1), 2999);
  assert.equal(F.precoDoPlano('trimestral', 1), 8099);
  assert.equal(F.precoDoPlano('2anos', 1), 46799);
  assert.equal(F.precoDoPlano('anual', 3), 67499);
  assert.equal(F.precoDoPlano('2anos', 3), 116999);
  assert.equal(F.precoDoPlano('semestral', 5), 50999);
  assert.equal(F.precoDoPlano('2anos', 5), 155999);
  assert.equal(F.dinheiroBR(F.precoDoPlano('2anos', 4)), 'R$ 1.403,99');
});

test('Todos os 25 preços existem, e o maior período de cada tela custa mais que o menor', () => {
  for (let t = 1; t <= 5; t++) {
    let antes = 0;
    F.PLANOS_PAGOS.forEach((p) => { const v = F.precoDoPlano(p, t); assert.ok(v > antes, p + ' ' + t); antes = v; });
  }
  // mais telas, mais caro, no mesmo período
  F.PLANOS_PAGOS.forEach((p) => { for (let t = 2; t <= 5; t++) assert.ok(F.precoDoPlano(p, t) > F.precoDoPlano(p, t - 1)); });
});

test('Combinação que não existe não tem preço', () => {
  assert.equal(F.precoDoPlano('gratis', 1), null);
  assert.equal(F.precoDoPlano('mensal', 6), null);
  assert.equal(F.precoDoPlano('mensal', 0), null);
});

test('Pedido do usuário: só plano pago e 1 a 5 telas, e o preço vem da tabela', () => {
  const r = F.validarPedido({ plano: 'anual', telas: 2, centavos: 1 }); // preço mandado pelo aparelho é ignorado
  assert.deepEqual([r.ok, r.dados.centavos], [true, 49499]);
  assert.equal(F.validarPedido({ plano: 'gratis', telas: 1 }).ok, false);
  assert.equal(F.validarPedido({ plano: 'degustacao', telas: 1 }).ok, false);
  assert.equal(F.validarPedido({ plano: 'mensal', telas: 9 }).codigo, 'telas');
  assert.equal(F.validarPedido(null).ok, false);
});

test('Valor da tabela vira texto do campo e volta igual', () => {
  assert.equal(F.paraCampo(2999), '29,99');
  assert.equal(F.paraCampo(155999), '1559,99');
  assert.equal(F.paraCampo(5000), '50,00');
  assert.equal(F.paraCentavos(F.paraCampo(140399)), 140399);
});
