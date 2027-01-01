/**
 * CineHomeTV — LÓGICA DAS LISTAGENS (Filmes, Séries, TV ao Vivo).
 *
 * Módulo puro (sem navegador): busca, ordenação, ordem das categorias, menu
 * de botões com contagens. A tela (js/listing.js) só chama estas funções.
 * Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md (seção Listagens).
 */
(function (root) {
  'use strict';

  var LIMITE_LISTA = 100; // "Últimos adicionados" e cada ano mostram no máximo 100 títulos
  var MIN_LETRAS_BUSCA = 3;
  var LIMITE_VISTOS = 20;      // "Canais vistos recentemente" guarda só os 20 últimos (issue #61)
  var ATRASO_PREVIA_MS = 700;  // a prévia só carrega quando o foco PARA no canal: passar rápido pelas setas não abre 20 vídeos

  /** Minúsculas e sem acento: "Ação" e "acao" são iguais na busca e na ordem. */
  function normalizarTexto(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  /**
   * Busca: só filtra a partir da terceira letra e procura em QUALQUER parte do nome.
   * Devolve { ativo, itens } — `ativo:false` quer dizer "ainda não filtrou" (menos de 3 letras).
   */
  function filtrarPorBusca(itens, termo) {
    var t = normalizarTexto(termo);
    if (t.length < MIN_LETRAS_BUSCA) return { ativo: false, itens: itens };
    return { ativo: true, itens: itens.filter(function (x) { return normalizarTexto(x.n + ' ' + (x.nb || '')).indexOf(t) >= 0; }) }; // nb = nomes originais dos títulos juntados ("4K", "[L]"...): a busca ainda acha por eles
  }

  /* Ordenar por nome é a conta mais repetida da listagem (43 mil filmes x ~16 comparações cada). Antes cada comparação
     tirava o acento dos DOIS nomes e criava um comparador novo; agora o nome sem acento é guardado uma vez por título
     e o comparador (mesma regra pt-BR) é um só. O resultado da ordem é idêntico. */
  var COMPARADOR_PT = typeof Intl !== 'undefined' && Intl.Collator ? new Intl.Collator('pt-BR') : null;
  var NOME_NORMAL = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function nomeNormal(x) {
    if (!NOME_NORMAL) return normalizarTexto(x.n);
    var v = NOME_NORMAL.get(x);
    if (v === undefined || v.n !== x.n) { v = { n: x.n, t: normalizarTexto(x.n) }; NOME_NORMAL.set(x, v); } // n guardado: se o nome mudar, refaz
    return v.t;
  }
  function porNome(a, b) {
    var x = nomeNormal(a), y = nomeNormal(b);
    return COMPARADOR_PT ? COMPARADOR_PT.compare(x, y) : x.localeCompare(y, 'pt-BR');
  }
  /** Compara números deixando "sem valor" por último; `desc` = do maior para o menor. */
  function porNumero(campo, desc) {
    return function (a, b) {
      var x = a[campo], y = b[campo];
      if (x == null && y == null) return porNome(a, b);
      if (x == null) return 1;
      if (y == null) return -1;
      return (desc ? y - x : x - y) || porNome(a, b);
    };
  }

  /** Ordena SEM alterar a lista original. criterio: az | za | lancamento | nota | recentes | historico | lista */
  function ordenar(itens, criterio) {
    var copia = itens.slice();
    switch (criterio) {
      case 'historico': return copia; // já vem do mais recente para o mais antigo (histórico do perfil)
      case 'lista': return copia;     // ordem em que o provedor mandou (TV ao Vivo: a numeração dos canais)
      case 'za': return copia.sort(function (a, b) { return porNome(b, a); });
      case 'lancamento': return copia.sort(porNumero('y', true));
      case 'nota': return copia.sort(porNumero('r', true));
      case 'recentes': return copia.sort(porNumero('a', true));
      default: return copia.sort(porNome);
    }
  }

  /** Tira o prefixo "Filmes - ", "Series | " etc. do nome da categoria do provedor. */
  function limparNomeCategoria(nome) {
    return String(nome || '').replace(/^\s*(filmes?|s[ée]ries?|movies?|vod|canais?)\s*[-–|:]\s*/i, '').trim();
  }

  var STREAMINGS = [/netflix/, /disney/, /amazon/, /prime\s*video/, /hbo/, /\bmax\b/, /apple/, /globoplay/, /paramount/, /star\s*\+|starplus|\bstar\b/, /\bamc\b/, /discovery/, /telecine/, /claro\s*video/, /crunchyroll/, /hulu/, /peacock/, /mubi/, /looke/, /pluto/, /tubi/, /youtube/, /play\s*plus|playplus/, /rakuten/, /univer/];

  /** Categoria de streaming (Netflix, Disney+...) em vez de gênero (Ação, Drama...). */
  var cacheStreaming = {}, nCacheStreaming = 0;
  function ehStreaming(nome) {
    // Lembra a resposta de cada nome: são poucas categorias, mas esta pergunta era repetida por título (43 mil filmes x centenas de botões = 15 s)
    var chave = String(nome);
    if (Object.prototype.hasOwnProperty.call(cacheStreaming, chave)) return cacheStreaming[chave];
    var n = normalizarTexto(limparNomeCategoria(nome));
    var r = STREAMINGS.some(function (re) { return re.test(n); });
    if (nCacheStreaming++ > 5000) { cacheStreaming = {}; nCacheStreaming = 0; }
    cacheStreaming[chave] = r;
    return r;
  }

  /** Gêneros em ordem alfabética e, depois, os streamings também em ordem alfabética. */
  function ordenarCategorias(cats) {
    var cmp = function (a, b) { return normalizarTexto(limparNomeCategoria(a.name)).localeCompare(normalizarTexto(limparNomeCategoria(b.name)), 'pt-BR'); };
    var generos = cats.filter(function (c) { return !ehStreaming(c.name); }).sort(cmp);
    var streamings = cats.filter(function (c) { return ehStreaming(c.name); }).sort(cmp);
    return generos.concat(streamings);
  }

  function recentes(itens) { return ordenar(itens, 'recentes'); }

  /** Tira o conteúdo adulto (marcado por js/categorias.js) de uma lista. */
  function semAdulto(itens) { return itens.some(function (x) { return x.adulto; }) ? itens.filter(function (x) { return !x.adulto; }) : itens; }

  /**
   * Categorias na ordem do menu com subcategorias (issue #116): cada mãe seguida das filhas (A–Z);
   * a categoria adulta sempre por último. Sem subcategorias, é a mesma ordem de ordenarCategorias.
   */
  function ordenarComFilhas(cats) {
    var topo = cats.filter(function (c) { return !c.pai; });
    var ordem = ordenarCategorias(topo.filter(function (c) { return !c.adulto; })).concat(topo.filter(function (c) { return c.adulto; }));
    var out = [];
    ordem.forEach(function (c) {
      out.push(c);
      out = out.concat(ordenarCategorias(cats.filter(function (f) { return f.pai === c.id; })));
    });
    return out;
  }

  /**
   * Ordem usada quando a pessoa ainda não escolheu nenhuma no combo:
   * Continuar assistindo / Canais vistos recentemente seguem o histórico (mais recente primeiro),
   * Últimos adicionados segue a data, o resto fica de A até Z.
   */
  function ordemPadrao(idMenu, aoVivo) {
    if (idMenu === 'cont') return 'historico';
    if (idMenu === 'new') return 'recentes';
    return aoVivo ? 'lista' : 'az'; // canais: na ordem (numeração) do provedor
  }

  /**
   * Itens de um botão do menu.
   * ids: cont | fav | new | all | ano:AAAA | c:ID
   * ctx: { itens, favoritos[ids], historico[ids em ordem], anoAtual }
   */
  function itensDoMenu(id, ctx) {
    var itens = ctx.itens;
    // Conteúdo adulto (issue #116) só aparece dentro da própria categoria, nunca misturado em Todos/Recentes
    if (id === 'all') return semAdulto(itens);
    // grupos da TV ao Vivo (issue #118): canais das categorias do grupo, preenchidos por montarMenuAoVivo
    if (ctx._grupos && ctx._grupos[id]) {
      var doGrupo = ctx._grupos[id];
      return itens.filter(function (x) { return (x.cs || [x.c]).some(function (c) { return doGrupo.indexOf(String(c)) >= 0; }); });
    }
    if (id === 'alta' || id === 'eventos' || id === 'indica') {
      var porId = {}; itens.forEach(function (x) { porId[x.id] = x; });
      return ((ctx.externos || {})[id] || []).map(function (i) { return porId[i]; }).filter(Boolean);
    }
    if (id === 'new') return recentes(semAdulto(itens)).slice(0, LIMITE_LISTA);
    if (id === 'fav') return itens.filter(function (x) { return (ctx.favoritos || []).indexOf(x.id) >= 0; });
    if (id === 'cont') {
      var por = {}; itens.forEach(function (x) { por[x.id] = x; });
      // canal/título Adulto nunca aparece nos recentes (pedido do Cadu, 15/dez/2026), mesmo que já esteja no histórico
      var vistos = (ctx.historico || []).map(function (i) { return por[i]; }).filter(Boolean).filter(function (x) { return !x.adulto; });
      return ctx.aoVivo ? vistos.slice(0, LIMITE_VISTOS) : vistos;
    }
    if (id.indexOf('ano:') === 0) {
      var ano = Number(id.slice(4));
      return recentes(itens.filter(function (x) { return x.y === ano; })).slice(0, LIMITE_LISTA);
    }
    // Canal agrupado (issue #101) pode estar em várias categorias: `cs` tem todas
    if (id.indexOf('c:') === 0) { var c = id.slice(2); return itens.filter(function (x) { return x.cs ? x.cs.indexOf(c) >= 0 : x.c === c; }); }
    return itens;
  }

  /**
   * Menu da esquerda, na ordem pedida pelo Cadu:
   * Continuar assistindo, Favoritos, Últimos adicionados, Todos, ano atual, ano anterior,
   * gêneros (A–Z) e streamings (A–Z). Cada botão traz a contagem `n`.
   * ctx: { itens, categorias, favoritos, historico, anoAtual, semAnos, aoVivo }
   * Na TV ao Vivo (aoVivo) o primeiro botão se chama "Canais vistos recentemente" (issue #61).
   */
  function montarMenu(ctx) {
    var item = function (id, rotulo) { return { id: id, rotulo: rotulo, n: itensDoMenu(id, ctx).length }; };
    var menu = [item('cont', ctx.aoVivo ? 'Canais vistos recentemente' : 'Continuar assistindo'), item('fav', 'Favoritos'), item('new', 'Últimos adicionados'), item('all', 'Todos')];
    if (!ctx.semAnos) {
      [ctx.anoAtual, ctx.anoAtual - 1].forEach(function (a) {
        var m = item('ano:' + a, String(a));
        if (m.n > 0) menu.push(m);
      });
    }
    ordenarComFilhas(ctx.categorias || []).forEach(function (c) {
      var m = item('c:' + c.id, limparNomeCategoria(c.name));
      if (c.pai) m.pai = 'c:' + c.pai;                 // subcategoria: a tela mostra embaixo da mãe
      if (c.filhas && c.filhas.length) m.temFilhas = true;
      if (c.adulto) m.adulto = true;
      if (m.n > 0) menu.push(m);
    });
    return menu;
  }

  /* ---------- TV ao Vivo em árvore (issue #118) ---------- */

  // Países para quando a categoria não vem com o "▶" do provedor (o símbolo vence quando existe).
  var PAISES = /^(alemanha|arabes?|argentina|belgica|bolivia|canada|chile|colombia|cuba|equador|espanha|estados unidos|eua|usa|franca|italia|latinos?|mexico|paraguai|peru|polonia|portugal|reino unido|uk|romenia|suica|uruguai|venezuela|dstv|africa)\b/;
  // Ordem dos símbolos dentro de um grupo: ⚡ antes de ⚽ (como na árvore do Cadu); sem símbolo por último.
  // Fora dos grupos, o Cadu pediu NBA (⛹) antes de A Fazenda/BBB/UFC (✨) — issue #124.
  var ORDEM_SIMBOLO = ['⚡', '⚽', '⏰', '▶', '⛹', '✨', '⛔'];
  // Ordem pedida pelo Cadu para as plataformas de streaming (issue #124); fora da lista vai depois, A–Z.
  var ORDEM_STREAMING = ['discovery', 'hbo', 'telecine', 'disney', 'hbo max', 'paramount', 'prime video'];
  // Em Esportes, "Jogos do dia" fica por último (ordem do pedido).
  function posicaoStreaming(c) {
    var n = normalizarTexto(limparNomeCategoria(c.name)).replace(/[+]/g, '').trim();
    var i = ORDEM_STREAMING.indexOf(n);
    return i < 0 ? 99 : i;
  }
  function jogosDoDiaPorUltimo(c) { return /^jogos do dia/.test(normalizarTexto(limparNomeCategoria(c.name))) ? 1 : 0; }

  /**
   * Em que grupo da TV ao Vivo a categoria entra (árvore do Cadu, 14/dez/2026):
   *  streaming (HBO, Telecine, Disney+...) → "Plataforma de streaming", mesmo com ⚡/⚽/⏰ na frente;
   *  ⏰ ou "24 horas" → "24 Horas"; ▶ ou nome de país → "Outros Países";
   *  ⚡, ⚽ ou sem símbolo → "Todos"; outro símbolo (✨ BBB, ⛹ NBA) → fica sozinha no menu ('topo').
   */
  // Esportes: ⚽ do provedor, "Jogos do dia - Futebol/NBA" e nomes de esporte (pedido do Cadu, 15/dez/2026)
  var ESPORTES = /^(jogos do dia|esportes?\b|futebol|nba\b)/;
  function grupoDaTV(cat) {
    var n = normalizarTexto(cat.name), sb = cat.simbolo || '';
    if (ehStreaming(cat.name)) return 'streaming';
    if (sb === '⚽' || (!sb && ESPORTES.test(n))) return 'esportes';
    if (sb === '⏰' || /\b24\s*(h|hs|hrs|horas)\b/.test(n)) return '24h';
    if (sb === '▶' || PAISES.test(n)) return 'paises';
    if (!sb || sb === '⚡') return 'all';
    return 'topo';
  }

  /**
   * A categoria-mãe tem o nome de um dos grupos? A lista real do Cadu manda "⏰ 24 Horas - Animes", que a limpeza
   * vira a mãe "24 Horas" com a filha "Animes": aí as filhas entram direto no grupo, sem "24 Horas" duas vezes.
   */
  function grupoPeloNome(nome) {
    var n = normalizarTexto(nome).replace(/\s+/g, ' ');
    if (/^24 ?(h|hs|hrs|horas)$/.test(n)) return '24h';
    if (/^(outros )?pais(es)?$/.test(n)) return 'paises';
    if (/^(plataformas?( de streaming)?|streamings?)$/.test(n)) return 'streaming';
    if (/^(jogos do dia|esportes?)$/.test(n)) return 'esportes';
    if (/^(todos|canais)$/.test(n)) return 'all';
    return '';
  }

  /** Nome do botão: o símbolo do provedor na frente ("⚡ Band"), como na árvore do Cadu. */
  function rotuloComSimbolo(c) { return (c.simbolo ? c.simbolo + ' ' : '') + limparNomeCategoria(c.name); }

  function porSimboloENome(a, b) {
    var ia = ORDEM_SIMBOLO.indexOf(a.simbolo || ''), ib = ORDEM_SIMBOLO.indexOf(b.simbolo || '');
    if (ia < 0) ia = 99; if (ib < 0) ib = 99;
    return ia - ib || normalizarTexto(limparNomeCategoria(a.name)).localeCompare(normalizarTexto(limparNomeCategoria(b.name)), 'pt-BR');
  }

  /**
   * Fontes dos três botões ⭐ (issue #126):
   *  - eventos: os canais das categorias "Jogos do dia" (o provedor já separa os jogos de hoje);
   *  - alta: nomes vindos do servidor (os 10 mais abertos agora) → ids dos canais com o mesmo nome; null = sem servidor;
   *  - indica: nomes que o administrador escolheu no painel (aba Indicações);
   * Adulto nunca entra. Devolve { eventos: [ids], alta?: [ids] } para ctx.externos.
   */
  function fontesDaTV(canais, categorias, nomesEmAlta, nomesIndicados) {
    var jogos = {};
    (categorias || []).forEach(function (c) { if (/^jogos do dia/.test(normalizarTexto(limparNomeCategoria(c.name)))) jogos[String(c.id)] = true; });
    var visiveis = (canais || []).filter(function (x) { return !x.adulto; });
    var out = { eventos: visiveis.filter(function (x) { return (x.cs || [x.c]).some(function (c) { return jogos[String(c)]; }); }).map(function (x) { return x.id; }) };
    var porNome = {};
    visiveis.forEach(function (x) { var k = normalizarTexto(x.n); if (!porNome[k]) porNome[k] = x.id; });
    var achar = function (nomes) { return nomes.map(function (n) { return porNome[normalizarTexto(n)]; }).filter(Boolean); };
    if (nomesEmAlta) out.alta = achar(nomesEmAlta).slice(0, 10);
    if (nomesIndicados) out.indica = achar(nomesIndicados); // lista escolhida pelo administrador (sem lista = [] com aviso)
    return out;
  }

  /** Botões que a lista do provedor não informa: aparecem com (0) e um aviso até existir uma fonte. */
  var SEM_FONTE_TV = { alta: 'Conteúdos em Alta', eventos: 'Eventos do Dia', indica: 'Indicações da Semana' };

  /**
   * Menu da TV ao Vivo em árvore (issue #118). Cada botão { id, rotulo, n, nivel, pai?, temFilhas?, adulto?, semFonte? }:
   *   Assistidos recentemente · Favoritos · Conteúdos em Alta · Eventos do Dia · Indicações da Semana ·
   *   Todos › (⚡/⚽) · 24 Horas › (⏰) · Plataforma de streaming › · Outros Países › (▶) · (✨/⛹ sozinhas) · Adultos › (⛔)
   * Categoria-mãe do provedor ("GLOBOS | SUDESTE") entra no grupo com as filhas um nível abaixo.
   * ctx: { itens, categorias (já limpas por js/categorias.js), favoritos, historico, externos? }
   */
  function montarMenuAoVivo(ctx) {
    var cats = ctx.categorias || [], externos = ctx.externos || {};
    var grupos = { esportes: [], all: [], '24h': [], streaming: [], paises: [], topo: [] }, adultos = [];
    var soltas = {}; // filhas de uma mãe que tem o nome de um grupo ("⏰ 24 Horas - Animes" → 24 Horas › ⏰ Animes)
    cats.filter(function (c) { return !c.pai; }).forEach(function (c) {
      if (c.adulto) return adultos.push(c);
      var g = grupoPeloNome(c.name);
      if (g && c.filhas && c.filhas.length) {
        cats.filter(function (f) { return f.pai === c.id; }).forEach(function (f) {
          soltas[f.id] = true;
          // mãe "Canais" (de "▶ Canais - X", "⚽ Canais - X"): cada filha vai pelo próprio símbolo (issue #125)
          grupos[ehStreaming(f.name) ? 'streaming' : (g === 'all' ? grupoDaTV(f) : g)].push(f);
        });
        return;
      }
      grupos[grupoDaTV(c)].push(c);
    });
    // ids das categorias de cada grupo: itensDoMenu usa para contar/listar os canais do grupo
    ctx._grupos = {};
    ['esportes', '24h', 'streaming', 'paises'].forEach(function (g) { ctx._grupos[g] = idsComFilhas(grupos[g], cats); });
    var conta = function (id) { return itensDoMenu(id, ctx).length; };
    var menu = [
      { id: 'cont', rotulo: 'Assistidos recentemente', n: conta('cont'), nivel: 0 },
      { id: 'fav', rotulo: 'Favoritos', n: conta('fav'), nivel: 0 }
    ];
    Object.keys(SEM_FONTE_TV).forEach(function (id) {
      menu.push({ id: id, rotulo: SEM_FONTE_TV[id], n: (externos[id] || []).length, nivel: 0, semFonte: !externos[id] });
    });
    var filhasDe = function (id) { return cats.filter(function (f) { return f.pai === id; }).sort(porSimboloENome); };
    // categoria do provedor (com as filhas embaixo) no nível pedido; só entra se tiver canal
    function addCat(c, nivel, pai, adulto) {
      var m = { id: 'c:' + c.id, rotulo: adulto && nivel > 0 ? '⛔ ' + c.name : rotuloComSimbolo(c), n: conta('c:' + c.id), nivel: nivel };
      if (pai) m.pai = pai;
      if (adulto) m.adulto = true;
      if (c.id === 'adulto') m.chave = 'adulto';
      var filhas = filhasDe(c.id).filter(function (f) { return conta('c:' + f.id) > 0; });
      if (filhas.length) m.temFilhas = true;
      if (m.n === 0) return;
      menu.push(m);
      filhas.forEach(function (f) { addCat(f, nivel + 1, m.id, adulto); });
    }
    [['esportes', 'Esportes'], ['all', 'Todos'], ['24h', '24 Horas'], ['streaming', 'Plataforma de streaming'], ['paises', 'Outros Países']].forEach(function (g) {
      var filhas = grupos[g[0]].sort(function (a, b) {
        if (g[0] === 'streaming') return posicaoStreaming(a) - posicaoStreaming(b) || porSimboloENome(a, b);
        if (g[0] === 'esportes') return jogosDoDiaPorUltimo(a) - jogosDoDiaPorUltimo(b) || porSimboloENome(a, b);
        return porSimboloENome(a, b);
      });
      if (g[0] !== 'all' && !filhas.length) return;            // grupo sem categoria não aparece (Todos sempre)
      // categoria com o mesmo nome do grupo (o "Esportes" do provedor) É o grupo: os canais contam nele, sem botão repetido
      var visiveis = filhas.filter(function (c) { return normalizarTexto(limparNomeCategoria(c.name)) !== normalizarTexto(g[1]); });
      menu.push({ id: g[0], rotulo: g[1], n: conta(g[0]), nivel: 0, temFilhas: visiveis.length > 0, grupo: true });
      visiveis.forEach(function (c) { addCat(c, 1, g[0]); });
    });
    grupos.topo.sort(porSimboloENome).forEach(function (c) { addCat(c, 0); });
    adultos.forEach(function (c) { addCat(c, 0, null, true); });
    return menu;
  }

  /** Ids das categorias e de todas as filhas delas. */
  function idsComFilhas(lista, cats) {
    var out = [];
    (function add(l) { l.forEach(function (c) { out.push(String(c.id)); add(cats.filter(function (f) { return f.pai === c.id; })); }); })(lista);
    return out;
  }

  /**
   * Quais botões do menu aparecem: os de nível 0 sempre; uma filha só quando a mãe dela (e as mães acima)
   * está escolhida ou é "caminho" da escolhida. Assim o menu mostra a árvore aberta só onde a pessoa está.
   * busca: com texto, aparecem todos os que batem (o filtro de texto é feito antes, na tela).
   */
  function visiveisNoMenu(menu, ativo, busca) {
    if (busca) return menu;
    var por = {}, abertos = {};
    menu.forEach(function (m) { por[m.id] = m; });
    for (var m = por[ativo], guarda = 0; m && guarda < 10; m = por[m.pai], guarda++) abertos[m.id] = true;
    return menu.filter(function (x) {
      for (var p = x.pai, g = 0; p && g < 10; p = (por[p] || {}).pai, g++) if (!abertos[p]) return false;
      return true;
    });
  }

  /**
   * Busca de categoria na coluna da esquerda (#184): a partir de 3 letras, só ficam os botões cujo nome combina
   * (sem acento e sem diferença de maiúscula), em qualquer nível da árvore e sem as "mães" fechadas. Menos de 3 letras: menu inteiro.
   */
  function filtrarMenuPorTexto(menu, termo) {
    var t = normalizarTexto(termo || '');
    if (t.length < 3) return menu;
    return menu.filter(function (m) { return normalizarTexto(m.rotulo).indexOf(t) >= 0; });
  }

  /**
   * Voltar para a lista no mesmo lugar: devolve o estado guardado (categoria, busca, ordem,
   * quantos itens, altura da rolagem) SÓ quando a pessoa está voltando (botão voltar) de um título
   * aberto a partir da lista e foi há pouco tempo. Caso contrário (entrou pelo Início), null.
   */
  function estadoParaRestaurar(salvo, voltando, agora) {
    if (!salvo || !voltando || !salvo.pendente) return null;
    if (agora - salvo.em > 30 * 60000) return null;
    return salvo;
  }

  /** Quantos itens precisam estar na tela para a rolagem guardada existir (colunas × linhas). */
  function limiteParaRolagem(scroll, colunas, alturaLinha, minimo) {
    var linhas = Math.ceil((scroll + 1200) / alturaLinha);
    return Math.max(minimo, linhas * colunas);
  }

  var API = {
    estadoParaRestaurar: estadoParaRestaurar, limiteParaRolagem: limiteParaRolagem,
    LIMITE_LISTA: LIMITE_LISTA, MIN_LETRAS_BUSCA: MIN_LETRAS_BUSCA, LIMITE_VISTOS: LIMITE_VISTOS, ATRASO_PREVIA_MS: ATRASO_PREVIA_MS,
    ordemPadrao: ordemPadrao, fontesDaTV: fontesDaTV,
    normalizarTexto: normalizarTexto, filtrarPorBusca: filtrarPorBusca, ordenar: ordenar,
    limparNomeCategoria: limparNomeCategoria, ehStreaming: ehStreaming, ordenarCategorias: ordenarCategorias,
    ordenarComFilhas: ordenarComFilhas, semAdulto: semAdulto,
    itensDoMenu: itensDoMenu, montarMenu: montarMenu,
    montarMenuAoVivo: montarMenuAoVivo, grupoDaTV: grupoDaTV, visiveisNoMenu: visiveisNoMenu, filtrarMenuPorTexto: filtrarMenuPorTexto, SEM_FONTE_TV: SEM_FONTE_TV
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLListagem = API;
})(typeof window !== 'undefined' ? window : globalThis);
