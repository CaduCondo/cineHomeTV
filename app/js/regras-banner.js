/*
 * CineHomeTV — regras da NOTA e da DATA sobre os banners (capas) de filmes, séries e episódios.
 * Pedido do Cadu (27/dez/2026). Módulo puro (sem tela, sem rede): as páginas e o bundle só chamam estas funções,
 * e tests/unit/regras-banner.test.js confere cada regra no Node. Regras em docs/REGRAS_DE_NEGOCIO.md ("Nota e data nos banners").
 */
(function (root) {
  'use strict';

  function doisDigitos(n) { return (n < 10 ? '0' : '') + n; }

  /** Dia, mês e ano de "2007-10-05", "2007-10-05 00:00:00" ou "5/10/2007"; null se não for uma data completa. */
  function partesDaData(s) {
    s = String(s || '').trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s), d, me, a;
    if (m) { a = +m[1]; me = +m[2]; d = +m[3]; } else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) { d = +m[1]; me = +m[2]; a = +m[3]; } else return null;
    if (a < 1800 || me < 1 || me > 12 || d < 1 || d > 31) return null;
    return { d: d, m: me, a: a };
  }

  /** Data de lançamento no formato do Cadu: DD/MM/AAAA. Sem data completa → ''. */
  function dataBR(s) {
    var p = partesDaData(s);
    return p ? doisDigitos(p.d) + '/' + doisDigitos(p.m) + '/' + p.a : '';
  }

  /**
   * Texto da data sobre o banner. O provedor nem sempre manda a data completa na lista (filmes costumam vir só com o ano):
   * data completa → DD/MM/AAAA; só o ano → o ano; nada → '' (o banner não mostra a data).
   * item: { d: data de lançamento do provedor, y: ano }.
   */
  function dataDoBanner(item) {
    if (!item) return '';
    var completa = dataBR(item.d);
    if (completa) return completa;
    return item.y ? String(item.y) : '';
  }

  /**
   * Preferência por perfil: mostrar a nota e/ou a data sobre os banners. Começa ligada (as duas).
   * salvo: o que está guardado ({ nota, data }) ou nada; legadoNota: a opção antiga "Nota nas capas" (#191), se existir.
   */
  function normalizarPreferencia(salvo, legadoNota) {
    var s = salvo && typeof salvo === 'object' ? salvo : {};
    return {
      nota: s.nota != null ? s.nota !== false : legadoNota !== false,
      data: s.data !== false
    };
  }

  /** Atributos que o <html> recebe para o CSS esconder o que o perfil desligou (null = tirar o atributo). */
  function atributosDoHtml(pref) {
    var p = normalizarPreferencia(pref);
    return { 'data-nota': p.nota ? null : 'off', 'data-data': p.data ? null : 'off' };
  }

  var API = { partesDaData: partesDaData, dataBR: dataBR, dataDoBanner: dataDoBanner, normalizarPreferencia: normalizarPreferencia, atributosDoHtml: atributosDoHtml };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLBanner = API;
})(typeof window !== 'undefined' ? window : globalThis);
