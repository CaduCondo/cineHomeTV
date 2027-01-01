/* Regras do desempenho do sistema (pedido do CaDu, 01/jan/2027). Módulo puro: roda no navegador (painel do
   administrador), no Node (script de medição do CI) e nos testes, sempre com a MESMA conta.
   Ideia: cada medida (tempo de uma tela, tempo com muita gente ao mesmo tempo, peso do que o usuário baixa)
   tem um LIMITE fixo e também é comparada com as rodadas anteriores. Passou do limite = RUIM. Ficou bem pior
   que antes, mesmo dentro do limite = ATENÇÃO. Assim a queda de velocidade aparece antes de o usuário sentir. */
(function (root) {
  'use strict';

  var STATUS = { bom: 'bom', atencao: 'atencao', ruim: 'ruim' };
  var PESO = { bom: 0, atencao: 1, ruim: 2 };
  var TEXTO = { bom: 'Bom', atencao: 'Atenção', ruim: 'Ruim' };
  var ORDEM = PESO; // para ordenar do pior para o melhor

  /** Limites fixos. Tempos em milissegundos (medidos no servidor de teste do CI, sem internet no meio),
      peso em kilobytes já comprimidos (o que de fato trafega). Mudou um limite? Atualize docs/REGRAS_DE_NEGOCIO.md. */
  var ORCAMENTO = {
    tempoTelaP95Ms: 400,     // abrir qualquer tela: 95% das vezes abaixo disso
    cargaP95Ms: 2500,        // com 25 usuários ao mesmo tempo (medido em 01/jan/2027: ~1200)
    estresseP95Ms: 10000,    // com 100 usuários ao mesmo tempo (limite de aguentar, não de conforto; medido: ~6000)
    pesoTelaKb: 400,         // tudo que uma tela baixa, comprimido (telas com player levam o hls.js, ~375; as outras ~210)
    errosMax: 0              // nenhuma resposta com erro, em nenhuma carga
  };
  /** Piora relativa: +50% = atenção, +100% = ruim. Diferença pequena demais é ruído da máquina do CI e é ignorada. */
  var PIORA = { atencao: 1.5, ruim: 2.0, minimoMs: 40, minimoKb: 15 };
  var PERTO_DO_LIMITE = 0.8; // gastou 80% do limite = atenção

  function mediana(lista) {
    var v = (lista || []).filter(function (x) { return typeof x === 'number' && isFinite(x); }).sort(function (a, b) { return a - b; });
    if (!v.length) return null;
    var m = v.length >> 1;
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }

  function pior(a, b) { return PESO[a] >= PESO[b] ? a : b; }

  /** Avalia UMA medida. { valor, limite, antes (mediana das rodadas anteriores ou null), unidade: 'ms'|'kb'|'erros' } */
  function avaliarMedida(m) {
    var r = { status: STATUS.bom, motivo: '' };
    if (m.unidade === 'erros') {
      if (m.valor > m.limite) { r.status = STATUS.ruim; r.motivo = m.valor + ' resposta(s) com erro.'; }
      return r;
    }
    var minimo = m.unidade === 'kb' ? PIORA.minimoKb : PIORA.minimoMs;
    if (m.valor > m.limite) {
      r.status = STATUS.ruim; r.motivo = 'Passou do limite (' + m.limite + ' ' + m.unidade + ').';
    } else if (m.antes != null && m.antes > 0 && m.valor - m.antes >= minimo * 2 && m.valor >= m.antes * PIORA.ruim) {
      r.status = STATUS.ruim; r.motivo = 'Mais que dobrou em relação às rodadas anteriores (' + Math.round(m.antes) + ' ' + m.unidade + ').';
    } else if (m.antes != null && m.antes > 0 && m.valor - m.antes >= minimo && m.valor >= m.antes * PIORA.atencao) {
      r.status = STATUS.atencao; r.motivo = 'Ficou ' + Math.round((m.valor / m.antes - 1) * 100) + '% pior que nas rodadas anteriores (' + Math.round(m.antes) + ' ' + m.unidade + ').';
    } else if (m.valor >= m.limite * PERTO_DO_LIMITE) {
      r.status = STATUS.atencao; r.motivo = 'Já usa ' + Math.round(m.valor / m.limite * 100) + '% do limite.';
    }
    return r;
  }

  function achar(lista, chave, valor) {
    for (var i = 0; i < (lista || []).length; i++) if (lista[i][chave] === valor) return lista[i];
    return null;
  }

  /** Transforma o que o script de medição gerou + as rodadas anteriores numa lista de medidas avaliadas.
      atual: { telas: [{id, nome, p95, kb}], carga: [{usuarios, p95, erros}] }   anteriores: lista do mesmo formato. */
  function avaliar(atual, anteriores) {
    var antes = anteriores || [], itens = [];
    function add(id, nome, unidade, valor, limite, historico) {
      var a = avaliarMedida({ valor: valor, limite: limite, unidade: unidade, antes: unidade === 'erros' ? null : mediana(historico) });
      itens.push({ id: id, nome: nome, unidade: unidade, valor: valor, limite: limite, antes: unidade === 'erros' ? null : mediana(historico), status: a.status, motivo: a.motivo });
    }
    (atual.telas || []).forEach(function (t) {
      var ant = antes.map(function (x) { return achar(x.telas, 'id', t.id); }).filter(Boolean);
      add('tempo-' + t.id, 'Abrir ' + t.nome, 'ms', t.p95, ORCAMENTO.tempoTelaP95Ms, ant.map(function (x) { return x.p95; }));
      add('peso-' + t.id, 'Peso de ' + t.nome, 'kb', t.kb, ORCAMENTO.pesoTelaKb, ant.map(function (x) { return x.kb; }));
    });
    (atual.carga || []).forEach(function (c) {
      var ant = antes.map(function (x) { return achar(x.carga, 'usuarios', c.usuarios); }).filter(Boolean);
      var limite = c.usuarios >= 100 ? ORCAMENTO.estresseP95Ms : ORCAMENTO.cargaP95Ms;
      if (c.usuarios > 1) add('carga-' + c.usuarios, c.usuarios + ' usuários ao mesmo tempo', 'ms', c.p95, limite, ant.map(function (x) { return x.p95; }));
      add('erros-' + c.usuarios, 'Erros com ' + c.usuarios + ' usuário' + (c.usuarios === 1 ? '' : 's'), 'erros', c.erros, ORCAMENTO.errosMax, []);
    });
    var status = itens.reduce(function (s, i) { return pior(s, i.status); }, STATUS.bom);
    return { status: status, itens: itens, resumo: resumir(status, itens) };
  }

  function resumir(status, itens) {
    var ruins = itens.filter(function (i) { return i.status === STATUS.ruim; }).length;
    var atencoes = itens.filter(function (i) { return i.status === STATUS.atencao; }).length;
    if (!itens.length) return 'Sem medidas de desempenho nesta rodada.';
    if (status === STATUS.bom) return 'Desempenho bom: ' + itens.length + ' medidas dentro dos limites e sem piora.';
    return (ruins ? ruins + ' medida(s) ruim(ns)' : '') + (ruins && atencoes ? ' e ' : '') + (atencoes ? atencoes + ' pedindo atenção' : '') + '.';
  }

  /** Posição p (0 a 1) de uma lista de números já ordenada. */
  function percentil(ordenada, p) {
    if (!ordenada.length) return 0;
    var i = Math.min(ordenada.length - 1, Math.max(0, Math.ceil(p * ordenada.length) - 1));
    return ordenada[i];
  }

  /** Atalho do painel do administrador: a partir do índice (indice.json do histórico do CI) monta o que a tela mostra. */
  function painel(indice) {
    var amb = {}, alertas = [];
    ['DEV', 'PROD'].forEach(function (nome) {
      var rodadas = ((indice && indice.ambientes && indice.ambientes[nome]) || []).slice();
      var ultima = rodadas[rodadas.length - 1] || null, anterior = rodadas[rodadas.length - 2] || null;
      amb[nome] = { rodadas: rodadas, ultima: ultima, anterior: anterior };
      if (!ultima) return;
      if (!ultima.passou) alertas.push({ nivel: 'ruim', texto: nome + ': a última rodada do CI FALHOU.' });
      if (ultima.desempenho && PESO[ultima.desempenho.status] > 0) {
        alertas.push({ nivel: ultima.desempenho.status, texto: nome + ': desempenho em ' + TEXTO[ultima.desempenho.status].toLowerCase() + '. ' + (ultima.desempenho.resumo || '') });
      }
      if (anterior && anterior.duracao_total && ultima.duracao_total > anterior.duracao_total * 1.3 && ultima.duracao_total - anterior.duracao_total > 120) {
        alertas.push({ nivel: 'atencao', texto: nome + ': o CI ficou ' + Math.round((ultima.duracao_total / anterior.duracao_total - 1) * 100) + '% mais lento que na rodada anterior.' });
      }
    });
    var geral = alertas.reduce(function (s, a) { return pior(s, a.nivel); }, STATUS.bom);
    return { ambientes: amb, alertas: alertas, geral: geral, vazio: !(amb.DEV.ultima || amb.PROD.ultima) };
  }

  var API = { STATUS: STATUS, TEXTO: TEXTO, ORDEM: PESO, ORCAMENTO: ORCAMENTO, PIORA: PIORA, mediana: mediana, avaliarMedida: avaliarMedida, avaliar: avaliar, percentil: percentil, painel: painel, pior: pior };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLDesempenho = API;
})(typeof window !== 'undefined' ? window : globalThis);
