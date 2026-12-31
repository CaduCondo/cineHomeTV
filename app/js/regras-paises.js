/**
 * CineHomeTV — NOME DO PAÍS (regra pura, issue do filtro de país).
 *
 * Por que existe: o TMDB manda o país de dois jeitos ("United States of America" e a sigla "US"). Antes o app
 * juntava os dois e o combo País mostrava "United States" e "US" como se fossem países diferentes, e em inglês.
 * Aqui todo país vira UM nome só, em português ("Estados Unidos"), venha como sigla, nome em inglês ou já em português.
 * Usado pelo servidor (lib/tmdb.js) e pela tela (regras-catalogo.js, para as fichas já guardadas no aparelho).
 * Testado no Node (tests/unit/regras-paises.test.js).
 */
(function (root) {
  'use strict';

  var semAcento = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  // nomes que o TMDB usa e o dicionário do navegador escreve de outro jeito
  var APELIDOS = { 'united states of america': 'US', 'czech republic': 'CZ', 'korea republic of': 'KR', 'russian federation': 'RU', 'hong kong sar china': 'HK' };
  var pt = null, en = null, porNome = null;

  function dicionarios() {
    if (porNome) return;
    porNome = {};
    if (typeof Intl === 'undefined' || !Intl.DisplayNames) return; // sem o dicionário, os nomes seguem como vieram
    try { pt = new Intl.DisplayNames(['pt-BR'], { type: 'region' }); en = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { pt = en = null; return; }
    for (var a = 65; a <= 90; a++) for (var b = 65; b <= 90; b++) {
      var cod = String.fromCharCode(a, b), nPt = pt.of(cod), nEn = en.of(cod);
      if (nPt && nPt !== cod) porNome[semAcento(nPt)] = cod;
      if (nEn && nEn !== cod) porNome[semAcento(nEn)] = cod;
    }
  }

  /** Sigla do país ("US") para uma sigla, nome em inglês ou nome em português; '' quando não reconhece. */
  function codigoDoPais(valor) {
    var v = String(valor || '').trim();
    if (!v) return '';
    dicionarios();
    if (/^[A-Za-z]{2}$/.test(v)) return v.toUpperCase();
    var k = semAcento(v);
    return APELIDOS[k] || porNome[k] || '';
  }

  /** Nome do país em português. Não reconhecido: devolve como veio (nada é inventado). */
  function nomeDoPais(valor) {
    var cod = codigoDoPais(valor);
    if (!cod || !pt) return String(valor || '').trim();
    var n = pt.of(cod);
    return n && n !== cod ? n : String(valor || '').trim();
  }

  /** Lista de países (siglas e/ou nomes) → nomes em português, sem repetir o mesmo país, na ordem em que vieram. */
  function nomesDosPaises(lista) {
    var vistos = {}, out = [];
    (lista || []).forEach(function (v) {
      var nome = nomeDoPais(v), chave = codigoDoPais(v) || semAcento(nome);
      if (!nome || vistos[chave]) return;
      vistos[chave] = true; out.push(nome);
    });
    return out;
  }

  var API = { codigoDoPais: codigoDoPais, nomeDoPais: nomeDoPais, nomesDosPaises: nomesDosPaises };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLPaises = API;
})(typeof window !== 'undefined' ? window : globalThis);
