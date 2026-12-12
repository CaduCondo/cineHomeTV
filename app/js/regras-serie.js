/*
 * CineHomeTV — regras da tela da série (issue #106).
 * Módulo puro (sem tela, sem navegador): a tela detalhe.html só chama estas funções,
 * e os testes de tests/unit/regras-serie.test.js conferem cada regra no Node.
 * Regras escritas em docs/REGRAS_DE_NEGOCIO.md, seção "Tela da série".
 */
(function (root) {
  var MAX_ELENCO = 16;
  var MAX_DICAS = 20; // carrossel de dicas no fim do detalhe // mais que isso vira uma fila enorme de rostos; os principais vêm primeiro

  /** Número com pelo menos dois dígitos ("1" → "01"; "105" continua "105"). */
  function doisDigitos(n) {
    var s = String(n);
    return s.length < 2 ? '0' + s : s;
  }

  /** Inteiro positivo ou null (o provedor às vezes manda "01", "", 0 ou texto). */
  function inteiroPositivo(v) {
    var n = parseInt(v, 10);
    return n > 0 ? n : null;
  }

  /**
   * Código do episódio no formato TXXEXX (Temporada XX, Episódio XX), pedido do Cadu.
   * Ex.: temporada 1, episódio 1 → "T01E01". Sem número válido devolve '' para a tela
   * não mostrar um código errado.
   */
  function codigoDoEpisodio(temporada, numero) {
    var t = inteiroPositivo(temporada), e = inteiroPositivo(numero);
    if (!t || !e) return '';
    return 'T' + doisDigitos(t) + 'E' + doisDigitos(e);
  }

  /**
   * Abas das temporadas em ordem numérica ("2" antes de "10").
   * rotulo = texto da TV/tablet ("Temporada 1"); curto = texto do celular ("1"), onde a
   * fila de abas vem depois do rótulo "Temporadas:".
   * temporadas: { "1": [episódios], "2": [...] } (como vem de CL.fetchInfo ou da lista M3U).
   */
  function abasDasTemporadas(temporadas) {
    var t = temporadas || {};
    return Object.keys(t)
      .sort(function (a, b) { return Number(a) - Number(b); })
      .map(function (k) {
        var n = inteiroPositivo(k);
        var nome = n ? String(n) : k; // "01" → "1"; chave estranha fica como veio
        return { chave: k, rotulo: 'Temporada ' + nome, curto: nome, episodios: (t[k] || []).length };
      });
  }

  /**
   * Nota do episódio (escala 0 a 10) a partir do que o provedor manda em episodes[].info.
   * Aceita "7.8", 7.8 e "6,5". Zero, vazio ou fora da escala → null (a tela não mostra selo).
   */
  function notaDoEpisodio(info) {
    if (!info || info.rating == null) return null;
    var v = parseFloat(String(info.rating).replace(',', '.'));
    if (!(v > 0 && v <= 10)) return null;
    return Math.round(v * 100) / 100;
  }

  /**
   * Elenco para a tela: lista de { name, character, img }.
   * O provedor Xtream manda só os nomes num texto ("Ator 1, Ator 2"): aí não há foto nem
   * personagem (a tela mostra a inicial e o nome do ator). A demonstração (e, no futuro, o
   * TMDB) manda a lista completa. Tira vazios e repetidos e limita a MAX_ELENCO.
   */
  function elencoDaSerie(cast) {
    var lista = Array.isArray(cast)
      ? cast
      : String(cast || '').split(',').map(function (n) { return { name: n }; });
    var vistos = {}, saida = [];
    lista.forEach(function (c) {
      var nome = String((c && c.name) || '').trim();
      if (!nome || vistos[nome.toLowerCase()] || saida.length >= MAX_ELENCO) return;
      vistos[nome.toLowerCase()] = true;
      saida.push({ name: nome, character: String(c.character || '').trim(), img: c.img || '' });
    });
    return saida;
  }

  /**
   * Dicas no fim do detalhe (pedido do Cadu, 12/dez/2026): títulos da MESMA categoria do que
   * está aberto (séries na tela da série, filmes na do filme), sem ele mesmo. Os que têm pôster
   * vêm primeiro (ficam mais bonitos no carrossel), mantendo a ordem da lista. Máximo `max`.
   */
  function titulosParecidos(lista, item, max) {
    if (!item || !item.c) return [];
    var limite = max || MAX_DICAS;
    var mesmos = (lista || []).filter(function (x) { return x && x.c === item.c && x.id !== item.id; });
    var comPoster = mesmos.filter(function (x) { return x.p; }), semPoster = mesmos.filter(function (x) { return !x.p; });
    return comPoster.concat(semPoster).slice(0, limite);
  }

  var API = {
    MAX_ELENCO: MAX_ELENCO,
    MAX_DICAS: MAX_DICAS,
    titulosParecidos: titulosParecidos,
    codigoDoEpisodio: codigoDoEpisodio,
    abasDasTemporadas: abasDasTemporadas,
    notaDoEpisodio: notaDoEpisodio,
    elencoDaSerie: elencoDaSerie
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLSerie = API;
})(typeof window !== 'undefined' ? window : globalThis);
