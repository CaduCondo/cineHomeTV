/**
 * CineHomeTV — TV AO VIVO EM COLUNAS (issues #98, #99, #100, #101).
 *
 * Um componente só (`ColunasTV`) serve as duas telas que o Cadu desenhou:
 *  - modo 'lista'  (tv.html, entrando pela home): Categorias | Canais | Prévia + Programação;
 *  - modo 'player' (Voltar dentro do canal): as mesmas colunas por cima do vídeo; OK num canal troca
 *    o canal e abre a coluna da Programação dele.
 * Cada coluna tem a sua busca no topo. Segurar um canal (OK do controle, dedo ou mouse) favorita/desfavorita.
 *
 * As REGRAS (agrupar qualidades, busca, programação, lembretes) ficam em js/tvaovivo.js e js/listagem.js,
 * testadas no Node. Aqui só fica a tela.
 */
(function () {
  'use strict';
  var h = React.createElement, C = window.CinemaLivre, L = window.CLListagem, T = window.CLTvAoVivo;

  var ORDENS = [
    { value: 'lista', label: 'Ordem da lista' },
    { value: 'az', label: 'De A até Z' },
    { value: 'za', label: 'De Z até A' },
    { value: 'recentes', label: 'Adicionados recentemente' }
  ];
  var LOTE = 80; // canais desenhados por vez na coluna (mais aparecem ao rolar): categoria "Todos" pode ter milhares

  /* ------------------------------------------------------------------ */
  /* Segurar para favoritar (#98)                                        */
  /* ------------------------------------------------------------------ */

  // Movido para o design system (bundle.js, C.useSegurar) para servir também às capas de filme/série (#118).
  function useSegurar(aoTocar, aoSegurar) { return C.useSegurar(aoTocar, aoSegurar, T.TEMPO_SEGURAR_MS); }

  /* ------------------------------------------------------------------ */
  /* Campo de busca de uma coluna (com o teclado na tela na TV, #64)     */
  /* ------------------------------------------------------------------ */
  function CampoBusca(props) {
    var regime = C.useRegime();
    var tk = React.useState(false), teclado = tk[0], setTeclado = tk[1];
    var caixa = React.useRef(null), semReabrir = React.useRef(false);
    function input() { return caixa.current && caixa.current.querySelector('input'); }
    return h('div', {
      ref: caixa, className: 'tvc__busca',
      onKeyDown: function (ev) {
        if (!teclado || ev.key !== 'ArrowDown' || ev.target.tagName !== 'INPUT') return;
        var k = caixa.current.querySelector('.cl-kb__key');
        if (k) { ev.preventDefault(); ev.stopPropagation(); k.focus(); }
      },
      onFocus: function (ev) {
        if (ev.target.tagName !== 'INPUT' || !CL.aparelhoEhTv()) return;
        if (semReabrir.current) { semReabrir.current = false; return; }
        setTeclado(true);
      }
    },
      h(C.Field, { label: props.rotulo, value: props.valor, placeholder: props.dica, onChange: props.aoMudar }),
      teclado && h('div', { className: 'tvc__teclado' }, h(C.TextKeyboard, {
        value: props.valor, onChange: props.aoMudar,
        onClose: function () { setTeclado(false); semReabrir.current = true; var i = input(); if (i) i.focus(); },
        onDone: function () { setTeclado(false); semReabrir.current = true; var i = input(); if (i) i.focus(); if (props.aoConcluir) props.aoConcluir(); }
      })));
  }

  /* ------------------------------------------------------------------ */
  /* Linha de um canal: símbolo, nome, programa de agora e coração       */
  /* ------------------------------------------------------------------ */
  function LinhaCanal(props) {
    var c = props.canal;
    var pa = React.useState(null), agora = pa[0], setAgora = pa[1];
    var cr = React.useState(false), carregado = cr[0], setCarregado = cr[1];
    var ref = React.useRef(null);
    // Só pede o programa de agora enquanto a linha está na tela (ou quase): rolar rápido ou trocar de categoria
    // não deixa 80 pedidos na fila do provedor (issue #348).
    React.useEffect(function () {
      var vivo = true, pedido = null, el = ref.current, io = null;
      function pedir() {
        if (pedido || !vivo) return;
        pedido = CL.programaAgora(c);
        pedido.then(function (p) { if (vivo) { setAgora(p); setCarregado(true); } }, function (e) {
          if (e && e.cancelado) return; // saiu da tela antes de pedir: normal
          console.warn('Programa de agora indisponível para ' + c.n, e); // a linha fica sem o programa; a coluna Programação mostra o erro
        });
      }
      function largar() { if (pedido && pedido.cancelar) pedido.cancelar(); pedido = null; }
      if (el && 'IntersectionObserver' in window) {
        // root = a lista que rola: a folga de 160 px vale a partir da borda DELA (com root vazio a folga não passa do recorte da lista)
        io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) pedir(); else largar(); }); }, { root: el.closest('.tvc__lista'), rootMargin: '160px' });
        io.observe(el);
      } else pedir();
      return function () { vivo = false; if (io) io.disconnect(); largar(); };
    }, [c.id]);
    var seg = useSegurar(props.aoTocar, props.aoSegurar);
    return h('button', Object.assign({
      type: 'button', 'data-id': c.id, ref: ref,
      className: 'tvc__canal' + (props.selecionado ? ' is-sel' : '') + (props.atual ? ' is-atual' : ''),
      'aria-current': props.atual ? 'true' : undefined,
      'aria-label': c.n + (props.fav ? ', favorito' : '') + (agora ? ', agora: ' + agora.titulo : ''),
      onFocus: props.aoFocar
    }, seg),
      h('span', { className: 'tvc__logo' }, c.p ? h('img', { src: c.p, alt: '', loading: 'lazy', onError: function (e) { e.currentTarget.style.display = 'none'; } }) : null, h('span', { className: 'tvc__inicial', 'aria-hidden': 'true' }, String(c.n || '?').charAt(0))),
      h('span', { className: 'tvc__textos' },
        h('span', { className: 'tvc__nome' }, c.n),
        // programa de agora com início e fim (#118) e a barrinha de quanto já passou (#103)
        h('span', { className: 'tvc__agora' }, agora ? T.linhaDoPrograma(agora) : (carregado ? 'Nenhum programa encontrado' : '')),
        agora && agora.fim > agora.inicio ? (function () { var pct = Math.max(2, Math.min(100, Math.round((Date.now() - agora.inicio) / (agora.fim - agora.inicio) * 100))); /* --p: a cor muda com o avanço do programa (CSS), igual à barrinha dos filmes (#127) */ return h('span', { className: 'tvc__prog-barra', 'aria-hidden': 'true', 'data-pct': pct, style: { '--p': pct } }, h('i', { style: { width: pct + '%' } })); })() : null),
      // selo de gravação (#393): este canal guarda programas que já passaram, por N dias
      T.seloDeGravacao(c) ? h('span', { className: 'tvc__grav', title: T.fraseDeGravacao(c) }, T.seloDeGravacao(c)) : null,
      c.variantes && c.variantes.length > 1 ? h('span', { className: 'tvc__qual', title: 'Qualidades: ' + c.variantes.map(function (v) { return v.qualidade || 'padrão'; }).join(', ') }, c.variantes[0].qualidade) : null,
      props.fav ? h('span', { className: 'tvc__fav', title: 'Favorito' }, h(C.Icon, { name: 'heart', size: 18, fill: true })) : null);
  }

  /* ------------------------------------------------------------------ */
  /* Prévia do canal em foco (#61), agora na melhor qualidade que cabe   */
  /* ------------------------------------------------------------------ */
  function Previa(props) {
    var x = props.canal;
    var video = React.useRef(null), fonte = React.useRef(null), versao = React.useRef(null), canalRef = React.useRef(null);
    var e = React.useState(''), erro = e[0], setErro = e[1];
    canalRef.current = x;
    function tocar(v) {
      versao.current = v;
      var u = v && CL.streamUrl('live', v);
      if (!u) { fonte.current.parar(); if (canalRef.current) setErro('Canal de exemplo, sem transmissão.'); return; }
      fonte.current.carregar(u);
    }
    React.useEffect(function () {
      fonte.current = new FonteDeVideo(video.current, function (info) {
        var cod = window.CLRules.classificarErroDeMidia(info);
        if (cod === 'abortado') return;
        // versão que não abre (ex.: 4K fora do ar): tenta a próxima qualidade antes de avisar (#101)
        var c = canalRef.current, abaixo = c && c.variantes && versao.current ? T.qualidadeAbaixo(c.variantes, versao.current.id) : null;
        if (abaixo) return tocar(abaixo);
        // site https + provedor http: o navegador bloqueia e diz só "falhou"; explica o motivo certo
        var bloq = cod === 'rede_falhou' && canalRef.current && CL.bloqueadoPeloNavegador(CL.streamUrl('live', versao.current || canalRef.current));
        setErro(window.CLRules.mensagemDeErro(bloq ? 'bloqueado_pelo_navegador' : cod)); // nunca em silêncio: avisa na própria janelinha
      });
      return function () { fonte.current.parar(); };
    }, []);
    React.useEffect(function () {
      setErro('');
      tocar(x && x.variantes ? window.CLAssistir.escolherVersao(x.variantes, CL.qualidadePreferida(), Number(CL.get('bandaKbps', 0))) : x); // Qualidade da imagem (#119)
    }, [x && x.id]);
    return h('div', { className: 'previa', 'aria-live': 'polite' },
      h('div', { className: 'previa__tela', onClick: function () { if (x) props.aoAssistir(x); } },
        h('video', { ref: video, className: 'previa__video', muted: true, playsInline: true, autoPlay: true, 'aria-label': x ? 'Prévia de ' + x.n : 'Prévia do canal' }),
        erro && h('div', { className: 'previa__erro', role: 'alert' }, erro)),
      // Sem nome, dica nem título repetidos embaixo da prévia (#460): o nome já está na linha do canal; o rótulo fica só para leitor de tela
      x ? null : h('div', { className: 'previa__info' }, h('span', { className: 'previa__dica' }, 'Pare num canal para ver a prévia')));
  }

  /* ------------------------------------------------------------------ */
  /* Programação do canal (#99)                                          */
  /* ------------------------------------------------------------------ */
  function Programacao(props) {
    var c = props.canal;
    var s = React.useState({ estado: 'carregando', lista: [], parcial: false }), st = s[0], set = s[1];
    var ag = React.useState(CL.agenda()), agenda = ag[0], setAgenda = ag[1];
    var av = React.useState(''), aviso = av[0], setAviso = av[1];
    var dd = React.useState(T.chaveDoDia(Date.now())), dia = dd[0], setDia = dd[1];
    var lista = React.useRef(null);
    var geracao = React.useRef(0);
    function carregar() {
      // Mostra o que chegar primeiro (issue #348): os próximos programas (resposta pequena) aparecem na hora e a
      // tabela completa (semana inteira, lenta) entra no lugar quando chegar, sem a tela ficar esperando.
      var minha = ++geracao.current, cheiaChegou = false, rapidaMostrou = false;
      set({ estado: 'carregando', lista: [], parcial: false });
      function visiveis(l) { return l.filter(function (p) { return p.fim > Date.now() - T.DIAS_PARA_TRAS * 86400000; }); }
      CL.programacaoRapida(c).then(function (l) {
        var vis = visiveis(l);
        if (minha !== geracao.current || cheiaChegou || !vis.length) return;
        rapidaMostrou = true;
        set({ estado: 'ok', lista: vis, parcial: true });
        setDia(T.chaveDoDia(Date.now()));
      }, function (e) { console.warn('Programação rápida indisponível; espero a completa.', e); });
      CL.programacao(c).then(function (l) {
        if (minha !== geracao.current) return;
        cheiaChegou = true;
        // sem janela fixa: o controle de data separa os dias (até 7 dias para trás, como pediu o Cadu, #173)
        var vis = visiveis(l);
        set({ estado: vis.length ? 'ok' : 'vazia', lista: vis, parcial: false });
        if (!rapidaMostrou) setDia(T.chaveDoDia(Date.now()));
      }, function (e) {
        if (minha !== geracao.current) return;
        console.warn('Programação indisponível', e);
        // se a parte rápida já está na tela, fica com ela (e avisa que a completa não veio); senão mostra o erro
        if (rapidaMostrou) set(function (a) { return Object.assign({}, a, { parcial: false, incompleta: true }); });
        else set({ estado: 'erro', lista: [], parcial: false });
      });
    }
    React.useEffect(function () { carregar(); return function () { geracao.current++; }; }, [c.id]);
    // começa mostrando o programa de agora (os que já passaram ficam para cima)
    React.useEffect(function () {
      if (st.estado !== 'ok' || !lista.current) return;
      var el = lista.current.querySelector('.is-agora') || lista.current.firstChild;
      // rola só a coluna (scrollIntoView rolaria a tela inteira junto)
      if (el) { lista.current.scrollTop = el.offsetTop - lista.current.offsetTop; if (props.autoFoco) el.focus({ preventScroll: true }); }
    }, [st.estado, st.parcial, dia]);
    function avisar(t) { setAviso(t); clearTimeout(avisar.t); avisar.t = setTimeout(function () { setAviso(''); }, 4000); }
    function escolher(p) {
      var acao = T.acaoDoPrograma(p, Date.now(), c.arq > 0, T.diasDeGravacao(c));
      if (acao === 'ao-vivo') return props.aoAoVivo(c);
      if (acao === 'sem-gravacao') return avisar('Programa indisponível: este canal não guarda gravação dele.');
      if (acao === 'fora-do-limite') return avisar('Programa indisponível: este canal guarda só os últimos ' + T.diasDeGravacao(c) + ' dias.');
      if (acao === 'gravado') {
        var u = CL.urlDaGravacao(c, p);
        return u ? (location.href = u) : avisar('Programa indisponível: esta lista não tem gravação dele.');
      }
      var chave = T.chaveDoLembrete(c, p), nova;
      if (agenda.some(function (x) { return x.chave === chave; })) {
        nova = T.desagendar(CL.agenda(), chave);
        avisar('Lembrete tirado.');
      } else {
        nova = T.agendar(CL.agenda(), c, p, Date.now());
        avisar('Lembrete marcado: vamos avisar às ' + T.hora(p.inicio) + '.');
      }
      CL.salvarAgenda(nova); setAgenda(nova);
    }
    var agora = Date.now();
    return h('section', { className: 'tvc__prog', 'aria-label': 'Programação de ' + c.n },
      // o título só existe na camada sobre o player, onde tem o ✕ (#347); na tela TV ao Vivo foi tirado (#460)
      props.aoFechar && h('div', { className: 'tvc__titulo tvc__titulo--fecha' }, h('span', null, 'Programação · ' + c.n),
        // ✕ sempre visível quando a Programação é uma camada sobre o player: nunca fica sem saída (#347)
        h('button', { type: 'button', className: 'tvc__fechar', 'aria-label': 'Fechar a programação', onClick: props.aoFechar }, '✕')),
      aviso && h('div', { className: 'tvc__aviso', role: 'status' }, aviso),
      st.estado === 'carregando' && h('div', { className: 'msg' }, 'Carregando a programação…'),
      st.estado === 'vazia' && h('div', { className: 'msg' }, 'Este canal não tem programação na lista.'),
      st.estado === 'erro' && h('div', { className: 'msg err', role: 'alert' }, (CL.bloqueadoPeloNavegador((CL.meta() || {}).server) && !(CL.auth && CL.auth.epg) ? 'O navegador bloqueia a programação deste provedor (site https, provedor http). Ela aparece no app ou pelo localhost.' : 'Não consegui baixar a programação.'), h('button', { type: 'button', className: 'cl-btn', style: { marginTop: 8 }, onClick: carregar }, 'Tentar de novo')),
      // diz ANTES do clique se dá para assistir o que já passou (#393)
      // só a frase positiva; "não guarda programas" foi tirada (#460)
      st.estado !== 'erro' && T.diasDeGravacao(c) > 0 && h('div', { className: 'tvc__grav-frase' + (T.diasDeGravacao(c) ? ' is-sim' : ''), role: 'note' }, T.fraseDeGravacao(c)),
      st.estado === 'ok' && st.parcial && h('div', { className: 'tvc__parcial', role: 'status' }, 'Mostrando os próximos programas; carregando o resto…'),
      st.estado === 'ok' && st.incompleta && h('div', { className: 'tvc__parcial', role: 'status' }, 'Só consegui os próximos programas. ', h('button', { type: 'button', className: 'tvc__dia-hoje', onClick: carregar }, 'Tentar de novo')),
      // Controle de data (#346): um dia por vez com setas, em vez de uma fileira de datas
      st.estado === 'ok' && (function () {
        var dias = T.diasDaProgramacao(st.lista, agora), hoje = T.chaveDoDia(agora);
        var ant = T.diaVizinho(dias, dia, -1), prox = T.diaVizinho(dias, dia, 1);
        return h('div', { className: 'tvc__dias', role: 'group', 'aria-label': 'Dia da programação' },
          h('button', { type: 'button', className: 'tvc__dia tvc__dia-seta', 'aria-label': 'Dia anterior', disabled: ant === dia, onClick: function () { setDia(ant); } }, '←' + (ant === dia ? '' : ' ' + T.rotuloLateral(ant, agora))),
          h('span', { className: 'tvc__dia tvc__dia-atual is-on', 'aria-live': 'polite' }, T.rotuloDoControle(dia, agora)),
          h('button', { type: 'button', className: 'tvc__dia tvc__dia-seta', 'aria-label': 'Próximo dia', disabled: prox === dia, onClick: function () { setDia(prox); } }, (prox === dia ? '' : T.rotuloLateral(prox, agora) + ' ') + '→'),
          dia !== hoje && ant !== hoje && prox !== hoje ? h('button', { type: 'button', className: 'tvc__dia tvc__dia-hoje', onClick: function () { setDia(hoje); } }, 'Hoje') : null);
      })(),
      st.estado === 'ok' && h('div', { className: 'tvc__lista', ref: lista }, T.programasDoDia(st.lista, dia).map(function (p) {
        var q = T.quando(p, agora), marcado = agenda.some(function (x) { return x.chave === T.chaveDoLembrete(c, p); });
        var etiqueta = T.etiquetaDoPrograma(p, agora, marcado, c);
        return h('button', { key: p.inicio + p.titulo, type: 'button', className: 'tvc__programa is-' + q + (marcado ? ' is-marcado' : ''), onClick: function () { escolher(p); } },
          h('span', { className: 'tvc__hora' }, T.hora(p.inicio) + ' – ' + T.hora(p.fim)),
          h('span', { className: 'tvc__ptitulo' }, p.titulo),
          p.resumo ? h('span', { className: 'tvc__resumo' }, p.resumo) : null,
          h('span', { className: 'tvc__etiqueta' }, etiqueta));
      })));
  }

  /* ------------------------------------------------------------------ */
  /* Topo da TV ao Vivo: só o título (Ordenar saiu em 22/dez/2026; o resto vem da barra padrão) */
  /* ------------------------------------------------------------------ */
  function Icone(props) {
    return h('button', { type: 'button', className: 'tvc__icone' + (props.ativo ? ' is-on' : ''), onClick: props.onClick, 'aria-label': props.rotulo, 'aria-expanded': props.expandido },
      h(C.Icon, { name: props.icone, size: 24 }), h('span', null, props.rotulo));
  }
  function BarraTopo(props) {
    // Sem botão Ordenar (22/dez/2026): quebrava o layout. A TV ao Vivo segue a ordem da lista do provedor.
    return h('div', { className: 'tvc__topo' },
      // Voltar, Início, Configurações, Sair, hora e título agora vêm da barra padrão do topo (#171/#172)
      h('h1', { className: 'tvc__h1' }, 'TV AO VIVO'));
  }

  /* ------------------------------------------------------------------ */
  /* As colunas                                                          */
  /* ------------------------------------------------------------------ */
  function ColunasTV(props) {
    var modo = props.modo || 'lista', noPlayer = modo === 'player';
    var regime = C.useRegime();
    var d = React.useState(null), dados = d[0], setDados = d[1];
    var cs = React.useState(null), cat = cs[0], setCat = cs[1];
    var b1 = React.useState(''), buscaCat = b1[0], setBuscaCat = b1[1];
    var b2 = React.useState(''), buscaCanal = b2[0], setBuscaCanal = b2[1];
    var fv = React.useState(CL.favs()), favs = fv[0], setFavs = fv[1];
    var sl = React.useState(null), sel = sl[0], setSel = sl[1];          // canal em foco (prévia + programação no modo lista)
    var pg = React.useState(props.programacaoDe || null), prog = pg[0], setProg = pg[1]; // coluna Programação no player
    var lt = React.useState(LOTE), limite = lt[0], setLimite = lt[1];
    var at = React.useState(props.canalAtual || null), atualId = at[0], setAtualId = at[1]; // no player: o canal que está tocando
    var ac = React.useState(false), catsAbertas = ac[0], setCatsAbertas = ac[1]; // celular: categorias recolhidas
    var espera = React.useRef(0), raiz = React.useRef(null), focou = React.useRef(false);
    React.useEffect(function () { return function () { clearTimeout(espera.current); }; }, []);

    React.useEffect(function () {
      if (props.programacaoDe) return; // só a Programação do canal que toca: não espera (nem baixa) a lista inteira de canais (#347/#348)
      CL.canaisAoVivo().then(function (g) {
        var atual = props.canalAtual ? (g.grupoDe[props.canalAtual] || props.canalAtual) : CL.get('tv.ultimoCanal', null);
        setDados({ canais: g.canais, grupoDe: g.grupoDe, cats: g.cats, atual: atual }); // cats já limpas (issue #116)
      }, function (e) { console.error(e); setDados({ erro: true }); });
    }, []);

    // Conteúdos em Alta (#126): vem do servidor; null = ainda não chegou / sem servidor
    var ea = React.useState(null), nomesEmAlta = ea[0], setEmAlta = ea[1];
    React.useEffect(function () { if (CL.auth && CL.auth.emAltaTop) CL.auth.emAltaTop().then(setEmAlta); }, []);
    // Indicações da Semana (#126): os nomes que o administrador escolheu
    var ei = React.useState(null), indicados = ei[0], setIndicados = ei[1];
    React.useEffect(function () { if (CL.auth && CL.auth.indicacoesLer) CL.auth.indicacoesLer().then(setIndicados); }, []);
    var ctx = React.useMemo(function () {
      if (!dados || dados.erro) return null;
      var fontes = L.fontesDaTV(dados.canais, dados.cats, nomesEmAlta, indicados);
      var ids = function (lista) { return T.idsDoGrupo(lista, dados.grupoDe); };
      return CL.exibicao.semOcultos('live', {
        itens: dados.canais, categorias: dados.cats,
        favoritos: ids(favs.filter(function (k) { return k.indexOf('live:') === 0; }).map(function (k) { return k.slice(5); })),
        historico: ids(CL.history().filter(function (e) { return e.t === 'live'; }).map(function (e) { return e.id; })),
        externos: fontes, semAnos: true, aoVivo: true
      }, L.montarMenuAoVivo, L.itensDoMenu); // categorias ocultas em Configurações somem também de Todos (#258)
    }, [dados, favs, nomesEmAlta, indicados]);
    // Menu em árvore do Cadu (#118): Todos › ⚡/⚽, 24 Horas › ⏰, Plataforma de streaming, Outros Países › ▶, Adultos › ⛔
    // "Mostrar Adultos em TV ao Vivo" desligado em Configurações: o botão Adultos e os canais dele somem do menu (#189)
    var menuTodo = React.useMemo(function () {
      var mostrarAdulto = window.CLBloqueio.mostraAdulto(CL.bloqueio.estado(), 'live');
      return ctx ? CL.exibicao.filtrar('live', L.montarMenuAoVivo(ctx).filter(function (m) { return mostrarAdulto || !m.adulto; })) : []; // e sem as ocultas em Configurações (#258)
    }, [ctx]);
    // Senha de Bloqueio (#118): categoria bloqueada mostra a senha no lugar dos canais
    var lb = React.useState(CL.bloqueio.liberado('live')), liberado = lb[0], setLiberado = lb[1];
    var pe = React.useState({ erro: '', n: 0 }), pinErro = pe[0], setPinErro = pe[1];
    var bloqueados = React.useMemo(function () { return window.CLBloqueio.idsBloqueados(CL.bloqueio.estado(), 'live', menuTodo); }, [menuTodo]);
    var menu = React.useMemo(function () {
      return menuTodo.map(function (m) { return bloqueados.indexOf(m.id) >= 0 && !liberado ? Object.assign({}, m, { bloqueada: true }) : m; });
    }, [menuTodo, bloqueados, liberado]);

    // categoria inicial (issue #119): o grupo DE ONDE o canal que está tocando foi escolhido (ex.: Favoritos, e não
    // Globo Sul, mesmo o canal estando nos dois); senão a última aberta; senão a do canal. Regra em CLAssistir.categoriaInicialTv.
    var catEf = cat;
    if (ctx && !catEf) {
      var atualObj = dados.canais.filter(function (c) { return c.id === dados.atual; })[0];
      catEf = window.CLAssistir.categoriaInicialTv({
        origem: CL.origemDoCanal(), atual: atualObj ? atualObj.id : null, salva: CL.get('cat.live', 'all'), noPlayer: noPlayer,
        menuIds: menu.map(function (m) { return m.id; }), catDoCanal: atualObj ? 'c:' + atualObj.c : '',
        contem: function (id) { return !atualObj || L.itensDoMenu(id, ctx).indexOf(atualObj) >= 0; }
      });
    }
    var ordemEf = catEf === 'cont' ? 'historico' : 'lista'; // sem botão Ordenar: sempre a ordem do provedor
    var pedeSenha = bloqueados.indexOf(catEf) >= 0 && !liberado;
    var canais = React.useMemo(function () {
      if (!ctx || pedeSenha) return [];
      var itens = L.itensDoMenu(catEf, ctx);
      // canal de categoria bloqueada não aparece em Favoritos/Assistidos enquanto não digitar a senha
      if (!liberado && bloqueados.length && bloqueados.indexOf(catEf) < 0) {
        var fora = {};
        bloqueados.forEach(function (id) { L.itensDoMenu(id, ctx).forEach(function (c) { fora[c.id] = true; }); });
        itens = itens.filter(function (c) { return !fora[c.id]; });
      }
      return T.filtrarColuna(L.ordenar(itens, ordemEf), buscaCanal, 'n');
    }, [ctx, catEf, ordemEf, buscaCanal, pedeSenha, liberado, bloqueados]);
    // Árvore (#116/#118): filhas aparecem embaixo da mãe só quando ela (ou uma filha) está escolhida;
    // na busca de categoria aparecem todas as que batem com o texto.
    var visiveis = L.visiveisNoMenu(menu, catEf, buscaCat.trim());
    var cats = T.filtrarColuna(visiveis, buscaCat, 'rotulo');
    function aberta(m) { return visiveis.some(function (f) { return f.pai === m.id; }); }
    function conferirSenha(pin) {
      var erro = CL.bloqueio.tentar(pin);
      if (erro) return setPinErro({ erro: erro, n: pinErro.n + 1 });
      CL.bloqueio.liberar('live'); setLiberado(true); setPinErro({ erro: '', n: 0 });
      setTimeout(function () { var el = raiz.current && raiz.current.querySelector('.tvc__canal'); if (el) el.focus(); }, 0);
    }
    var favIds = ctx ? ctx.favoritos : [];

    // primeiro desenho: foco no canal que estava (ou no primeiro) — o controle remoto já sai usando
    React.useEffect(function () {
      if (!ctx || focou.current) return;
      focou.current = true;
      var i = Math.max(0, canais.map(function (c) { return c.id; }).indexOf(dados.atual));
      if (i >= limite) setLimite(i + LOTE);
      setTimeout(function () {
        var el = raiz.current && (raiz.current.querySelector('.tvc__canal[data-id="' + (canais[i] || {}).id + '"]'));
        if (props.focarBusca) { var b = raiz.current && raiz.current.querySelector('.tvc__canais input'); if (b) return b.focus(); }
        if (el && (noPlayer || regime === 'tv')) { el.focus(); el.scrollIntoView({ block: 'center' }); }
        if (!noPlayer && canais[i] && regime === 'tv') setSel(canais[i]);
      }, 0);
    }, [ctx]);

    // Programação sobre o player (#347): desenha já, sem esperar a lista de canais, e SEMPRE dá para fechar:
    // clicar fora, ✕ e Esc/Voltar (a tecla é tratada pelo player, que ouve o documento todo: funciona mesmo sem foco na camada).
    if (props.programacaoDe) {
      return h('div', {
        className: 'tvc tvc--player tvc--so-prog', ref: raiz, 'data-camada': 'programacao',
        onClick: function (ev) { if (ev.target === ev.currentTarget) props.aoFechar(); }
      }, h('section', { className: 'tvc__col tvc__direita' },
        h(Programacao, { canal: props.programacaoDe, autoFoco: true, aoFechar: props.aoFechar, aoAoVivo: function (c) { if (!ehAtual(c)) props.aoTrocar(c); props.aoFechar(); } })));
    }
    if (!dados) return h('div', { className: 'msg' }, 'Carregando…');
    if (dados.erro) return h('div', { className: 'msg err', role: 'alert' }, 'Não consegui abrir os canais desta lista.');

    function escolherCat(id) {
      CL.set('cat.live', id); setCat(id); setBuscaCanal(''); setLimite(LOTE); setCatsAbertas(false);
      if (raiz.current) { var l = raiz.current.querySelector('.tvc__canais .tvc__lista'); if (l) l.scrollTop = 0; }
    }
    function alternarFav(c) {
      // canal agrupado: tira o favorito de qualquer versão antiga também (#101)
      var chaves = (c.variantes || [c]).map(function (v) { return 'live:' + v.id; }).concat(['live:' + c.id]);
      var era = favIds.indexOf(c.id) >= 0, f = CL.favs().filter(function (k) { return chaves.indexOf(k) < 0; });
      if (!era) f.push('live:' + c.id);
      CL.setFavs(f); setFavs(f);
    }
    function assistir(c) {
      CL.set('tv.ultimoCanal', c.id);
      CL.lembrarOrigemDoCanal(c.id, catEf); // ao chamar a lista de novo, volta neste mesmo grupo (issue #119)
      if (noPlayer) return props.aoTrocar(c);
      var u = CL.urlDoCanal(c);
      if (!u) return CL.avisar(CLRules.MENSAGENS.canalExemplo, 'Canal de exemplo');
      location.href = u;
    }
    function tocarCanal(c) {
      // Lista (#118): 1º clique abre a prévia; clicar de novo no MESMO canal abre em tela cheia; outro canal troca a prévia.
      if (!noPlayer) {
        clearTimeout(espera.current);
        if (sel && sel.id === c.id) return assistir(c);
        return setSel(c);
      }
      if (ehAtual(c)) return props.aoFechar(); // OK no canal que já está tocando: volta à tela cheia
      // Sobre o player (#405): 1º clique em outro canal só abre a prévia + programação à direita; o 2º clique no mesmo canal
      // (ou na prévia, ou no programa de agora) é que abre em tela cheia.
      if (!prog || prog.id !== c.id) return setProg(c);
      abrirTelaCheia(c);
    }
    function abrirTelaCheia(c) {
      CL.set('tv.ultimoCanal', c.id); CL.lembrarOrigemDoCanal(c.id, catEf); // issue #119
      if (!ehAtual(c)) props.aoTrocar(c);
      setAtualId(c.id); props.aoFechar();
    }
    function ehAtual(c) { return !!atualId && (c.id === atualId || (!!dados && !!dados.grupoDe && c.id === dados.grupoDe[atualId])); }
    function focarCanal(c) {
      if (noPlayer) return;
      clearTimeout(espera.current);
      espera.current = setTimeout(function () { setSel(c); }, L.ATRASO_PREVIA_MS); // passar rápido pelas setas não abre 20 vídeos
    }
    var ativo = menu.filter(function (m) { return m.id === catEf; })[0];
    var mostrados = canais.slice(0, limite);

    var colCats = h('section', { className: 'tvc__col tvc__cats', 'aria-label': 'Categorias' },
      regime === 'phone' && !noPlayer
        ? h(C.ActionButton, { icon: 'film', onClick: function () { setCatsAbertas(!catsAbertas); } }, 'Categorias · ' + (ativo ? ativo.rotulo : 'Todos'))
        : h('div', { className: 'tvc__titulo' }, 'Categorias'),
      (regime !== 'phone' || noPlayer || catsAbertas) && h(React.Fragment, null,
        h(CampoBusca, { rotulo: 'Buscar categoria', dica: 'Nome da categoria…', valor: buscaCat, aoMudar: setBuscaCat }),
        h('div', { className: 'tvc__lista' }, cats.length === 0
          ? h('div', { className: 'msg' }, 'Nenhuma categoria com esse nome.')
          : cats.map(function (m) {
            var cls = 'tvc__cat cl-cat' + (m.id === catEf ? ' is-active' : '') + (m.pai ? ' tvc__cat--sub tvc__cat--n' + (m.nivel || 1) : '') + (m.temFilhas ? ' tvc__cat--mae' : '') + (m.temFilhas && aberta(m) ? ' is-aberta' : '');
            return h('button', { key: m.id, type: 'button', className: cls, 'data-id': m.id, 'aria-current': m.id === catEf ? 'true' : undefined, 'aria-expanded': m.temFilhas ? String(aberta(m)) : undefined, onClick: function () { escolherCat(m.id); } },
              h('span', null, m.bloqueada ? h(C.Icon, { name: 'lock', size: 14, className: 'cl-cat__lock' }) : null, m.rotulo), h('span', { className: 'tvc__n' }, m.semFonte ? '–' : CL.num(m.n)));
          }))));

    var colCanais = h('section', { className: 'tvc__col tvc__canais', 'aria-label': 'Canais' },
      h('div', { className: 'tvc__titulo sec-label' }, (ativo ? ativo.rotulo : 'Todos') + (pedeSenha ? '' : ' · ' + CL.num(canais.length) + ' canais')),
      pedeSenha ? h(C.PinPrompt, {
        titulo: 'Categoria bloqueada', modal: true, texto: 'Digite a senha de bloqueio para ver "' + (ativo ? ativo.rotulo : '') + '".',
        erro: pinErro.erro, tentativa: pinErro.n, bloqueadoAte: CL.bloqueio.esperaAte(), aoConfirmar: conferirSenha,
        aoCancelar: function () { escolherCat('all'); setPinErro({ erro: '', n: 0 }); }, rotuloCancelar: 'Voltar para Todos'
      }) : null,
      !pedeSenha && h(CampoBusca, { rotulo: 'Buscar canal', dica: 'Nome do canal nesta categoria…', valor: buscaCanal, aoMudar: function (v) { setBuscaCanal(v); setLimite(LOTE); } }),
      !pedeSenha && h('div', { className: 'tvc__lista', onScroll: function (e) { var el = e.currentTarget; if (el.scrollTop + el.clientHeight > el.scrollHeight - 400 && limite < canais.length) setLimite(limite + LOTE); } },
        canais.length === 0
          ? h('div', { className: 'msg' }, catEf === 'fav' && !buscaCanal ? 'Nenhum favorito ainda. Segure OK (ou o dedo) num canal para favoritar.' : catEf === 'cont' && !buscaCanal ? 'Você ainda não assistiu nenhum canal.'
            : catEf === 'eventos' && !buscaCanal ? 'Hoje não há eventos nos "Jogos do dia" da sua lista.'
            : catEf === 'alta' && !buscaCanal && !ativo.semFonte ? 'Ainda não há canais em alta agora.'
            : catEf === 'alta' && !buscaCanal ? 'Os canais em alta aparecem quando o servidor responder (site publicado, com internet).'
            : catEf === 'indica' && !buscaCanal ? 'O administrador ainda não escolheu as indicações da semana.'
            : ativo && ativo.semFonte && !buscaCanal ? 'A lista do provedor não informa "' + ativo.rotulo + '". Esta categoria vai funcionar quando ligarmos uma fonte de fora.' : 'Nenhum canal com esse nome nesta categoria.')
          : mostrados.map(function (c) {
            return h(LinhaCanal, {
              key: c.id, canal: c, fav: favIds.indexOf(c.id) >= 0,
              atual: noPlayer && ehAtual(c),
              selecionado: (sel && sel.id === c.id) || (prog && prog.id === c.id),
              aoTocar: function () { tocarCanal(c); }, aoSegurar: function () { alternarFav(c); }, aoFocar: function () { focarCanal(c); }
            });
          })));

    var direita = noPlayer
      ? (prog ? h('section', { className: 'tvc__col tvc__direita' },
        h(Previa, { canal: prog, aoAssistir: abrirTelaCheia }),
        h(Programacao, { canal: prog, aoAoVivo: abrirTelaCheia })) : null)
      : (regime === 'tv' || sel ? h('section', { className: 'tvc__col tvc__direita' },
        h(Previa, { canal: sel, aoAssistir: assistir }),
        sel ? h(Programacao, { canal: sel, aoAoVivo: assistir }) : null) : null);

    return h('div', { className: 'tvc tvc--' + modo, ref: raiz,
      // no player, clicar no vazio (fora das colunas) fecha e volta para a TV (#347)
      onClick: noPlayer ? function (ev) { if (ev.target === ev.currentTarget || /\btvc__colunas\b/.test(ev.target.className || '')) props.aoFechar(); } : undefined },
      !noPlayer && h(BarraTopo, { aoVoltar: function () { history.length > 1 ? history.back() : (location.href = 'home.html'); } }),
      h('div', { className: 'tvc__colunas' + (direita ? ' tem-direita' : '') }, colCats, colCanais, direita));
  }

  /* ------------------------------------------------------------------ */
  /* Barra de ícones do player ao vivo (#100, imagem 5 do Cadu)           */
  /* ------------------------------------------------------------------ */
  function BarraPlayer(props) {
    var i = props.info || {}, ag = i.agora, px = i.proximo;
    var pct = ag ? Math.max(1, Math.min(100, Math.round((Date.now() - ag.inicio) / (ag.fim - ag.inicio) * 100))) : 0;
    return h('div', { className: 'barra-tv__tudo' },
      // Informações do canal (imagem do Cadu): símbolo, nome, resolução, programa de agora, o próximo e a barra de progresso
      i.nome ? h('div', { className: 'info-tv' },
        h('div', { className: 'info-tv__canal' },
          h('span', { className: 'tvc__logo info-tv__logo' }, i.logo ? h('img', { src: i.logo, alt: '' }) : null, h('span', { className: 'tvc__inicial', 'aria-hidden': 'true' }, String(i.nome).charAt(0))),
          h('div', { className: 'info-tv__textos' },
            h('div', { className: 'info-tv__nome' }, i.nome),
            i.resolucao ? h('div', { className: 'info-tv__res' }, i.resolucao) : null)),
        h('div', { className: 'info-tv__programas' },
          h('span', { className: 'info-tv__agora' }, ag ? T.hora(ag.inicio) + '  ' + ag.titulo : ''),
          h('span', { className: 'info-tv__proximo' }, px ? T.hora(px.inicio) + '  ' + px.titulo : '')),
        h('div', { className: 'info-tv__barra', 'aria-hidden': 'true' }, h('i', { style: { width: pct + '%' } }))) : null,
      h('div', { className: 'barra-tv', role: 'toolbar', 'aria-label': 'Opções do canal' }, props.itens.map(function (it) {
        return h('button', { key: it.id, id: 'bt-' + it.id, type: 'button', className: 'tvc__icone' + (it.ativo ? ' is-on' : ''), 'aria-pressed': it.ativo ? 'true' : undefined, onClick: function () { props.aoEscolher(it.id); } },
          h(C.Icon, { name: it.icone, size: 26, fill: it.id === 'favorito' && it.ativo }), h('span', null, it.rotulo),
          it.cor ? h('i', { className: 'tvc__cor', style: { background: it.cor }, title: 'Tecla ' + it.corNome + ' do controle' }) : null);
      })));
  }

  window.CLColunasTV = {
    ColunasTV: ColunasTV, useSegurar: useSegurar, Programacao: Programacao,
    /** Monta as colunas num elemento (usado pelo player, que não é React). Devolve uma função que desmonta. */
    /** Barra do player: devolve uma função para redesenhar com novos itens (ex.: coração aceso). */
    montarBarra: function (el, props) {
      var r = ReactDOM.createRoot(el);
      r.render(h(BarraPlayer, props));
      return function (novos) { r.render(h(BarraPlayer, novos)); };
    },
    montar: function (el, props) {
      var r = ReactDOM.createRoot(el);
      r.render(h(ColunasTV, props));
      return function () { r.unmount(); };
    }
  };

  // Página da TV ao Vivo (tv.html)
  if (window.KIND === 'live' && document.getElementById('root')) {
    if (!CL.guard(true)) return;
    ReactDOM.createRoot(document.getElementById('root')).render(h(ColunasTV, { modo: 'lista' }));
    CL.initNav();
  }
})();
