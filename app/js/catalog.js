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

  /** Data de lançamento como o provedor escreve (cada painel usa um nome); '' se não mandar. Vai no banner (DD/MM/AAAA). */
  function dataDoProvedor(x) { return String(x.releaseDate || x.release_date || x.releasedate || '').trim(); }

  /* raw: respostas do painel Xtream já em JSON */
  function normalizeXtream(raw) {
    var ui = raw.userInfo || {};
    function arr(a) { return Array.isArray(a) ? a : []; }
    function cats(a) { return arr(a).map(function (c) { return { id: String(c.category_id), name: c.category_name }; }); }
    var movie = arr(raw.vod).map(function (x) {
      return { id: String(x.stream_id), n: cleanName(x.name), y: yearOf(x.name) || (parseInt(x.year, 10) || null), r: rate(x.rating, x.rating_5based), p: x.stream_icon || '', c: String(x.category_id || ''), a: Number(x.added) || 0, e: extensao(x.container_extension), d: dataDoProvedor(x) };
    });
    var series = arr(raw.series).map(function (x) {
      return { id: String(x.series_id), n: cleanName(x.name), y: yearOf(x.name) || yearOf(x.releaseDate) || (parseInt(String(x.releaseDate || x.release_date || '').slice(0, 4), 10) || null), r: rate(x.rating, x.rating_5based), p: x.cover || '', c: String(x.category_id || ''), a: Number(x.last_modified) || 0, g: x.genre || '', d: dataDoProvedor(x) }; // g = gêneros que o provedor manda na série (ex.: "Drama, Crime"), para o menu e o filtro Gênero (#110)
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
        liveExt: formatoAoVivo(ui), formatos: (ui && Array.isArray(ui.allowed_output_formats)) ? ui.allowed_output_formats.map(function (x) { return String(x).toLowerCase(); }) : [], avisos: arr(raw.avisos)
      },
      movie: movie, series: series, live: live,
      cats: { movie: cats(raw.catMovie), series: cats(raw.catSeries), live: cats(raw.catLive) }
    };
  }

  function parseM3U(text, name) {
    var leitor = novoLeitorM3U(name), lines = String(text).split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) leitor.linha(lines[i]);
    return leitor.fim();
  }

  /**
   * Mesma leitura, mas em fatias: lê um pouco, devolve o controle ao navegador e continua (#357). Arquivo .m3u de
   * provedor grande (100 MB, centenas de milhares de linhas) lido de uma vez trava a aba; assim a tela segue viva e mostra o andamento.
   * `progress(texto)` é opcional. Devolve uma Promise com o mesmo resultado de parseM3U.
   */
  function parseM3UAsync(text, name, progress) {
    var leitor = novoLeitorM3U(name), t = String(text), pos = 0, FATIA = 20000; // linhas por fatia
    return new Promise(function (resolve, reject) {
      function passo() {
        try {
          for (var n = 0; n < FATIA && pos < t.length; n++) {
            var fim = t.indexOf('\n', pos);
            if (fim < 0) fim = t.length;
            leitor.linha(t.slice(pos, fim));
            pos = fim + 1;
          }
          if (progress) progress('Lendo a lista… ' + Math.min(99, Math.floor(pos * 100 / (t.length || 1))) + '%');
          if (pos < t.length) setTimeout(passo, 0); else resolve(leitor.fim());
        } catch (e) { reject(e); }
      }
      passo();
    });
  }

  /** Leitor de M3U linha a linha (usado por parseM3U e parseM3UAsync). */
  function novoLeitorM3U(name) {
    var movie = [], tv = [], shows = {}, cats = { movie: {}, series: {}, live: {} };
    var cur = null, n = 0;
    function attr(s, k) { var m = new RegExp(k + '="([^"]*)"', 'i').exec(s); return m ? m[1] : ''; }
    function cat(type, g) { g = g || 'Sem categoria'; cats[type][g] = true; return g; }
    function linha(bruta) {
      var l = bruta.trim();
      if (!l) return;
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
    function fim() {
      return {
        meta: { kind: 'm3u', name: name || 'Lista M3U', status: '', exp: 0 },
        movie: movie, series: Object.keys(shows).map(function (k) { return shows[k]; }), live: tv,
        cats: { movie: toCats(cats.movie), series: toCats(cats.series), live: toCats(cats.live) }
      };
    }
    return { linha: linha, fim: fim };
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

  /**
   * Itens de UM tipo (movie/series/live) -> lista de pedaços brutos { k, i }, cada um com no máximo `limite` bytes.
   * Separado para o servidor (api/importar) fatiar uma parte por vez, sem segurar a lista inteira na memória.
   */
  function fatiarParte(k, itens, limite) {
    limite = limite || LIMITE_PEDACO;
    var brutos = [], atual = [], tam = 0, folga = 120; // cabeçalho {"n":..,"t":..,"k":"series","i":[]}
    (itens || []).forEach(function (item) {
      var t = bytes(JSON.stringify(item)) + 1;
      if (t + folga > limite) throw new Error('Um item da lista é grande demais para publicar: ' + (item.n || item.id));
      if (tam + t + folga > limite && atual.length) { brutos.push({ k: k, i: atual }); atual = []; tam = 0; }
      atual.push(item); tam += t;
    });
    if (atual.length) brutos.push({ k: k, i: atual });
    return brutos;
  }

  /** Catálogo -> lista de textos JSON, cada um com no máximo `limite` bytes. */
  function fatiarCatalogo(data, limite) {
    var brutos = [];
    // As categorias vão num pedaço só (são poucas).
    brutos.push({ k: 'cats', i: data.cats || { movie: [], series: [], live: [] } });
    ['movie', 'series', 'live'].forEach(function (k) { brutos = brutos.concat(fatiarParte(k, data[k], limite)); });
    return brutos.map(function (b, n) { return JSON.stringify({ n: n, t: brutos.length, k: b.k, i: b.i }); });
  }

  /** Pedaços (em qualquer ordem) + meta publicado -> catálogo pronto para CL.saveCatalog. */
  function juntarCatalogo(meta, pedacos, esperado) {
    var lidos = (pedacos || []).map(function (p) { return typeof p === 'string' ? JSON.parse(p) : p; });
    // Pedaços feitos pelo servidor (importar na nuvem) não sabem o total na hora de gravar: vale o tamanho da lista publicada (esperado).
    var total = lidos.length ? (lidos[0].t || esperado || lidos.length) : 0, vistos = {};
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

  /* ===================== Títulos repetidos (dublado/legendado) e ano no nome ===================== */

  var ANO = '(?:19|20)\\d\\d';
  /** Etiquetas de idioma que os provedores põem no nome: "[L]", "(Dublado)", "- Legendado", "Dub"... */
  var TAG_IDIOMA_COLCHETE = /[\[\(\{]\s*(?:l|d|leg|dub|legendado|dublado)\s*[\]\)\}]/ig;
  var TAG_IDIOMA_SOLTA = /(?:^|\s)[-–|:]?\s*(?:legendado|dublado|leg|dub)(?=\s|$)/ig;
  /* Qualidade que o provedor põe no nome: "4K", "[HDR]", "1080p", "HEVC"... (HD/SD sozinhos só valem entre colchetes: são palavras comuns) */
  var QUALIDADE_SOLTA = /(?:^|\s)(?:4k|uhd|2160p|1080[pi]|720p|fhd|full\s?hd|hdr10\+?|hdr|hevc|h\.?265|x265|dolby\s?vision)(?=\s|$)/ig;
  var QUALIDADE_COLCHETE = /[\[\(\{]\s*(?:4k|uhd|2160p|1080[pi]?|720p?|fhd|full\s?hd|hd|sd|hdr10?\+?|hdr|hevc|h\.?265|x265|dolby\s?vision)\s*[\]\)\}]/ig;
  function semAcento(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  /** 'dublado' | 'legendado' | 'padrao' (o nome não diz). */
  function idiomaDoNome(nome) {
    var t = semAcento(nome);
    if (/[\[\(\{]\s*l\s*[\]\)\}]|(^|[\s\-–|:\[\(])(legendado|leg)([\s\]\)]|$)/.test(t)) return 'legendado';
    if (/[\[\(\{]\s*d\s*[\]\)\}]|(^|[\s\-–|:\[\(])(dublado|dub)([\s\]\)]|$)/.test(t)) return 'dublado';
    return 'padrao';
  }
  /** Qualidade que o nome diz: { nome:'4K'|'HDR'|'FHD'|'HD'|'', peso } (peso maior = mais pesado para a internet). */
  function qualidadeDoTitulo(nome) {
    var t = semAcento(nome);
    if (/(^|[\s\[\(\-])(4k|uhd|2160p)([\s\]\)]|$)/.test(t)) return { nome: '4K', peso: 3 };
    if (/(^|[\s\[\(\-])(hdr10?\+?|dolby\s?vision|hevc|h\.?265|x265)([\s\]\)]|$)/.test(t)) return { nome: 'HDR', peso: 3 };
    if (/(^|[\s\[\(\-])(fhd|full\s?hd|1080[pi]?)([\s\]\)]|$)/.test(t)) return { nome: 'FHD', peso: 2 };
    if (/[\[\(]\s*hd\s*[\]\)]|(^|\s)720p?(\s|$)/.test(t)) return { nome: 'HD', peso: 1 };
    return { nome: '', peso: 0 };
  }
  var ROTULO_IDIOMA = { dublado: 'Dublado', legendado: 'Legendado', padrao: 'Padrão' };

  /**
   * Nome para mostrar: sem o ano ((2022), [2022], "- 2022") e sem a etiqueta de idioma — o ano já aparece sobre a capa
   * e dublado/legendado se escolhe dentro do vídeo. Se sobrar nada, devolve o nome como veio.
   */
  /**
   * Ano "solto" no fim do nome, sem parênteses nem hífen ("(Des)encanto 2018", "DC Super Hero Girls 2019").
   * Só conta como ano de lançamento quando é plausível (não é "Blade Runner 2049"), sobra um nome de verdade na frente
   * ("2012" sozinho fica) e a ficha não diz outro ano ("Wonder Woman 1984" com ficha 2020 fica como está).
   * Devolve o ano (número) ou null.
   */
  function anoSolto(nome, y) {
    var m = RE_ANO_SOLTO_COM_NOME.exec(String(nome || '').trim());
    if (!m) return null;
    var ano = Number(m[2]);
    if (ano > new Date().getFullYear() + 1) return null;
    if (y && Number(y) !== ano) return null;
    return ano;
  }
  /* Expressões do nome montadas UMA vez (antes eram recriadas a cada título: 43 mil filmes x 4 vezes = o grosso da lentidão da tela Filmes). */
  var RE_ANO_ENTRE_PARENTESES = new RegExp('\\s*[\\(\\[]\\s*' + ANO + '\\s*[\\)\\]]', 'g');
  var RE_ANO_APOS_HIFEN_NO_FIM = new RegExp('\\s+[-–]\\s*' + ANO + '\\s*$');
  var RE_ANO_SOLTO_NO_FIM = new RegExp('\\s+' + ANO + '$');
  var RE_ANO_SOLTO_COM_NOME = new RegExp('^(.{3,}?)\\s+(' + ANO + ')$');
  /** Tira ano entre parênteses, etiquetas de idioma/qualidade e hífens soltos (o ano solto fica para nomeDoTitulo). */
  function nomeSemMarcas(nome) {
    var n = String(nome || '')
      .replace(RE_ANO_ENTRE_PARENTESES, ' ')
      .replace(RE_ANO_APOS_HIFEN_NO_FIM, '')
      .replace(TAG_IDIOMA_COLCHETE, ' ')
      .replace(QUALIDADE_COLCHETE, ' ')
      .replace(TAG_IDIOMA_SOLTA, ' ')
      .replace(QUALIDADE_SOLTA, ' ')
      .replace(RE_ANO_APOS_HIFEN_NO_FIM, '')          // o ano pode ter ficado por último depois das etiquetas
      .replace(/\s+[-–|](?:\s+[-–|])+(?=\s|$)/g, ' -')                      // hífens soltos que sobraram: "A - - B"
      .replace(/\s+/g, ' ').replace(/^[\s\-–|:]+|[\s\-–|:]+$/g, '');
    return n || String(nome || '').trim();
  }
  function nomeDoTitulo(nome, y) {
    var n = nomeSemMarcas(nome);
    if (anoSolto(n, y)) n = n.replace(RE_ANO_SOLTO_NO_FIM, '');
    return n;
  }
  /** Chave de comparação: o nome para mostrar, sem acento, sem pontuação. */
  function chaveDoTitulo(nome, y) { return semAcento(nomeDoTitulo(nome, y)).replace(/[^a-z0-9]+/g, ' ').trim(); }

  /** Mesmo pôster mesmo que o provedor mude o servidor/parâmetros do endereço: compara só o nome do arquivo. */
  function mesmoPosterUrl(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    var arq = function (u) { return String(u).split('#')[0].split('?')[0].split('/').pop().toLowerCase(); };
    return arq(a).length > 6 && arq(a) === arq(b);
  }

  var ORDEM_IDIOMA = { dublado: 0, padrao: 1, legendado: 2 };

  /**
   * Junta o MESMO título que o provedor repetiu (versão dublada e legendada) num item só.
   * Regra segura (filmes e séries com o mesmo nome mas diferentes NÃO se juntam):
   *  - mesmo nome (sem ano, acento, pontuação e etiqueta de idioma) E mesmo ano;
   *  - sem ano no nome/ficha, só junta com outro também sem ano; ou com o ÚNICO grupo de mesmo nome que tenha o mesmo pôster.
   * O item que fica é o dublado (senão o padrão, senão o legendado); `idiomas` lista as versões (só se há mais de uma),
   * `ids` todos os códigos juntados (favoritos e histórico antigos continuam valendo) e `cs` todas as categorias.
   * Devolve { itens, grupoDe } — grupoDe[codigoDeQualquerVersao] = código do item que ficou.
   */
  function agruparTitulos(itens) {
    var grupos = [], porChave = {}, porNome = {};
    (itens || []).forEach(function (x) {
      var sem = nomeSemMarcas(x.n); // uma vez só por título (é a conta mais cara do agrupamento)
      var base = semAcento(anoSolto(sem, x.y) ? sem.replace(RE_ANO_SOLTO_NO_FIM, '') : sem).replace(/[^a-z0-9]+/g, ' ').trim(); // = chaveDoTitulo(x.n, x.y)
      if (!base) { grupos.push({ itens: [x] }); return; } // sem nome legível: nunca junta
      var ano = x.y ? String(x.y) : (anoSolto(sem, null) || ''), chave = base + '|' + ano, g = porChave[chave];
      if (!g) {
        g = porChave[chave] = { base: base, ano: ano, itens: [] }; grupos.push(g);
        (porNome[base] = porNome[base] || []).push(g);
      }
      g.itens.push(x);
    });
    // sem ano: se só existe UM grupo com ano e o pôster é o mesmo, é o mesmo título
    Object.keys(porNome).forEach(function (base) {
      var gs = porNome[base], comAno = gs.filter(function (g) { return g.ano; });
      var semAno = gs.filter(function (g) { return !g.ano; })[0];
      if (!semAno || comAno.length !== 1) return;
      var alvo = comAno[0], mesmoPoster = semAno.itens.every(function (x) { return x.p && alvo.itens.some(function (y) { return mesmoPosterUrl(y.p, x.p); }); });
      if (!mesmoPoster) return;
      alvo.itens = alvo.itens.concat(semAno.itens); semAno.itens = [];
    });
    var grupoDe = {}, lista = [];
    grupos.forEach(function (g) {
      if (!g.itens.length) return;
      // principal: dublado/padrão primeiro e, no mesmo idioma, a versão mais leve (sem 4K), que toca em qualquer aparelho
      var ordenados = g.itens.map(function (x, i) { return { x: x, i: i, idioma: idiomaDoNome(x.n), q: qualidadeDoTitulo(x.n) }; })
        .sort(function (a, b) { return ORDEM_IDIOMA[a.idioma] - ORDEM_IDIOMA[b.idioma] || a.q.peso - b.q.peso || a.i - b.i; });
      var p = ordenados[0].x, cs = [], ids = [], vistos = {}, idiomas = [];
      g.itens.forEach(function (x) {
        ids.push(x.id);
        (x.cs && x.cs.length ? x.cs : (x.c ? [x.c] : [])).forEach(function (c) { if (cs.indexOf(c) < 0) cs.push(c); });
      });
      // sem etiqueta ao lado de um [L]: é a versão dublada (é assim que os provedores brasileiros escrevem)
      var temLeg = ordenados.some(function (o) { return o.idioma === 'legendado'; });
      var rot = function (idioma) { return idioma === 'padrao' && temLeg ? 'Dublado' : ROTULO_IDIOMA[idioma]; };
      var variantes = [], vqs = {};
      ordenados.forEach(function (o) {
        if (!vistos[o.idioma]) { // duas cópias do mesmo idioma: só a primeira vira opção de idioma
          vistos[o.idioma] = true; idiomas.push({ id: o.x.id, e: o.x.e, idioma: o.idioma, rotulo: rot(o.idioma) });
        }
        var vk = o.idioma + '|' + o.q.nome; // mesma combinação (idioma + qualidade) só uma vez
        if (!vqs[vk]) { vqs[vk] = true; variantes.push({ id: o.x.id, e: o.x.e, idioma: o.idioma, rotulo: rot(o.idioma), qualidade: o.q.nome, peso: o.q.peso, nome: o.x.n }); }
      });
      var item = Object.assign({}, p, { n: nomeDoTitulo(p.n, p.y) });
      item.nb = g.itens.map(function (x) { return x.n; }).join(' '); // nomes originais, só para a busca
      if (g.itens.length > 1) {
        item.cs = cs; item.ids = ids;
        item.p = p.p || (g.itens.filter(function (x) { return x.p; })[0] || {}).p || '';
        item.a = Math.max.apply(null, g.itens.map(function (x) { return Number(x.a) || 0; }));
        if (!item.y) item.y = (g.itens.filter(function (x) { return x.y; })[0] || {}).y || null;
        if (item.r == null) item.r = (g.itens.filter(function (x) { return x.r != null; })[0] || {}).r;
        if (idiomas.length > 1) item.idiomas = idiomas;
        if (variantes.length > 1) item.variantes = variantes; // todas as versões (idioma + qualidade): o player troca
      }
      ids.forEach(function (id) { grupoDe[id] = item.id; });
      lista.push(item);
    });
    return { itens: lista, grupoDe: grupoDe };
  }

  /** Idiomas disponíveis do título `item` dentro da lista crua (para o detalhe/player). [] = só uma versão. */
  function idiomasDe(lista, item) {
    if (!item) return [];
    var chave = chaveDoTitulo(item.n);
    if (!chave) return [];
    var candidatos = (lista || []).filter(function (x) { return chaveDoTitulo(x.n) === chave; });
    var g = agruparTitulos(candidatos), pai = g.grupoDe[item.id];
    var achado = g.itens.filter(function (x) { return x.id === pai; })[0];
    return achado && achado.variantes ? achado.variantes : [];
  }

  /** Troca códigos antigos (favoritos, notas, histórico) pelo código do título agrupado, sem repetir e sem os que sumiram. */
  function idsDoGrupoTitulos(ids, grupoDe) {
    var out = [];
    (ids || []).forEach(function (id) { var g = grupoDe[id]; if (g && out.indexOf(g) < 0) out.push(g); });
    return out;
  }

  /** Sobe quando a regra de juntar títulos muda: derruba o resultado guardado (CL.loadAgrupado) e ele é refeito. */
  var VERSAO_AGRUPAMENTO = 1;

  var K = { VERSAO_AGRUPAMENTO: VERSAO_AGRUPAMENTO, agruparTitulos: agruparTitulos, idiomasDe: idiomasDe, idsDoGrupoTitulos: idsDoGrupoTitulos, nomeDoTitulo: nomeDoTitulo, anoSolto: anoSolto, chaveDoTitulo: chaveDoTitulo, idiomaDoNome: idiomaDoNome, qualidadeDoTitulo: qualidadeDoTitulo, parseM3UAsync: parseM3UAsync, listaDeServidores: listaDeServidores, lerMensagemDoProvedor: lerMensagemDoProvedor, credenciaisDoLink: credenciaisDoLink, formatoAoVivo: formatoAoVivo, extensao: extensao, yearOf: yearOf, cleanName: cleanName, rate: rate, normServer: normServer, normalizeXtream: normalizeXtream, parseM3U: parseM3U , fatiarCatalogo: fatiarCatalogo, fatiarParte: fatiarParte, juntarCatalogo: juntarCatalogo, metaParaPublicar: metaParaPublicar, LIMITE_PEDACO: LIMITE_PEDACO }; // lista para todos (#97)
  if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.CLCatalog = K;
})(typeof window !== 'undefined' ? window : globalThis);
