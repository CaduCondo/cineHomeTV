/* CineHomeTV — leitura e normalização de listas (sem navegador: testável no Node). */
(function (root) {
  function yearOf(s) { var m = /[\(\[](19\d\d|20\d\d)[\)\]]/.exec(s || ''); return m ? Number(m[1]) : null; }
  function cleanName(s) { return String(s || '').replace(/\s*[\(\[](19\d\d|20\d\d)[\)\]]\s*$/, '').trim(); }
  function rate(r, r5) {
    var v = parseFloat(r);
    if (!(v > 0 && v <= 10)) { v = parseFloat(r5); v = v > 0 ? v * 2 : null; }
    return v ? Math.round(v * 10) / 10 : null;
  }
  function normServer(s) {
    s = String(s || '').trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(s)) s = 'http://' + s;
    return s;
  }

  /* raw: respostas do painel Xtream já em JSON */
  function normalizeXtream(raw) {
    var ui = raw.userInfo || {};
    function arr(a) { return Array.isArray(a) ? a : []; }
    function cats(a) { return arr(a).map(function (c) { return { id: String(c.category_id), name: c.category_name }; }); }
    var movie = arr(raw.vod).map(function (x) {
      return { id: String(x.stream_id), n: cleanName(x.name), y: yearOf(x.name) || (parseInt(x.year, 10) || null), r: rate(x.rating, x.rating_5based), p: x.stream_icon || '', c: String(x.category_id || ''), a: Number(x.added) || 0, e: x.container_extension || 'mp4' };
    });
    var series = arr(raw.series).map(function (x) {
      return { id: String(x.series_id), n: cleanName(x.name), y: yearOf(x.name) || yearOf(x.releaseDate) || (parseInt(String(x.releaseDate || x.release_date || '').slice(0, 4), 10) || null), r: rate(x.rating, x.rating_5based), p: x.cover || '', c: String(x.category_id || ''), a: Number(x.last_modified) || 0, g: x.genre || '' }; // g = gêneros que o provedor manda na série (ex.: "Drama, Crime"), para o menu e o filtro Gênero (#110)
    });
    var live = arr(raw.live).map(function (x) {
      // arq = dias de gravação que o provedor guarda (tv_archive), para assistir o que já passou (issue #99)
      return { id: String(x.stream_id), n: x.name, p: x.stream_icon || '', c: String(x.category_id || ''), a: Number(x.added) || 0, arq: Number(x.tv_archive) === 1 ? (Number(x.tv_archive_duration) || 1) : 0 };
    });
    return {
      meta: { kind: 'xtream', server: raw.server, user: raw.user, pass: raw.pass, name: raw.user, status: ui.status === 'Active' ? 'Ativa' : ui.status === 'Expired' ? 'Vencida' : (ui.status || ''), exp: Number(ui.exp_date) || 0 },
      movie: movie, series: series, live: live,
      cats: { movie: cats(raw.catMovie), series: cats(raw.catSeries), live: cats(raw.catLive) }
    };
  }

  function parseM3U(text, name) {
    var lines = String(text).split(/\r?\n/), movie = [], tv = [], shows = {}, cats = { movie: {}, series: {}, live: {} };
    var cur = null, n = 0;
    function attr(s, k) { var m = new RegExp(k + '="([^"]*)"', 'i').exec(s); return m ? m[1] : ''; }
    function cat(type, g) { g = g || 'Sem categoria'; cats[type][g] = true; return g; }
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!l) continue;
      if (l.indexOf('#EXTINF') === 0) {
        var comma = l.lastIndexOf(',');
        cur = { name: (comma >= 0 ? l.slice(comma + 1) : '').trim() || attr(l, 'tvg-name'), logo: attr(l, 'tvg-logo'), group: attr(l, 'group-title') };
      } else if (l.charAt(0) !== '#' && cur) {
        var url = l, g = cur.group, gl = g.toLowerCase(), type;
        if (/\/series\//i.test(url) || /s[ée]rie|temporada/i.test(gl)) type = 'series';
        else if (/\/movie\//i.test(url) || /film|movie|vod|cinema/i.test(gl) || /\.(mp4|mkv|avi)(\?|$)/i.test(url)) type = 'movie';
        else type = 'live';
        n++;
        if (type === 'series') {
          var m = /^(.*?)[\s._-]*S(\d{1,2})\s*E(\d{1,3})/i.exec(cur.name);
          var show = m ? m[1].trim() : cur.name, season = m ? String(parseInt(m[2], 10)) : '1', ep = m ? parseInt(m[3], 10) : 1;
          var key = (g + '|' + show).toLowerCase();
          if (!shows[key]) shows[key] = { id: 'm' + n, n: cleanName(show), y: yearOf(show), r: null, p: cur.logo, c: cat('series', g), a: n, eps: {} };
          (shows[key].eps[season] = shows[key].eps[season] || []).push({ id: 'e' + n, num: ep, title: cur.name, u: url, img: cur.logo });
        } else if (type === 'movie') {
          movie.push({ id: 'm' + n, n: cleanName(cur.name), y: yearOf(cur.name), r: null, p: cur.logo, c: cat('movie', g), a: n, u: url });
        } else {
          tv.push({ id: 'l' + n, n: cur.name, p: cur.logo, c: cat('live', g), a: n, u: url });
        }
        cur = null;
      }
    }
    function toCats(o) { return Object.keys(o).map(function (k) { return { id: k, name: k }; }); }
    return {
      meta: { kind: 'm3u', name: name || 'Lista M3U', status: '', exp: 0 },
      movie: movie, series: Object.keys(shows).map(function (k) { return shows[k]; }), live: tv,
      cats: { movie: toCats(cats.movie), series: toCats(cats.series), live: toCats(cats.live) }
    };
  }

  /* =====================================================================
   * LISTA PUBLICADA PARA TODOS (issue #97)
   * O Firestore aceita documentos de até 1 MB. Um catálogo real (~43 mil filmes) passa de 10 MB, então
   * ele vai em pedaços. Cada pedaço é um texto JSON { n: número, t: total, k: tipo, i: itens } e sabe quantos
   * são ao todo: assim quem baixa recusa lista pela metade em vez de gravar um catálogo quebrado.
   * ===================================================================== */
  var LIMITE_PEDACO = 700000; // folga abaixo de 1 MB (o resto do documento e a contagem do Firestore)

  /** Tamanho em bytes UTF-8 (acentos ocupam mais de 1 byte; é assim que o Firestore conta). */
  function bytes(texto) { return unescape(encodeURIComponent(texto)).length; }

  /** Meta da lista sem o que o aparelho recalcula ao gravar (CL.saveCatalog): recent, counts, updated. */
  function metaParaPublicar(meta) {
    var o = {};
    Object.keys(meta || {}).forEach(function (k) { if (k !== 'recent' && k !== 'counts' && k !== 'updated') o[k] = meta[k]; });
    return o;
  }

  /** Catálogo -> lista de textos JSON, cada um com no máximo `limite` bytes. */
  function fatiarCatalogo(data, limite) {
    limite = limite || LIMITE_PEDACO;
    var brutos = [];
    // As categorias vão num pedaço só (são poucas).
    brutos.push({ k: 'cats', i: data.cats || { movie: [], series: [], live: [] } });
    ['movie', 'series', 'live'].forEach(function (k) {
      var atual = [], tam = 0, folga = 120; // cabeçalho {"n":..,"t":..,"k":"series","i":[]}
      (data[k] || []).forEach(function (item) {
        var t = bytes(JSON.stringify(item)) + 1;
        if (t + folga > limite) throw new Error('Um item da lista é grande demais para publicar: ' + (item.n || item.id));
        if (tam + t + folga > limite && atual.length) { brutos.push({ k: k, i: atual }); atual = []; tam = 0; }
        atual.push(item); tam += t;
      });
      if (atual.length) brutos.push({ k: k, i: atual });
    });
    return brutos.map(function (b, n) { return JSON.stringify({ n: n, t: brutos.length, k: b.k, i: b.i }); });
  }

  /** Pedaços (em qualquer ordem) + meta publicado -> catálogo pronto para CL.saveCatalog. */
  function juntarCatalogo(meta, pedacos) {
    var lidos = (pedacos || []).map(function (p) { return typeof p === 'string' ? JSON.parse(p) : p; });
    var total = lidos.length ? lidos[0].t : 0, vistos = {};
    lidos.forEach(function (p) { vistos[p.n] = true; });
    for (var n = 0; n < total; n++) if (!vistos[n]) total = -1;
    if (!lidos.length || total !== lidos.length) throw new Error('A lista publicada está incompleta. Tente de novo em alguns minutos.');
    lidos.sort(function (a, b) { return a.n - b.n; });
    var data = { meta: metaParaPublicar(meta), movie: [], series: [], live: [], cats: { movie: [], series: [], live: [] } };
    lidos.forEach(function (p) {
      if (p.k === 'cats') data.cats = p.i;
      else Array.prototype.push.apply(data[p.k], p.i);
    });
    return data;
  }

  var K = {
    yearOf: yearOf, cleanName: cleanName, rate: rate, normServer: normServer, normalizeXtream: normalizeXtream, parseM3U: parseM3U,
    fatiarCatalogo: fatiarCatalogo, juntarCatalogo: juntarCatalogo, metaParaPublicar: metaParaPublicar, LIMITE_PEDACO: LIMITE_PEDACO // lista para todos (#97)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.CLCatalog = K;
})(typeof window !== 'undefined' ? window : globalThis);
