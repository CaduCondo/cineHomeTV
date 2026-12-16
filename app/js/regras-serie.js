/*
 * CineHomeTV — regras da tela da série (issue #106).
 * Módulo puro (sem tela, sem navegador): a tela detalhe.html só chama estas funções,
 * e os testes de tests/unit/regras-serie.test.js conferem cada regra no Node.
 * Regras escritas em docs/REGRAS_DE_NEGOCIO.md, seção "Tela da série".
 */
(function (root) {
  var MAX_ELENCO = 16; // mais que isso vira uma fila enorme de rostos; os principais vêm primeiro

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
   * Completa os dados da tela com o TMDB (#160): o PROVEDOR manda primeiro; o TMDB só preenche o que faltou.
   *  - sinopse, gêneros e nota: usa a do TMDB se o provedor não mandou;
   *  - elenco: com os mesmos nomes do provedor, acrescenta foto e personagem do TMDB; sem elenco do provedor, usa o do TMDB;
   *  - país: só existe no TMDB.
   * `base`: { plot, genres: [], rating, cast: [{ name, character, img }] } (cast já passou por elencoDaSerie); `tmdb`: dados de lib/tmdb.js ou null.
   * Devolve { plot, genres, rating, cast, pais: [] }; sem TMDB devolve o que veio, sem mudar nada.
   */
  function completarComTmdb(base, tmdb) {
    var saida = { plot: base.plot || '', genres: (base.genres || []).slice(), rating: base.rating || null, cast: (base.cast || []).slice(), pais: [] };
    if (!tmdb || tmdb.semDados) return saida;
    if (!saida.plot && tmdb.sinopse) saida.plot = tmdb.sinopse;
    if (!saida.genres.length && tmdb.generos) saida.genres = tmdb.generos.slice();
    if (!saida.rating && tmdb.nota) saida.rating = tmdb.nota;
    saida.pais = (tmdb.pais || []).slice();
    var porNome = {};
    (tmdb.elenco || []).forEach(function (a) { porNome[String(a.nome || '').trim().toLowerCase()] = a; });
    if (saida.cast.length) {
      saida.cast = saida.cast.map(function (c) {
        var a = porNome[c.name.toLowerCase()];
        return a ? { name: c.name, character: c.character || a.papel || '', img: c.img || a.foto || '' } : c;
      });
    } else {
      saida.cast = elencoDaSerie((tmdb.elenco || []).map(function (a) { return { name: a.nome, character: a.papel, img: a.foto }; }));
    }
    return saida;
  }

  var API = {
    MAX_ELENCO: MAX_ELENCO, completarComTmdb: completarComTmdb,
    codigoDoEpisodio: codigoDoEpisodio,
    abasDasTemporadas: abasDasTemporadas,
    notaDoEpisodio: notaDoEpisodio,
    elencoDaSerie: elencoDaSerie
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLSerie = API;
})(typeof window !== 'undefined' ? window : globalThis);
