/**
 * CineHomeTV — MENU E FILTROS DE FILMES E SÉRIES (issues #110 e #118).
 *
 * Módulo puro (sem navegador). A tela (js/listing.js) só chama estas funções.
 * Reaproveita a busca, a ordenação e os nomes de categoria de js/listagem.js (CLListagem).
 * Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md (seção "Menus de Filmes e Séries").
 *
 * Menu pedido pelo Cadu (14/dez/2026, issue #118), em árvore:
 *   Continuar assistindo · Minha Lista de Filmes (de Séries) · Últimos adicionados · Todos (com os filtros)
 *   Gênero › Ação, Animação | Infantil, Aventura ... Religiosos, Outros › (categorias do provedor que não são gênero)
 *   Adultos › (subcategorias adultas do provedor) — protegida pela Senha de Bloqueio (js/bloqueio.js)
 * Cada botão traz `nivel` (0, 1, 2) e `pai`: a tela mostra as filhas só quando a mãe (ou uma filha) está escolhida
 * (CLListagem.visiveisNoMenu), assim o menu não vira uma lista enorme.
 */
(function (root) {
  'use strict';

  var L = typeof module !== 'undefined' && module.exports ? require('./listagem.js') : root.CLListagem;
  // Limpeza de categorias (issue #116). Opcional: sem o módulo, os nomes vêm como antes.
  var G = typeof module !== 'undefined' && module.exports ? require('./categorias.js') : root.CLCategorias;
  // Nome do país em português, uma vez só ("US" e "United States" viram "Estados Unidos"). Sem o módulo, os nomes seguem como vieram.
  var P = typeof module !== 'undefined' && module.exports ? require('./regras-paises.js') : root.CLPaises;
  var norm = L.normalizarTexto;

  var NOTAS = [9, 8, 7, 6, 5];         // faixas do combo Nota: "9,00 ou mais"... "5,00 ou mais"
  var LIMITE_CONTINUAR = { movie: 20, series: 10 }; // séries: "os últimos 10" (Cadu); filmes: 20
  var ID_ADULTO = 'adulto';

  /**
   * Gêneros fixos do menu, na ordem do Cadu. `bate` = como o nome aparece na lista do provedor
   * (sem acento, minúsculo; em português ou inglês). Um título pode cair em mais de um.
   * Para incluir um gênero ou um nome novo do provedor: uma linha aqui.
   */
  var GENEROS = [
    { chave: 'acao', nome: 'Ação', bate: [/\bacao\b/, /\baction\b/] },
    { chave: 'animacao', nome: 'Animação | Infantil', bate: [/animac/, /animation/, /infantil/, /\bfamilia\b/, /\bfamily\b/] }, // "KIDS Desenhos" fica em Outros (árvore do Cadu)
    { chave: 'aventura', nome: 'Aventura', bate: [/aventura/, /adventure/] },
    { chave: 'classicos', nome: 'Clássicos', bate: [/classic/] },
    { chave: 'comedia', nome: 'Comédia', bate: [/comedia/, /comedy/] },
    { chave: 'documentarios', nome: 'Documentários', bate: [/document/] },
    { chave: 'drama', nome: 'Drama/Romance', bate: [/(^|[^a-z])drama/, /romance/, /romant/] },
    { chave: 'fantasia', nome: 'Fantasia', bate: [/fantas/] },
    { chave: 'faroeste', nome: 'Faroeste', bate: [/faroeste/, /western/] },
    { chave: 'ficcao', nome: 'Ficção', bate: [/ficcao/, /sci.?fi/, /science fiction/] },
    { chave: 'guerra', nome: 'Guerra', bate: [/guerra/, /\bwar\b/] },
    { chave: 'nacional', nome: 'Nacional', bate: [/nacion/, /brasileir/] },
    { chave: 'terror', nome: 'Terror/Suspense', bate: [/terror/, /horror/, /suspense/, /thriller/, /misterio/, /mystery/, /\bcrime\b/, /policia/] }, // crime/policial: a árvore do Cadu não tem gênero próprio
    { chave: 'religiosos', nome: 'Religiosos', bate: [/religi/, /gospel/, /biblic/] }
  ];

  /**
   * Categoria do provedor que não é gênero NEM vai para "Outros": é só um jeito de agrupar o catálogo
   * (lançamentos, qualidade de imagem, ano, "top"). Os títulos continuam em Todos e nos filtros.
   * "Legendados" e "Dublagem Não Oficial" NÃO entram aqui: o Cadu quer os dois em Gênero › Outros.
   */
  var NAO_MENU = [
    /lancament/, /\b4k\b/, /\buhd\b/, /\bfhd\b/, /^hd$/, /^(19|20)\d\d$/, /\b(19|20)\d\d\b/, /em alta/, /destaques?/,
    /^recentes?$/, /^novos?$/, /^novidades?$/, /\btop\b/, /mais vistos/, /^todos$/, /^geral$/, /^variados$/, /^outros$/, /^cinema$/
  ];

  function rotuloLista(tipo) { return tipo === 'series' ? 'Minha Lista de Séries' : 'Minha Lista de Filmes'; }

  /** Botões fixos (antes de Gênero), na ordem do Cadu. */
  function fixos(tipo) {
    return [
      // "Minhas notas" (#207) vem acima de todas: os títulos que o perfil já avaliou com as estrelas
      { id: 'notas', rotulo: 'Minhas notas' }, { id: 'cont', rotulo: 'Continuar assistindo' }, { id: 'lista', rotulo: rotuloLista(tipo) },
      { id: 'new', rotulo: 'Últimos adicionados' }, { id: 'all', rotulo: 'Todos' }
    ];
  }

  /**
   * Converte a categoria guardada no aparelho (versões antigas do menu) para a nova:
   * Favoritos → Minha lista; categoria do provedor "c:ID" → gênero "g:ID"; "g:adulto" → Adultos.
   * O que não existir mais (Top Semanal, Oscar) cai em Todos na tela. Os botões de ano ("ano:2026", #186) são válidos.
   */
  function idDoMenu(id) {
    id = String(id || 'all');
    if (id === 'fav') return 'lista';
    if (id === 'g:adulto' || id === 'g:adultos') return ID_ADULTO;
    if (id.indexOf('c:') === 0) return 'g:' + id.slice(2);
    return id;
  }

  /* ---------- gêneros ---------- */

  /** Nome limpo da categoria do provedor pelo id ("Filmes - Drama" → "Drama"); '^ID' = nome da mãe. */
  function mapaCategorias(categorias) {
    var m = {}, nomes = {};
    (categorias || []).forEach(function (c) { nomes[c.id] = c.name; m[c.id] = L.limparNomeCategoria(c.name); });
    (categorias || []).forEach(function (c) { if (c.pai && nomes[c.pai]) m['^' + c.id] = L.limparNomeCategoria(nomes[c.pai]); });
    return m;
  }

  /** Gêneros fixos de um nome ("Sci-Fi & Fantasy" → Ficção + Fantasia). */
  var cacheGeneros = {}, nCacheGeneros = 0;
  function generosDoNome(n) {
    // Lembra a resposta de cada nome (poucas categorias, perguntadas milhares de vezes na montagem do menu)
    var chave = String(n);
    if (Object.prototype.hasOwnProperty.call(cacheGeneros, chave)) return cacheGeneros[chave];
    var k = norm(n);
    var r = GENEROS.filter(function (g) { return g.bate.some(function (re) { return re.test(k); }); });
    if (nCacheGeneros++ > 5000) { cacheGeneros = {}; nCacheGeneros = 0; }
    cacheGeneros[chave] = r;
    return r;
  }

  /** Categorias do título (a principal e as outras, se o título estiver em várias). */
  function idsDoItem(x) { return (x.cs && x.cs.length ? x.cs : (x.c != null && x.c !== '' ? [x.c] : [])).map(String); }

  /**
   * Gêneros fixos de um título, cada um { chave, nome }: pelas categorias do provedor (menos streaming)
   * e pelos gêneros que vieram com o título (campo `g`, ou `info.genre` da demonstração).
   */
  function generosDoItem(x, cats) {
    if (x.adulto) return [];
    var nomes = idsDoItem(x).map(function (i) { return cats[i]; }).filter(function (n) { return n && !L.ehStreaming(n); });
    var extra = x.g || (x.info && x.info.genre) || '';
    String(extra).split(/[,/|]/).forEach(function (s) { if (s.trim()) nomes.push(s.trim()); });
    var vistos = {}, out = [];
    nomes.forEach(function (n) {
      generosDoNome(n).forEach(function (g) { if (!vistos[g.chave]) { vistos[g.chave] = true; out.push({ chave: g.chave, nome: g.nome }); } });
    });
    return out;
  }

  /**
   * "Outros" de um título: as categorias do provedor que não são gênero fixo, nem streaming, nem
   * agrupamento (Lançamentos, 4K...). Ex.: Marvel, DC Comics, Legendados, Novelas Turcas. Cada uma { chave, nome }.
   */
  function outrosDoItem(x, cats) {
    if (x.adulto) return [];
    var out = [], vistos = {};
    idsDoItem(x).forEach(function (i) {
      var n = cats[i];
      if (!n || L.ehStreaming(n) || generosDoNome(n).length) return;
      var nome = G ? G.limparNome(n) : n, k = norm(nome);
      if (!k || NAO_MENU.some(function (re) { return re.test(k); }) || vistos[k]) return;
      vistos[k] = true; out.push({ chave: k, nome: nome });
    });
    return out;
  }

  /** Streaming do título: só quando a categoria do provedor é um streaming (Netflix, Disney+...). */
  function streamingDoItem(x, cats) {
    var out = [], vistos = {};
    idsDoItem(x).forEach(function (i) {
      [cats[i], cats['^' + i]].forEach(function (n) {
        if (n && L.ehStreaming(n) && !vistos[norm(n)]) { vistos[norm(n)] = true; out.push({ chave: norm(n), nome: n }); }
      });
    });
    return out;
  }

  /**
   * Marcas dos streamings (#237/#239): cor e símbolo de cada um. Não usamos imagem de logotipo (não há arquivo
   * de terceiros no repositório): a marca é um selo pequeno com a cor da empresa e a letra/símbolo dela.
   * Para incluir uma plataforma nova: uma linha aqui.
   */
  var MARCAS = [
    { chave: 'netflix', bate: /netflix/, sigla: 'N', cor: '#e50914', texto: '#ffffff', nome: 'Netflix' },
    { chave: 'disney', bate: /disney/, sigla: 'D+', cor: '#113ccf', texto: '#ffffff', nome: 'Disney+' },
    { chave: 'prime', bate: /amazon|prime\s*video/, sigla: 'P', cor: '#00a8e1', texto: '#ffffff', nome: 'Prime Video' },
    { chave: 'max', bate: /hbo|\bmax\b/, sigla: 'M', cor: '#5a2ca0', texto: '#ffffff', nome: 'Max' },
    { chave: 'apple', bate: /apple/, sigla: 'tv', cor: '#1d1d1f', texto: '#ffffff', nome: 'Apple TV+' },
    { chave: 'globoplay', bate: /globoplay/, sigla: 'G', cor: '#ff3b30', texto: '#ffffff', nome: 'Globoplay' },
    { chave: 'paramount', bate: /paramount/, sigla: 'P+', cor: '#0064ff', texto: '#ffffff', nome: 'Paramount+' },
    { chave: 'star', bate: /star\s*\+|starplus|\bstar\b/, sigla: 'S+', cor: '#1f3a8a', texto: '#ffffff', nome: 'Star+' },
    { chave: 'crunchyroll', bate: /crunchyroll/, sigla: 'C', cor: '#f47521', texto: '#ffffff', nome: 'Crunchyroll' },
    { chave: 'telecine', bate: /telecine/, sigla: 'T', cor: '#e2001a', texto: '#ffffff', nome: 'Telecine' }
  ];
  var CORES_GENERICAS = ['#0f766e', '#7c3aed', '#b45309', '#be185d', '#0369a1'];

  /**
   * Marca de uma categoria de streaming: { chave, nome, sigla, cor, texto }. Sem marca própria usa a inicial
   * numa cor fixa (sempre a mesma para o mesmo nome). Categoria que não é streaming (gênero) = null.
   */
  function marcaDoStreaming(nome) {
    if (!nome || !L.ehStreaming(nome)) return null;
    var limpo = L.limparNomeCategoria(nome), k = norm(limpo);
    for (var i = 0; i < MARCAS.length; i++) {
      var m = MARCAS[i];
      if (m.bate.test(k)) return { chave: m.chave, nome: m.nome, sigla: m.sigla, cor: m.cor, texto: m.texto };
    }
    var soma = 0; for (var j = 0; j < k.length; j++) soma += k.charCodeAt(j);
    return { chave: k, nome: limpo, sigla: limpo.charAt(0).toUpperCase(), cor: CORES_GENERICAS[soma % CORES_GENERICAS.length], texto: '#ffffff' };
  }

  /** Marcas dos streamings de um título (sem repetir, ex.: "Netflix" e "Filmes - Netflix" viram uma). */
  function marcasDoTitulo(x, categorias) {
    if (!x) return [];
    var vistas = {}, out = [];
    streamingDoItem(x, mapaCategorias(categorias)).forEach(function (s) {
      var m = marcaDoStreaming(s.nome);
      if (m && !vistas[m.chave]) { vistas[m.chave] = true; out.push(m); }
    });
    return out;
  }

  /** País (não vem do provedor: vem da ficha do TMDB já guardada neste aparelho, campo `pais`). */
  function paisDoItem(x) {
    // fichas guardadas antes da correção podem ter sigla ou nome em inglês: normaliza aqui também, e junta os repetidos
    return (P ? P.nomesDosPaises(x.pais) : (x.pais || [])).map(function (p) { return { chave: norm(p), nome: p }; });
  }

  /**
   * Anos que viram botão no menu (#186): o ano atual e, de janeiro a março, também o anterior
   * (em fev/2027: 2027 e 2026). O relógio vem de fora (`hoje`), assim o teste não depende do dia em que roda.
   */
  function anosDoMenu(hoje) {
    var d = hoje instanceof Date ? hoje : new Date(), ano = d.getFullYear();
    return d.getMonth() <= 2 ? [ano, ano - 1] : [ano];
  }

  /** Streamings que existem na lista: [{ chave, nome }] com pelo menos 1 título, em ordem A–Z. */
  function streamingsDaLista(itens, cats) {
    var por = {};
    L.semAdulto(itens).forEach(function (x) { streamingDoItem(x, cats).forEach(function (s) { if (!por[s.chave]) por[s.chave] = s; }); });
    return Object.keys(por).map(function (k) { return por[k]; }).sort(function (a, b) { return a.chave.localeCompare(b.chave, 'pt-BR'); });
  }

  /* ---------- itens de cada botão ---------- */

  /** Títulos de uma lista de ids, na ordem dos ids, sem repetir e sem os que sumiram da lista do provedor. */
  function porIds(itens, ids) {
    var por = {}, visto = {};
    itens.forEach(function (x) { por[x.id] = x; });
    return (ids || []).filter(function (i) { if (visto[i]) return false; visto[i] = true; return true; })
      .map(function (i) { return por[i]; }).filter(Boolean);
  }

  /**
   * Faixas do alfabeto para repartir uma categoria adulta enorme em subcategorias (#376): quem entra em
   * "Adultos +18" com 11 mil títulos carregava tudo de uma vez. Cada faixa vira um botão com ⤷ embaixo da categoria.
   * Faixas fixas (e não "tantos por faixa") para o menu ser sempre igual e previsível.
   */
  var FAIXAS = [
    { chave: '09', rotulo: '0–9', re: /^[0-9]/ }, { chave: 'AC', rotulo: 'A–C', re: /^[a-c]/ }, { chave: 'DF', rotulo: 'D–F', re: /^[d-f]/ },
    { chave: 'GI', rotulo: 'G–I', re: /^[g-i]/ }, { chave: 'JL', rotulo: 'J–L', re: /^[j-l]/ }, { chave: 'MO', rotulo: 'M–O', re: /^[m-o]/ },
    { chave: 'PR', rotulo: 'P–R', re: /^[p-r]/ }, { chave: 'SU', rotulo: 'S–U', re: /^[s-u]/ }, { chave: 'VZ', rotulo: 'V–Z', re: /^[v-z]/ }
  ];
  /** Só divide categorias adultas com mais títulos que isto. */
  var LIMITE_SEM_FAIXAS = 600;
  /** Faixa do título pela 1ª letra/número do nome (sem acento, ignorando aspas e símbolos); título sem letra fica em 0–9. */
  function chaveDaFaixa(x) {
    var c = norm(x.n || '').replace(/[^a-z0-9]/g, '').charAt(0);
    if (!c) return '09';
    for (var i = 0; i < FAIXAS.length; i++) if (FAIXAS[i].re.test(c)) return FAIXAS[i].chave;
    return '09';
  }

  /**
   * Itens de um botão do menu.
   * ids: cont | lista | new | ano:AAAA | all | gen | g:CHAVE | g:outros | o:CHAVE | str | s:CHAVE | adulto | a:IDCATEGORIA
   * ctx: { tipo, itens, categorias, minhaLista[ids na ordem em que foram adicionados], minhasNotas[ids dos títulos avaliados], historico[ids, mais recente primeiro] }
   */
  function itensDoMenu(id, ctx) {
    id = idDoMenu(id);
    var cats = mapaCategorias(ctx.categorias);
    // conteúdo adulto só na própria categoria (e na Minha lista, se a pessoa pôs lá) — issue #116
    var normais = L.semAdulto(ctx.itens);
    if (id === 'all') return normais;
    // Gênero: os títulos que têm algum gênero (do provedor ou do TMDB) — #187
    if (id === 'gen') return normais.filter(function (x) { return generosDoItem(x, cats).length > 0 || outrosDoItem(x, cats).length > 0; });
    // Streaming: os que estão em alguma plataforma; "s:CHAVE" = só aquela plataforma — #187
    if (id === 'str') return normais.filter(function (x) { return streamingDoItem(x, cats).length > 0; });
    if (id.indexOf('s:') === 0) { var sc = id.slice(2); return normais.filter(function (x) { return streamingDoItem(x, cats).some(function (s) { return s.chave === sc; }); }); }
    // Ano: os títulos lançados naquele ano — #186
    if (id.indexOf('ano:') === 0) { var ano = id.slice(4); return normais.filter(function (x) { return String(x.y) === ano; }); }
    if (id === 'notas') return porIds(ctx.itens, ctx.minhasNotas || []); // só os títulos que o perfil avaliou (#207)
    if (id === 'lista') return porIds(ctx.itens, (ctx.minhaLista || []).slice().reverse()); // o último adicionado primeiro
    if (id === 'cont') return porIds(ctx.itens, ctx.historico).slice(0, LIMITE_CONTINUAR[ctx.tipo] || 20);
    if (id === 'new') return L.itensDoMenu('new', ctx);
    if (id === ID_ADULTO) return ctx.itens.filter(function (x) { return x.adulto; });
    if (id.indexOf('a:') === 0 && id.indexOf('|') > 0) { // faixa do alfabeto dentro de uma subcategoria adulta (#376)
      var pf = id.slice(2).split('|');
      return ctx.itens.filter(function (x) { return x.adulto && idsDoItem(x).indexOf(pf[0]) >= 0 && chaveDaFaixa(x) === pf[1]; });
    }
    if (id.indexOf('a:') === 0) { var c = id.slice(2); return ctx.itens.filter(function (x) { return x.adulto && idsDoItem(x).indexOf(c) >= 0; }); }
    if (id === 'g:outros') return normais.filter(function (x) { return outrosDoItem(x, cats).length > 0; });
    if (id.indexOf('o:') === 0) { var o = id.slice(2); return normais.filter(function (x) { return outrosDoItem(x, cats).some(function (g) { return g.chave === o; }); }); }
    if (id.indexOf('g:') === 0) {
      var chave = id.slice(2);
      // aceita também o id de uma categoria antiga do provedor (guardado no aparelho antes do #110)
      var porCat = cats[chave] ? (generosDoNome(cats[chave])[0] || {}).chave : chave;
      return normais.filter(function (x) { return generosDoItem(x, cats).some(function (g) { return g.chave === porCat; }); });
    }
    return normais;
  }

  /**
   * Ordem enquanto a pessoa não escolhe outra no combo: Continuar assistindo segue o histórico,
   * Minha lista segue a ordem em que foi adicionado, Últimos adicionados segue a data, o resto A–Z.
   */
  function ordemPadrao(id) {
    id = idDoMenu(id);
    if (id === 'lista' || id === 'cont') return 'historico';
    if (id === 'new') return 'recentes';
    return 'az';
  }

  function porNome(a, b) { return norm(a.rotulo).localeCompare(norm(b.rotulo), 'pt-BR'); }

  /**
   * Contagens do menu em UMA passada pela lista (Filmes/Séries com 43 mil títulos levavam 15 s porque cada botão
   * refazia a conta inteira). Cada título é examinado uma vez; botões que não são desse tipo (Continuar, Minha lista...)
   * seguem pelo caminho normal (contaLenta), que é barato. O resultado é igual ao de itensDoMenu(id).length.
   */
  function contagemRapida(ctx, cats, contaLenta) {
    var n = { gen: 0, outros: 0, str: 0 }, porGenero = {}, porOutro = {}, porStreaming = {}, porAno = {}, adultos = 0, porCatAdulta = {}, porFaixaAdulta = {};
    (ctx.itens || []).forEach(function (x) {
      if (x.adulto) {
        adultos++;
        var fx = chaveDaFaixa(x);
        idsDoItem(x).forEach(function (c) { porCatAdulta[c] = (porCatAdulta[c] || 0) + 1; porFaixaAdulta[c + '|' + fx] = (porFaixaAdulta[c + '|' + fx] || 0) + 1; });
        return;
      }
      var g = generosDoItem(x, cats), o = outrosDoItem(x, cats), st = streamingDoItem(x, cats);
      if (g.length || o.length) n.gen++;
      g.forEach(function (i) { porGenero[i.chave] = (porGenero[i.chave] || 0) + 1; });
      if (o.length) n.outros++;
      o.forEach(function (i) { porOutro[i.chave] = (porOutro[i.chave] || 0) + 1; });
      if (st.length) n.str++;
      st.forEach(function (i) { porStreaming[i.chave] = (porStreaming[i.chave] || 0) + 1; });
      var a = String(x.y); porAno[a] = (porAno[a] || 0) + 1;
    });
    return function (id) {
      id = idDoMenu(id);
      if (id === 'gen') return n.gen;
      if (id === 'str') return n.str;
      if (id === 'g:outros') return n.outros;
      if (id === ID_ADULTO) return adultos;
      if (id.indexOf('a:') === 0 && id.indexOf('|') > 0) return porFaixaAdulta[id.slice(2)] || 0;
      if (id.indexOf('a:') === 0) return porCatAdulta[id.slice(2)] || 0;
      if (id.indexOf('o:') === 0) return porOutro[id.slice(2)] || 0;
      if (id.indexOf('s:') === 0) return porStreaming[id.slice(2)] || 0;
      if (id.indexOf('ano:') === 0) return porAno[id.slice(4)] || 0;
      if (id.indexOf('g:') === 0 && id !== 'g:outros') {
        var chave = id.slice(2), porCat = cats[chave] ? (generosDoNome(cats[chave])[0] || {}).chave : chave;
        return porGenero[porCat] || 0;
      }
      return contaLenta(id);
    };
  }

  /**
   * Menu da esquerda de Filmes/Séries, na ordem da árvore do Cadu (14/dez/2026). Cada botão:
   * { id, rotulo, n, nivel, pai?, temFilhas?, adulto? }. Gêneros fixos aparecem mesmo com (0)
   * (é a lista do Cadu); "Outros" só lista as categorias que têm título; Adultos só existe se a lista tiver adulto.
   */
  function montarMenu(ctx) {
    var cats = mapaCategorias(ctx.categorias);
    var contaLenta = function (id) { return itensDoMenu(id, ctx).length; };
    var conta = contagemRapida(ctx, cats, contaLenta);
    var menu = [];
    fixos(ctx.tipo).forEach(function (f) {
      // os botões de ano ficam entre "Últimos adicionados" e "Todos" (#186)
      if (f.id === 'all') anosDoMenu(ctx.hoje).forEach(function (a) { menu.push({ id: 'ano:' + a, rotulo: String(a), n: conta('ano:' + a), nivel: 0 }); });
      menu.push({ id: f.id, rotulo: f.rotulo, n: conta(f.id), nivel: 0 });
    });

    menu.push({ id: 'gen', rotulo: 'Gênero', n: conta('gen'), nivel: 0, temFilhas: true });
    // só gênero que tem pelo menos 1 título vira botão (#187)
    GENEROS.forEach(function (g) { var n = conta('g:' + g.chave); if (n > 0) menu.push({ id: 'g:' + g.chave, rotulo: g.nome, n: n, nivel: 1, pai: 'gen' }); });
    var outros = {};
    L.semAdulto(ctx.itens).forEach(function (x) { outrosDoItem(x, cats).forEach(function (o) { if (!outros[o.chave]) outros[o.chave] = o.nome; }); });
    var filhasOutros = Object.keys(outros).map(function (k) { return { id: 'o:' + k, rotulo: outros[k], n: conta('o:' + k), nivel: 2, pai: 'g:outros' }; }).sort(porNome);
    if (filhasOutros.length) menu.push({ id: 'g:outros', rotulo: 'Outros', n: conta('g:outros'), nivel: 1, pai: 'gen', temFilhas: true });
    menu = menu.concat(filhasOutros);

    // Streaming (#187): mesma ideia do Gênero, só com as plataformas que têm título
    var streamings = streamingsDaLista(ctx.itens, cats);
    if (streamings.length) {
      menu.push({ id: 'str', rotulo: 'Streaming', n: conta('str'), nivel: 0, temFilhas: true });
      streamings.forEach(function (s) { menu.push({ id: 's:' + s.chave, rotulo: s.nome, n: conta('s:' + s.chave), nivel: 1, pai: 'str' }); });
    }

    // Adultos some quando a pessoa desligou "Mostrar Adultos" em Configurações (#189)
    var adultos = (ctx.categorias || []).filter(function (c) { return c.adulto && c.pai; });
    var nAdulto = ctx.mostrarAdulto === false ? 0 : conta(ID_ADULTO);
    if (nAdulto > 0) {
      menu.push({ id: ID_ADULTO, rotulo: G ? G.ROTULO_ADULTO : 'Adultos', n: nAdulto, nivel: 0, temFilhas: adultos.length > 0, adulto: true, chave: 'adulto' });
      adultos.forEach(function (c) {
        var m = { id: 'a:' + c.id, rotulo: c.name, n: conta('a:' + c.id), nivel: 1, pai: ID_ADULTO, adulto: true };
        if (m.n <= 0) return;
        // categoria adulta enorme: vira mãe de faixas A–C, D–F... (#376), para não carregar 11 mil capas de uma vez
        var faixas = m.n > LIMITE_SEM_FAIXAS ? FAIXAS.map(function (f) { return { id: 'a:' + c.id + '|' + f.chave, rotulo: f.rotulo, n: conta('a:' + c.id + '|' + f.chave), nivel: 2, pai: m.id, adulto: true }; }).filter(function (f) { return f.n > 0; }) : [];
        if (faixas.length > 1) m.temFilhas = true; else faixas = [];
        menu.push(m);
        faixas.forEach(function (f) { menu.push(f); });
      });
    }
    return menu;
  }
  /* ---- Filtros extras do TMDB (#208): classificação, duração e idioma. Só valem para títulos que têm o dado. ---- */

  /** Classificação indicativa na ordem de gravidade (a ordem do combo não é A–Z). */
  var CLASSIFICACOES = [
    { chave: 'L', nome: 'Livre' }, { chave: '10', nome: '10 anos' }, { chave: '12', nome: '12 anos' },
    { chave: '14', nome: '14 anos' }, { chave: '16', nome: '16 anos' }, { chave: '18', nome: '18 anos' }
  ];
  function classificacaoDoItem(x) {
    var c = CLASSIFICACOES.filter(function (k) { return k.chave === String(x.cla || ''); })[0];
    return c ? [c] : [];
  }

  /** Duração em faixas (filme = tempo do filme; série = tempo de um episódio). Sem minutos, sem faixa. */
  var DURACOES = [
    { chave: 'ate30', nome: 'Até 30 min', ate: 30 }, { chave: '30a60', nome: '30 a 60 min', ate: 60 },
    { chave: '60a120', nome: '60 a 120 min', ate: 120 }, { chave: 'mais120', nome: 'Mais de 120 min', ate: Infinity }
  ];
  function duracaoDoItem(x) {
    var m = Number(x.dur);
    if (!(m > 0)) return [];
    var f = DURACOES.filter(function (d) { return m <= d.ate; })[0];
    return [{ chave: f.chave, nome: f.nome }];
  }

  /** Nome em português dos idiomas mais comuns; código desconhecido aparece em maiúsculas (ex.: "SV"). */
  var IDIOMAS = { en: 'Inglês', pt: 'Português', es: 'Espanhol', fr: 'Francês', it: 'Italiano', de: 'Alemão', ja: 'Japonês',
    ko: 'Coreano', zh: 'Chinês', cn: 'Chinês', ru: 'Russo', hi: 'Hindi', tr: 'Turco', sv: 'Sueco', da: 'Dinamarquês',
    nl: 'Holandês', pl: 'Polonês', ar: 'Árabe', th: 'Tailandês', no: 'Norueguês', fi: 'Finlandês' };
  function idiomaDoItem(x) {
    var c = String(x.idi || '').toLowerCase();
    return c ? [{ chave: c, nome: IDIOMAS[c] || c.toUpperCase() }] : [];
  }

  /**
   * Põe nos títulos da lista o que a ficha do TMDB já contou neste aparelho (fichas: { id: { pais, classificacao, duracao, idioma } }).
   * Título sem ficha segue igual. Não muda a lista guardada: devolve cópias só dos que ganham dado.
   */
  function comFichasDoTmdb(itens, fichas) {
    if (!fichas) return itens;
    return itens.map(function (x) {
      var f = fichas[x.id];
      if (!f) return x;
      return Object.assign({}, x, { pais: f.pais && f.pais.length ? f.pais : x.pais, cla: f.classificacao || '', dur: f.duracao || 0, idi: f.idioma || '' });
    });
  }

  /**
   * Quais títulos pedir ao TMDB para preencher País e Idioma (aos poucos, em segundo plano): os que ainda NÃO têm ficha
   * neste aparelho (nem a que o detalhe guardou, nem a que o lote já tentou), sem adulto, os com capa e nota primeiro
   * (são os que a pessoa mais vê). Devolve até `max` como { id, titulo, ano }.
   */
  function proximoLote(itens, fichas, max) {
    var f = fichas || {};
    return (itens || []).filter(function (x) { return x && x.id != null && x.n && !x.adulto && !f[x.id]; })
      .sort(function (a, b) { return (b.p ? 1 : 0) - (a.p ? 1 : 0) || (b.r || 0) - (a.r || 0); })
      .slice(0, max || 24).map(function (x) { return { id: String(x.id), titulo: x.n, ano: x.y || undefined }; });
  }

  /* ---------- filtros de "Todos" ---------- */

  // Ordem da árvore do Cadu: Ano de lançamento, Gênero, Nota, País, Plataforma de streaming
  var CAMPOS = ['ano', 'genero', 'nota', 'pais', 'classificacao', 'duracao', 'idioma', 'streaming'];
  // Combos que aparecem na tela (#192): Gênero e Streaming viraram botões do menu; os dois continuam existindo aqui
  // só porque o endereço dos links antigos e os testes ainda os entendem.
  var CAMPOS_DOS_COMBOS = ['ano', 'nota', 'pais', 'classificacao', 'duracao', 'idioma'];

  /** Valores de um título para cada filtro (sempre lista de { chave, nome }). */
  function valores(campo, x, cats) {
    if (campo === 'ano') return x.y ? [{ chave: String(x.y), nome: String(x.y) }] : [];
    if (campo === 'pais') return paisDoItem(x);
    if (campo === 'classificacao') return classificacaoDoItem(x);
    if (campo === 'duracao') return duracaoDoItem(x);
    if (campo === 'idioma') return idiomaDoItem(x);
    if (campo === 'streaming') return streamingDoItem(x, cats);
    if (campo === 'genero') return generosDoItem(x, cats);
    return [];
  }

  /** O título passa no filtro? Nota é "a partir de" (8 = nota 8,00 ou mais); os outros são "igual a". */
  function passa(campo, valor, x, cats) {
    if (!valor) return true;
    if (campo === 'nota') return x.r != null && x.r >= Number(valor);
    return valores(campo, x, cats).some(function (v) { return v.chave === valor; });
  }

  function filtrar(itens, filtros, cats, exceto) {
    return itens.filter(function (x) {
      return CAMPOS.every(function (c) { return c === exceto || passa(c, (filtros || {})[c], x, cats); });
    });
  }

  /** Aplica todos os filtros escolhidos de uma vez: cada um restringe mais. filtros: { ano, genero, nota, pais, classificacao, duracao, idioma, streaming } */
  function aplicarFiltros(itens, filtros, categorias) { return filtrar(itens, filtros, mapaCategorias(categorias)); }

  /** "8" → "8,00 ou mais" (nota sempre com duas casas e vírgula, regra do Cadu). */
  function rotuloNota(n) { return n.toFixed(2).replace('.', ',') + ' ou mais'; }

  /**
   * Opções de cada combo com a contagem, considerando os OUTROS filtros já escolhidos
   * (assim nunca aparece uma opção que leva a lista vazia). Ano do mais novo ao mais antigo;
   * Gênero na ordem da lista fixa; o resto A–Z. Devolve { ano:[{valor, rotulo, n}], genero, nota, pais, streaming }.
   */
  function opcoesDosFiltros(itens, filtros, categorias, notaPedida, campos) {
    var cats = mapaCategorias(categorias), out = {};
    itens = L.semAdulto(itens); // os combos são de "Todos", que não mostra conteúdo adulto (issue #116)
    var ordemGenero = GENEROS.map(function (g) { return g.chave; });
    (campos || CAMPOS).forEach(function (campo) { // `campos`: a tela só pede os combos que mostra (Gênero e Streaming são botões do menu e custavam 2 das 8 passadas por 43 mil títulos)
      var base = filtrar(itens, filtros, cats, campo);
      if (campo === 'nota') {
        // a nota pedida pelo link do detalhe (ex.: 3) aparece no combo mesmo fora das faixas fixas
        var faixas = NOTAS.slice();
        var pedida = Number((filtros || {}).nota || notaPedida); // notaPedida: a nota do link, mesmo com o catálogo completo nos combos
        if (pedida && faixas.indexOf(pedida) < 0) { faixas.push(pedida); faixas.sort(function (a, b) { return b - a; }); }
        out.nota = faixas.map(function (n) {
          return { valor: String(n), rotulo: rotuloNota(n), n: base.filter(function (x) { return x.r != null && x.r >= n; }).length };
        }).filter(function (o) { return o.n > 0; });
        return;
      }
      var por = {};
      base.forEach(function (x) {
        valores(campo, x, cats).forEach(function (v) { if (!por[v.chave]) por[v.chave] = { valor: v.chave, rotulo: v.nome, n: 0 }; por[v.chave].n++; });
      });
      var lista = Object.keys(por).map(function (k) { return por[k]; });
      if (campo === 'ano') lista.sort(function (a, b) { return Number(b.valor) - Number(a.valor); });
      else if (campo === 'genero') lista.sort(function (a, b) { return ordemGenero.indexOf(a.valor) - ordemGenero.indexOf(b.valor); });
      else if (campo === 'classificacao') lista.sort(function (a, b) { return CLASSIFICACOES.map(function (k) { return k.chave; }).indexOf(a.valor) - CLASSIFICACOES.map(function (k) { return k.chave; }).indexOf(b.valor); });
      else if (campo === 'duracao') lista.sort(function (a, b) { return DURACOES.map(function (k) { return k.chave; }).indexOf(a.valor) - DURACOES.map(function (k) { return k.chave; }).indexOf(b.valor); });
      else lista.sort(function (a, b) { return a.valor.localeCompare(b.valor, 'pt-BR'); });
      out[campo] = lista;
    });
    return out;
  }

  /**
   * "Você também pode gostar:" do detalhe (pedido do Cadu, 14/dez/2026): títulos do MESMO tipo (a lista já é só
   * de filmes ou só de séries) e do MESMO gênero. Os que dividem mais gêneros vêm primeiro; depois os com capa
   * e a nota maior. Sem o próprio título e sem adulto (a não ser que o aberto seja adulto).
   * Título sem gênero conhecido: cai nos da mesma categoria do provedor. Até `max` (20).
   */
  function vocePodeGostar(itens, item, categorias, max) {
    if (!item) return [];
    var cats = mapaCategorias(categorias), limite = max || 20;
    var meus = generosDoItem(item, cats).map(function (g) { return g.chave; });
    var candidatos = (itens || []).filter(function (x) { return x && x.id !== item.id && !!x.adulto === !!item.adulto; });
    var pontos = {};
    var escolhidos = meus.length ? candidatos.filter(function (x) {
      var n = generosDoItem(x, cats).filter(function (g) { return meus.indexOf(g.chave) >= 0; }).length;
      pontos[x.id] = n;
      return n > 0;
    }) : candidatos.filter(function (x) { return item.c != null && x.c === item.c; });
    return escolhidos.slice().sort(function (a, b) {
      return (pontos[b.id] || 0) - (pontos[a.id] || 0) || (b.p ? 1 : 0) - (a.p ? 1 : 0) || (b.r || 0) - (a.r || 0);
    }).slice(0, limite);
  }

  /** Chave do gênero fixo de um nome ("Mistério" → "terror"); '' quando não é gênero do menu. */
  /** Chave do país no filtro (a mesma de paisDoItem): o nome sem acento/maiúscula. */
  function chaveDoPais(nome) { return nome ? norm(nome) : ''; }

  /**
   * Chave do botão "Streaming" do menu que corresponde a um nome (ex.: o "Netflix" do logo do TMDB), ou '' se a lista
   * não tem esse streaming (aí o logo fica sem link, nunca leva a uma lista vazia). Compara pela marca (Netflix = "Filmes - Netflix").
   */
  function chaveDoStreaming(nome, itens, cats) {
    var alvo = marcaDoStreaming(nome); if (!alvo) return '';
    var achou = streamingsDaLista(itens || [], mapaCategorias(cats || [])).filter(function (s) { var m = marcaDoStreaming(s.nome); return m && m.chave === alvo.chave; })[0];
    return achou ? achou.chave : '';
  }

  function chaveDoGenero(nome) { var g = generosDoNome(nome)[0]; return g ? g.chave : ''; }

  /**
   * Categoria e filtros pedidos pelo endereço da listagem (links do detalhe: ano, nota, gênero).
   * "?c=all&ano=2007" → { cat: 'all', filtros: { ano: '2007' } }. Sem nada disso → null.
   */
  function pedidoDoEndereco(busca) {
    var q = new URLSearchParams(busca || ''), filtros = {}, algum = false;
    var cat = idDoMenu(q.get('c') || 'all');
    CAMPOS.forEach(function (c) { if (q.get(c)) { filtros[c] = q.get(c); algum = true; } });
    // Gênero não é mais combo (#192): o link do gênero abre o botão dele no menu
    if (filtros.genero) { cat = 'g:' + filtros.genero; delete filtros.genero; }
    delete filtros.streaming;
    if (!q.get('c') && !algum) return null;
    return { cat: cat, filtros: filtros };
  }

  /** Mensagem da lista vazia, por categoria (nunca vazia sem explicar o motivo). */
  function mensagemVazia(id, ctx) {
    id = idDoMenu(id);
    if (id === 'lista') return 'Sua lista está vazia. Abra um título e toque em "Add Lista".';
    if (id === 'cont') return 'Você ainda não começou a assistir nenhum título.';
    if (id === 'notas') return 'Você ainda não deu nota a nenhum título. Abra um título e toque em "Dar nota".';
    if (id.indexOf('g:') === 0) return 'A sua lista não tem títulos deste gênero.';
    return 'Nada encontrado.';
  }

  var API = {
    CAMPOS: CAMPOS, CAMPOS_DOS_COMBOS: CAMPOS_DOS_COMBOS, comFichasDoTmdb: comFichasDoTmdb, proximoLote: proximoLote, anosDoMenu: anosDoMenu, GENEROS: GENEROS, ID_ADULTO: ID_ADULTO, LIMITE_CONTINUAR: LIMITE_CONTINUAR,
    idDoMenu: idDoMenu, montarMenu: montarMenu, itensDoMenu: itensDoMenu, ordemPadrao: ordemPadrao,
    aplicarFiltros: aplicarFiltros, opcoesDosFiltros: opcoesDosFiltros, mensagemVazia: mensagemVazia,
    generosDoItem: generosDoItem, outrosDoItem: outrosDoItem, rotuloLista: rotuloLista,
    marcaDoStreaming: marcaDoStreaming, marcasDoTitulo: marcasDoTitulo, vocePodeGostar: vocePodeGostar, chaveDoGenero: chaveDoGenero, chaveDoPais: chaveDoPais, chaveDoStreaming: chaveDoStreaming, pedidoDoEndereco: pedidoDoEndereco // detalhe refeito (14/dez/2026)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLCatalogo = API;
})(typeof window !== 'undefined' ? window : globalThis);
