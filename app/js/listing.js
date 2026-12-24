/**
 * Listagem: título e ordenação no topo, menu de botões à esquerda e títulos à direita.
 * Usada por filmes.html e series.html (window.KIND = movie | series).
 * A TV ao Vivo tem tela própria, em colunas (js/tv.js, issue #98).
 * A lógica está em módulos puros testados no Node: busca e ordem em js/listagem.js; menu em árvore
 * (Continuar assistindo, Minha Lista, Gênero › Outros, Adultos) e filtros de "Todos" em js/regras-catalogo.js (#110, #118);
 * Senha de Bloqueio em js/bloqueio.js (#118): categoria bloqueada mostra a tela de senha no lugar dos títulos.
 * Regras: docs/REGRAS_DE_NEGOCIO.md (seção Listagens).
 */
(function () {
  if (!CL.guard(true)) return;
  var h = React.createElement, C = window.CinemaLivre, L = window.CLListagem, K = window.CLCatalogo, KIND = window.KIND;
  var TITLE = { movie: 'FILMES', series: 'SÉRIES' }[KIND];
  var UNIT = { movie: 'títulos', series: 'séries' }[KIND];
  var PAGE = 40;
  var ORDENS = [
    { value: 'az', label: 'De A até Z' },
    { value: 'za', label: 'De Z até A' },
    { value: 'lancamento', label: 'Data de lançamento' },
    { value: 'nota', label: 'Melhor nota' },
    { value: 'recentes', label: 'Adicionados recentemente' }
  ];

  /* ----- voltar para a lista no mesmo lugar (issue #54) -----
     Ao abrir um título guardamos categoria, busca, ordem, quantidade e altura da rolagem; ao VOLTAR
     (botão voltar do navegador/controle) a lista reaparece exatamente assim. Entrando pelo Início, começa do topo. */
  var CHAVE = 'cl.lista.' + KIND;
  var atual = { cat: 'all', q: '', ordem: '', limit: 40, filtros: {} }; // atualizado a cada desenho da tela

  /* Combos de filtro que aparecem em "Todos": só Ano de lançamento, Nota e País (#192; Gênero e Streaming viraram
     botões do menu, #187). País ainda não vem na lista do provedor: o combo aparece desligado e com aviso do motivo
     até o TMDB (#160) preencher o país dos títulos. */
  var FILTROS = [
    { campo: 'ano', rotulo: 'Ano de lançamento' }, { campo: 'nota', rotulo: 'Nota' }, { campo: 'pais', rotulo: 'País' },
    { campo: 'classificacao', rotulo: 'Classificação' }, { campo: 'duracao', rotulo: 'Duração' }, { campo: 'idioma', rotulo: 'Idioma original' }
  ];
  /* #208: País, Classificação, Duração e Idioma vêm do TMDB. Guardamos no aparelho um resumo por título (id → dados) e,
     com a lista de "Todos" na tela, buscamos em segundo plano os dados dos títulos que ainda não temos (poucos de cada vez,
     o servidor já guarda em cache). Filtro sem nenhum dado continua escondido (#209). */
  var CHAVE_TMDB = 'tmdbIdx.' + KIND;
  var LOTE_TMDB = 6;
  var A = window.CLAssistir;

  /**
   * Campo de busca com teclado na tela só na TV (#64, #119): o foco no campo abre o teclado FLUTUANTE, que aparece por cima
   * da página e não empurra nada. Celular, tablet e computador usam o teclado do aparelho. Usado na busca de título e na de categoria (#184).
   */
  function CampoBusca(props) {
    var tk = React.useState(false), teclado = tk[0], setTeclado = tk[1];
    var ref = React.useRef(null), semReabrir = React.useRef(false);
    return h('div', {
      ref: ref, className: props.className,
      // ↓ no campo com o teclado aberto vai para a 1ª tecla ("a"), não para a tecla que estiver mais perto do meio
      onKeyDown: function (ev) {
        if (!teclado || ev.key !== 'ArrowDown' || ev.target.tagName !== 'INPUT') return;
        var k = ref.current.querySelector('.cl-kb__key');
        if (k) { ev.preventDefault(); ev.stopPropagation(); k.focus(); }
      },
      onFocus: function (ev) {
        if (ev.target.tagName !== 'INPUT' || !CL.aparelhoEhTv()) return;
        if (semReabrir.current) { semReabrir.current = false; return; } // acabou de fechar: não reabre
        setTeclado(true);
      }
    },
      h(C.Field, { label: props.label, value: props.value, placeholder: 'Digite 3 letras ou mais…', onChange: props.onChange, hint: props.hint }),
      teclado && h('div', { className: 'teclado-flutuante' }, h(C.TextKeyboard, {
        value: props.value, onChange: props.onChange,
        onClose: function () { setTeclado(false); semReabrir.current = true; var i = ref.current.querySelector('input'); if (i) i.focus(); },
        onDone: function () {
          setTeclado(false);
          setTimeout(function () { var p = document.querySelector(props.irPara); if (p) p.focus(); else { semReabrir.current = true; ref.current.querySelector('input').focus(); } }, 0);
        }
      })));
  }
  var B = window.CLBloqueio;
  function lerSalvo() { try { return JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }
  function guardar(pendente, foco) {
    try { sessionStorage.setItem(CHAVE, JSON.stringify(Object.assign({}, atual, { scroll: window.scrollY, pendente: pendente, foco: foco || '', em: Date.now() }))); } catch (e) { /* sem armazenamento: simplesmente não restaura */ }
  }
  /* Voltou para a lista? Pelo Voltar do navegador/controle ou vindo do detalhe/player (seta Voltar das telas), issue #119. */
  function voltando() {
    var n = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    return window.CLAssistir.voltouParaLista(n ? n.type : '', document.referrer);
  }
  /* Veio de um botão do detalhe (ano, data, nota ou gênero, pedido do Cadu em 14/dez/2026)? Ex.: ?c=all&ano=2007.
     O endereço manda, a não ser no Voltar do navegador (aí volta como a pessoa tinha deixado a lista). */
  var navTipo = (function () { var n = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null; return n ? n.type : ''; })();
  var DO_LINK = navTipo === 'back_forward' ? null : K.pedidoDoEndereco(location.search);
  var RESTAURAR = DO_LINK ? null : L.estadoParaRestaurar(lerSalvo(), voltando(), Date.now());

  function open(x) {
    guardar(true, x.id); // foco: ao voltar, o controle remoto já está no título que foi aberto
    location.href = 'detalhe.html?t=' + KIND + '&id=' + encodeURIComponent(x.id);
  }

  function App() {
    var s = React.useState({
      items: null, cats: [],
      // K.idDoMenu converte a categoria guardada pela versão antiga do menu (Favoritos → Minha lista etc.)
      cat: K.idDoMenu(DO_LINK ? DO_LINK.cat : RESTAURAR ? RESTAURAR.cat : (CL.q('c') || CL.get('cat.' + KIND, 'all'))),
      filtros: DO_LINK ? DO_LINK.filtros : (RESTAURAR && RESTAURAR.filtros) || {},
      q: RESTAURAR ? RESTAURAR.q : '', ordem: RESTAURAR ? RESTAURAR.ordem : '',
      qCat: '',          // busca de categoria na coluna da esquerda (#184)
      recolhidos: {},    // botões-mãe (Gênero, Streaming...) que a pessoa recolheu clicando de novo (#187)
      limit: RESTAURAR ? Math.max(PAGE, RESTAURAR.limit) : PAGE
    });
    var st = s[0];
    function set(p) { s[1](function (o) { return Object.assign({}, o, p); }); }
    var sentinel = React.useRef(null);
    var regime = C.useRegime();
    var menuAberto = React.useState(false), aberto = menuAberto[0], setAberto = menuAberto[1];

    var tentados = React.useRef({}); // títulos já pedidos nesta visita (sem dados ou sem rede: não insiste)
    React.useEffect(function () {
      Promise.all([CL.loadKind(KIND), CL.loadCats()]).then(function (r) {
        // categorias limpas e conteúdo adulto separado (issue #116); a lista guardada continua como veio
        // Filmes/Séries: a subcategoria adulta fica com o nome do provedor ("Club Do Desejo - Adultos"), issue #118
        var o = CL.organizarCategorias(r[1][KIND] || [], r[0], window.CLCategorias && CLCategorias.ROTULO_ADULTO, true);
        set({ items: K.mesclarTmdb(o.itens, CL.get(CHAVE_TMDB, {})), cats: o.categorias });
      });
    }, []);

    /* menu e contagens (Todos, Minha lista, Últimos Incluídos, Top, Prêmios, gêneros).
       "Minha lista" usa o mesmo armazenamento dos favoritos do perfil (chave "movie:ID" / "series:ID"):
       assim quem já tinha favoritado um filme encontra ele na Minha lista. Na TV ao Vivo continua "Favoritos". */
    var fv = React.useState(0), versaoLista = fv[0], setVersaoLista = fv[1]; // muda quando a Minha lista muda (segurar a capa)
    var lb = React.useState(CL.bloqueio.liberado(KIND)), liberado = lb[0], setLiberado = lb[1];
    var pe = React.useState({ erro: '', n: 0 }), pinErro = pe[0], setPinErro = pe[1];
    var ctx = React.useMemo(function () {
      if (!st.items) return null;
      return {
        tipo: KIND, itens: st.items, categorias: st.cats, hoje: new Date(),
        minhaLista: CL.favs().filter(function (k) { return k.indexOf(KIND + ':') === 0; }).map(function (k) { return k.slice(KIND.length + 1); }),
        // Minhas notas (#207): ids dos títulos (deste tipo) a que o perfil deu nota
        minhasNotas: CL.idsComNota(KIND),
        // Continuar assistindo (#185): só o que foi começado e NÃO terminou, o mais recente primeiro (série = vários episódios, conta um)
        historico: A.idsParaContinuar(CL.history(), KIND),
        // Configurações › Senha de Bloqueio › "Mostrar Adultos" desligado: o botão Adultos some do menu (#189)
        mostrarAdulto: B.mostraAdulto(CL.bloqueio.estado(), KIND)
      };
    }, [st.items, st.cats, versaoLista]);
    var menuTodo = React.useMemo(function () { return ctx ? K.montarMenu(ctx) : []; }, [ctx]);
    // Senha de Bloqueio (#118): categorias bloqueadas e, enquanto não digitar a senha, os títulos delas ficam
    // fora também da Minha lista e do Continuar assistindo.
    var estadoBloq = CL.bloqueio.estado();
    var bloqueados = React.useMemo(function () { return B.idsBloqueados(estadoBloq, KIND, menuTodo); }, [menuTodo, JSON.stringify(estadoBloq)]);
    var menu = menuTodo.map(function (m) { return bloqueados.indexOf(m.id) >= 0 && !liberado ? Object.assign({}, m, { bloqueada: true }) : m; });

    // barrinha de quanto já foi assistido embaixo de cada capa (issue #119): um mapa só para a tela toda
    var progresso = React.useMemo(function () { return CL.mapaDeProgresso(KIND); }, [st.items]);
    var catEf = menu.some(function (m) { return m.id === st.cat; }) ? st.cat : 'all';
    var pedeSenha = bloqueados.indexOf(catEf) >= 0 && !liberado;
    var emAdulto = catEf === 'adulto' || catEf.indexOf('a:') === 0;
    // a busca não traz conteúdo adulto, a não ser dentro da própria categoria Adultos (issue #116)
    var busca = ctx && !pedeSenha ? L.filtrarPorBusca(emAdulto ? st.items.filter(function (x) { return x.adulto; }) : L.semAdulto(st.items), st.q) : { ativo: false, itens: [] };
    var comFiltros = catEf === 'all' && !busca.ativo; // os combos só aparecem em "Todos"
    var ordemEf = st.ordem || K.ordemPadrao(catEf);
    var list = React.useMemo(function () {
      if (!ctx) return [];
      if (busca.ativo) return L.ordenar(busca.itens, ordemEf);
      if (pedeSenha) return [];
      var itens = K.itensDoMenu(catEf, ctx);
      if (!liberado && bloqueados.length) itens = semBloqueados(itens);
      if (catEf === 'all') itens = K.aplicarFiltros(itens, st.filtros, st.cats); // cada filtro restringe mais
      return L.ordenar(itens, ordemEf);
    }, [ctx, catEf, st.q, ordemEf, st.filtros, pedeSenha, liberado]);

    // Busca em segundo plano os dados do TMDB dos títulos que estão na tela em "Todos" (#208)
    React.useEffect(function () {
      if (!ctx || catEf !== 'all' || !CL.auth || !CL.auth.tmdbTitulo) return;
      var faltam = list.slice(0, st.limit).filter(function (x) { return !x.cls && !x.dur && !x.idioma && !(x.pais && x.pais.length) && !tentados.current[x.id]; }).slice(0, LOTE_TMDB);
      if (!faltam.length) return;
      var vivo = true;
      Promise.all(faltam.map(function (x) {
        tentados.current[x.id] = true;
        var nome = x.n.replace(/\s*\((\d{4})\)\s*$/, '');
        return CL.auth.tmdbTitulo(KIND === 'series' ? 'serie' : 'filme', nome, x.y).then(function (d) { return [x.id, K.resumoTmdb(d)]; }).catch(function () { return [x.id, null]; });
      })).then(function (pares) {
        var idx = CL.get(CHAVE_TMDB, {}), mudou = false;
        pares.forEach(function (p) { if (p[1]) { idx[p[0]] = p[1]; mudou = true; } });
        if (mudou && vivo) { CL.set(CHAVE_TMDB, idx); s[1](function (o) { return Object.assign({}, o, { items: K.mesclarTmdb(o.items, idx) }); }); }
        else if (vivo) set({}); // nada novo: força a próxima rodada (os já tentados saem da fila)
      });
      return function () { vivo = false; };
    }, [list, st.limit]);

    /** Tira os títulos que estão em categoria bloqueada (ex.: filme adulto posto na Minha lista). */
    function semBloqueados(itens) {
      if (bloqueados.indexOf(catEf) >= 0) return itens; // já está dentro da categoria liberada
      var fora = {};
      bloqueados.forEach(function (id) { K.itensDoMenu(id, ctx).forEach(function (x) { fora[x.id] = true; }); });
      return itens.filter(function (x) { return !fora[x.id]; });
    }
    function conferirSenha(pin) {
      var erro = CL.bloqueio.tentar(pin);
      if (erro) return setPinErro({ erro: erro, n: pinErro.n + 1 });
      CL.bloqueio.liberar(KIND); setLiberado(true); setPinErro({ erro: '', n: 0 });
      setTimeout(function () { var p = document.querySelector('.grid5 .cl-poster'); if (p) p.focus(); }, 0);
    }
    var opcoes = React.useMemo(function () { return ctx && comFiltros ? K.opcoesDosFiltros(st.items, st.filtros, st.cats) : null; }, [ctx, comFiltros, st.filtros]); // ctx nulo = lista ainda carregando
    var algumFiltro = Object.keys(st.filtros).some(function (k) { return st.filtros[k]; });

    /** Linha de combos de "Todos". Cada combo mostra só o que ainda tem título com os outros filtros. */
    function BarraDeFiltros() {
      return h('div', { className: 'filtros', role: 'group', 'aria-label': 'Filtros' },
        FILTROS.map(function (f) {
          var ops = opcoes[f.campo] || [];
          // #209: filtro cujos dados não existem simplesmente não é mostrado (sem combo cinza e sem aviso)
          if (ops.length === 0 && !st.filtros[f.campo]) return null;
          var lista = [{ value: '', label: 'Todos' }]
            .concat(ops.map(function (o) { return { value: o.valor, label: o.rotulo + ' (' + CL.num(o.n) + ')' }; }));
          return h('div', { key: f.campo, className: 'filtros__item' }, h(C.Select, {
            className: 'filtros__combo', label: f.rotulo, value: st.filtros[f.campo] || '', options: lista,
            onChange: function (v) { var nf = Object.assign({}, st.filtros); nf[f.campo] = v; set({ filtros: nf, limit: PAGE }); }
          }));
        }),
        algumFiltro && h(C.ActionButton, { icon: 'refresh', onClick: function () { set({ filtros: {}, limit: PAGE }); } }, 'Limpar filtros'));
    }

    React.useEffect(function () {
      if (!sentinel.current || typeof IntersectionObserver === 'undefined') return;
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) set({ limit: st.limit + PAGE }); }, { rootMargin: '600px' });
      io.observe(sentinel.current);
      return function () { io.disconnect(); };
    }, [list, st.limit]);

    var rolou = React.useRef(false);
    React.useEffect(function () {
      if (!ctx || !RESTAURAR || rolou.current) return;
      rolou.current = true;
      var y = RESTAURAR.scroll, t = 0;
      (function tentar() {
        window.scrollTo(0, y);
        if (Math.abs(window.scrollY - y) > 2 && t++ < 120) return setTimeout(tentar, 50); /* até ~6 s: aparelho lento ainda está montando a lista */
        // Chegou: confere mais 2 s se algo da página (foco, fontes, imagens) não puxou a lista de volta ao topo;
        // se a pessoa mexeu (roda, toque ou tecla), para na hora e deixa ela mandar.
        var mexeu = false, parar = function () { mexeu = true; };
        ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, parar, { once: true, passive: true }); });
        var firme = 0;
        (function conferir() {
          if (mexeu || firme++ > 20) return;
          if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
          setTimeout(conferir, 100);
        })();
        var el = RESTAURAR.foco && document.querySelector('.grid5 .cl-poster[data-id="' + CSS.escape(String(RESTAURAR.foco)) + '"]');
        if (el) el.focus({ preventScroll: true }); // volta com o foco no título que estava aberto (issue #119)
      })();
      guardar(false); // já voltou: não restaurar de novo sem um novo clique
    }, [ctx]);

    if (!ctx) return h('div', { className: 'msg' }, 'Carregando…');
    atual = { cat: catEf, q: st.q, ordem: st.ordem, limit: st.limit, filtros: st.filtros };
    var shown = list.slice(0, st.limit);
    var ativo = menu.filter(function (m) { return m.id === catEf; })[0];
    var rotuloAtivo = busca.ativo ? 'Busca: "' + st.q.trim() + '"' : (ativo ? ativo.rotulo : 'Todos');
    var curto = busca.ativo ? 'Busca' : rotuloAtivo;
    var tocouPouco = st.q.trim().length > 0 && !busca.ativo;
    var visiveis = L.visiveisNoMenu(menu, catEf); // menu em árvore (#118): filhas só com a mãe aberta
    // Recolher clicando de novo na mãe (#187): tira as filhas dos botões que a pessoa recolheu
    var recolhidos = st.recolhidos || {};
    visiveis = visiveis.filter(function (m) { for (var p = m.pai, g = 0; p && g < 10; p = (menu.filter(function (x) { return x.id === p; })[0] || {}).pai, g++) if (recolhidos[p]) return false; return true; });
    // Busca de categoria (#184): com 3 letras ou mais, só os botões que combinam, sem árvore
    var buscandoCat = (st.qCat || '').trim().length >= 3;
    var itensMenu = buscandoCat
      ? L.filtrarMenuPorTexto(menu, st.qCat).map(function (m) { return Object.assign({}, m, { nivel: 0, temFilhas: false, pai: undefined }); })
      : visiveis;

    function escolherCategoria(id) {
      var m = menu.filter(function (x) { return x.id === id; })[0] || {};
      // clicar de novo no botão-mãe já escolhido recolhe os subbotões; clicar de novo abre (#187)
      if (!buscandoCat && id === catEf && m.temFilhas) { var r = Object.assign({}, recolhidos); r[id] = !r[id]; return set({ recolhidos: r }); }
      CL.set('cat.' + KIND, id); set({ cat: id, q: '', ordem: '', filtros: {}, limit: PAGE, recolhidos: {} }); setAberto(false); window.scrollTo(0, 0);
    }

    var campoCategoria = h(CampoBusca, { className: 'list__buscacat', label: 'Buscar por categoria', value: st.qCat || '', onChange: function (v) { set({ qCat: v }); }, irPara: '.cl-cat' });

    return h('div', null,
      h('div', { className: 'list' },
        h('div', { className: 'list__side' },
          regime !== 'tv' && h(C.ActionButton, { icon: 'film', onClick: function () { setAberto(!aberto); } }, 'Categorias · ' + curto),
          regime === 'tv' || aberto ? campoCategoria : null,
          regime === 'tv' || aberto
            ? h(C.CategoryMenu, {
              // menu em árvore (#118): as filhas só aparecem com a mãe aberta
              items: itensMenu.map(function (m) {
                return { id: m.id, label: m.rotulo, n: m.n, nivel: m.nivel, temFilhas: m.temFilhas, bloqueada: m.bloqueada, aberto: !recolhidos[m.id] && visiveis.some(function (f) { return f.pai === m.id; }) };
              }), active: busca.ativo ? '' : catEf,
              onSelect: escolherCategoria
            })
            : null,
          (regime === 'tv' || aberto) && buscandoCat && itensMenu.length === 0 && h('div', { className: 'msg' }, 'Nenhuma categoria com esse nome.')),
        h('div', { className: 'list__conteudo' },
          // Busca por título e Ordenar no topo do bloco dos filmes (#184)
          h('div', { className: 'topbar' },
            h('h1', { className: 'h-title' }, TITLE),
            h('div', { className: 'topbar__tools' },
              h(CampoBusca, { className: 'topbar__busca', label: 'Buscar por título', value: st.q, onChange: function (v) { set({ q: v, limit: PAGE }); }, hint: tocouPouco ? 'Digite pelo menos 3 letras para filtrar.' : undefined, irPara: '.grid5 .cl-poster' }),
              h(C.Select, { label: 'Ordenar', value: ordemEf === 'historico' ? '' : ordemEf, options: ORDENS, onChange: function (v) { set({ ordem: v, limit: PAGE }); } }))),
          h('div', { className: 'sec-label', style: { marginTop: 0 } }, rotuloAtivo + (pedeSenha ? '' : ' · ' + CL.num(list.length) + ' ' + UNIT)),
          comFiltros && h(BarraDeFiltros),
          pedeSenha
            ? h(C.PinPrompt, {
              titulo: 'Categoria bloqueada', texto: 'Digite a senha de bloqueio para ver "' + rotuloAtivo + '".',
              erro: pinErro.erro, tentativa: pinErro.n, bloqueadoAte: CL.bloqueio.esperaAte(), aoConfirmar: conferirSenha,
              aoCancelar: function () { CL.set('cat.' + KIND, 'all'); set({ cat: 'all', q: '', limit: PAGE }); setPinErro({ erro: '', n: 0 }); }, rotuloCancelar: 'Voltar para Todos'
            })
            : list.length === 0
            ? h('div', { className: 'msg' }, busca.ativo ? 'Nada encontrado.' : K.mensagemVazia(catEf, ctx))
            : h('div', { className: 'grid5' }, shown.map(function (x) {
              // segurar a capa põe/tira da Minha lista (#118); o coração mostra quem já está nela; barrinha = quanto já assistiu (#119)
              return h(C.PosterCard, {
                key: x.id, dataId: x.id, title: x.n, year: x.y || undefined, rating: x.r || undefined, src: x.p, progress: progresso[x.id], fav: ctx.minhaLista.indexOf(String(x.id)) >= 0,
                onClick: function () { open(x); }, onHold: function () { CL.toggleFav(KIND, x.id); setVersaoLista(function (v) { return v + 1; }); }
              });
            })),
          h('div', { ref: sentinel, className: 'more muted' }, shown.length < list.length ? 'Carregando mais…' : ''))));
  }
  ReactDOM.createRoot(document.getElementById('root')).render(h(App));
  CL.initNav();
})();
