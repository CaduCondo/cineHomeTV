/* CineHomeTV — núcleo do app: armazenamento, importação de listas, perfis, histórico, navegação. */
(function () {
  var CL = (window.CL = {});
  var LS = window.localStorage;

  /* ---------- armazenamento pequeno (localStorage) ---------- */
  CL.get = function (k, d) {
    try { var v = LS.getItem('cl.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  };
  CL.set = function (k, v) { try { LS.setItem('cl.' + k, JSON.stringify(v)); } catch (e) {} };
  CL.del = function (k) { try { LS.removeItem('cl.' + k); } catch (e) {} };
  CL.uid = function () { return Math.random().toString(36).slice(2, 10); };
  CL.deviceCode = function () {
    var c = CL.get('device');
    if (!c) { c = String(Math.floor(100000 + Math.random() * 900000)); CL.set('device', c); }
    return c;
  };

  /* ---------- catálogo grande (IndexedDB) ---------- */
  var dbp;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('cinemalivre', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('kv', mode), store = t.objectStore('kv'), out = fn(store);
        t.oncomplete = function () { res(out && out.result); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  // Pede ao navegador para NÃO apagar a lista sozinho quando faltar espaço no computador (#357).
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* sem suporte: segue normal */ }
  CL.idbGet = function (k) { return tx('readonly', function (s) { return s.get(k); }); };
  /** Só confere se a chave existe, SEM copiar o conteúdo (ler 43 mil filmes só para saber se há lista custava ~0,3 s em TV fraca, em toda tela). */
  CL.idbTem = function (k) { return tx('readonly', function (s) { return s.count(k); }).then(function (n) { return n > 0; }); };
  CL.idbSet = function (k, v) { return tx('readwrite', function (s) { return s.put(v, k); }); };
  CL.idbClear = function () { return tx('readwrite', function (s) { return s.clear(); }); };

  /* ---------- rede (proxy local quando existir) ---------- */
  CL.served = location.protocol.indexOf('http') === 0;
  CL.hasProxy = false;
  CL.ready = CL.served
    ? fetch('/proxy?ping=1').then(function (r) { return r.text(); }).then(function (t) { CL.hasProxy = t === 'ok'; }).catch(function () {})
    : Promise.resolve();

  function getText(url) {
    return CL.ready.then(function () {
      var target = CL.hasProxy ? '/proxy?url=' + encodeURIComponent(url) : url;
      return fetch(target).then(function (r) {
        if (!r.ok) {
          // O servidor local explica o motivo ("timed out", "Name or service not known"...): mostra junto (#357).
          return r.text().then(function (t) { throw new Error('HTTP ' + r.status + (CL.hasProxy && r.status >= 500 && t ? ' ' + String(t).slice(0, 120) : '')); });
        }
        return r.text();
      });
    });
  }
  function getJson(url) {
    return getText(url).then(function (t) {
      try { return JSON.parse(t); } catch (e) { throw new Error('Resposta inválida do servidor.'); }
    });
  }
  CL.netError = function (e) {
    var m = (e && e.message) || '';
    if (/HTTP 4(01|03)/.test(m)) return 'O servidor recusou o acesso. Confira usuário e senha.';
    if (/HTTP/.test(m)) return 'O servidor respondeu com erro (' + m + ').';
    if (/inválida/.test(m)) return m.replace(/^inválida:\s*/, '');
    if (!CL.hasProxy) return 'O navegador bloqueou o acesso ao servidor da lista. Abra o app pelo iniciar.bat (servidor local) ou importe um arquivo .m3u.';
    return 'Não consegui falar com o servidor. Confira o endereço e a internet.';
  };

  /* ---------- utilidades de catálogo ---------- */
  function enc(s) { return encodeURIComponent(s); }
  var K = window.CLCatalog;
  CL.K = K; // leitura de listas e da mensagem do provedor, usada pela tela de importar (issue #112)
  function byAddedDesc(a, b) { return (b.a || 0) - (a.a || 0); }
  CL.cleanName = K.cleanName;

  /* ---------- importar: Xtream ---------- */
  /**
   * Importa do painel Xtream. `server` pode ter vários endereços (principal + alternativos, um por linha
   * ou separados por vírgula): tenta cada um em ordem até um aceitar o login (issue #88).
   * Senha errada para de tentar na hora (os alternativos usam o mesmo usuário e senha).
   */
  CL.importXtream = function (server, user, pass, progress) {
    var say = progress || function () {};
    return entrarNoXtream(server, user, pass, say).then(function (r) {
      return baixarCatalogo(r.servidor, r.servidores, user, pass, r.ui, say);
    });
  };

  /**
   * Só confere o login no provedor, sem baixar o catálogo (botão "Testar conexão", issue #112).
   * Devolve o servidor que respondeu e o que o painel diz da conta: situação, vencimento e telas.
   */
  CL.testarXtream = function (server, user, pass, progress) {
    return entrarNoXtream(server, user, pass, progress || function () {}).then(function (r) {
      var ui = r.ui;
      return {
        servidor: r.servidor,
        status: ui.status === 'Active' ? 'Ativa' : ui.status === 'Expired' ? 'Vencida' : (ui.status || ''),
        exp: Number(ui.exp_date) || 0, conexoes: Number(ui.max_connections) || 0, teste: String(ui.is_trial) === '1'
      };
    });
  };

  /**
   * Login no painel Xtream, comum ao importar e ao testar. Tenta cada servidor em ordem até um aceitar
   * (o primeiro que estiver fora do ar passa para o próximo); senha errada para na hora.
   */
  function entrarNoXtream(server, user, pass, say) {
    var servidores = K.listaDeServidores(server);
    if (!servidores.length) return Promise.reject(new Error('inválida: Informe o endereço do servidor.'));
    function tentar(i, ultimoErro) {
      if (i >= servidores.length) return Promise.reject(ultimoErro);
      var srv = servidores[i];
      say(servidores.length > 1 ? 'Verificando usuário e senha (servidor ' + (i + 1) + ' de ' + servidores.length + ')…' : 'Verificando usuário e senha…');
      return getJson(apiBase(srv, user, pass)).then(function (auth) {
        var ui = auth && auth.user_info;
        if (!ui || ui.auth === 0 || ui.auth === '0') throw new Error('inválida: Usuário ou senha incorretos.');
        return { servidor: srv, servidores: servidores, ui: ui };
      }, function (e) { return tentar(i + 1, e); }); // servidor fora do ar: tenta o próximo
    }
    return tentar(0, null);
  }
  function apiBase(server, user, pass) { return server + '/player_api.php?username=' + enc(user) + '&password=' + enc(pass); }

  /**
   * Baixa categorias, filmes, séries e canais. Uma parte que falha NÃO some em silêncio:
   * vira aviso em meta.avisos (mostrado na importação) e o resto do catálogo segue (issue #88).
   */
  function baixarCatalogo(server, servidores, user, pass, ui, say) {
    var base = apiBase(server, user, pass), avisos = [];
    function api(acao, nome) {
      return getJson(base + '&action=' + acao).then(function (r) {
        if (!Array.isArray(r)) throw new Error('Resposta inválida do servidor.');
        return r;
      }).catch(function (e) {
        avisos.push('Não consegui baixar ' + nome + ' (' + ((e && e.message) || 'erro') + ').');
        return [];
      });
    }
    say('Baixando categorias…');
    return Promise.all([api('get_vod_categories', 'as categorias de filmes'), api('get_series_categories', 'as categorias de séries'), api('get_live_categories', 'as categorias de canais')]).then(function (c) {
      say('Baixando filmes…');
      return api('get_vod_streams', 'os filmes').then(function (vod) {
        say('Baixando séries…');
        return api('get_series', 'as séries').then(function (ser) {
          say('Baixando canais…');
          return api('get_live_streams', 'os canais').then(function (live) {
            say('Organizando…');
            return K.normalizeXtream({ userInfo: ui, server: server, servers: servidores, user: user, pass: pass, vod: vod, series: ser, live: live, catMovie: c[0], catSeries: c[1], catLive: c[2], avisos: avisos });
          });
        });
      });
    });
  }

  /* ---------- importar: M3U (texto) ---------- */
  CL.parseM3U = K.parseM3U;
  CL.parseM3UAsync = K.parseM3UAsync; // leitura em fatias: não trava a aba com lista grande (#357)

  /**
   * Aceita link M3U. Se for get.php com usuário e senha, usa o fluxo Xtream (mais completo: episódios,
   * elenco, notas). Várias linhas = link principal + alternativos do mesmo login (issue #88).
   */
  CL.importUrl = function (url, progress) {
    var linhas = String(url || '').replace(/&amp;/g, '&').split(/[\s,;]+/).filter(Boolean); // &amp; vem de texto copiado de página/chat
    var cred = K.credenciaisDoLink(linhas[0]);
    if (cred) {
      var mesmos = linhas.map(K.credenciaisDoLink).filter(function (c) { return c && c.user === cred.user && c.pass === cred.pass; });
      return CL.importXtream(mesmos.map(function (c) { return c.server; }), cred.user, cred.pass, progress);
    }
    url = linhas[0] || '';
    if (progress) progress('Baixando a lista…');
    return getText(url).then(function (t) {
      if (t.indexOf('#EXTM3U') < 0 && t.indexOf('#EXTINF') < 0) throw new Error('inválida: O link não devolveu uma lista M3U.');
      return K.parseM3UAsync(t, 'Lista M3U', progress);
    });
  };

  /* Grava o catálogo importado. */
  /**
   * Contagens e "recentes" da Home, contando como as telas mostram: canais SD/HD/FHD/4K juntos (#101),
   * sem categoria escondida e sem conteúdo adulto (#116 — adulto nunca aparece misturado na Home).
   */
  CL.resumoDoCatalogo = function (data) {
    var cats = data.cats || {};
    var vis = function (tipo, itens) { return CL.organizarCategorias(cats[tipo] || [], itens || []).itens.filter(function (x) { return !x.adulto; }); };
    var agrupado = {};
    if (window.CLTvAoVivo) agrupado.live = window.CLTvAoVivo.agruparCanais(data.live || []);
    var live = agrupado.live ? agrupado.live.canais : (data.live || []);
    // mesmos números da listagem: dublado e legendado do mesmo título contam como um
    var junta = function (tipo, itens) {
      if (!window.CLCatalog) return itens || [];
      agrupado[tipo] = window.CLCatalog.agruparTitulos(itens || []); // guardado junto com a lista (ver CL.loadAgrupado): a tela não refaz essa conta
      return agrupado[tipo].itens;
    };
    var movie = vis('movie', junta('movie', data.movie)), series = vis('series', junta('series', data.series));
    return {
      agrupado: agrupado,
      counts: { movie: movie.length, series: series.length, live: vis('live', live).length },
      recent: {
        movie: movie.slice().sort(byAddedDesc).slice(0, 24),
        series: series.slice().sort(byAddedDesc).slice(0, 24).map(function (s) { var o = {}; for (var k in s) if (k !== 'eps') o[k] = s[k]; return o; })
      }
    };
  };
  /** Refaz contagens e recentes da Home com a lista já guardada (depois de um ajuste de categorias). */
  CL.recontarCatalogo = function () {
    return Promise.all([CL.loadKindPuro('movie'), CL.loadKindPuro('series'), CL.loadKindPuro('live'), CL.loadCatsPuro()]).then(function (r) {
      var m = CL.meta(); if (!m) return;
      var x = CL.resumoDoCatalogo({ movie: r[0], series: r[1], live: r[2], cats: r[3] });
      m.counts = x.counts; m.recent = x.recent; CL.set('meta', m);
    });
  };
  CL.saveCatalog = function (data) {
    // Lista nova vazia (ex.: lista vencida do provedor responde vazio) NUNCA substitui uma lista que já está no aparelho (#357).
    if (!data.movie.length && !data.series.length && !data.live.length && CL.hasList()) {
      return Promise.reject(new Error('inválida: A lista nova veio vazia (a assinatura pode ter vencido). Mantive a lista que já estava aqui.'));
    }
    data.meta.updated = Date.now();
    var resumo = CL.resumoDoCatalogo(data);
    data.meta.counts = resumo.counts;
    data.meta.recent = resumo.recent;
    // Uma transação só (#357): limpa e grava tudo junto. Se algo falhar no meio (cota cheia, aba fechada), o banco
    // volta ao que era e a lista antiga continua lá. Antes eram 5 passos separados e um erro deixava o banco VAZIO.
    var gravar = { movie: data.movie, series: data.series, live: data.live, cats: data.cats };
    Object.keys(resumo.agrupado || {}).forEach(function (k) { gravar[k + '.g'] = CL.montarAgrupado(k, resumo.agrupado[k], data.meta.updated); });
    return CL.idbSubstituirTudo(gravar)
      .then(function () { CL.set('meta', data.meta); CL.set('detail', {}); CL.set('listaDe', CL.usuario()); }); // quem guardou a lista: só ele a mantém no aparelho (ver CL.concluirEntrada)
  };
  /** Troca todo o conteúdo do banco numa transação só: ou grava tudo ou não muda nada. */
  CL.idbSubstituirTudo = function (itens) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('kv', 'readwrite'), store = t.objectStore('kv');
        store.clear();
        Object.keys(itens).forEach(function (k) { store.put(itens[k], k); });
        t.oncomplete = function () { res(); };
        t.onerror = t.onabort = function () { rej(t.error || new Error('inválida: Não consegui guardar a lista neste aparelho (falta espaço?). A lista anterior foi mantida.')); };
      });
    });
  };
  CL.meta = function () { return CL.get('meta', null); };
  CL.hasList = function () { return !!CL.meta(); };
  /** SÓ o que está na lista guardada (é isto que conta, agrupa e publica). O conteúdo grátis do administrador nunca é gravado junto. */
  CL.loadKindPuro = function (kind) { return CL.idbGet(kind).then(function (v) { return v || []; }); };
  /* Conteúdo grátis do administrador (aparece para TODOS). Fica guardado À PARTE (chave gratisAdmin), nunca dentro da lista importada
     nem da lista própria, e é juntado só na hora de mostrar. O catálogo "grátis" (quem está sem plano) já o traz no próprio catálogo. */
  CL.gratisDoAdmin = function (kind) {
    var m = CL.meta(), G = window.CLGratis, itens = CL.get('gratisAdmin', []);
    if (!G || !itens.length || (m && m.kind === 'gratis')) return { movie: [], series: [], live: [], cats: { movie: [], series: [], live: [] } };
    return G.itensGratis(itens);
  };
  CL.loadKind = function (kind) {
    return CL.loadKindPuro(kind).then(function (v) { var x = CL.gratisDoAdmin()[kind]; return x && x.length ? v.concat(x) : v; });
  };
  /** Busca o que o administrador cadastrou e guarda à parte (no máximo uma vez por hora). Quem está sem plano recebe junto com o catálogo grátis. */
  CL.atualizarGratisDoAdmin = function (semRecarregar, forcar) {
    if (!CL.auth || !CL.auth.gratisListar || CL.tipo() === 'sem_plano') return Promise.resolve();
    if (!forcar && Date.now() - CL.get('gratisAdminEm', 0) < 3600000) return CL.carregarGratis();
    return Promise.all([CL.carregarGratis(), CL.auth.gratisListar()]).then(function (r) {
      if (!r[1] || !r[1].ok) return; // sem rede: fica o que já estava
      var antes = JSON.stringify(CL.get('gratisAdmin', []));
      CL.set('gratisAdmin', r[1].itens); CL.set('gratisAdminEm', Date.now());
      if (!semRecarregar && JSON.stringify(r[1].itens) !== antes) location.reload();
    }).catch(function (e) { console.warn('Conteúdo grátis do administrador: tento de novo depois.', e && e.message); });
  };
  /**
   * Títulos de Filmes/Séries já juntados (dublado+legendado num card só). Juntar 43 mil filmes custa ~0,2 s num computador
   * e mais de 1 s numa TV fraca, e era refeito a CADA abertura da tela. Agora o resultado é guardado junto com a lista
   * (CL.saveCatalog) e só é refeito se a lista mudou ou se a regra de juntar mudou (VERSAO_AGRUPAMENTO).
   */
  /** Quem junta cada tipo, e a versão da regra (para o guardado perder a validade quando a regra mudar). */
  function juntador(kind) {
    return kind === 'live'
      ? { versao: window.CLTvAoVivo.VERSAO_AGRUPAMENTO, juntar: function (raw) { return window.CLTvAoVivo.agruparCanais(raw); } }
      : { versao: window.CLCatalog.VERSAO_AGRUPAMENTO, juntar: function (raw) { return window.CLCatalog.agruparTitulos(raw); } };
  }
  CL.montarAgrupado = function (kind, g, atualizadoEm) {
    // canais: { canais, grupoDe }; filmes/séries: { itens, grupoDe }. Guardamos tal como a regra devolveu.
    var o = Object.assign({}, g); o.v = juntador(kind).versao + '|' + (atualizadoEm || 0); return o;
  };
  CL.loadAgrupado = function (kind) {
    var m = CL.meta(), jt = juntador(kind), esperado = jt.versao + '|' + ((m && m.updated) || 0);
    return CL.loadAgrupadoPuro(kind).then(function (g) {
      var x = CL.gratisDoAdmin()[kind];
      if (!x || !x.length) return g;
      // Junta o grátis do administrador DEPOIS, sem mexer no que está guardado (nada de misturar no armazenamento).
      var e = jt.juntar(x), o = Object.assign({}, g);
      if (o.itens) o.itens = o.itens.concat(e.itens); if (o.canais) o.canais = o.canais.concat(e.canais);
      o.grupoDe = Object.assign({}, g.grupoDe, e.grupoDe);
      return o;
    });
  };
  CL.loadAgrupadoPuro = function (kind) {
    var m = CL.meta(), jt = juntador(kind), esperado = jt.versao + '|' + ((m && m.updated) || 0);
    return CL.idbGet(kind + '.g').then(function (c) {
      if (c && c.v === esperado) return c; // guardado e em dia
      return CL.loadKindPuro(kind).then(function (raw) {
        var g = jt.juntar(raw);
        // guarda para as próximas aberturas (em segundo plano; se falhar, só perde a economia)
        CL.idbSet(kind + '.g', CL.montarAgrupado(kind, g, m && m.updated)).catch(function (e) { console.warn('Não consegui guardar os títulos juntados.', e && e.message); });
        return g;
      });
    });
  };
  CL.loadCatsPuro = function () { return CL.idbGet('cats').then(function (v) { return v || { movie: [], series: [], live: [] }; }); };
  CL.loadCats = function () {
    return CL.loadCatsPuro().then(function (c) {
      var x = CL.gratisDoAdmin().cats, o = Object.assign({}, c);
      ['movie', 'series', 'live'].forEach(function (k) { if (x[k] && x[k].length) o[k] = (c[k] || []).concat(x[k]); });
      return o;
    });
  };
  /**
   * Autocura (#357): se o aparelho diz que tem lista (meta) mas o banco do navegador está vazio (limpeza do Chrome,
   * outra porta/endereço, gravação interrompida), esquece a meta. Assim o app oferece importar/baixar de novo em vez de
   * mostrar "0 canais" e parecer quebrado. Roda uma vez por página, em segundo plano.
   */
  CL.conferirListaGuardada = function () {
    if (!CL.meta() || CL.meta().kind === 'demo') return Promise.resolve();
    return Promise.all([CL.idbTem('movie'), CL.idbTem('series'), CL.idbTem('live')]).then(function (r) {
      if (!r[0] && !r[1] && !r[2]) { CL.del('meta'); CL.del('versaoPublicada'); }
    }).catch(function (e) { console.warn('Não consegui conferir a lista guardada.', e && e.message); });
  };
  CL.reload = function (progress) {
    var m = CL.meta();
    if (!m) return Promise.reject(new Error('inválida: Nenhuma lista importada.'));
    if (m.kind === 'xtream') return CL.importXtream(m.servers || m.server, m.user, m.pass, progress).then(CL.saveCatalog); // tenta os reservas também
    return Promise.reject(new Error('inválida: Listas de arquivo precisam ser importadas de novo.'));
  };
  /* ---------- lista publicada para todos (issue #97) ----------
   * O administrador publica a lista que está no aparelho dele; cada cliente baixa a versão publicada ao entrar e,
   * depois, a cada 6 horas. O fatiamento/junção é de js/catalog.js; ler e gravar no banco é do CL.auth. */
  var SEIS_HORAS = 6 * 3600 * 1000;

  /** Administrador: publica a lista deste aparelho para todos. Resultado { ok, versao, counts } ou { ok:false, erro }. */
  CL.publicarParaTodos = function (progress) {
    var say = progress || function () {}, meta = CL.meta();
    if (!meta) return Promise.resolve({ ok: false, erro: 'Importe a sua lista primeiro (botão Atualizar minha lista).' });
    say('Preparando a lista…');
    return Promise.all([CL.loadKindPuro('movie'), CL.loadKindPuro('series'), CL.loadKindPuro('live'), CL.loadCatsPuro()]).then(function (d) {
      var pedacos = K.fatiarCatalogo({ meta: meta, movie: d[0], series: d[1], live: d[2], cats: d[3] });
      say('Enviando ' + pedacos.length + ' parte(s)…');
      return CL.auth.publicarLista(K.metaParaPublicar(meta), pedacos).then(function (r) {
        if (!r.ok) return { ok: false, erro: r.codigo === 'nao_autorizado' ? 'Só o administrador publica a lista.' : (r.erro || 'Não foi possível publicar. Tente de novo.') };
        CL.set('versaoPublicada', r.versao);
        return { ok: true, versao: r.versao, counts: { movie: d[0].length, series: d[1].length, live: d[2].length } };
      });
    });
  };

  /* ---------- importar NO SERVIDOR e publicar (site publicado, sem iniciar.bat) ----------
   * O site é https e o provedor é http: o navegador bloqueia. O servidor (api/importar) baixa a lista e publica;
   * este aparelho só recebe o resultado pelo caminho normal (CL.receberListaPublicada). */
  CL.importaNoServidor = function () { return !CL.hasProxy && !!(CL.auth && CL.auth.adminImportar); };

  /** dados: { servidores, user, pass } (painel Xtream) ou { url } (link M3U comum). Devolve { counts } ao terminar. */
  CL.importarNoServidor = function (dados, progress) {
    var say = progress || function () {}, versao = String(Date.now());
    function chamar(corpo) {
      return CL.auth.adminImportar(corpo).then(function (r) {
        if (!r.ok) throw new Error('inválida: ' + (r.erro || 'Não foi possível importar.'));
        return r;
      });
    }
    function receber(r) {
      say('Baixando a lista para este aparelho…');
      return CL.receberListaPublicada(say).then(function () { return r; });
    }
    if (dados.url) { say('O servidor está baixando a lista… (pode levar alguns minutos)'); return chamar({ acao: 'm3u', url: dados.url, versao: versao }).then(receber); }
    var base = { servidores: dados.servidores, user: dados.user, pass: dados.pass, versao: versao };
    var etapas = [['categorias', 'Baixando categorias…'], ['filmes', 'Baixando filmes… (pode levar 1 minuto)'], ['series', 'Baixando séries…'], ['canais', 'Baixando canais…']];
    var ids = [], qtd = { movie: 0, series: 0, live: 0 }, avisos = [], chave = { filmes: 'movie', series: 'series', canais: 'live' };
    var cadeia = Promise.resolve();
    etapas.forEach(function (e) {
      cadeia = cadeia.then(function () {
        say(e[1]);
        return chamar(Object.assign({ acao: 'parte', parte: e[0], inicio: ids.length }, base)).then(function (r) {
          ids = ids.concat(r.ids || []);
          if (chave[e[0]]) qtd[chave[e[0]]] = r.qtd || 0;
          if (r.aviso) avisos.push(r.aviso);
        });
      });
    });
    return cadeia.then(function () {
      say('Publicando para todos…');
      return chamar(Object.assign({ acao: 'concluir', ids: ids, qtd: qtd, avisos: avisos }, base));
    }).then(receber);
  };

  /**
   * Cliente: baixa a lista publicada quando a versão mudou (ou quando o aparelho não tem lista).
   * Resultado { mudou:true|false }. Falha de rede ou lista pela metade: a promessa é rejeitada (quem chamou avisa).
   */
  CL.receberListaPublicada = function (progress) {
    var say = progress || function () {};
    return CL.auth.versaoPublicada().then(function (v) {
      CL.set('ultimaConferenciaLista', Date.now());
      if (!v.ok || !v.versao) return { mudou: false };
      if (v.versao === CL.get('versaoPublicada') && CL.hasList()) return { mudou: false };
      say('Baixando a lista…');
      var partes = [], cadeia = Promise.resolve();
      v.pedacos.forEach(function (id) { cadeia = cadeia.then(function () { return CL.auth.baixarPedaco(id).then(function (t) { partes.push(t); }); }); });
      return cadeia.then(function () {
        return CL.saveCatalog(K.juntarCatalogo(v.meta, partes, v.pedacos.length));
      }).then(function () { CL.set('versaoPublicada', v.versao); return { mudou: true }; });
    });
  };

  /**
   * Depois de entrar (com senha ou com o código do Esqueci minha senha): cliente baixa a lista que o administrador
   * publicou (#97); sem lista publicada e sem lista no aparelho usa o catálogo de exemplo; falhou o download: avisa
   * (`aviso(texto)` para andamento, `erro(texto)` para falha) e segue com o que tiver. Depois vai para perfis/home.
   */
  CL.concluirEntrada = function (papel, aviso, erro) {
    var seguir = function () { location.href = CL.profile() ? 'home.html' : 'perfis.html'; };
    var exemplo = function () { return CL.hasList() ? Promise.resolve() : CL.saveCatalog(CL.demoCatalog()); };
    // A lista guardada neste aparelho é de OUTRA conta (ou do tempo em que a do administrador era entregue a todos): sai daqui,
    // com o endereço e a senha do provedor. Cada conta só fica com a PRÓPRIA lista (decisão do CaDu, 02/jan/2027).
    var limpar = CL.listaEhDeOutro() ? CL.apagarCatalogoLocal() : Promise.resolve();
    // Sem plano (cadastrou-se sozinho ou o plano venceu): NADA de lista. Vê só o catálogo grátis e licenciado (#359).
    if (CL.tipo() === 'sem_plano') return limpar.then(CL.usarCatalogoGratis).then(seguir, function (e) { erro((e && e.message) || 'Não foi possível abrir o conteúdo grátis.'); });
    // Só o ADMINISTRADOR recupera a lista publicada (a que ele guardou na nuvem) num aparelho novo; quem tem plano cadastra a própria.
    var lista = limpar.then(function () { return papel === 'admin' && !CL.hasList() ? CL.receberListaPublicada(aviso) : null; });
    // Conteúdo grátis que o administrador cadastrou para todos: já entra com ele (sem recarregar a tela).
    return lista.then(exemplo).then(function () { return CL.atualizarGratisDoAdmin(true, true); }).then(seguir, function (e) {
      erro((e && e.message) || 'Não foi possível baixar a lista.');
      return exemplo().then(function () { setTimeout(seguir, 2500); });
    });
  };

  /** A lista guardada neste aparelho pertence a outra conta? (regra em js/rules.js, listaDoAparelhoEhDeOutro) */
  CL.listaEhDeOutro = function () {
    var s = CL.auth.sessao();
    return window.CLRules.listaDoAparelhoEhDeOutro({ temLista: CL.hasList(), dono: CL.get('listaDe', null), usuario: s ? s.usuario : null, papel: s ? s.papel : null });
  };
  /** Apaga a lista deste aparelho (catálogo, detalhes e quem a guardou). Não mexe em perfis, favoritos nem preferências. */
  CL.apagarCatalogoLocal = function () {
    ['meta', 'detail', 'versaoPublicada', 'listaDe'].forEach(CL.del);
    return CL.idbClear();
  };

  /** 'admin' | 'com_plano' | 'sem_plano' (null sem login). Quem decide é js/rules.js; o servidor e o banco fecham a lista de verdade. */
  CL.tipo = function () { return CL.auth.tipo ? CL.auth.tipo() : null; };
  CL.veListaImportada = function () { return window.CLRules.veListaImportada(CL.tipo()); };
  /** Admin e quem tem plano cadastram, trocam e apagam a PRÓPRIA lista; sem plano não. Decide js/rules.js. */
  CL.podeConfigurarLista = function () { return window.CLRules.podeConfigurarLista(CL.tipo()); };
  /** O catálogo grátis mora em js/regras-gratis.js; as telas que não o carregam pedem aqui (só o usuário sem plano precisa). */
  CL.carregarGratis = function () {
    if (window.CLGratis) return Promise.resolve(window.CLGratis);
    return new Promise(function (ok, falha) {
      var sc = document.createElement('script');
      sc.src = 'js/regras-gratis.js'; sc.onload = function () { ok(window.CLGratis); }; sc.onerror = function () { falha(new Error('Não foi possível abrir o conteúdo grátis.')); };
      document.head.appendChild(sc);
    });
  };
  /** Troca o catálogo do aparelho pelo grátis (apaga o que havia: a lista importada não pode ficar guardada para quem não tem acesso). */
  CL.usarCatalogoGratis = function () {
    // Os 4 filmes do app + o que o administrador cadastrou (já validado no servidor). Sem rede: ficam só os do app.
    var extras = CL.auth && CL.auth.gratisListar ? CL.auth.gratisListar().then(function (r) { return r && r.ok ? r.itens : []; }, function () { return []; }) : Promise.resolve([]);
    return Promise.all([CL.carregarGratis(), extras]).then(function (r) {
      var c = r[0].catalogoGratis(r[1]);
      CL.set('gratisDetalhes', c.detalhes || {}); // episódios das séries grátis (ficam à parte; a tela da série lê daqui)
      return CL.saveCatalog(c);
    }).then(function () { CL.del('versaoPublicada'); });
  };

  /**
   * Em toda tela: garante que o aparelho só tem a lista a que esta conta tem direito (vale também para quem já estava com o app
   * aberto quando a regra mudou). Lista de outra conta, ou a do administrador que antes era entregue a todos, sai na hora;
   * sem plano fica só o catálogo grátis. Só o ADMINISTRADOR confere a lista que guardou na nuvem (num aparelho sem lista).
   */
  CL.conferirListaPublicada = function () {
    var m = CL.meta(), trocar = function (p) { p.then(function () { location.reload(); }).catch(function (e) { console.warn('Lista do aparelho:', e && e.message); }); };
    if (CL.listaEhDeOutro()) return trocar(CL.apagarCatalogoLocal().then(function () { return CL.tipo() === 'sem_plano' ? CL.usarCatalogoGratis() : CL.saveCatalog(CL.demoCatalog()); }));
    if (CL.tipo() === 'sem_plano') { if (!m || m.kind !== 'gratis') trocar(CL.usarCatalogoGratis()); return; } // plano venceu com o app aberto
    if (!CL.isAdmin() || !CL.auth.versaoPublicada || CL.hasList()) return;
    if (Date.now() - CL.get('ultimaConferenciaLista', 0) < SEIS_HORAS) return;
    CL.receberListaPublicada().then(function (r) { if (r.mudou) location.reload(); })
      .catch(function (e) { console.warn('Lista publicada: vou tentar de novo depois.', e && e.message); }); // sem rede: a lista atual continua
  };

  CL.signOut = function () { CL.del('meta'); CL.del('detail'); return CL.idbClear(); };

  /* URL de reprodução */
  CL.streamUrl = function (type, item, ep) {
    var m = CL.meta() || {};
    if (ep && ep.u) return ep.u;
    if (item && item.u) return item.u;
    if (m.kind !== 'xtream') return '';
    // site https: usa o endereço https do provedor, se a lista tiver um (o http seria bloqueado pelo navegador)
    var b = window.CLRules.servidorDoVideo(m, location.protocol, CL.hasProxy, noAppInstalado()) + '/', cred = enc(m.user) + '/' + enc(m.pass) + '/';
    if (type === 'movie') return b + 'movie/' + cred + item.id + '.' + (item.e || 'mp4');
    if (type === 'live') return b + 'live/' + cred + item.id + '.' + (window.CLConfigRegras ? CLConfigRegras.formatoEscolhido(m, CL.get('player.formatoAoVivo', '')) : (m.liveExt || 'm3u8')); // formato liberado pelo provedor (#88); escolha em Configurações › Reprodução (#411)
    if (type === 'series' && ep) return b + 'series/' + cred + ep.id + '.' + (ep.ext || 'mp4');
    return '';
  };

  /**
   * Endereço do player para um filme ou episódio (usado pelo Detalhe e pelo "Próximo episódio" do player).
   * Devolve '' quando o título não tem vídeo (vitrine de demonstração).
   */
  CL.urlDoPlayer = function (tipo, item, ep, temporada) {
    var url = CL.streamUrl(tipo, item, ep);
    if (!url) return '';
    var key = tipo === 'movie' ? 'movie:' + item.id : 'series:' + item.id + ':' + ep.id;
    var title = tipo === 'movie' ? item.n : item.n + ' · T' + temporada + ' E' + ep.num;
    var q = { u: url, title: title, p: ep && ep.img ? ep.img : item.p || '', t: tipo, id: item.id, key: key };
    // o título mostrado é limpo (sem 4K, [L], ano); o nome original ainda diz se o vídeo é 4K/HDR (mensagem de erro do player)
    if (item.nomeOriginal && item.nomeOriginal !== item.n) q.on = item.nomeOriginal;
    if (tipo === 'series') { q.s = temporada; q.n = ep.num; q.eid = ep.id; q.pp = item.p || ''; }
    // filme com outras versões na lista (4K, HD...): o player escolhe pela Qualidade da imagem e desce se travar (#119)
    // dublado/legendado/4K do mesmo título: a pessoa troca dentro do vídeo (Configurações › Idioma e Qualidade)
    if (item.variantes && item.variantes.length > 1) q.ia = JSON.stringify(item.variantes);
    else if (tipo === 'movie' && item.versoes && item.versoes.length > 1) q.vs = JSON.stringify(item.versoes);
    var pct = CL.progressOf(key);
    return 'player.html?' + new URLSearchParams(q) + (pct > 0 && pct < 95 ? '&resume=1' : '');
  };

  /* Detalhes (plot, elenco, episódios) — Xtream sob demanda; cache simples */
  CL.fetchInfo = function (type, item) {
    var m = CL.meta();
    // Série do conteúdo grátis (ids "g-"): os episódios já vêm no cadastro, não há provedor para perguntar.
    if (type === 'series' && /^g-/.test(String(item.id))) {
      var g = (window.CLGratis && (m && m.kind === 'gratis' ? CL.get('gratisDetalhes', {}) : window.CLGratis.itensGratis(CL.get('gratisAdmin', [])).detalhes)) || {};
      return Promise.resolve(g[item.id] || null);
    }
    if (!m || m.kind !== 'xtream') return Promise.resolve(null);
    var cache = CL.get('detail', {}), key = type + ':' + item.id;
    // v: versão do formato guardado. Subiu para 2 na issue #106 (nota do episódio) e para 3 na #254 (data do episódio): o que
    // estava guardado antes não tem a nota e é buscado de novo no provedor.
    if (cache[key] && cache[key].v === 3) return Promise.resolve(cache[key]);
    var base = m.server + '/player_api.php?username=' + enc(m.user) + '&password=' + enc(m.pass);
    var url = type === 'movie' ? base + '&action=get_vod_info&vod_id=' + item.id : base + '&action=get_series_info&series_id=' + item.id;
    // site https com provedor http: o navegador bloqueia; pede ao servidor (/api/epg, com login), como a programação
    var viaServidor = CL.bloqueadoPeloNavegador(m.server) && CL.auth && CL.auth.epg;
    var pedido = viaServidor ? CL.auth.epg(type === 'movie' ? 'filme' : 'serie', item.id) : getJson(url);
    return pedido.then(function (d) {
      var info = d.info || {}, out = {
        v: 3,
        plot: info.plot || info.description || '', cast: info.cast || info.actors || '', genre: info.genre || '',
        director: info.director || '', date: info.releasedate || info.releaseDate || '', backdrop: (info.backdrop_path && info.backdrop_path[0]) || '',
        r: K.rate(info.rating, info.rating_5based), duration: info.duration || '',
        trailer: window.CLRules.idDoTrailer(info.youtube_trailer || info.trailer) // código do YouTube ou '' (issue #65)
      };
      if (type === 'series') {
        var seasons = {};
        var eps = d.episodes || {};
        Object.keys(eps).forEach(function (s) {
          seasons[s] = (eps[s] || []).map(function (e) {
            return { id: String(e.id), num: Number(e.episode_num) || 0, title: e.title || ('Episódio ' + e.episode_num), ext: K.extensao(e.container_extension), img: (e.info && e.info.movie_image) || '', plot: (e.info && e.info.plot) || '',
              rating: (e.info && e.info.rating) || '', date: (e.info && (e.info.releasedate || e.info.air_date)) || e.release_date || '' }; // data do episódio (#254); nota do episódio, tratada na tela por CLSerie.notaDoEpisodio (issue #106)
          });
        });
        out.eps = seasons;
      }
      cache[key] = out;
      var keys = Object.keys(cache);
      if (keys.length > 40) delete cache[keys[0]];
      CL.set('detail', cache);
      return out;
    });
  };

  /* ---------- versão do sistema (issue #61) ---------- */
  /** Versão que está rodando. Precisa ser igual a version.json e package.json (tests/unit/versao.test.js confere). */
  CL.VERSION = '0.5.1';
  /**
   * Pergunta ao servidor qual é a versão mais nova (version.json, sem cache).
   * Para testar sem publicar nada: em localhost, ?versaoRemota=9.9.9 simula uma versão nova.
   */
  CL.checarVersao = function () {
    var teste = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? CL.q('versaoRemota') : null;
    var pronto = teste ? Promise.resolve({ versao: teste }) : fetch('version.json?ts=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); });
    return pronto.then(function (v) { return { atual: CL.VERSION, remota: v.versao, nova: window.CLRules.compararVersoes(CL.VERSION, v.versao) < 0, notas: v.notas || [] }; });
  };
  /** Limpa o que o navegador guardou e recarrega (usado por "Atualizar"). */
  CL.atualizarAgora = function () {
    var limpar = window.caches && caches.keys ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }) : Promise.resolve();
    return limpar.then(function () { location.reload(); });
  };

  /* ---------- conta (login) ---------- */
  /**
   * Qual login usar (js/firebase-config.js decide):
   *  - 'firebase': contas de verdade (padrão em todo lugar);
   *  - 'teste': contas de exemplo no navegador. Só no computador local, ligado por ?modoLogin=teste
   *    (fica lembrado; ?modoLogin=firebase desliga). Os testes automáticos usam esse modo.
   */
  (function () {
    var pedido = new URLSearchParams(location.search).get('modoLogin');
    if (pedido === 'teste') LS.setItem('cl.modoLogin', 'teste');
    if (pedido === 'firebase') LS.removeItem('cl.modoLogin');
    var FC = window.CLFirebaseConfig;
    // Ambiente do banco (#306): ?ambiente=prod|dev no localhost fica lembrado; ?ambiente=padrao volta ao normal.
    var amb = new URLSearchParams(location.search).get('ambiente');
    if (amb === 'prod' || amb === 'dev') LS.setItem('cl.ambiente', amb);
    if (amb === 'padrao') LS.removeItem('cl.ambiente');
    CL.ambiente = FC.ambienteDoHost(location.hostname, LS.getItem('cl.ambiente'));
    CL.projetoFirebase = FC.CONFIG[CL.ambiente].projectId;
    CL.modoLogin = FC.modoLogin(location.hostname, LS.getItem('cl.modoLogin'));
    CL.auth = CL.modoLogin === 'teste'
      ? new window.CLAuth.ServicoAuth({ storage: LS })
      : new window.CLAuthFirebase.ServicoAuthFirebase({ storage: LS, config: FC.atual(location.hostname, LS.getItem('cl.ambiente')) });
  })();
  /** Código do aparelho: gerado na instalação (o MAC não pode ser lido por navegador nem pelo Android atual). */
  CL.deviceId = function () {
    var d = CL.get('deviceid');
    if (!d) { d = 'ap-' + CL.uid() + CL.uid(); CL.set('deviceid', d); }
    return d;
  };
  CL.isAdmin = function () { var s = CL.auth.sessao(); return !!s && s.papel === 'admin'; };
  CL.usuario = function () { var s = CL.auth.sessao(); return s ? s.usuario : null; };
  /** Intervalo do batimento. Só em localhost os testes podem encurtar (localStorage cl.batimentoMs). */
  CL.batimentoMs = function () {
    var t = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? Number(LS.getItem('cl.batimentoMs')) : 0;
    return t >= 200 ? t : 120000; // #352: a cada 2 min (era 30 s) para gastar menos do plano grátis do banco
  };

  /**
   * Mantém o aparelho "online" (batimento a cada 2 min). Se outro aparelho entrou e tomou a tela (plano com limite de telas),
   * mostra o aviso com Login e Fechar. Se a conta foi bloqueada, volta ao login sem aviso.
   */
  CL.startHeartbeat = function () {
    if (CL._hb) return;
    CL._hb = setInterval(function () {
      if (CL.auth.batimento()) return;
      clearInterval(CL._hb); CL._hb = null;
      var motivo = CL.auth.motivoDaQueda ? CL.auth.motivoDaQueda() : 'derrubado';
      CL.auth.sair().then(function () {
        if (motivo === 'invalida') location.replace('entrar.html');
        else CL.mostrarAvisoDerrubado();
      });
    }, CL.batimentoMs());
  };

  /** Fecha o aplicativo. No app instalado (Android) sai de verdade; no navegador tenta fechar a aba e, se não deixar, esvazia a página. */
  CL.fecharApp = function () {
    var cap = window.Capacitor, app = cap && cap.Plugins && cap.Plugins.App;
    if (app && app.exitApp) return app.exitApp();
    window.close();
    setTimeout(function () { location.replace('about:blank'); }, 300); // o navegador não fecha aba que ele mesmo abriu: deixa em branco
  };

  /**
   * Aviso de aparelho derrubado (pedido do Cadu, 09/dez/2026): texto exato em CLRules.MENSAGENS, botões Login e Fechar.
   * Tapa a tela inteira e deixa o resto "inerte" (sem foco), para o controle remoto só andar entre os dois botões.
   */
  CL.mostrarAvisoDerrubado = function () {
    if (document.getElementById('aviso-derrubado')) return;
    var h = React.createElement, C = window.CinemaLivre, R = window.CLRules;
    Array.prototype.forEach.call(document.body.children, function (el) { el.inert = true; });
    var raiz = document.createElement('div');
    raiz.id = 'aviso-derrubado';
    document.body.appendChild(raiz);
    ReactDOM.createRoot(raiz).render(h('div', { className: 'aviso-derrubado', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'aviso-derrubado-msg' },
      h('div', { className: 'aviso-derrubado__caixa' },
        h('p', { id: 'aviso-derrubado-msg', className: 'aviso-derrubado__msg' }, R.MENSAGENS.derrubado),
        h('p', { className: 'aviso-derrubado__acao' }, R.MENSAGENS.derrubadoAcao),
        h('div', { className: 'btns' },
          h(C.ActionButton, { variant: 'primary', icon: 'user', onClick: function () { location.replace('entrar.html'); } }, 'Login'),
          h(C.ActionButton, { icon: 'back', onClick: CL.fecharApp }, 'Fechar')))));
    setTimeout(function () { var b = raiz.querySelector('button, [role="button"]'); if (b) b.focus(); }, 50);
  };

  /**
   * Caixa de mensagem do app (issues #283-#285, pedido do Cadu, 27/dez/2026): no lugar das caixas nativas
   * do navegador, que fogem do visual do app e não têm foco para o controle remoto.
   * Devolve uma Promise com o "valor" do botão escolhido (Esc devolve o valor de `cancelar`).
   * Deixa o resto da tela "inerte" enquanto aberta e devolve o foco a quem estava antes.
   */
  CL.caixa = function (o) {
    return new Promise(function (resolve) {
      var h = React.createElement, C = window.CinemaLivre;
      var anterior = document.activeElement, bloqueados = [];
      var raiz = document.createElement('div');
      raiz.className = 'cl-caixa-raiz';
      Array.prototype.forEach.call(document.body.children, function (el) { if (!el.inert) { el.inert = true; bloqueados.push(el); } });
      document.body.appendChild(raiz);
      var arvore = ReactDOM.createRoot(raiz);
      function fechar(valor) {
        document.removeEventListener('keydown', tecla, true);
        bloqueados.forEach(function (el) { el.inert = false; });
        arvore.unmount(); raiz.remove();
        if (anterior && anterior.focus) anterior.focus();
        resolve(valor);
      }
      function tecla(e) {
        if (e.key === 'Escape' || e.key === 'Backspace' || e.keyCode === 4) { e.preventDefault(); e.stopPropagation(); fechar(o.cancelar); }
      }
      document.addEventListener('keydown', tecla, true);
      arvore.render(h('div', { className: 'cl-caixa', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'cl-caixa-t', 'aria-describedby': 'cl-caixa-d', 'data-testid': 'caixa-mensagem' },
        h('div', { className: 'cl-caixa__corpo' },
          o.titulo && h('h2', { id: 'cl-caixa-t', className: 'cl-caixa__titulo' }, o.titulo),
          h('p', { id: 'cl-caixa-d', className: 'cl-caixa__texto' }, o.texto),
          h('div', { className: 'btns' }, o.botoes.map(function (b, i) {
            return h(C.ActionButton, { key: i, variant: b.primario ? 'primary' : 'secondary', icon: b.icone, 'data-testid': 'caixa-' + b.valor, onClick: function () { fechar(b.valor); } }, b.rotulo);
          })))));
      // foco no botão marcado como inicial (ou no primeiro), para o controle remoto já poder dar OK
      setTimeout(function () {
        var bs = raiz.querySelectorAll('button, [role="button"]'), i = Math.max(0, o.botoes.findIndex(function (b) { return b.foco; }));
        if (bs[i]) bs[i].focus();
      }, 50);
    });
  };
  /** Aviso simples com botão OK (no lugar da caixa nativa do navegador). */
  CL.avisar = function (texto, titulo) {
    return CL.caixa({ titulo: titulo || 'Aviso', texto: texto, cancelar: 'ok', botoes: [{ rotulo: 'OK', valor: 'ok', primario: true, foco: true }] });
  };
  /** Pergunta Sim/Não (no lugar da pergunta nativa do navegador). O foco começa em "Não" para ninguém apagar sem querer. */
  CL.confirmar = function (texto, titulo, rotuloSim) {
    return CL.caixa({ titulo: titulo || 'Confirmar', texto: texto, cancelar: false, botoes: [
      { rotulo: 'Não', valor: false, icone: 'back', foco: true },
      { rotulo: rotuloSim || 'Sim', valor: true, primario: true }] }).then(function (v) { return v === true; });
  };

  /** Preferências do usuário (ex.: atualizar automaticamente). */
  CL.prefGet = function (k, d) { return CL.get('u.' + (CL.usuario() || 'x') + '.pref.' + k, d); };
  CL.prefSet = function (k, v) { CL.set('u.' + (CL.usuario() || 'x') + '.pref.' + k, v); };
  /** Se o usuário marcou "Atualizar automaticamente", confere a versão (no máximo de 6 em 6 horas) e atualiza sozinho. */
  CL.autoAtualizar = function () {
    if (!CL.prefGet('autoupdate', false)) return;
    var ult = CL.get('ultimaChecagemVersao', 0);
    if (Date.now() - ult < 6 * 3600 * 1000) return;
    CL.set('ultimaChecagemVersao', Date.now());
    CL.checarVersao().then(function (r) { if (r.nova) CL.atualizarAgora(); }).catch(function () { /* sem rede: tenta depois */ });
  };

  CL.logout = function () { return CL.auth.sair().then(function () { location.href = 'entrar.html'; }); };

  /* ---------- perfis (guardados por usuário) ---------- */
  function uk(s) { return 'u.' + (CL.usuario() || 'x') + '.' + s; }
  CL.profiles = function () { return CL.get(uk('profiles'), []); };
  CL.addProfile = function (name, color, avatar) {
    var l = CL.profiles(), p = { id: CL.uid(), name: name, color: color || 'brand', avatar: avatar || '' };
    l.push(p); CL.set(uk('profiles'), l); return p;
  };
  CL.updateProfile = function (id, name, color, avatar) {
    CL.set(uk('profiles'), CL.profiles().map(function (p) { return p.id === id ? { id: id, name: name, color: color, avatar: avatar || '' } : p; }));
  };
  CL.removeProfile = function (id) {
    CL.set(uk('profiles'), CL.profiles().filter(function (p) { return p.id !== id; }));
    CL.del('p.' + id + '.fav'); CL.del('p.' + id + '.hist');
    if (CL.activeId() === id) CL.del(uk('active'));
  };
  CL.activeId = function () { return CL.get(uk('active')); };
  CL.setActive = function (id) { CL.set(uk('active'), id); };
  CL.profile = function () {
    var id = CL.activeId(); return CL.profiles().filter(function (p) { return p.id === id; })[0] || null;
  };

  /* favoritos e histórico são do perfil ativo */
  function pk(s) { var p = CL.profile(); return 'p.' + (p ? p.id : 'x') + '.' + s; }
  /* Nota e data sobre os banners de filmes, séries e episódios: opção do perfil, ligadas de início.
     Desligada, o <html> ganha data-nota="off" / data-data="off" e o CSS esconde de todos os banners de uma vez (nada a mudar em cada tela).
     Para a tela de Configurações: CL.preferenciaDados() → { nota, data }; CL.setPreferenciaDados({ nota, data }). */
  CL.preferenciaDados = function () { return CLBanner.normalizarPreferencia(CL.get(pk('dados'), null), CL.get(pk('notaCapas'), true)); };
  CL.setPreferenciaDados = function (v) { CL.set(pk('dados'), CLBanner.normalizarPreferencia(v)); CL.aplicarNotaNasCapas(); };
  CL.aplicarNotaNasCapas = function () {
    var a = CLBanner.atributosDoHtml(CL.preferenciaDados());
    Object.keys(a).forEach(function (k) { if (a[k] == null) document.documentElement.removeAttribute(k); else document.documentElement.setAttribute(k, a[k]); });
  };
  /* "Nota nas capas" (#191), mantida: liga/desliga só a nota */
  CL.notaNasCapas = function () { return CL.preferenciaDados().nota; };
  CL.setNotaNasCapas = function (v) { var p = CL.preferenciaDados(); p.nota = !!v; CL.setPreferenciaDados(p); };
  /* CATEGORIAS QUE APARECEM (#258): ocultas por usuário, guardadas em CL.prefGet('categoriasOcultas'). Regras em js/exibicao.js. */
  CL.exibicao = {
    estado: function () { return window.CLExibicao.normalizar(CL.prefGet('categoriasOcultas', null)); },
    salvar: function (e) { CL.prefSet('categoriasOcultas', e); },
    /** ctx sem os itens das categorias ocultas (somem também de Todos). */
    semOcultos: function (tipo, ctx, montarMenu, itensDoMenu) { return window.CLExibicao.semOcultos(CL.exibicao.estado(), tipo, ctx, montarMenu, itensDoMenu, window.CLBloqueio); },
    filtrar: function (tipo, menu) { return window.CLExibicao.filtrarMenu(CL.exibicao.estado(), tipo, menu, window.CLBloqueio); }
  };
  /* texto da data sobre o banner (DD/MM/AAAA; sem data completa, o ano) */
  CL.dataBanner = function (x) { return CLBanner.dataDoBanner(x); };
  CL.favs = function () { return CL.get(pk('fav'), []); };
  CL.setFavs = function (f) { CL.set(pk('fav'), f); };
  CL.isFav = function (t, id) { return CL.favs().indexOf(t + ':' + id) >= 0; };
  CL.toggleFav = function (t, id) {
    var f = CL.favs(), k = t + ':' + id, i = f.indexOf(k);
    if (i >= 0) f.splice(i, 1); else f.push(k);
    CL.set(pk('fav'), f); return i < 0;
  };
  /* Minha nota (botão "Dar nota" do detalhe, 1 a 10 estrelas): de cada perfil, chave "movie:ID" / "series:ID" */
  CL.minhaNota = function (t, id) { return CL.get(pk('notas'), {})[t + ':' + id] || 0; };
  /** Ids dos títulos de um tipo ('movie' | 'series') a que o perfil deu nota — alimenta "Minhas notas" (#207). */
  CL.idsComNota = function (t) {
    return Object.keys(CL.get(pk('notas'), {})).filter(function (k) { return k.indexOf(t + ':') === 0; }).map(function (k) { return k.slice(t.length + 1); });
  };
  /* Fichas do TMDB guardadas neste aparelho (#208): quando o detalhe de um título recebe os dados do TMDB, país,
     classificação, duração e idioma ficam aqui e alimentam os filtros da listagem. Vale para todos os perfis (é dado do título, não da pessoa). */
  CL.guardarFichaTmdb = function (t, id, d) {
    if (!d || d.semDados) return;
    var m = CL.get('tmdbfichas', {});
    m[t + ':' + id] = { pais: d.pais || [], classificacao: d.classificacao || '', duracao: d.duracao || 0, idioma: d.idioma || '' };
    CL.set('tmdbfichas', m);
    guardarDadosTmdb(t, id, d);
  };
  /* Dados completos do TMDB guardados neste aparelho (#340): na segunda vez que a pessoa abre o título, sinopse, elenco
     com personagem, gêneros e fundo aparecem na hora, sem esperar o servidor. Vale 7 dias; guarda só os 30 últimos. */
  var VALE_TMDB_MS = 7 * 24 * 3600 * 1000, MAX_TMDB = 30;
  /* Faixas de áudio e legenda que o player enxergou ao abrir o título (31/dez/2026): são as únicas informações de idioma
     CONFIRMADAS, porque o provedor não informa isso por título. Guardadas no aparelho; só os 200 últimos títulos. */
  CL.faixasVistas = function (t, id) { return CL.get('faixasvistas', {})[t + ':' + id] || null; };
  CL.guardarFaixasVistas = function (t, id, faixas) {
    if (!id || !faixas || !((faixas.audio || []).length || (faixas.legenda || []).length)) return;
    var m = CL.get('faixasvistas', {}), k = t + ':' + id;
    delete m[k]; m[k] = { audio: faixas.audio || [], legenda: faixas.legenda || [] }; // apaga e põe de novo: o mais recente fica por último
    Object.keys(m).slice(0, Math.max(0, Object.keys(m).length - 200)).forEach(function (x) { delete m[x]; });
    CL.set('faixasvistas', m);
  };
  CL.dadosTmdbGuardados = function (t, id) {
    var r = CL.get('tmdbcompleto', {})[t + ':' + id];
    return r && r.d && Date.now() - r.em < VALE_TMDB_MS ? r.d : null;
  };
  function guardarDadosTmdb(t, id, d) {
    var m = CL.get('tmdbcompleto', {});
    m[t + ':' + id] = { d: d, em: Date.now() };
    Object.keys(m).sort(function (a, b) { return m[b].em - m[a].em; }).slice(MAX_TMDB).forEach(function (k) { delete m[k]; });
    CL.set('tmdbcompleto', m);
  }
  /* PREENCHER O FILTRO PAÍS (e Idioma) DO CATÁLOGO INTEIRO: o provedor não manda país, e a ficha do TMDB só era guardada
     quando alguém abria o título (por isso o combo mostrava quase nada). Agora, com a listagem aberta, pede ao servidor
     lotes de 24 títulos sem ficha, um lote por vez e devagar, e guarda aqui. Título que o TMDB não acha fica marcado (semFicha)
     para não perguntar de novo. Para sozinho ao fechar a tela, sem servidor/token ou quando já está tudo preenchido. */
  var MAX_FICHAS = 20000; // trava de segurança: o armazenamento do navegador é limitado
  CL.guardarFichasEmLote = function (t, mapa) {
    var m = CL.get('tmdbfichas', {});
    Object.keys(mapa).forEach(function (id) {
      var n = mapa[id], a = m[t + ':' + id] || {};
      m[t + ':' + id] = { pais: a.pais && a.pais.length ? a.pais : (n.pais || []), classificacao: a.classificacao || '', duracao: a.duracao || n.duracao || 0, idioma: a.idioma || n.idioma || '', semFicha: n.semFicha ? 1 : undefined };
    });
    CL.set('tmdbfichas', m);
  };
  CL.completarPaises = function (t, itens, aoAtualizar) {
    if (CL._paisesRodando || !CL.auth || !CL.auth.tmdbPaises || !window.CLCatalogo) return;
    CL._paisesRodando = true;
    var tipo = t === 'series' ? 'serie' : 'filme', falhas = 0;
    (function proximo() {
      var fichas = CL.fichasTmdb(t), total = Object.keys(fichas).length;
      var lote = total >= MAX_FICHAS ? [] : window.CLCatalogo.proximoLote(itens, fichas, 24);
      if (!lote.length || falhas >= 3) { CL._paisesRodando = false; if (aoAtualizar) aoAtualizar(true); return; }
      CL.auth.tmdbPaises(tipo, lote).then(function (r) {
        if (!r) { CL._paisesRodando = false; if (aoAtualizar) aoAtualizar(true); return; } // sem servidor/login: para
        if (Object.keys(r).length) { falhas = 0; CL.guardarFichasEmLote(t, r); } else falhas++; // lote em que o TMDB falhou: tenta de novo, até 3 vezes
        if (aoAtualizar) aoAtualizar();
        setTimeout(proximo, 1500);
      }).catch(function () { CL._paisesRodando = false; });
    })();
  };
  /** Fichas de um tipo ('movie' | 'series') como { id: ficha }. */
  CL.fichasTmdb = function (t) {
    var m = CL.get('tmdbfichas', {}), out = {};
    Object.keys(m).forEach(function (k) { if (k.indexOf(t + ':') === 0) out[k.slice(t.length + 1)] = m[k]; });
    return out;
  };
  CL.darNota = function (t, id, n) {
    var m = CL.get(pk('notas'), {});
    if (n) m[t + ':' + id] = n; else delete m[t + ':' + id];
    CL.set(pk('notas'), m);
  };
  CL.history = function () {
    var h = CL.get(pk('hist'), {});
    return Object.keys(h).map(function (k) { return h[k]; }).sort(function (a, b) { return b.at - a.at; });
  };
  /* e: {key, t, id, title, p, pos, dur, ep:{s,n}} */
  CL.saveProgress = function (e) {
    var h = CL.get(pk('hist'), {});
    e.at = Date.now(); h[e.key] = e;
    var keys = Object.keys(h);
    if (keys.length > 60) {
      keys.sort(function (a, b) { return h[a].at - h[b].at; });
      keys.slice(0, keys.length - 60).forEach(function (k) { delete h[k]; });
    }
    CL.set(pk('hist'), h);
  };
  /** Configurações › Limpar histórico (#413): apaga o Continuar assistindo do perfil e o último canal. Minha Lista e notas ficam. */
  CL.limparHistorico = function () {
    var p = CL.profile();
    window.CLConfigRegras.chavesDoHistorico(p ? p.id : 'x').forEach(function (k) { CL.del(k.replace(/^cl\./, '')); });
  };
  /** Sobre e suporte (#414): o player grava aqui o que está vendo (nome, tipo, resolução, travamentos). Nunca o endereço. */
  CL.registrarVideo = function (v) { CL.set('ultimoVideo', { nome: v.nome, tipo: v.tipo, quando: Date.now(), resolucao: v.resolucao || '', travamentos: v.travamentos || 0 }); };
  CL.ultimoVideo = function () { return CL.get('ultimoVideo', null); };
  CL.progressOf = function (key) {
    var e = CL.get(pk('hist'), {})[key];
    return e && e.dur ? Math.min(100, Math.round((e.pos / e.dur) * 100)) : 0;
  };

  /* ---------- continuar assistindo, qualidade e teclado (issue #119; regras em js/regras-assistir.js) ---------- */
  /** { id: % } dos filmes ou séries do perfil: a barrinha embaixo de cada capa. */
  CL.mapaDeProgresso = function (tipo) { return window.CLAssistir.mapaDeProgresso(CL.history(), tipo); };
  /** Progresso de um título ({ pct, pos, dur, key, ep } ou null). Série: o do último episódio assistido. */
  CL.progressoDoTitulo = function (tipo, id) { return window.CLAssistir.progressoDoTitulo(CL.history(), tipo, id); };
  /** Configurações › Qualidade da imagem (por usuário): 'auto' | '4K' | 'FHD' | 'HD' | 'SD'. */
  CL.qualidadePreferida = function () { return CL.prefGet('qualidade', 'auto'); };
  /**
   * Este aparelho é TV? Decide se o teclado na tela aparece na busca.
   * Configurações › Teclado na tela (guardado no aparelho) vence a detecção automática.
   */
  CL.aparelhoEhTv = function () {
    var semPonteiro = false;
    try { semPonteiro = window.matchMedia('(any-pointer: none)').matches; } catch (e) { /* navegador antigo: decide pelo nome */ }
    return window.CLAssistir.ehTv({ ua: navigator.userAgent, semPonteiro: semPonteiro, preferencia: CL.get('aparelho.teclado', 'auto') });
  };
  /** De qual categoria o canal foi assistido (para a lista de canais voltar no mesmo grupo). */
  CL.lembrarOrigemDoCanal = function (idCanal, cat) { CL.set('tv.origem', { canal: idCanal, cat: cat }); };
  CL.origemDoCanal = function () { return CL.get('tv.origem', null); };

  /* ---------- páginas ---------- */
  CL.q = function (k) { return new URLSearchParams(location.search).get(k); };
  CL.go = function (page) { location.href = page; };
  /**
   * Dados pessoais só no aparelho (#351): pede ao navegador para NÃO apagar o armazenamento sozinho quando faltar espaço.
   * Sem suporte ou sem permissão: segue em silêncio (o backup em Configurações › Dados deste aparelho cobre esse caso).
   * O resultado fica em CL.dadosProtegidos (true/false/null = ainda não sabe).
   */
  CL.dadosProtegidos = null;
  CL.protegerDados = function () {
    var sg = navigator.storage;
    if (!sg || !sg.persist) return;
    sg.persisted().then(function (ja) { return ja || sg.persist(); }).then(function (ok) { CL.dadosProtegidos = !!ok; }).catch(function () { CL.dadosProtegidos = false; });
  };
  /**
   * Protege a página: exige login, lista carregada e (opcionalmente) perfil escolhido.
   * A conferência de verdade é do servidor; aqui é só para levar a pessoa ao lugar certo.
   */
  CL.guard = function (needProfile) {
    if (!CL.auth.sessao()) { location.replace('entrar.html'); return false; }
    if (!CL.hasList()) { location.replace(CL.podeConfigurarLista() ? 'lista.html' : 'entrar.html'); return false; }
    if (needProfile && !CL.profile()) { location.replace('perfis.html'); return false; }
    CL.startHeartbeat();
    CL.protegerDados();
    CL.autoAtualizar();
    CL.conferirListaPublicada();
    CL.atualizarGratisDoAdmin(); // conteúdo grátis que o administrador cadastrou para todos (guardado à parte)
    CL.vigiarLembretes();
    return true;
  };
  /**
   * Responsividade: escolhe o regime da tela (tv | tablet | phone, ver CLRules.regimeDeTela),
   * marca em <html data-layout="..."> (o CSS usa isso) e, só na TV, amplia o desenho de 1280 px.
   */
  /**
   * Largura da tela que vale para o layout. Usa duas fontes e, se discordarem (aconteceu no simulador de
   * celular do Chrome: a página ficou presa no modo TV), vale a do CSS (matchMedia), que é a mesma que
   * os @media do app.css usam. Assim o JavaScript nunca contradiz o CSS (issue #442).
   */
  CL.larguraDaTela = function () {
    var w = window.innerWidth;
    try {
      var larga = window.matchMedia('(min-width: 1000px)').matches;
      if (larga && w < 1000) w = 1000;
      if (!larga && w >= 1000) w = 999;
    } catch (e) { /* navegador antigo sem matchMedia: fica com innerWidth */ }
    return w;
  };
  /**
   * Responsividade: escolhe o regime da tela (tv | tablet | phone, ver CLRules.regimeDeTela),
   * marca em <html data-layout="..."> (o CSS usa isso) e, só na TV, amplia o desenho de 1280 px.
   */
  CL.layout = function () {
    var R = window.CLRules, w = CL.larguraDaTela(), hgt = window.innerHeight;
    var regime = R.regimeDeTela(w, hgt), z = regime === 'tv' ? R.fatorDeZoom(w) : 1;
    var antes = document.documentElement.getAttribute('data-layout');
    document.documentElement.setAttribute('data-layout', regime);
    document.documentElement.style.setProperty('--z', z);
    var els = document.querySelectorAll('.page');
    for (var i = 0; i < els.length; i++) {
      els[i].style.zoom = regime === 'tv' ? z : '';
      els[i].style.minHeight = (hgt / z) + 'px';
    }
    if (antes !== regime) window.dispatchEvent(new Event('cl-layout'));
  };
  CL.fit = CL.layout;
  CL.layout();
  /* Reavalia em TODO jeito de a tela mudar de tamanho: janela, girar o aparelho, simulador de celular do
     navegador (que nem sempre manda "resize") e zoom/barra do navegador (#442). Não ouvimos pageshow/visibilitychange:
     refazer o layout a cada troca de aba deixava os testes de Esportes intermitentes (o card do jogo sumia). */
  window.addEventListener('resize', CL.layout);
  window.addEventListener('orientationchange', CL.layout);
  document.addEventListener('DOMContentLoaded', CL.layout);
  window.addEventListener('load', CL.layout);
  try { if (window.visualViewport) window.visualViewport.addEventListener('resize', CL.layout); } catch (e) { /* sem visualViewport */ }
  try {
    if (window.ResizeObserver) {
      var larguraVista = 0; // só reage quando a LARGURA muda (o conteúdo crescer para baixo não interessa)
      new ResizeObserver(function (e) {
        var w = e[0].contentRect.width;
        if (w !== larguraVista) { larguraVista = w; CL.layout(); }
      }).observe(document.documentElement);
    }
  } catch (e) { /* sem ResizeObserver: os outros avisos bastam */ }
  ['(min-width: 1000px)', '(min-width: 600px)'].forEach(function (q) {
    try {
      var m = window.matchMedia(q);
      if (m.addEventListener) m.addEventListener('change', CL.layout); else if (m.addListener) m.addListener(CL.layout);
    } catch (e) { /* sem matchMedia */ }
  });

  CL.greeting = function () {
    var h = new Date().getHours();
    return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  };
  CL.fmtDate = function (ts) {
    return ts ? new Date(ts * 1000).toLocaleDateString('pt-BR') : '';
  };
  /* Aviso de vencimento da lista do provedor, só para o administrador (issue #112); null = nada a avisar. */
  CL.avisoDaLista = function () {
    var m = CL.meta();
    if (!CL.podeConfigurarLista() || !m || m.kind !== 'xtream') return null;
    return window.CLRules.avisoDeVencimento(m.exp, Date.now());
  };
  /**
   * Pergunta ao painel do provedor se a assinatura da lista ainda vale (usado pelo player quando o canal
   * vira o vídeo "Your service has expired" ou o provedor recusa o vídeo). Grava a situação nova em meta,
   * para o aviso de vencimento da Home/Contas ficar certo. Devolve { situacao, exp } (ver CLRules.situacaoDaConta).
   * Lista que não é do painel Xtream (link/arquivo M3U): não há a quem perguntar, fica 'desconhecida'.
   */
  CL.situacaoDaLista = function () {
    var m = CL.meta(), R = window.CLRules;
    if (!m || m.kind !== 'xtream') return Promise.resolve({ situacao: 'desconhecida', exp: 0 });
    return CL.testarXtream(m.servers || m.server, m.user, m.pass).then(function (r) {
      var atual = CL.meta();
      if (atual && atual.user === m.user) { atual.status = r.status; atual.exp = r.exp; CL.set('meta', atual); }
      return { situacao: R.situacaoDaConta(r, Date.now()), exp: r.exp };
    }, function (e) {
      var credenciais = /Usuário ou senha incorretos/.test((e && e.message) || '');
      if (!credenciais) console.warn('Não consegui consultar a situação da lista:', e); // sem resposta: o player segue com a mensagem que já tinha
      return { situacao: R.situacaoDaConta({ erro: credenciais ? 'credenciais' : 'rede' }, Date.now()), exp: m.exp || 0 };
    });
  };
  CL.num = function (n) { return Number(n || 0).toLocaleString('pt-BR'); };

  /* ---------- seta Voltar no topo esquerdo + tecla Voltar do controle ----------
   * Pedido do Cadu (12/dez/2026): em todas as telas, uma seta no topo esquerdo volta para a tela anterior.
   * Um lugar só decide o destino (CLRules.destinoDoVoltar): a seta e a tecla Voltar/Esc fazem a MESMA coisa.
   * A seta é colocada aqui pelo app (não em cada tela), então toda tela nova já nasce com ela.
   * Player e trailer têm o próprio "‹ Voltar" no topo esquerdo (body.player) e cuidam da própria tecla.
   */
  CL.paginaAtual = function () { return location.pathname.split('/').pop() || 'index.html'; };
  CL.destinoDoVoltar = function (semAnterior) {
    var R = window.CLRules, q = new URLSearchParams(location.search);
    return R.destinoDoVoltar(CL.paginaAtual(), {
      anterior: semAnterior ? '' : R.paginaDoEndereco(document.referrer, location.origin),
      temPerfil: !!CL.profile(), temLista: CL.hasList(), tipo: q.get('t')
    });
  };
  /** Volta para a tela anterior. Devolve false quando não há para onde voltar (Home, Entrar). */
  CL.voltar = function () {
    var d = CL.destinoDoVoltar();
    // veio de outra tela mas o histórico desta aba está vazio (aberta em aba nova): usa a tela mãe
    if (d && d.acao === 'historico' && history.length < 2) d = CL.destinoDoVoltar(true);
    if (!d) return false;
    if (d.acao === 'historico') history.back(); else location.href = d.url;
    return true;
  };
  function ehTelaDePlayer() { return document.body && document.body.classList.contains('player'); }
  /* ---------- barra padrão do topo (issues #171 e #172, pedido do Cadu em 16/dez/2026) ----------
   * Em todas as telas de dentro do app: à esquerda Voltar, Início, TV ao Vivo, Filmes e Séries (sem repetir o que
   * leva ao mesmo lugar do Voltar nem à tela atual: CLRules.botoesDaBarra decide); no centro o título da tela;
   * à direita a hora, a data e o botão Perfil, que abre o menu Perfil / Configurações / Sair.
   * Colocada aqui pelo app (não em cada tela): tela nova já nasce com ela.
   */
  function BarraPadrao() {
    var R = window.CLRules, C = window.CinemaLivre, h = React.createElement, pagina = CL.paginaAtual();
    var q = new URLSearchParams(location.search);
    var ctx = { temPerfil: !!CL.profile(), temLista: CL.hasList(), anterior: R.paginaDoEndereco(document.referrer, location.origin), tipo: q.get('t') };
    var ag = React.useState(Date.now()), agora = ag[0], setAgora = ag[1];
    var mn = React.useState(false), menuAberto = mn[0], setMenu = mn[1];
    React.useEffect(function () { var i = setInterval(function () { setAgora(Date.now()); }, 15000); return function () { clearInterval(i); }; }, []);
    React.useEffect(function () {
      if (!menuAberto) return undefined;
      function fora(e) { if (!e.target.closest || !e.target.closest('.cl-perfil')) setMenu(false); }
      function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); setMenu(false); var b = document.querySelector('.cl-perfil__botao'); if (b) b.focus(); } }
      document.addEventListener('click', fora); document.addEventListener('keydown', esc, true);
      return function () { document.removeEventListener('click', fora); document.removeEventListener('keydown', esc, true); };
    }, [menuAberto]);
    var botoes = R.botoesDaBarra(pagina, ctx);
    var titulo = R.TITULO_DA_TELA[pagina] || '';
    var data = new Date(agora);
    var hora = ('0' + data.getHours()).slice(-2) + ':' + ('0' + data.getMinutes()).slice(-2);
    var dataTxt = data.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    var prof = CL.profile(), demo = !!CL.meta() && CL.meta().kind === 'demo';
    // Botão da página atual: sempre o mesmo destaque (#182) e avisa o leitor de tela com aria-current
    function botao(b) {
      if (b.id === 'voltar') return h('span', { key: b.id, className: 'cl-voltar' }, h(C.BackButton, { onClick: CL.voltar }));
      if (b.id === 'inicio') return h('span', { key: b.id, className: 'cl-inicio' + (b.grande ? ' cl-inicio--grande' : '') },
        h(C.HomeButton, { className: (b.grande ? 'cl-home--grande ' : '') + (b.atual ? 'is-atual' : ''), atual: b.atual, onClick: function () { location.href = b.url; } }));
      return h('button', { key: b.id, type: 'button', className: 'cl-barra__secao' + (b.atual ? ' is-atual' : ''), 'aria-label': b.rotulo, 'aria-current': b.atual ? 'page' : undefined,
        onClick: function () { if (!b.atual) location.href = b.url; } },
        h(C.Icon, { name: b.icone, size: 18 }), h('span', null, b.rotulo));
    }
    var itens = R.itensDoMenuPerfil(pagina);
    return h('div', { className: 'cl-barra__miolo' },
      h('div', { className: 'cl-barra__esq' }, botoes.map(botao)),
      h('div', { className: 'cl-barra__titulo', 'aria-hidden': 'true' }, titulo),
      h('div', { className: 'cl-barra__dir' }, !ctx.temPerfil ? null : [
        // Nome do site e saudação num só lugar, em todas as telas (#180): o bloco antigo da Home foi extinto
        h('div', { key: 'marca', className: 'cl-barra__marca', 'aria-label': 'CineHomeTV' },
          h('span', { className: 'brand-mark' }, 'CineHome', h('b', null, 'TV')),
          h('small', { className: 'cl-barra__saudacao' }, CL.greeting() + ', ' + (prof ? prof.name : '') + ' · ' + dataTxt + ' · ' + hora)),
        demo && h('span', { key: 'demo', className: 'badge-demo' }, 'Demonstração'),
        h('div', { key: 'perfil', className: 'cl-perfil' },
          h('button', { type: 'button', className: 'cl-barra__secao cl-perfil__botao', 'aria-label': 'Perfil', 'aria-haspopup': 'menu', 'aria-expanded': menuAberto, onClick: function () { setMenu(!menuAberto); } },
            h(C.Icon, { name: 'user', size: 18 }), h('span', null, 'Perfil')),
          menuAberto && h('div', { className: 'cl-perfil__menu', role: 'menu' }, itens.map(function (i) {
            return h('button', { key: i.id, type: 'button', role: 'menuitem', className: 'cl-perfil__item', autoFocus: i === itens[0],
              onClick: function () { setMenu(false); if (i.id === 'sair') CL.logout(); else location.href = i.url; } },
              h(C.Icon, { name: i.icone, size: 20 }), h('span', null, i.rotulo)); // ícone ao lado do texto (#179)
          })))]));
  }
  /* ---------- menu lateral (issues #241 a #246 e #253 a #255, pedido do Cadu em 27/dez/2026) ----------
   * Nas telas TV ao Vivo, Filmes, Séries, filme/série e ator NÃO existe barra no topo: a coluna à esquerda ocupa a altura toda.
   * Fechada mostra só ícones; ao apontar o mouse ou focar com a seta/controle ela abre POR CIMA da página (o conteúdo não se mexe).
   * De cima para baixo: nome do site e data, [Voltar quando não leva ao Início], Início, espaço, TV ao Vivo/Filmes/Séries (mais
   * centralizados), espaço, Perfil/Configurações/Sair no rodapé. Só o ícone da seção atual fica azul. Sair pede confirmação.
   */
  /** Ícone de um item do menu (coluna lateral e barra da Home usam o mesmo): arte da imagem do Cadu ou ícone padrão do app. */
  function iconeDoMenu(i, azul) {
    var h = React.createElement, C = window.CinemaLivre;
    if (i.arte) return h('img', { className: 'cl-menu__arte', src: 'assets/menu/' + i.arte + (azul ? '-on' : '-off') + '.png', alt: '', draggable: false });
    // TV ao Vivo e Voltar não têm arte própria na imagem do Cadu: usam o ícone padrão do app, na mesma cor de estado
    return h('span', { className: 'cl-menu__arte cl-menu__arte--svg' + (azul ? ' is-azul' : '') + (i.colorido ? ' cl-menu__arte--kids' : '') }, h(C.Icon, { name: i.icone, size: 30 }));
  }
  /** Alerta "Deseja sair?" (#245), o mesmo na coluna lateral e na barra da Home. `aoCancelar` fecha o alerta. */
  function AlertaDeSair(props) {
    var h = React.createElement;
    React.useEffect(function () {
      // Esc fecha só o alerta (o Voltar do controle não pode sair da tela por baixo dele)
      function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); props.aoCancelar(); } }
      document.addEventListener('keydown', esc, true);
      return function () { document.removeEventListener('keydown', esc, true); };
    }, []);
    return h('div', { className: 'cl-menu__veu', onClick: props.aoCancelar },
      h('div', { className: 'cl-menu__alerta', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'cl-menu-alerta-t', onClick: function (e) { e.stopPropagation(); } },
        h('div', { className: 'cl-menu__alerta-icone' }, iconeDoMenu({ arte: 'sair' }, true)),
        h('h2', { id: 'cl-menu-alerta-t' }, 'Deseja sair?'),
        h('p', null, 'Você vai precisar entrar de novo com usuário e senha.'),
        h('div', { className: 'cl-menu__alerta-botoes' },
          h('button', { type: 'button', className: 'cl-menu__nao', autoFocus: true, onClick: props.aoCancelar }, 'Não'),
          h('button', { type: 'button', className: 'cl-menu__sim', id: 'cl-menu-sair-sim', onClick: function () { CL.logout(); } }, 'Sim, sair'))));
  }
  /**
   * Barra de cima da Home (pedido do Cadu, 27/dez/2026): só a Home não tem a coluna lateral; no lugar dela fica esta barra
   * com os MESMOS ícones da coluna (Início, TV ao Vivo, Filmes, Séries à esquerda; Perfil, Configurações e Sair à direita).
   */
  function BarraDaHome() {
    var R = window.CLRules, h = React.createElement;
    var cf = React.useState(false), confirmando = cf[0], setConfirmando = cf[1];
    var rl = React.useState(Date.now()), agora = rl[0], setAgora = rl[1];
    var itens = R.itensDoMenuLateral('home.html', {});
    var prof = CL.profile(); // Home sem selo "Demonstração" (#338): o topo fica só com logo, saudação e os ícones
    React.useEffect(function () { var i = setInterval(function () { setAgora(Date.now()); }, 15000); return function () { clearInterval(i); }; }, []);
    function fecharAlerta() { setConfirmando(false); var b = document.querySelector('#cl-menu-sair'); if (b) b.focus(); }
    function item(i) {
      var azul = i.atual || (i.id === 'sair' && confirmando);
      return h('button', { key: i.id, id: 'cl-menu-' + i.id, type: 'button', className: 'cl-menu__item cl-barra-home__item' + (i.colorido ? ' cl-menu__item--kids' : '') + (azul ? ' is-atual' : ''),
        'aria-label': i.rotulo, 'aria-current': i.atual ? 'page' : undefined, 'data-menu': i.id,
        onClick: function () { if (i.id === 'sair') setConfirmando(true); else if (!i.atual) location.href = i.url; } },
        iconeDoMenu(i, azul), h('span', { className: 'cl-menu__rotulo cl-barra-home__rotulo' }, i.rotulo));
    }
    function grupo(ids) { return itens.filter(function (i) { return ids.indexOf(i.id) >= 0; }).map(item); }
    var data = new Date(agora);
    var hora = ('0' + data.getHours()).slice(-2) + ':' + ('0' + data.getMinutes()).slice(-2);
    var dataTxt = data.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    return h(React.Fragment, null,
      h('div', { className: 'cl-barra__miolo cl-barra-home' },
        h('div', { className: 'cl-barra__marca cl-barra-home__marca', 'aria-label': 'CineHomeTV' },
          h('span', { className: 'brand-mark' }, 'CineHome', h('b', null, 'TV')),
          h('small', { className: 'cl-barra__saudacao' }, CL.greeting() + ', ' + (prof ? prof.name : '') + ' · ' + dataTxt + ' · ' + hora)),
        h('div', { className: 'cl-barra-home__grupo cl-barra-home__grupo--dir' }, grupo(['perfil', 'configuracoes', 'sair']))),
      confirmando && h(AlertaDeSair, { aoCancelar: fecharAlerta }));
  }
  function MenuLateral() {
    var R = window.CLRules, C = window.CinemaLivre, h = React.createElement, pagina = CL.paginaAtual();
    var ab = React.useState(R.menuComecaAberto(pagina)), aberto = ab[0], setAberto = ab[1]; // Home: já abre aberta
    var cf = React.useState(false), confirmando = cf[0], setConfirmando = cf[1];
    var rl = React.useState(Date.now()), agora = rl[0], setAgora = rl[1];
    var q = new URLSearchParams(location.search);
    var itens = R.itensDoMenuLateral(pagina, { tipo: q.get('t') });
    var volta = CL.destinoDoVoltar();
    // O Voltar só entra na coluna quando leva a outro lugar que não o Início (regra do Cadu: nunca repetir botão que leva ao mesmo lugar)
    var mostraVoltar = !!volta && !(volta.acao === 'ir' && volta.url === 'home.html');
    var demo = !!CL.meta() && CL.meta().kind === 'demo';
    React.useEffect(function () { var i = setInterval(function () { setAgora(Date.now()); }, 15000); return function () { clearInterval(i); }; }, []);
    // Home: a coluna nasce aberta e fecha no PRIMEIRO clique em qualquer lugar; depois só abre ao apontar/focar (31/dez/2026)
    React.useEffect(function () {
      if (!R.menuComecaAberto(pagina)) return;
      function fechar() { setAberto(false); document.removeEventListener('click', fechar, true); }
      document.addEventListener('click', fechar, true);
      return function () { document.removeEventListener('click', fechar, true); };
    }, []);
    // Enquanto aberta no início, a Home reserva o espaço da coluna aberta para ela não cobrir o banner
    React.useEffect(function () { document.body.classList.toggle('cl-menu-aberto-inicio', aberto && R.menuComecaAberto(pagina)); }, [aberto]);
    var icone = iconeDoMenu;
    function fecharAlerta() { setConfirmando(false); var b = document.querySelector('#cl-menu-sair'); if (b) b.focus(); }
    function item(i) {
      var azul = i.atual || (i.id === 'sair' && confirmando);
      return h('button', { key: i.id, id: 'cl-menu-' + i.id, type: 'button', className: 'cl-menu__item' + (i.colorido ? ' cl-menu__item--kids' : '') + (azul ? ' is-atual' : ''),
        'aria-label': i.rotulo, 'aria-current': i.atual ? 'page' : undefined, 'data-menu': i.id,
        onClick: function () { if (i.id === 'sair') setConfirmando(true); else if (i.id === 'voltar') CL.voltar(); else if (!i.atual) location.href = i.url; } },
        icone(i, azul), h('span', { className: 'cl-menu__rotulo' }, i.rotulo));
    }
    function grupo(ids, extra) {
      return itens.filter(function (i) { return ids.indexOf(i.id) >= 0; }).map(item);
    }
    var data = new Date(agora);
    var hora = ('0' + data.getHours()).slice(-2) + ':' + ('0' + data.getMinutes()).slice(-2);
    var dataTxt = data.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    var dataCurta = data.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
    return h(React.Fragment, null,
      h('nav', { className: 'cl-menu' + (aberto ? ' is-aberto' : ''), 'aria-label': 'Menu principal',
        onMouseEnter: function () { setAberto(true); }, onMouseLeave: function () { setAberto(false); },
        onFocus: function () { setAberto(true); },
        onBlur: function (e) { if (!e.relatedTarget || !e.currentTarget.contains(e.relatedTarget)) setAberto(false); } },
        h('div', { className: 'cl-menu__marca', 'aria-label': 'CineHomeTV' },
          // fechada: logo minimalista no lugar do espaço em branco; aberta: some e entra o logo completo
          h('span', { className: 'brand-mark cl-menu__mini', 'aria-hidden': 'true' }, 'C', h('b', null, 'H')),
          h('span', { className: 'brand-mark cl-menu__logo' }, 'CineHome', h('b', null, 'TV')),
          h('small', { className: 'cl-menu__data' }, dataCurta + ' · ' + hora), // curta ('qui., 31 de dez.') para caber numa linha sem cortar
          demo && h('span', { className: 'badge-demo' }, 'Demonstração')),
        h('div', { className: 'cl-menu__grupo cl-menu__grupo--topo' },
          mostraVoltar && item({ id: 'voltar', rotulo: 'Voltar', icone: 'back' }), grupo(['inicio'])),
        h('div', { className: 'cl-menu__grupo cl-menu__grupo--secoes' }, grupo(['tv', 'filmes', 'series', 'kids', 'esportes'])),
        h('div', { className: 'cl-menu__grupo cl-menu__grupo--rodape' }, grupo(['perfil', 'configuracoes', 'sair']))),
      confirmando && h(AlertaDeSair, { aoCancelar: fecharAlerta }));
  }
  function colocarMenuLateral() {
    if (ehTelaDePlayer() || document.querySelector('.cl-menu') || !window.React || !window.ReactDOM) return;
    if (!window.CLRules.mostraMenuLateral(CL.paginaAtual(), { temPerfil: !!CL.profile() })) return;
    var caixa = document.createElement('div');
    caixa.className = 'cl-menu-raiz';
    document.body.appendChild(caixa);
    document.body.classList.add('cl-com-menu');
    ReactDOM.createRoot(caixa).render(React.createElement(MenuLateral));
  }
  function colocarBarra() {
    if (ehTelaDePlayer() || document.querySelector('.cl-barra') || !window.React || !window.ReactDOM) return;
    if (window.CLRules.mostraMenuLateral(CL.paginaAtual(), { temPerfil: !!CL.profile() })) { colocarMenuLateral(); return; } // sem barra no topo (#253)
    if (!window.CLRules.mostraBarra(CL.paginaAtual(), { temPerfil: !!CL.profile(), temLista: CL.hasList(), anterior: '' })) return;
    var daHome = false; // a Home usa a coluna lateral (31/dez/2026)
    var caixa = document.createElement('header');
    caixa.className = 'cl-barra' + (CL.paginaAtual() === 'home.html' ? ' cl-barra--home' : '');
    document.body.insertBefore(caixa, document.body.firstChild);
    document.body.classList.add('cl-com-barra');
    ReactDOM.createRoot(caixa).render(React.createElement(daHome ? BarraDaHome : BarraPadrao));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', colocarBarra); else colocarBarra();
  CL.aplicarNotaNasCapas(); // perfil que desligou a nota nas capas (#191)
  // Tecla Voltar do controle (Esc no teclado; BrowserBack/GoBack/Backspace; 10009 Samsung, 461 LG).
  // Registrada aqui, antes do CL.initNav das telas, e para o evento: assim o initNav não faz um segundo "voltar".
  // Teclado na tela e menus que tratam o Esc param o evento antes (stopPropagation) e não chegam aqui.
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || ehTelaDePlayer()) return;
    var a = document.activeElement, emCampo = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
    var k = e.key, voltar = k === 'Escape' || k === 'BrowserBack' || k === 'GoBack' || e.keyCode === 10009 || e.keyCode === 461 || (k === 'Backspace' && !emCampo);
    if (!voltar) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    CL.voltar(); // na Home e no Entrar não faz nada (não há tela anterior dentro do app)
  });

  /* ---------- navegação por setas (controle remoto) ---------- */
  function focusable() {
    return [].slice.call(document.querySelectorAll('button:not([disabled]),[tabindex="0"],input,select,a[href]')).filter(function (el) {
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > -2000 && !el.closest('[inert]');
    });
  }
  /**
   * Move o foco para o item mais perto na direção da seta (controle remoto).
   * Devolve true quando andou. Reaproveitado pelo CL.initNav e pelo player (painel de canais, barra de ícones).
   */
  CL.moverFoco = function (k) {
    var a = document.activeElement;
    var dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k];
    if (!dir) return false;
    var els = focusable();
    // dentro do teclado na tela, as setas andam só pelas teclas (o que fica por baixo do teclado flutuante não conta)
    var kb = a && a.closest && a.closest('.cl-kb');
    if (kb) { var nas = els.filter(function (el) { return kb.contains(el); }); if (nas.length) els = nas; }
    if (!a || a === document.body || els.indexOf(a) < 0) { if (els[0]) { els[0].focus(); return true; } return false; }
    var r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null, bd = 1e9;
    els.forEach(function (el) {
      if (el === a) return;
      var b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, dx = bx - cx, dy = by - cy;
      var along = dir[0] ? dx * dir[0] : dy * dir[1];
      if (along <= 4) return;
      var across = dir[0] ? Math.abs(dy) : Math.abs(dx);
      var d = along + across * 2.2;
      if (d < bd) { bd = d; best = el; }
    });
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; }
    return false;
  };
  CL.initNav = function () {
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return; // a tela já tratou a tecla (ex.: segurar OK para favoritar)
      var a = document.activeElement, k = e.key, isInput = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
      if (k === 'Enter') {
        if (a && a.getAttribute && a.getAttribute('role') === 'button' && a.tagName !== 'BUTTON') { e.preventDefault(); a.click(); }
        return;
      }
      if ((k === 'Escape' || k === 'BrowserBack' || (k === 'Backspace' && !isInput)) && history.length > 1) { history.back(); return; }
      if (isInput && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
      if (CL.moverFoco(k)) e.preventDefault();
    });
  };

  /**
   * Modal padrão do app (issue #293, pedido do CaDu de 28/dez/2026): uma caixa por cima da tela, em vez de levar para outra página.
   * `o` = { titulo, conteudo: function (fechar) -> elemento React, aoFechar }. Esc/Voltar da TV e o botão Fechar fecham.
   * Enquanto aberta o resto da tela fica "inerte" (o foco e as setas ficam só na caixa) e o foco volta a quem abriu ao fechar.
   */
  CL.modal = function (o) {
    var h = React.createElement, C = window.CinemaLivre;
    var anterior = document.activeElement, bloqueados = [], aberta = true;
    var raiz = document.createElement('div');
    raiz.className = 'cl-modal-raiz';
    Array.prototype.forEach.call(document.body.children, function (el) { if (!el.inert) { el.inert = true; bloqueados.push(el); } });
    document.body.appendChild(raiz);
    var arvore = ReactDOM.createRoot(raiz);
    function fechar() {
      if (!aberta) return; aberta = false;
      document.removeEventListener('keydown', tecla, true);
      bloqueados.forEach(function (el) { el.inert = false; });
      arvore.unmount(); raiz.remove();
      if (anterior && anterior.focus) anterior.focus();
      if (o.aoFechar) o.aoFechar();
    }
    function tecla(e) {
      var a = document.activeElement, campo = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
      if (e.key === 'Escape' || e.key === 'BrowserBack' || e.keyCode === 4 || (e.key === 'Backspace' && !campo)) { e.preventDefault(); e.stopPropagation(); fechar(); }
    }
    document.addEventListener('keydown', tecla, true);
    arvore.render(h('div', { className: 'cl-modal', 'data-testid': 'modal', onMouseDown: function (e) { if (e.target === e.currentTarget) fechar(); } },
      h('div', { className: 'cl-modal__caixa', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'cl-modal-t' },
        h('div', { className: 'cl-modal__topo' },
          h('h2', { id: 'cl-modal-t', className: 'cl-modal__titulo' }, o.titulo),
          h(C.ActionButton, { variant: 'secondary', icon: 'back', 'data-testid': 'modal-fechar', onClick: fechar }, 'Fechar')),
        h('div', { className: 'cl-modal__corpo' }, o.conteudo(fechar)))));
    // foco na opção marcada ou no primeiro botão do conteúdo (depois de desenhar, inclusive conteúdo que carrega depois)
    setTimeout(function () {
      var corpo = raiz.querySelector('.cl-modal__corpo');
      var b = corpo && (corpo.querySelector('.is-on, [aria-checked="true"]') || corpo.querySelector('button:not([disabled]),input,[tabindex="0"]')) || raiz.querySelector('button');
      if (b && b.focus) b.focus();
    }, 80);
    return { fechar: fechar };
  };
  /** Abre uma tela de Configurações (js/config-*.js) na modal. */
  CL.abrirConfig = function (nome, aoFechar) {
    var h = React.createElement, tela = window.CLConfig[nome];
    return CL.modal({ titulo: window.CLConfig.titulos[nome], aoFechar: aoFechar, conteudo: function (fechar) { return h(tela, { modal: true, sair: fechar }); } });
  };

  /* ---------- TV ao Vivo (issues #98, #99, #101) ---------- */
  var TV = function () { return window.CLTvAoVivo; };

  /** Canais com as versões SD/HD/FHD/4K juntas (issue #101). Calculado uma vez por página. */
  /**
   * Categorias limpas para mostrar (js/categorias.js, issue #116), com o ajuste do administrador
   * guardado neste aparelho. Sem o módulo na página, devolve tudo como veio (nada quebra).
   */
  CL.organizarCategorias = function (categorias, itens, rotuloAdulto, nomeAdultoCompleto) {
    var G = window.CLCategorias;
    if (!G) return { categorias: categorias || [], itens: itens || [], escondidos: 0 };
    return G.organizar(categorias, itens, { ajustes: CL.get(G.CHAVE_AJUSTES, {}), rotuloAdulto: rotuloAdulto, nomeAdultoCompleto: !!nomeAdultoCompleto });
  };

  /* ---------- Senha de Bloqueio (issue #118) ----------
     Regras em js/bloqueio.js (CLBloqueio). Aqui só o armazenamento:
     - a senha (só o hash) e as categorias bloqueadas ficam no APARELHO (localStorage "cl.bloqueio"):
       é o controle dos pais da casa, vale para todos os perfis daquela TV/celular;
     - a liberação depois da senha certa fica só nesta aba (sessionStorage), por 30 minutos;
     - os erros seguidos ficam no aparelho, para a espera de 30 s não sumir recarregando a página. */
  CL.bloqueio = {
    estado: function () { return window.CLBloqueio.normalizar(CL.get('bloqueio', null)); },
    salvar: function (e) { CL.set('bloqueio', window.CLBloqueio.normalizar(e)); },
    liberado: function (tipo) {
      try { return window.CLBloqueio.liberacaoValida(Number(sessionStorage.getItem('cl.bloqueio.lib.' + tipo) || 0), Date.now()); } catch (e) { return false; }
    },
    liberar: function (tipo) { try { sessionStorage.setItem('cl.bloqueio.lib.' + tipo, String(Date.now())); } catch (e) { /* sem armazenamento: pede de novo na próxima vez */ } },
    /** Confere a senha. Devolve '' (certa) ou a mensagem de erro para a tela. Conta os erros seguidos. */
    tentar: function (senha) {
      var B = window.CLBloqueio, agora = Date.now(), t = CL.get('bloqueio.erros', null);
      if (B.esperaRestante(t, agora) > 0) return 'Muitas tentativas. Espere um pouco.';
      if (B.conferir(CL.bloqueio.estado(), senha)) { CL.del('bloqueio.erros'); return ''; }
      t = B.registrarErro(t, agora); CL.set('bloqueio.erros', t);
      return B.esperaRestante(t, agora) > 0 ? 'Senha incorreta. Muitas tentativas: espere 30 segundos.' : 'Senha incorreta. Tente de novo.';
    },
    /** Até quando a tela tem de esperar (ms do relógio), ou 0. */
    esperaAte: function () { var t = CL.get('bloqueio.erros', null), r = window.CLBloqueio.esperaRestante(t, Date.now()); return r > 0 ? Date.now() + r : 0; }
  };
  var canaisAgrupados = null;
  CL.canaisAoVivo = function () {
    if (!canaisAgrupados) canaisAgrupados = Promise.all([CL.loadAgrupado('live'), CL.loadCats()]).then(function (r) {
      var g = r[0], cats = r[1].live || []; // canais já juntados (guardados com a lista)
      // Limpeza das categorias e "Canais Adulto" (issue #116): só na forma de mostrar, a lista guardada não muda
      var o = CL.organizarCategorias(cats, g.canais, window.CLCategorias && CLCategorias.ROTULO_ADULTO_TV);
      return { canais: o.itens, grupoDe: g.grupoDe, cats: o.categorias };
    });
    return canaisAgrupados;
  };

  /** Endereço do player para um canal agrupado (o player escolhe a qualidade). */
  CL.urlDoCanal = function (canal) {
    var u = CL.streamUrl('live', canal);
    if (!u) return '';
    return 'player.html?' + new URLSearchParams({ u: u, title: canal.n, p: canal.p || '', t: 'live', id: canal.id, key: 'live:' + canal.id });
  };

  /** Endereço do player para a gravação de um programa que já passou (issue #99). '' = sem gravação. */
  CL.urlDaGravacao = function (canal, prog) {
    var u = TV().urlDaGravacao(CL.meta(), canal.idGravacao || canal.id, prog); // a versão do canal que realmente grava (#394)
    if (!u) return '';
    return 'player.html?' + new URLSearchParams({ u: u, title: canal.n + ' · ' + prog.titulo + ' (' + TV().hora(prog.inicio) + ')', p: canal.p || '', t: 'gravacao', id: canal.id });
  };

  /**
   * Programação do canal (issue #99). Xtream: get_simple_data_table (passado + futuro, com gravação);
   * se vier vazia, get_short_epg. Lista M3U não tem programação: devolve [].
   * Guarda 10 min na memória. Erro de rede NÃO vira lista vazia: a tela mostra o aviso.
   */
  var cacheProg = {};
  function apiDaLista() {
    var m = CL.meta();
    return m && m.kind === 'xtream' ? m.server + '/player_api.php?username=' + enc(m.user) + '&password=' + enc(m.pass) : '';
  }
  /**
   * Consulta de programação de um canal. Site https com provedor http: o navegador bloqueia, então pede ao servidor
   * (/api/epg, com login). No localhost e no app instalado segue direto no provedor, como sempre.
   */
  function epgJson(acao, id, limite) {
    var m = CL.meta() || {};
    if (CL.bloqueadoPeloNavegador(m.server) && CL.auth && CL.auth.epg) return CL.auth.epg(acao, id, limite);
    var base = apiDaLista();
    return getJson(base + '&action=' + (acao === 'curta' ? 'get_short_epg' : 'get_simple_data_table') + '&stream_id=' + enc(id) + (acao === 'curta' ? '&limit=' + (limite || 12) : ''));
  }
  /** true quando o navegador vai bloquear este endereço do provedor (site https + provedor http, sem proxy nem app). */
  function noAppInstalado() { var cap = window.Capacitor; return !!(cap && (cap.isNativePlatform ? cap.isNativePlatform() : cap.getPlatform && cap.getPlatform() !== 'web')); }
  CL.bloqueadoPeloNavegador = function (endereco) {
    return window.CLRules.bloqueadoPeloNavegador(location.protocol, endereco, CL.hasProxy, noAppInstalado());
  };
  CL.programacao = function (canal) {
    var base = apiDaLista();
    if (!base) return Promise.resolve([]);
    var c = cacheProg[canal.id];
    if (c && Date.now() - c.em < 600000) return c.p;
    var p = epgJson('tabela', canal.id).then(function (d) {
      var l = TV().montarProgramacao(d);
      return l.length ? l : epgJson('curta', canal.id, 12).then(TV().montarProgramacao);
    });
    cacheProg[canal.id] = { em: Date.now(), p: p };
    p.catch(function () { delete cacheProg[canal.id]; });
    return p;
  };

  /**
   * Programa de agora de um canal, para a linha da lista (issue #348: era lento, levava minutos).
   *  - Guardado no aparelho (localStorage) até o programa acabar: reabrir a tela não pergunta de novo ao provedor.
   *  - Fila de 5 pedidos por vez (o navegador aceita 6 por endereço) e só dos canais que a tela está mostrando:
   *    a linha que sai da vista chama `.cancelar()` e o pedido que ainda não saiu da fila é descartado.
   */
  var fila = [], rodando = 0, emVoo = {}, guardadoAgora = null, tSalvar = 0;
  var SIMULTANEOS = 5, CHAVE_AGORA = 'cinehometv.epg.agora', MAX_GUARDADOS = 600;
  function andarFila() {
    while (rodando < SIMULTANEOS && fila.length) {
      var t = fila.shift();
      rodando++;
      t().then(function () { rodando--; andarFila(); }, function () { rodando--; andarFila(); });
    }
  }
  /** O guardado só vale para a lista atual (servidor + usuário; nunca a senha). */
  function listaDoGuardado() { var m = CL.meta(); return m ? (m.server || '') + '|' + (m.user || '') : ''; }
  function lerGuardado() {
    if (guardadoAgora) return guardadoAgora;
    guardadoAgora = {};
    try {
      var j = JSON.parse(localStorage.getItem(CHAVE_AGORA) || 'null');
      if (j && j.lista === listaDoGuardado() && j.itens) guardadoAgora = j.itens;
    } catch (e) { console.warn('Guardado da programação ilegível, começando vazio.', e); }
    return guardadoAgora;
  }
  function guardarAgora(id, p) {
    lerGuardado()[id] = { p: p, em: Date.now() };
    clearTimeout(tSalvar);
    tSalvar = setTimeout(function () { // junta várias respostas numa só gravação
      guardadoAgora = TV().podarGuardado(guardadoAgora, Date.now(), MAX_GUARDADOS);
      try { localStorage.setItem(CHAVE_AGORA, JSON.stringify({ lista: listaDoGuardado(), itens: guardadoAgora })); }
      catch (e) { console.warn('Sem espaço para guardar a programação; segue sem o guardado.', e); }
    }, 1500);
  }
  CL.programaAgora = function (canal) {
    var base = apiDaLista();
    if (!base) return Promise.resolve(null);
    var g = lerGuardado()[canal.id];
    if (TV().agoraGuardadoVale(g, Date.now())) return Promise.resolve(g.p); // sem rede: ainda é o programa de agora
    var e = emVoo[canal.id];
    if (!e) {
      e = emVoo[canal.id] = { donos: 0, cancelado: false, comecou: false };
      e.p = new Promise(function (res, rej) {
        fila.push(function () {
          if (e.cancelado) { delete emVoo[canal.id]; var c = new Error('cancelado'); c.cancelado = true; rej(c); return Promise.resolve(); }
          e.comecou = true;
          return epgJson('curta', canal.id, 2)
            .then(function (d) { return TV().programaDeAgora(TV().montarProgramacao(d), Date.now()); })
            .then(function (p) { delete emVoo[canal.id]; guardarAgora(canal.id, p); res(p); }, function (er) { delete emVoo[canal.id]; rej(er); });
        });
        andarFila();
      });
    }
    e.donos++; e.cancelado = false; // voltou para a tela antes de o pedido sair da fila: segue valendo
    var feito = false, q = e.p.then(function (x) { feito = true; return x; }, function (er) { feito = true; throw er; });
    /** A linha saiu da tela: se ninguém mais quer esta resposta e o pedido ainda não saiu, descarta. */
    q.cancelar = function () { if (feito) return; feito = true; e.donos--; if (e.donos <= 0 && !e.comecou) e.cancelado = true; };
    return q;
  };

  /**
   * Primeiras linhas da programação (próximos programas): resposta pequena e rápida, para a tela já mostrar algo
   * enquanto a tabela completa (a semana inteira, grande e lenta) ainda baixa (issue #348).
   */
  var cacheRapida = {};
  CL.programacaoRapida = function (canal) {
    var base = apiDaLista();
    if (!base) return Promise.resolve([]);
    var c = cacheRapida[canal.id];
    if (c && Date.now() - c.em < 300000) return c.p;
    var p = epgJson('curta', canal.id, 12).then(TV().montarProgramacao);
    cacheRapida[canal.id] = { em: Date.now(), p: p };
    p.catch(function () { delete cacheRapida[canal.id]; });
    return p;
  };

  /**
   * Jogos do dia (Esportes e bloco "Jogos do dia" da Home, pedido do CaDu 31/dez/2026): programação dos canais de esporte da lista.
   *  - Só guarda no aparelho os programas que são jogo (cl.esportes.jogos, 10 min): abrir a Home ou a tela de Esportes de novo não pede tudo outra vez.
   *  - Sem guardado: vai chamando `aoMudar(entradas)` a cada canal que responde (os jogos vão aparecendo). Com guardado velho:
   *    mostra o velho na hora e só troca quando terminar (a lista não encolhe no meio).
   *  - No máximo 40 canais, 5 pedidos por vez (programacaoRapida). Erro de rede conta em `falhas`, nunca some em silêncio.
   * Devolve uma promessa de { entradas, total, falhas } quando termina.
   */
  var VALIDADE_JOGOS_MS = 10 * 60 * 1000;
  CL.jogosDoDia = function (aoMudar) {
    var ES = window.CLEsportes, guardado = CL.get('esportes.jogos', null), agora = Date.now();
    if (!ES) return Promise.resolve({ entradas: [], total: 0, falhas: 0 });
    var fresco = guardado && agora - guardado.em < VALIDADE_JOGOS_MS && guardado.dia === chaveDeHoje(agora);
    if (guardado && guardado.dia === chaveDeHoje(agora) && aoMudar) aoMudar(guardado.entradas);
    if (fresco) return Promise.resolve({ entradas: guardado.entradas, total: guardado.total, falhas: guardado.falhas });
    return Promise.all([CL.canaisAoVivo(), CL.loadCats()]).then(function (r) {
      var canais = ES.canaisDeEsporte(r[0].canais, r[1].live || [], 40), i = 0, falhas = 0, acc = [], nomes = {};
      (r[1].live || []).forEach(function (c) { nomes[String(c.id)] = c.name; });
      function proximo() {
        if (i >= canais.length) return Promise.resolve();
        var c = canais[i++], cat = nomes[String(c.cs && c.cs.length ? c.cs[0] : c.c)] || '';
        return CL.programacaoRapida(c).then(function (l) {
          var jogos = l.filter(ES.ehEvento).map(function (p) { return { titulo: p.titulo, resumo: p.resumo, inicio: p.inicio, fim: p.fim }; });
          if (jogos.length) { acc = acc.concat([{ canal: { id: c.id, n: c.n, p: c.p || '' }, categoria: cat, programas: jogos }]); if (aoMudar && !guardado) aoMudar(acc); }
        }, function () { falhas++; }).then(proximo);
      }
      var fila = [];
      for (var k = 0; k < 5; k++) fila.push(proximo());
      return Promise.all(fila).then(function () {
        // só guarda se deu certo para a maioria: lista vazia por erro de rede não pode valer por 10 min
        if (canais.length === 0 || falhas < canais.length / 2) CL.set('esportes.jogos', { em: Date.now(), dia: chaveDeHoje(Date.now()), entradas: acc, total: canais.length, falhas: falhas });
        if (aoMudar) aoMudar(acc);
        return { entradas: acc, total: canais.length, falhas: falhas };
      });
    });
  };
  function chaveDeHoje(ms) { return TV().chaveDoDia(ms); }

  /** Abre o player do canal de um jogo (o canal pode ter vindo agrupado). Devolve false se o canal não está mais na lista. */
  CL.abrirCanalDoJogo = function (idDoCanal) {
    return CL.canaisAoVivo().then(function (g) {
      var id = g.grupoDe[idDoCanal] || idDoCanal, canal = g.canais.filter(function (c) { return c.id === id; })[0], u = canal && CL.urlDoCanal(canal);
      if (!u) return false;
      location.href = u; return true;
    });
  };

  /**
   * Conferência da programação (#305): pede a programação de uma AMOSTRA de canais ao provedor e conta quantos têm.
   * A programação não vem na importação: cada canal é consultado na hora (get_short_epg). Por isso a conferência
   * é uma amostra, não o total. Erro de rede aparece na contagem "falharam", nunca some em silêncio.
   */
  CL.conferirProgramacao = function (quantos, progress) {
    var say = progress || function () {}, base = apiDaLista();
    if (!base) return Promise.resolve({ ok: false, erro: 'Importe uma lista Xtream (usuário e senha) primeiro: só ela traz programação.' });
    return CL.loadKind('live').then(function (live) {
      var amostra = TV().amostraDeCanais(live, quantos || 20), r = { ok: true, testados: amostra.length, comProgramacao: 0, semProgramacao: 0, falharam: 0, exemplo: '' }, i = 0;
      if (!amostra.length) return { ok: false, erro: 'A lista não tem canais.' };
      function proximo() {
        if (i >= amostra.length) return Promise.resolve(r);
        var canal = amostra[i++];
        say('Conferindo programação… ' + i + ' de ' + amostra.length);
        return epgJson('curta', canal.id, 2).then(function (d) {
          var l = TV().montarProgramacao(d);
          if (l.length) { r.comProgramacao++; if (!r.exemplo) r.exemplo = canal.n + ': ' + l[0].titulo; } else r.semProgramacao++;
        }, function () { r.falharam++; }).then(proximo);
      }
      return proximo();
    });
  };

  /** Pergunta ao servidor da Vercel de qual projeto Firebase é a chave dele (#304). Só funciona no site publicado. */
  CL.diagnosticarServidor = function () {
    return fetch('/api/saude', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      var igual = d.chaveValida && d.projetoDaChave === CL.projetoFirebase;
      return Object.assign({ siteProjeto: CL.projetoFirebase, combina: !!igual }, d);
    });
  };

  /** Lembretes de programas (agenda) do perfil ativo. */
  CL.agenda = function () { return CL.get(pk('agenda'), []); };
  CL.salvarAgenda = function (a) { CL.set(pk('agenda'), a); };

  /**
   * Confere a cada 15 s se chegou a hora de algum lembrete e mostra o aviso com "Acessar canal" e "Fechar".
   * Funciona em qualquer tela do app (inclusive no player). Feito sem React para servir em todas.
   */
  CL.vigiarLembretes = function () {
    if (CL._lembretes || !TV()) return;
    function conferir() {
      if (document.querySelector('.lembrete')) return; // um aviso por vez
      var x = TV().lembretesNaHora(CL.agenda(), Date.now())[0];
      if (!x) return;
      CL.salvarAgenda(TV().marcarAvisado(CL.agenda(), x.chave, Date.now()));
      var caixa = document.createElement('div');
      caixa.className = 'lembrete'; caixa.setAttribute('role', 'alertdialog'); caixa.setAttribute('aria-label', 'Lembrete');
      caixa.innerHTML = '<div class="lembrete__titulo">Chegou a hora!</div><div class="lembrete__texto"></div><div class="btns"></div>';
      caixa.querySelector('.lembrete__texto').textContent = 'O programa ' + x.titulo + ' começou em ' + x.nomeCanal + ' (' + TV().hora(x.inicio) + ').';
      var assistir = document.createElement('button'), fechar = document.createElement('button');
      assistir.type = fechar.type = 'button';
      assistir.className = 'cl-btn cl-btn--primary'; assistir.textContent = 'Acessar canal';
      fechar.className = 'cl-btn'; fechar.textContent = 'Fechar';
      assistir.onclick = function () {
        CL.canaisAoVivo().then(function (g) {
          var id = g.grupoDe[x.canal] || x.canal, canal = g.canais.filter(function (c) { return c.id === id; })[0];
          var u = canal && CL.urlDoCanal(canal);
          if (u) location.href = u; else { caixa.querySelector('.lembrete__texto').textContent = 'Este canal não está mais na sua lista.'; }
        });
      };
      fechar.onclick = function () { caixa.remove(); };
      caixa.querySelector('.btns').append(assistir, fechar);
      document.body.appendChild(caixa);
      assistir.focus();
    }
    CL._lembretes = setInterval(conferir, 15000);
    setTimeout(conferir, 500);
    CL.conferirLembretes = conferir; // os testes chamam direto, sem esperar 15 s
  };
  CL.conferirListaGuardada(); // autocura da lista guardada (#357)
})();
