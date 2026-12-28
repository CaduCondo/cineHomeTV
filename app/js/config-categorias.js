/*
 * Configurações › Categorias (#258): três botões (TV ao Vivo, Filmes, Séries) e as categorias de cada tela com caixa de marcar.
 * Adultos segue "Mostrar Adultos" da Senha de Bloqueio e, para mudar, pede a senha. Regras em js/exibicao.js.
 * Componente reutilizável: abre dentro da modal de Configurações (CL.modal, issues #293+) e também na página própria.
 * Recebe { modal, sair }: em modal o título fica no cabeçalho da caixa; sair() fecha a caixa (ou volta para Configurações na página).
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  var B = window.CLBloqueio, E = window.CLExibicao, L = window.CLListagem, K = window.CLCatalogo;
    var TIPOS = [['live', 'TV ao Vivo'], ['movie', 'Filmes'], ['series', 'Séries']];
  
  /** Menus das três telas, montados com a lista guardada no aparelho (os mesmos da Senha de Bloqueio). */
  function carregarMenus() {
    return Promise.all([CL.canaisAoVivo(), CL.loadKind('movie'), CL.loadKind('series'), CL.loadCats()]).then(function (r) {
      var menus = { live: L.montarMenuAoVivo({ itens: r[0].canais, categorias: r[0].cats, favoritos: [], historico: [] }) };
      [['movie', r[1]], ['series', r[2]]].forEach(function (p) {
        var o = CL.organizarCategorias((r[3] || {})[p[0]] || [], p[1] || [], CLCategorias.ROTULO_ADULTO, true);
        menus[p[0]] = K.montarMenu({ tipo: p[0], itens: o.itens, categorias: o.categorias, minhaLista: [], historico: [] });
      });
      return menus;
    });
  }
  
  function Categorias(p) {
    var t = React.useState('live'), tipo = t[0], setTipo = t[1];
    var mn = React.useState(null), menus = mn[0], setMenus = mn[1];
    var es = React.useState(CL.exibicao.estado()), estado = es[0], setEstado = es[1];
    var bl = React.useState(CL.bloqueio.estado()), bloq = bl[0], setBloq = bl[1];
    var pe = React.useState(null), pedirSenha = pe[0], setPedirSenha = pe[1];   // { chave, visivel } enquanto espera a senha
    var er = React.useState({ erro: '', n: 0 }), pinErro = er[0], setPinErro = er[1];
    var av = React.useState(''), aviso = av[0], setAviso = av[1];
    var ee = React.useState(''), erroLista = ee[0], setErroLista = ee[1];
  
    React.useEffect(function () {
      carregarMenus().then(setMenus, function (e) { console.error(e); setErroLista('Não consegui ler as categorias da lista. Importe a lista de novo em Lista.'); });
    }, []);
  
    var topo = p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Categorias'),
        h('div', { className: 'btns' }, h(C.ActionButton, { icon: 'back', onClick: p.sair }, 'Configurações')));
  
    if (pedirSenha) {
      return h('div', null, topo, h(C.PinPrompt, {
        titulo: 'Digite a senha de bloqueio', texto: 'Para ' + (pedirSenha.visivel ? 'mostrar' : 'ocultar') + ' Adultos. Se nunca trocou, a senha é 0000.',
        erro: pinErro.erro, tentativa: pinErro.n, bloqueadoAte: CL.bloqueio.esperaAte(),
        aoConfirmar: function (pin) {
          var e = CL.bloqueio.tentar(pin); if (e) return setPinErro({ erro: e, n: pinErro.n + 1 });
          var novo = B.definirMostrarAdulto(CL.bloqueio.estado(), tipo, pedirSenha.visivel);
          CL.bloqueio.salvar(novo); setBloq(novo); setPinErro({ erro: '', n: 0 }); setPedirSenha(null);
          setAviso('Adultos em ' + TIPOS.filter(function (x) { return x[0] === tipo; })[0][1] + ': ' + (pedirSenha.visivel ? 'aparece.' : 'oculta.'));
        },
        aoCancelar: function () { setPedirSenha(null); }, rotuloCancelar: 'Cancelar'
      }));
    }
  
    function mudar(o) {
      setAviso('');
      if (o.adulto) return setPedirSenha({ visivel: !o.visivel });
      var novo = E.definirVisivel(estado, tipo, o.chave, !o.visivel);
      CL.exibicao.salvar(novo); setEstado(novo);
      setAviso((o.visivel ? 'Oculta: ' : 'Aparece: ') + o.rotulo);
    }
  
    var linhas = menus ? E.opcoes(estado, tipo, menus[tipo], B, B.mostraAdulto(bloq, tipo)) : [];
    return h('div', null, topo,
      h('p', { className: 'muted', style: { maxWidth: 760 } }, 'Escolha a tela e desmarque as categorias que você não quer ver no menu dela.'),
      h('div', { className: 'tabs', role: 'tablist' }, TIPOS.map(function (p) {
        return h(C.ActionButton, { key: p[0], variant: tipo === p[0] ? 'primary' : 'secondary', 'data-tipo': p[0], onClick: function () { setTipo(p[0]); setAviso(''); } }, p[1]);
      })),
      aviso && h('div', { className: 'msg ok', role: 'status' }, aviso),
      !menus ? h('div', { className: 'msg' }, erroLista || 'Carregando…')
        : linhas.length === 0 ? h('div', { className: 'msg' }, 'A lista não tem categorias aqui.')
          : h('div', { className: 'opcoes', 'data-tipo': tipo }, linhas.map(function (o) {
            return h('label', { key: o.id, className: 'opcoes__item' + (o.visivel ? ' is-on' : ''), 'data-id': o.id, style: { marginLeft: o.nivel * 24 } },
              h('input', { type: 'checkbox', checked: o.visivel, disabled: o.herdada, onChange: function () { mudar(o); }, 'aria-label': o.rotulo }),
              h('span', null, o.rotulo, o.adulto ? ' (pede a senha para mudar)' : ''));
          })));
  }
  window.CLConfig.categorias = Categorias; window.CLConfig.titulos.categorias = 'Categorias';
})();
