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

  /**
   * Provedores mandam um link principal e links "alternativos" (outro endereço, mesmo usuário e senha).
   * Aceita texto (um por linha, vírgula ou espaço) ou lista; devolve só o endereço base, sem repetir,
   * na ordem em que veio (o primeiro é o preferido). Issue #88.
   */
  function listaDeServidores(entrada) {
    var partes = Array.isArray(entrada) ? entrada : String(entrada || '').split(/[\s,;]+/);
    var vistos = {}, out = [];
    partes.forEach(function (p) {
      p = String(p || '').trim();
      if (!p) return;
      var m = /^(https?:\/\/)?([^\/?#\s]+)/i.exec(p); // só esquema + host[:porta]
      if (!m) return;
      var base = normServer((m[1] || '') + m[2]);
      if (!vistos[base.toLowerCase()]) { vistos[base.toLowerCase()] = true; out.push(base); }
    });
    return out;
  }

  /** Link get.php/player_api.php com usuário e senha → { server, user, pass }; outro link → null. */
  function credenciaisDoLink(url) {
    var m = /^(https?:\/\/[^\/]+)\/(?:get|player_api)\.php\?(.*)$/i.exec(String(url || '').trim());
    if (!m) return null;
    var q = new URLSearchParams(m[2]), u = q.get('username'), p = q.get('password');
    return u && p ? { server: m[1], user: u, pass: p } : null;
  }

  /**
   * Issue #112: o provedor manda os dados de acesso numa mensagem (WhatsApp/Telegram) cheia de enfeites,
   * links de apps, lojas e portais. O administrador cola a mensagem inteira e aqui separamos só o que
   * o app precisa: usuário, senha, servidores (principal + reservas, sem repetir) e a data de vencimento.
   * Regra: usuário e senha vêm do primeiro link get.php (mais confiável); sem link, das linhas "Usuário"/"Senha".
   * Servidores: primeiro os dos links get.php com o mesmo login, depois as linhas "DNS ...: http://".
   * Links curtos, de loja, de portal e IP solto (DNS de STB) são ignorados. Nada disso sai do navegador.
   */
  function lerMensagemDoProvedor(texto) {
    var t = String(texto || '').replace(/&amp;/g, '&');
    var links = t.match(/https?:\/\/[^\s"'<>]+/gi) || [];
    var creds = links.map(credenciaisDoLink).filter(Boolean);
    var user = '', pass = '';
    if (creds.length) { user = creds[0].user; pass = creds[0].pass; }
    else {
      // "Usuário: ➤ 123" / "Senha ➤ 456": pula enfeites (dois-pontos, setas, emojis) até o valor
      var mu = /Usu[aá]rio[^A-Za-z0-9\n]*([^\s]+)/i.exec(t), mp = /Senha[^A-Za-z0-9\n]*([^\s]+)/i.exec(t);
      user = mu ? mu[1] : ''; pass = mp ? mp[1] : '';
    }
    var candidatos = creds.filter(function (c) { return c.user === user && c.pass === pass; }).map(function (c) { return c.server; });
    var reDns = /DNS[^\n]*?(https?:\/\/[^\s"'<>]+)/gi, m;
    while ((m = reDns.exec(t))) candidatos.push(m[1]);
    var mv = /Venc[a-z]*\s*(?:em)?[^\d\n]*(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[^\d\n]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/i.exec(t);
    // data no horário do aparelho (é como o provedor escreve na mensagem)
    var vence = mv ? new Date(+mv[3], +mv[2] - 1, +mv[1], +(mv[4] || 23), +(mv[5] || 59), +(mv[6] || 0)).getTime() : null;
    return { user: user, pass: pass, servidores: listaDeServidores(candidatos), vence: vence };
  }

  /**
   * Formato do vídeo ao vivo: o painel diz quais libera (allowed_output_formats).
   * m3u8 (HLS) toca no navegador; se o provedor só liberar ts, usamos ts. Lista vazia = sem restrição.
   */
  function formatoAoVivo(userInfo) {
    var f = (userInfo && Array.isArray(userInfo.allowed_output_formats)) ? userInfo.allowed_output_formats : [];
    if (!f.length || f.indexOf('m3u8') >= 0) return 'm3u8';
    return f.indexOf('ts') >= 0 ? 'ts' : f[0];
  }

  /** Extensão do arquivo de vídeo: provedores mandam "mp4", "MP4", "mkv" ou nada (amostra real, issue #88). */
  function extensao(e) { return String(e || 'mp4').toLowerCase(); }

  /* raw: respostas do painel Xtream já em JSON */
  function normalizeXtream(raw) {
    var ui = raw.userInfo || {};
    function arr(a) { return Array.isArray(a) ? a : []; }
    function cats(a) { return arr(a).map(function (c) { return { id: String(c.category_id), name: c.category_name }; }); }
    var movie = arr(raw.vod).map(function (x) {
      return { id: String(x.stream_id), n: cleanName(x.name), y: yearOf(x.name) || (parseInt(x.year, 10) || null), r: rate(x.rating, x.rating_5based), p: x.stream_icon || '', c: String(x.category_id || ''), a: Number(x.added) || 0, e: extensao(x.container_extension) };
    });
    var series = arr(raw.series).map(function (x) {
      return { id: String(x.series_id), n: cleanName(x.name), y: yearOf(x.name) || yearOf(x.releaseDate) || (parseInt(String(x.releaseDate || x.release_date || '').slice(0, 4), 10) || null), r: rate(x.rating, x.rating_5based), p: x.cover || '', c: String(x.category_id || ''), a: Number(x.last_modified) || 0, g: x.genre || '' }; // g = gêneros que o provedor manda na série (ex.: "Drama, Crime"), para o menu e o filtro Gênero (#110)
    });
    var live = arr(raw.live).map(function (x) {
      // arq = dias de gravação que o provedor guarda (tv_archive), para assistir o que já passou (issue #99)
      return { id: String(x.stream_id), n: x.name, p: x.stream_icon || '', c: String(x.category_id || ''), a: Number(x.added) || 0, arq: Number(x.tv_archive) === 1 ? (Number(x.tv_archive_duration) || 1) : 0 };
    });
    return {
      meta: {
        kind: 'xtream', server: raw.server, user: raw.user, pass: raw.pass, name: raw.user,
        status: ui.status === 'Active' ? 'Ativa' : ui.status === 'Expired' ? 'Vencida' : (ui.status || ''), exp: Number(ui.exp_date) || 0,
        // issue #88: endereços reserva, limite de telas ao mesmo tempo, conta de teste, formato do ao vivo e falhas parciais
        servers: raw.servers && raw.servers.length ? raw.servers.slice() : [raw.server],
        conexoes: Number(ui.max_connections) || 0, teste: String(ui.is_trial) === '1',
        liveExt: formatoAoVivo(ui), avisos: arr(raw.avisos)
      },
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

  var K = { listaDeServidores: listaDeServidores, lerMensagemDoProvedor: lerMensagemDoProvedor, credenciaisDoLink: credenciaisDoLink, formatoAoVivo: formatoAoVivo, extensao: extensao, yearOf: yearOf, cleanName: cleanName, rate: rate, normServer: normServer, normalizeXtream: normalizeXtream, parseM3U: parseM3U };
  if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.CLCatalog = K;
})(typeof window !== 'undefined' ? window : globalThis);
