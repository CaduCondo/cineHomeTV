/*
 * Configurações › Senha de Bloqueio (#118): pede a senha atual, troca a senha, mostra/esconde Adultos e escolhe as categorias bloqueadas.
 * Regras em js/bloqueio.js; os menus são os mesmos das telas (js/listagem.js e js/regras-catalogo.js).
 * Componente reutilizável: abre dentro da modal de Configurações (CL.modal, issues #293+) e também na página própria.
 * Recebe { modal, sair }: em modal o título fica no cabeçalho da caixa; sair() fecha a caixa (ou volta para Configurações na página).
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  var B = window.CLBloqueio, L = window.CLListagem, K = window.CLCatalogo;
    var TIPOS = [{ tipo: 'live', titulo: 'TV ao Vivo' }, { tipo: 'movie', titulo: 'Filmes' }, { tipo: 'series', titulo: 'Séries' }];
  
  /** Menus das três telas, montados com a lista guardada no aparelho. */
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
  
  function Senha(p) {
    var en = React.useState(false), entrou = en[0], setEntrou = en[1];
    var pe = React.useState({ erro: '', n: 0 }), pinErro = pe[0], setPinErro = pe[1];
    var es = React.useState(CL.bloqueio.estado()), estado = es[0], setEstado = es[1];
    var tr = React.useState(null), troca = tr[0], setTroca = tr[1];     // null | { passo: 'nova'|'repetir', nova }
    var av = React.useState(''), aviso = av[0], setAviso = av[1];
    var mn = React.useState(null), menus = mn[0], setMenus = mn[1];
    var er = React.useState(''), erroLista = er[0], setErroLista = er[1];
  
    React.useEffect(function () {
      if (!entrou || menus) return;
      carregarMenus().then(setMenus, function (e) { console.error(e); setErroLista('Não consegui ler as categorias da lista. Importe a lista de novo em Conta e lista.'); });
    }, [entrou]);
  
    function salvar(novo, msg) { CL.bloqueio.salvar(novo); setEstado(novo); setAviso(msg); }
  
    var topo = p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Senha de Bloqueio'),
        h('div', { className: 'btns' }, h(C.ActionButton, { icon: 'back', onClick: p.sair }, 'Configurações')));
  
    if (!entrou) {
      return h('div', null, topo, h(C.PinPrompt, {
        titulo: 'Digite a senha de bloqueio', texto: 'Para mudar a senha ou as categorias bloqueadas. Se nunca trocou, a senha é 0000.',
        erro: pinErro.erro, tentativa: pinErro.n, bloqueadoAte: CL.bloqueio.esperaAte(),
        aoConfirmar: function (pin) { var e = CL.bloqueio.tentar(pin); if (e) return setPinErro({ erro: e, n: pinErro.n + 1 }); setEntrou(true); },
        aoCancelar: p.sair, rotuloCancelar: 'Voltar'
      }));
    }
  
    if (troca) {
      var repetir = troca.passo === 'repetir';
      return h('div', null, topo, h(C.PinPrompt, {
        key: troca.passo, titulo: repetir ? 'Repita a nova senha' : 'Digite a nova senha', texto: 'São 4 números. Guarde bem: ela abre as categorias bloqueadas.',
        erro: troca.erro || '', tentativa: troca.n || 0,
        aoConfirmar: function (pin) {
          if (!repetir) return setTroca({ passo: 'repetir', nova: pin });
          var r = B.trocarSenha(estado, troca.nova, pin);
          if (!r.ok) return setTroca({ passo: 'nova', erro: r.erro, n: (troca.n || 0) + 1 });
          setTroca(null); salvar(r.estado, 'Senha trocada. A partir de agora use a senha nova.');
        },
        aoCancelar: function () { setTroca(null); }
      }));
    }
  
    function Secao(p) {
      var opcoes = menus ? B.opcoesDeBloqueio(estado, p.tipo, menus[p.tipo]) : [];
      return h('section', { className: 'bloq__card', 'aria-label': p.titulo, 'data-tipo': p.tipo },
        h('h2', null, p.titulo),
        h('p', { className: 'muted', style: { margin: 0 } }, 'Toque numa categoria para bloquear ou liberar. Bloquear a categoria-mãe bloqueia as de dentro.'),
        !menus ? h('div', { className: 'msg' }, erroLista || 'Carregando…')
          : opcoes.length === 0 ? h('div', { className: 'msg' }, 'A lista não tem categorias aqui.')
            : h('div', { className: 'bloq__fichas' }, opcoes.map(function (o) {
              return h('button', {
                key: o.id, type: 'button', className: 'bloq__ficha' + (o.bloqueada ? ' is-on' : '') + (o.nivel ? ' bloq__ficha--sub' : ''),
                'aria-pressed': String(o.bloqueada), 'data-id': o.id, disabled: o.herdada,
                title: o.herdada ? 'Bloqueada junto com a categoria-mãe' : undefined,
                onClick: function () { salvar(B.alternar(estado, p.tipo, o.chave, !o.bloqueada), (o.bloqueada ? 'Liberada: ' : 'Bloqueada: ') + o.rotulo); }
              }, o.bloqueada ? h(C.Icon, { name: 'lock', size: 16 }) : null, o.rotulo);
            })));
    }
  
    return h('div', null, topo,
      h('div', { className: 'bloq' },
        h('section', { className: 'bloq__card', 'aria-label': 'Senha' },
          h('h2', null, 'Senha'),
          h('p', { className: 'muted', style: { margin: 0 } }, B.ehPadrao(estado) ? 'Sua senha ainda é a padrão (0000). Troque para proteger de verdade.' : 'Senha de 4 números já personalizada.'),
          h('div', { style: { marginTop: 12 } }, h(C.ActionButton, { icon: 'lock', onClick: function () { setAviso(''); setTroca({ passo: 'nova' }); } }, 'Trocar senha'))),
        // Mostrar os botões Adultos (#189): desligado, o botão some do menu; ligado, ele aparece e pede a senha de 4 números
        h('section', { className: 'bloq__card', 'aria-label': 'Mostrar Adultos', 'data-testid': 'mostrar-adultos' },
          h('h2', null, 'Mostrar o botão Adultos'),
          h('p', { className: 'muted', style: { margin: 0 } }, 'Desligado, o botão Adultos some do menu. Ligado, ele aparece e, ao tocar nele, pede a senha de 4 números.'),
          h('div', { className: 'bloq__fichas' }, TIPOS.map(function (t) {
            var on = B.mostraAdulto(estado, t.tipo);
            return h('button', {
              key: t.tipo, type: 'button', className: 'bloq__ficha' + (on ? ' is-on' : ''), 'aria-pressed': String(on), 'data-id': 'mostrar-adulto-' + t.tipo,
              onClick: function () { salvar(B.definirMostrarAdulto(estado, t.tipo, !on), 'Adultos em ' + t.titulo + ': ' + (!on ? 'o botão aparece no menu.' : 'o botão some do menu.')); }
            }, 'Mostrar Adultos em ' + t.titulo + ': ' + (on ? 'Ligado' : 'Desligado'));
          }))),
        aviso && h('div', { className: 'msg ok', role: 'status' }, aviso),
        TIPOS.map(function (t) { return h(Secao, { key: t.tipo, tipo: t.tipo, titulo: t.titulo }); })));
  }
  window.CLConfig.senha = Senha; window.CLConfig.titulos.senha = 'Senha de Bloqueio';
})();
