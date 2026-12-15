/**
 * Listagem: título e ordenação no topo, menu de botões à esquerda e títulos à direita.
 * Usada por filmes.html e series.html (window.KIND = movie | series).
 * A TV ao Vivo tem tela própria, em colunas (js/tv.js, issue #98).
 * A lógica (busca, ordem, menu, contagens) está em js/listagem.js, testada no Node.
 * Regras: docs/REGRAS_DE_NEGOCIO.md (seção Listagens).
 */
(function () {
  if (!CL.guard(true)) return;
  var h = React.createElement, C = window.CinemaLivre, L = window.CLListagem, KIND = window.KIND;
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
  var atual = { cat: 'all', q: '', ordem: '', limit: 40 }; // atualizado a cada desenho da tela
  function lerSalvo() { try { return JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }
  function guardar(pendente) {
    try { sessionStorage.setItem(CHAVE, JSON.stringify(Object.assign({}, atual, { scroll: window.scrollY, pendente: pendente, em: Date.now() }))); } catch (e) { /* sem armazenamento: simplesmente não restaura */ }
  }
  function voltando() {
    var n = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    return !!n && n.type === 'back_forward';
  }
  var RESTAURAR = L.estadoParaRestaurar(lerSalvo(), voltando(), Date.now());

  function open(x) {
    guardar(true);
    location.href = 'detalhe.html?t=' + KIND + '&id=' + encodeURIComponent(x.id);
  }

  function App() {
    var s = React.useState({
      items: null, cats: [],
      cat: RESTAURAR ? RESTAURAR.cat : (CL.q('c') || CL.get('cat.' + KIND, 'all')),
      q: RESTAURAR ? RESTAURAR.q : '', ordem: RESTAURAR ? RESTAURAR.ordem : '',
      limit: RESTAURAR ? Math.max(PAGE, RESTAURAR.limit) : PAGE
    });
    var st = s[0];
    function set(p) { s[1](function (o) { return Object.assign({}, o, p); }); }
    var sentinel = React.useRef(null);
    var regime = C.useRegime();
    var menuAberto = React.useState(false), aberto = menuAberto[0], setAberto = menuAberto[1];
    var tk = React.useState(false), teclado = tk[0], setTeclado = tk[1];
    var buscaRef = React.useRef(null), semReabrir = React.useRef(false);

    React.useEffect(function () {
      Promise.all([CL.loadKind(KIND), CL.loadCats()]).then(function (r) { set({ items: r[0], cats: r[1][KIND] || [] }); });
    }, []);

    /* menu e contagens (Continuar assistindo, Favoritos, Recentes, Todos, anos, gêneros, streamings) */
    var ctx = React.useMemo(function () {
      if (!st.items) return null;
      return {
        itens: st.items, categorias: st.cats,
        favoritos: CL.favs().filter(function (k) { return k.indexOf(KIND + ':') === 0; }).map(function (k) { return k.slice(KIND.length + 1); }),
        historico: CL.history().filter(function (e) { return e.t === KIND; }).map(function (e) { return e.id; }),
        anoAtual: new Date().getFullYear()
      };
    }, [st.items, st.cats]);
    var menu = React.useMemo(function () { return ctx ? L.montarMenu(ctx) : []; }, [ctx]);

    var catEf = menu.some(function (m) { return m.id === st.cat; }) ? st.cat : 'all';
    var busca = ctx ? L.filtrarPorBusca(st.items, st.q) : { ativo: false, itens: [] };
    var ordemEf = st.ordem || L.ordemPadrao(catEf);
    var list = React.useMemo(function () {
      if (!ctx) return [];
      return L.ordenar(busca.ativo ? busca.itens : L.itensDoMenu(catEf, ctx), ordemEf);
    }, [ctx, catEf, st.q, ordemEf]);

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
      (function tentar() { window.scrollTo(0, y); if (Math.abs(window.scrollY - y) > 2 && t++ < 120) setTimeout(tentar, 50); /* até ~6 s: aparelho lento ainda está montando a lista */ })();
      guardar(false); // já voltou: não restaurar de novo sem um novo clique
    }, [ctx]);

    if (!ctx) return h('div', { className: 'msg' }, 'Carregando…');
    atual = { cat: catEf, q: st.q, ordem: st.ordem, limit: st.limit };
    var shown = list.slice(0, st.limit);
    var ativo = menu.filter(function (m) { return m.id === catEf; })[0];
    var rotuloAtivo = busca.ativo ? 'Busca: "' + st.q.trim() + '"' : (ativo ? ativo.rotulo : 'Todos');
    var curto = busca.ativo ? 'Busca' : rotuloAtivo;
    var tocouPouco = st.q.trim().length > 0 && !busca.ativo;

    return h('div', null,
      h('div', { className: 'topbar' },
        h('h1', { className: 'h-title' }, TITLE),
        h('div', { className: 'topbar__tools' },
          h(C.Select, { label: 'Ordenar', value: ordemEf === 'historico' ? '' : ordemEf, options: ORDENS, onChange: function (v) { set({ ordem: v, limit: PAGE }); } }),
          h(C.ActionButton, { icon: 'home', onClick: function () { location.href = 'home.html'; } }, 'Início'))),
      h('div', { className: 'list' },
        h('div', { className: 'list__side' },
          // Busca. Na TV (controle remoto), o foco no campo abre o teclado na tela (issue #64); computador, celular e tablet usam o teclado do aparelho.
          h('div', {
            ref: buscaRef,
            // ↓ no campo com o teclado aberto vai para a 1ª tecla ("a"), não para a tecla que estiver mais perto do meio
            onKeyDown: function (ev) {
              if (!teclado || ev.key !== 'ArrowDown' || ev.target.tagName !== 'INPUT') return;
              var k = buscaRef.current.querySelector('.cl-kb__key');
              if (k) { ev.preventDefault(); ev.stopPropagation(); k.focus(); }
            },
            onFocus: function (ev) {
              if (ev.target.tagName !== 'INPUT' || !CL.usaTecladoNaTela(regime)) return;
              if (semReabrir.current) { semReabrir.current = false; return; } // acabou de fechar: não reabre
              setTeclado(true);
            }
          },
            h(C.Field, { label: 'Buscar', value: st.q, placeholder: 'Digite 3 letras ou mais…', onChange: function (v) { set({ q: v, limit: PAGE }); }, hint: tocouPouco ? 'Digite pelo menos 3 letras para filtrar.' : undefined }),
            teclado && h(C.TextKeyboard, {
              value: st.q,
              onChange: function (v) { set({ q: v, limit: PAGE }); },
              onClose: function () { setTeclado(false); semReabrir.current = true; var i = buscaRef.current.querySelector('input'); if (i) i.focus(); },
              onDone: function () { setTeclado(false); setTimeout(function () { var p = document.querySelector('.grid5 .cl-poster'); if (p) p.focus(); else { semReabrir.current = true; buscaRef.current.querySelector('input').focus(); } }, 0); }
            })),
          regime !== 'tv' && h(C.ActionButton, { icon: 'film', onClick: function () { setAberto(!aberto); } }, 'Categorias · ' + curto),
          regime === 'tv' || aberto
            ? h(C.CategoryMenu, {
              items: menu.map(function (m) { return { id: m.id, label: m.rotulo, n: m.n }; }), active: busca.ativo ? '' : catEf,
              onSelect: function (id) { CL.set('cat.' + KIND, id); set({ cat: id, q: '', ordem: '', limit: PAGE }); setAberto(false); window.scrollTo(0, 0); }
            })
            : null),
        h('div', { className: 'list__conteudo' },
          h('div', { className: 'sec-label', style: { marginTop: 0 } }, rotuloAtivo + ' · ' + CL.num(list.length) + ' ' + UNIT),
          list.length === 0
            ? h('div', { className: 'msg' }, catEf === 'cont' && !busca.ativo ? 'Você ainda não começou nada aqui.' : catEf === 'fav' && !busca.ativo ? 'Nenhum favorito ainda. Abra um título e use o botão Favorito.' : 'Nada encontrado.')
            : h('div', { className: 'grid5' }, shown.map(function (x) {
              return h(C.PosterCard, { key: x.id, title: x.n, year: x.y || undefined, rating: x.r || undefined, src: x.p, onClick: function () { open(x); } });
            })),
          h('div', { ref: sentinel, className: 'more muted' }, shown.length < list.length ? 'Carregando mais…' : ''))));
  }
  ReactDOM.createRoot(document.getElementById('root')).render(h(App));
  CL.initNav();
})();
