/* Regras do controle financeiro do administrador (pedido do CaDu, 02/jan/2027).
   Módulo puro: roda no servidor (lib/pagamentos.js), no painel e nos testes, sempre com a MESMA conta.
   Como funciona: o usuário escolhe o plano e paga POR FORA (Pix, etc.). O administrador dá a BAIXA manual: registra
   quanto recebeu, e o servidor renova o plano do app. A baixa só mexe no PLANO DO APP; nunca libera a lista
   importada pelo administrador (isso é outra trava, controlada à parte). Dinheiro é sempre em CENTAVOS (número
   inteiro) para nunca aparecer 0,1 + 0,2 = 0,30000000000000004. */
(function (root) {
  'use strict';
  var R = (typeof require === 'function' && typeof module !== 'undefined') ? require('./rules.js') : root.CLRules;
  var DIA = 86400000, BRASILIA_MS = 3 * 3600 * 1000;

  var FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', transferencia: 'Transferência', cartao: 'Cartão', outro: 'Outro' };
  var VALOR_MAX_CENTAVOS = 1000000; // R$ 10.000,00 por baixa: acima disso é quase certo erro de digitação
  /** Tabela de preços definida pelo CaDu (02/jan/2027), em centavos. Valores EXATOS da tabela dele: alguns foram
      arredondados à mão, então NÃO se recalcula pelo percentual de desconto. Linha = telas (1 a 5). */
  var PLANOS_PAGOS = ['mensal', 'trimestral', 'semestral', 'anual', '2anos'];
  var PRECOS = {
    1: { mensal: 2999, trimestral: 8099, semestral: 15299, anual: 26999, '2anos': 46799 },
    2: { mensal: 5499, trimestral: 14799, semestral: 27999, anual: 49499, '2anos': 85799 },
    3: { mensal: 7499, trimestral: 20199, semestral: 38199, anual: 67499, '2anos': 116999 },
    4: { mensal: 8999, trimestral: 24299, semestral: 45899, anual: 80999, '2anos': 140399 },
    5: { mensal: 9999, trimestral: 26999, semestral: 50999, anual: 89999, '2anos': 155999 }
  };
  /** Preço em centavos de um plano pago com N telas, ou null se a combinação não existe (ex.: Grátis, 6 telas). */
  function precoDoPlano(plano, telas) {
    var linha = PRECOS[telas];
    return linha && typeof linha[plano] === 'number' ? linha[plano] : null;
  }
  /** Pedido de plano feito pelo próprio usuário: só plano pago e telas 1 a 5. O PREÇO nunca vem do aparelho. */
  function validarPedido(d) {
    var plano = R.PLANOS[d && d.plano];
    if (!plano || plano.soAdmin) return { ok: false, codigo: 'plano', erro: MSG.plano };
    if (!Number.isInteger(d.telas) || d.telas < R.TELAS_MIN || d.telas > R.TELAS_MAX) return { ok: false, codigo: 'telas', erro: MSG.telas };
    return { ok: true, dados: { plano: d.plano, telas: d.telas, centavos: precoDoPlano(d.plano, d.telas) } };
  }

  var MSG = {
    usuario: 'Escolha o usuário que pagou.',
    admin: 'O administrador não tem plano a pagar.',
    plano: 'Escolha um plano pago (Mensal, Trimestral, Semestral, Anual ou 2 Anos).',
    telas: 'Escolha de 1 a 5 telas.',
    valor: 'Digite o valor recebido, maior que zero (ex.: 49,90).',
    valorAlto: 'O valor passa de R$ 10.000,00. Confira se digitou certo.',
    forma: 'Escolha como foi pago.',
    data: 'A data do pagamento não pode ser no futuro nem de mais de 1 ano atrás.'
  };

  /** "49,90", "R$ 1.234,56", "49.9" ou número (49.9) -> centavos inteiros; NaN se não for um valor. */
  function paraCentavos(v) {
    if (typeof v === 'number') return isFinite(v) ? Math.round(v * 100) : NaN;
    var t = String(v == null ? '' : v).replace(/R\$/gi, '').replace(/\s/g, '');
    if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$|^\d+\.\d{1,2}$/.test(t)) return NaN;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    return Math.round(parseFloat(t) * 100);
  }

  /** 4990 -> "R$ 49,90" (milhar com ponto). */
  function dinheiroBR(centavos) {
    var c = Math.round(centavos || 0), neg = c < 0; c = Math.abs(c);
    var reais = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + 'R$ ' + reais + ',' + String(c % 100).padStart(2, '0');
  }

  /** "15/01/2027" -> milissegundos (meio-dia de Brasília, para o dia não "virar" por fuso); NaN se não for data real. */
  function dataBRparaMs(t) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(t || '').trim());
    if (!m) return NaN;
    var d = Number(m[1]), mes = Number(m[2]), a = Number(m[3]);
    var x = new Date(Date.UTC(a, mes - 1, d, 15, 0, 0));
    return x.getUTCFullYear() === a && x.getUTCMonth() === mes - 1 && x.getUTCDate() === d ? x.getTime() : NaN;
  }

  /** 4990 -> "49,90" (para preencher o campo de valor, sem o R$). */
  function paraCampo(centavos) { return String(Math.floor(centavos / 100)) + ',' + String(centavos % 100).padStart(2, '0'); }

  /** Confere a baixa digitada pelo administrador. dados: { usuarioPapel, plano, telas, valor, forma, pagoEm (ms, opcional) }.
      Devolve { ok:true, dados:{ plano, telas, centavos, forma, pagoEm } } ou { ok:false, codigo, erro }. */
  function validarBaixa(d, agora) {
    var t = agora.getTime();
    function erro(codigo) { return { ok: false, codigo: codigo, erro: MSG[codigo] }; }
    if (!d || !d.uid) return erro('usuario');
    if (d.usuarioPapel === 'admin') return erro('admin');
    var plano = R.PLANOS[d.plano];
    if (!plano || plano.soAdmin) return erro('plano');
    if (!Number.isInteger(d.telas) || d.telas < R.TELAS_MIN || d.telas > R.TELAS_MAX) return erro('telas');
    var c = paraCentavos(d.valor);
    if (!(c > 0)) return erro('valor');
    if (c > VALOR_MAX_CENTAVOS) return erro('valorAlto');
    if (!FORMAS[d.forma]) return erro('forma');
    var pagoEm = d.pagoEm == null ? t : Number(d.pagoEm);
    if (!isFinite(pagoEm) || pagoEm > t + 5 * 60000 || pagoEm < t - 366 * DIA) return erro('data');
    return { ok: true, dados: { plano: d.plano, telas: d.telas, centavos: c, forma: d.forma, pagoEm: Math.min(pagoEm, t) } };
  }

  /** Mês (AAAA-MM) no horário de Brasília: a virada do mês do dinheiro é à meia-noite daqui, não do Greenwich. */
  function mesDe(ms) {
    var d = new Date(ms - BRASILIA_MS);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
  }
  function mesAnterior(chave) {
    var p = chave.split('-'), a = Number(p[0]), m = Number(p[1]) - 1;
    if (m < 1) { m = 12; a--; }
    return a + '-' + String(m).padStart(2, '0');
  }

  /** Estorno: só da última baixa do usuário (se houvesse plano empilhado depois, tirar um do meio deixaria buraco).
      Uma baixa é "a última" se nenhum período não-estornado começa depois do fim do período dela. */
  function podeEstornar(pagamento, periodosDoUsuario) {
    if (!pagamento || pagamento.estornado) return { ok: false, codigo: 'ja_estornado' };
    var meu = (periodosDoUsuario || []).filter(function (p) { return p.id === pagamento.periodoId; })[0];
    if (!meu) return { ok: false, codigo: 'periodo_inexistente' };
    var depois = (periodosDoUsuario || []).some(function (p) { return p.id !== meu.id && p.inicio >= (meu.fim == null ? Infinity : meu.fim); });
    return depois ? { ok: false, codigo: 'estorno_so_da_ultima' } : { ok: true };
  }

  /**
   * Números do painel financeiro.
   *  pagamentos: [{ id, uid, usuario, plano, telas, centavos, forma, pagoEm, estornado }]
   *  usuarios: [{ usuario, papel, situacao, plano, venceEm (ms|null), venceEmDias, ultimoPlano? }] (saída de listarUsuarios)
   * Pagamento estornado NUNCA conta em receita.
   */
  function resumoFinanceiro(pagamentos, usuarios, agora) {
    var t = agora.getTime(), mesAgora = mesDe(t), mesAntes = mesAnterior(mesAgora);
    var validos = (pagamentos || []).filter(function (p) { return !p.estornado; });
    var r = { receitaMes: 0, baixasMes: 0, receitaMesAnterior: 0, receitaTotal: 0, baixasTotal: 0, porPlano: [], porMes: [], porForma: [], vencendo7: [], vencendo30: [], vencidos: [] };
    var plano = {}, mes = {}, forma = {};
    validos.forEach(function (p) {
      var m = mesDe(p.pagoEm);
      r.receitaTotal += p.centavos; r.baixasTotal++;
      if (m === mesAgora) { r.receitaMes += p.centavos; r.baixasMes++; }
      if (m === mesAntes) r.receitaMesAnterior += p.centavos;
      (plano[p.plano] = plano[p.plano] || { plano: p.plano, nome: (R.PLANOS[p.plano] || {}).nome || p.plano, qtd: 0, centavos: 0 });
      plano[p.plano].qtd++; plano[p.plano].centavos += p.centavos;
      (mes[m] = mes[m] || { mes: m, qtd: 0, centavos: 0 }); mes[m].qtd++; mes[m].centavos += p.centavos;
      (forma[p.forma] = forma[p.forma] || { forma: p.forma, nome: FORMAS[p.forma] || p.forma, qtd: 0, centavos: 0 }); forma[p.forma].qtd++; forma[p.forma].centavos += p.centavos;
    });
    r.porPlano = Object.keys(plano).map(function (k) { return plano[k]; }).sort(function (a, b) { return b.centavos - a.centavos; });
    r.porForma = Object.keys(forma).map(function (k) { return forma[k]; }).sort(function (a, b) { return b.centavos - a.centavos; });
    // Últimos 6 meses, inclusive os sem pagamento (mês zerado aparece como zero, não some do gráfico).
    var chave = mesAgora, seis = [];
    for (var i = 0; i < 6; i++) { seis.unshift(mes[chave] || { mes: chave, qtd: 0, centavos: 0 }); chave = mesAnterior(chave); }
    r.porMes = seis;
    r.ticketMedio = r.baixasTotal ? Math.round(r.receitaTotal / r.baixasTotal) : 0;
    (usuarios || []).forEach(function (u) {
      if (u.papel === 'admin') return;
      if (u.situacao === 'ativo' && u.venceEmDias != null && u.venceEmDias <= 30) {
        var item = { usuario: u.usuario, plano: u.plano, venceEm: u.venceEm, venceEmDias: u.venceEmDias };
        r.vencendo30.push(item);
        if (u.venceEmDias <= 7) r.vencendo7.push(item);
      }
      if (u.situacao === 'vencido') r.vencidos.push({ usuario: u.usuario, venceEm: u.venceEm, vencidoHaDias: u.venceEm ? Math.max(0, Math.floor((t - u.venceEm) / DIA)) : null });
    });
    var porVenc = function (a, b) { return a.venceEmDias - b.venceEmDias; };
    r.vencendo7.sort(porVenc); r.vencendo30.sort(porVenc);
    r.vencidos.sort(function (a, b) { return (a.vencidoHaDias || 0) - (b.vencidoHaDias || 0); });
    return r;
  }

  var API = { PLANOS_PAGOS: PLANOS_PAGOS, PRECOS: PRECOS, precoDoPlano: precoDoPlano, validarPedido: validarPedido, FORMAS: FORMAS, MSG: MSG, VALOR_MAX_CENTAVOS: VALOR_MAX_CENTAVOS, paraCentavos: paraCentavos, dinheiroBR: dinheiroBR, paraCampo: paraCampo, validarBaixa: validarBaixa, dataBRparaMs: dataBRparaMs, mesDe: mesDe, podeEstornar: podeEstornar, resumoFinanceiro: resumoFinanceiro };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLFinanceiro = API;
})(typeof window !== 'undefined' ? window : globalThis);
