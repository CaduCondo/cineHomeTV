/**
 * CineHomeTV — RESUMO DO TÍTULO NA LISTAGEM (issue #399, pedido do CaDu de 31/dez/2026).
 *
 * Módulo puro (sem navegador). Em Filmes e Séries, o 1º toque/clique (ou o foco pelas setas, depois de uma
 * pausa) abre um bloco com o resumo do título logo abaixo da fileira dele; o 2º toque no mesmo título abre a
 * página completa. A tela (js/listing.js) só chama estas funções. Regras: docs/REGRAS_DE_NEGOCIO.md (seção 11).
 */
(function (root) {
  'use strict';

  // Pausa do foco: passar rápido pelas setas não abre (nem busca sinopse de) um título atrás do outro.
  var ATRASO_FOCO_MS = 400;

  /**
   * Índice da última capa da fileira do título destacado: o resumo é desenhado logo depois dela, ocupando
   * a largura toda da grade. Na última fileira (incompleta) é a última capa que existe.
   */
  function depoisDoIndice(indice, colunas, total) {
    var c = colunas > 0 ? colunas : 1;
    return Math.min((Math.floor(indice / c) + 1) * c, total) - 1;
  }

  /** Quantas colunas tem a grade, lendo o `grid-template-columns` já calculado (ex.: "200px 200px"). minmax(a, b) conta uma só. */
  function colunasDoEstilo(estilo) {
    var s = String(estilo || '').replace(/\([^)]*\)/g, 'x').trim();
    return s ? s.split(/\s+/).length : 1;
  }

  /** O que fazer ao tocar numa capa: 'resumo' (abre/troca o resumo) ou 'abrir' (já está aberto: vai para a página). */
  function aoTocar(idTocado, idSelecionado) {
    return idSelecionado != null && String(idTocado) === String(idSelecionado) ? 'abrir' : 'resumo';
  }

  /** 45 → "45 min"; 120 → "2h"; 135 → "2h15". */
  function duracaoCurta(min) {
    var m = Math.round(Number(min) || 0);
    if (m <= 0) return '';
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + 'h' + (r ? (r < 10 ? '0' : '') + r : '');
  }

  /** Itens da linha de detalhes do resumo, só os que existem: ano, nota "X,XX", duração, classificação, país, gêneros. */
  function detalhes(x, extra) {
    var out = [], e = extra || {};
    if (x.y) out.push(String(x.y));
    if (x.r != null && Number(x.r) > 0) out.push(Number(x.r).toFixed(2).replace('.', ','));
    var d = duracaoCurta(x.dur); if (d) out.push(d);
    if (x.cla) out.push(x.cla === 'L' ? 'Livre' : x.cla + ' anos');
    if (x.pais && x.pais.length) out.push(x.pais.slice(0, 2).join(', '));
    if (e.generos && e.generos.length) out.push(e.generos.slice(0, 3).join(' · '));
    return out;
  }

  /** Corta a sinopse em palavra inteira; "" quando não há sinopse. */
  function cortarSinopse(texto, max) {
    var t = String(texto == null ? '' : texto).replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    var c = t.slice(0, max), i = c.lastIndexOf(' ');
    return (i > max * 0.6 ? c.slice(0, i) : c).replace(/[\s,.;:]+$/, '') + '…';
  }

  /**
   * Junta o que o provedor mandou (`info`: plot, genre, cast em texto) com a ficha do TMDB guardada (`tmdb`: sinopse, generos, elenco[{nome}]).
   * O provedor vem primeiro; o TMDB só preenche o que faltou. Devolve { sinopse, generos[], elenco[nomes] }.
   */
  function fichaDoResumo(info, tmdb) {
    var i = info || {}, t = tmdb && !tmdb.semDados ? tmdb : {};
    var lista = function (s) { return String(s || '').split(/[,/|]/).map(function (g) { return g.trim(); }).filter(Boolean); };
    var generos = lista(i.genre); if (!generos.length) generos = (t.generos || []).slice();
    var elenco = lista(i.cast); if (!elenco.length) elenco = (t.elenco || []).map(function (a) { return a.nome; }).filter(Boolean);
    return { sinopse: i.plot || t.sinopse || '', generos: generos, elenco: elenco.slice(0, 6) };
  }

  var API = { fichaDoResumo: fichaDoResumo, ATRASO_FOCO_MS: ATRASO_FOCO_MS, depoisDoIndice: depoisDoIndice, colunasDoEstilo: colunasDoEstilo, aoTocar: aoTocar, duracaoCurta: duracaoCurta, detalhes: detalhes, cortarSinopse: cortarSinopse };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLResumo = API;
})(typeof window !== 'undefined' ? window : globalThis);
