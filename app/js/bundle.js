/* @ds-bundle: {"format":4,"namespace":"CinemaLivre","components":[{"name":"Icon"},{"name":"RatingBadge"},{"name":"DateBadge"},{"name":"PosterCard"},{"name":"StreamingMark"},{"name":"ProgressBar"},{"name":"CategoryMenu"},{"name":"MetaChips"},{"name":"CastAvatar"},{"name":"SeasonTabs"},{"name":"EpisodeCard"},{"name":"ActionButton"},{"name":"Field"},{"name":"ProfileItem"},{"name":"HubTile"},{"name":"DigitField"},{"name":"NumericKeypad"},{"name":"Carousel"},{"name":"Select"},{"name":"TextKeyboard"},{"name":"BackButton"},{"name":"HomeButton"},{"name":"StarRating"},{"name":"PinPrompt"}]} */
(function () {
  var h = React.createElement;

  function cx() {
    return Array.prototype.filter.call(arguments, Boolean).join(' ');
  }
  function pad(n) {
    n = String(n);
    return n.length < 2 ? '0' + n : n;
  }
  function hue(s) {
    var n = 0;
    s = s || '';
    for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0;
    return n % 4;
  }
  function initials(s) {
    var p = String(s || '').split(' ').filter(Boolean);
    return ((p[0] || '').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase();
  }

  var PATHS = {
    eye: 'M12 5c5 0 9 4.5 10 7-1 2.5-5 7-10 7S3 14.5 2 12c1-2.5 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    eyeoff: 'M3 4.3L4.3 3 21 19.7 19.7 21l-3-3A10.7 10.7 0 0 1 12 19C7 19 3 14.5 2 12a16 16 0 0 1 4-4.8L3 4.3zM12 5c5 0 9 4.5 10 7a15 15 0 0 1-2.8 3.7L16.9 13a4 4 0 0 0-5.9-5.9L9.2 5.3A10 10 0 0 1 12 5z',
    star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    back: 'M15 5l-7 7 7 7',
    edit: 'M4 20h4L19 9l-4-4L4 16v4z M13 7l4 4',
    speaker: 'M4 9v6h4l5 4V5L8 9H4z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11',
    play: 'M7 4l13 8-13 8z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4',
    related: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',
    plus: 'M12 5v14 M5 12h14',
    check: 'M5 12l5 5 9-10',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
    live: 'M12 12v.01 M8.5 8.5a5 5 0 0 0 0 7 M15.5 8.5a5 5 0 0 1 0 7 M5.5 5.5a9 9 0 0 0 0 13 M18.5 5.5a9 9 0 0 1 0 13',
    film: 'M4 4h16v16H4z M8 4v16 M16 4v16 M4 9h4 M4 15h4 M16 9h4 M16 15h4',
    series: 'M4 7h16v13H4z M9 3l3 4 3-4',
    sports: 'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0V4z M17 5h3v2a3 3 0 0 1-3 3 M7 5H4v2a3 3 0 0 0 3 3',
    kids: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9 10v.01 M15 10v.01 M8 14a5 5 0 0 0 8 0',
    settings: 'M4 6h10 M18 6h2 M4 12h4 M12 12h8 M4 18h12 M20 18h0 M14 4v4 M8 10v4 M16 16v4',
    refresh: 'M20 12a8 8 0 1 1-2.5-5.8 M20 4v5h-5',
    history: 'M12 7v5l3 2 M4 12a8 8 0 1 0 2.3-5.7 M4 4v4h4',
    logout: 'M10 4H5v16h5 M15 8l4 4-4 4 M19 12H9',
    pause: 'M8 5v14 M16 5v14',
    backspace: 'M21 5H9l-6 7 6 7h12z M14 9l4 6 M18 9l-4 6',
    next: 'M9 5l7 7-7 7',
    sort: 'M7 4v16 M4 17l3 3 3-3 M17 20V4 M14 7l3-3 3 3',
    guide: 'M4 5h16v14H4z M4 9h16 M9 9v10',
    list: 'M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01',
    cc: 'M3 6h18v12H3z M11 10.5a2 2 0 1 0 0 3 M17 10.5a2 2 0 1 0 0 3',
    quality: 'M4 6h16v12H4z M8 9v6 M8 12h3 M11 9v6 M14 9h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2z',
    lock: 'M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3 M12 15v2'
  };

  /* Icon: 24px grid, 2px stroke, currentColor. */
  function Icon(props) {
    var size = props.size || 20;
    return h(
      'svg',
      {
        className: cx('cl-icon', props.className),
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: props.fill ? 'currentColor' : 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true'
      },
      h('path', { d: PATHS[props.name] || PATHS.star })
    );
  }

  /* Image or, while there is none (or it fails to load), a neutral placeholder. */
  function Art(props) {
    var st = React.useState(false);
    if (props.src && !st[0]) {
      return h('img', {
        className: cx('cl-art', props.fit === 'contain' && 'cl-art--contain'),
        src: props.src,
        alt: props.alt || '',
        loading: 'lazy',
        onError: function () { st[1](true); }
      });
    }
    return h(
      'div',
      { className: cx('cl-art', 'cl-ph', 'cl-ph-' + hue(props.label)), role: 'img', 'aria-label': props.alt || props.label },
      h('span', { className: 'cl-ph__label' }, props.mark || props.label)
    );
  }

  /** Nota no formato "X,XX" (duas casas, vírgula). `side="right"` põe no canto superior direito. */
  function formatarNota(v) { return Number(v).toFixed(2).replace('.', ','); }

  function RatingBadge(props) {
    var v = Number(props.value);
    return h(
      'span',
      { className: cx('cl-rating', props.side === 'right' && 'cl-rating--right', props.className), 'aria-label': 'Nota ' + formatarNota(v) },
      h(Icon, { name: 'star', size: 14, fill: true }),
      formatarNota(v)
    );
  }

  /** Data de lançamento (DD/MM/AAAA) sobre o banner, no canto direito, discreta como a nota. */
  function DateBadge(props) {
    return h('span', { className: cx('cl-data', props.className), 'aria-label': 'Lançamento ' + props.value }, props.value);
  }

  /**
   * Barrinha fina de quanto já foi assistido (issue #119), embaixo da capa e do episódio.
   * A cor muda com o progresso (vermelho no começo → amarelo → verde no fim): o CSS calcula pela variável --p.
   */
  function ProgressBar(props) {
    var p = Math.max(0, Math.min(100, Math.round(props.value || 0)));
    return h('span', { className: 'cl-progress', role: 'progressbar', 'aria-label': 'Assistido', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': p, style: { '--p': p } },
      h('span', { className: 'cl-progress__fill', style: { width: p + '%' } }));
  }

  /**
   * useSegurar (TV ao Vivo #98; capas #118). Junta "tocar" e "segurar" no mesmo botão: OK/clique rápido = aoTocar; segurar 700 ms = aoSegurar.
   * Controle remoto: segurar OK repete o keydown (e.repeat) — só o primeiro conta; soltar decide.
   */
  function useSegurar(aoTocar, aoSegurar, tempoMs) {
    var timer = React.useRef(0), segurou = React.useRef(false), apertado = React.useRef(false), soltouTecla = React.useRef(0);
    var acoes = React.useRef({}); acoes.current = { tocar: aoTocar, segurar: aoSegurar };
    function comecar() {
      segurou.current = false; apertado.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { if (!apertado.current) return; segurou.current = true; acoes.current.segurar(); }, tempoMs || 700);
    }
    function soltar() { apertado.current = false; clearTimeout(timer.current); }
    React.useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    return {
      onPointerDown: function (e) { if (e.button === 0 || e.pointerType !== 'mouse') comecar(); },
      onPointerUp: soltar, onPointerLeave: soltar, onPointerCancel: soltar,
      onContextMenu: function (e) { e.preventDefault(); }, // celular: segurar não abre o menu do navegador
      onClick: function (e) {
        // clique "de teclado" (detail 0 logo depois de uma tecla): quem decide é o keyup abaixo.
        // Clique de leitor de tela/programa (detail 0 sem tecla) conta como tocar.
        if (e.detail === 0 && (apertado.current || Date.now() - soltouTecla.current < 300)) return;
        if (segurou.current) { segurou.current = false; return; }
        acoes.current.tocar();
      },
      onKeyDown: function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault(); // sem o clique automático do botão: o soltar decide entre tocar e segurar
        if (!e.repeat) comecar();
      },
      onKeyUp: function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        var foiSegurar = segurou.current;
        soltar(); segurou.current = false; soltouTecla.current = Date.now();
        if (!foiSegurar) acoes.current.tocar();
      }
    };
  }

  /**
   * Selo pequeno do streaming de origem (#237/#239): círculo com a cor e o símbolo da plataforma.
   * marca = { chave, nome, sigla, cor, texto } vindo de CLCatalogo.marcaDoStreaming. Só informa (não é botão).
   */
  function StreamingMark(props) {
    var m = props.marca;
    if (!m) return null;
    return h('span', {
      className: cx('cl-stream', props.className), 'data-streaming': m.chave, title: m.nome, role: 'img', 'aria-label': 'Streaming: ' + m.nome,
      style: { background: m.cor, color: m.texto }
    }, m.sigla);
  }

  /**
   * Capa de filme/série. onHold (opcional, #118): segurar a capa (dedo, mouse ou OK do controle) chama onHold
   * (ex.: pôr/tirar da Minha lista); fav = coração no canto oposto ao da nota.
   */
  function PosterCard(props) {
    var seg = useSegurar(function () { if (props.onClick) props.onClick(); }, function () { if (props.onHold) props.onHold(); });
    var eventos = props.onHold ? seg : { onClick: props.onClick };
    var hasProgress = props.progress != null && props.progress > 0;
    return h(
      'div',
      Object.assign({
        className: cx('cl-poster', props.focused && 'is-focused'),
        tabIndex: 0,
        role: 'button',
        'data-id': props.dataId,
        'aria-label': props.title + (props.fav ? ', na sua lista' : '')
      }, eventos),
      h(
        'div',
        { className: 'cl-poster__art', style: props.ratio ? { aspectRatio: props.ratio } : undefined },
        h(Art, { src: props.src, label: props.title, mark: props.title, alt: 'Pôster de ' + props.title, fit: props.fit }),
        props.kind && h('span', { className: 'cl-flag' }, props.kind),
        // faixa do topo: nota (esquerda), coração da Minha Lista (meio) e data (direita)
        (props.rating != null || props.date || props.fav) && h('div', { className: 'cl-poster__topo' },
          props.rating != null ? h(RatingBadge, { value: props.rating }) : null,
          props.fav ? h('span', { className: 'cl-poster__fav', title: 'Na sua lista' }, h(Icon, { name: 'heart', size: 16, fill: true })) : null,
          props.date ? h(DateBadge, { value: props.date }) : null
        ),
        props.tag && h('span', { className: 'cl-tag' }, props.tag),
        props.streaming && props.streaming.length > 0 && h('span', { className: 'cl-poster__streams' }, props.streaming.slice(0, 2).map(function (m) { return h(StreamingMark, { key: m.chave, marca: m }); })),
        hasProgress && h(ProgressBar, { value: props.progress })
      ),
      h('div', { className: 'cl-poster__title', title: props.title }, props.title),
      props.meta != null && h('div', { className: 'cl-poster__year' }, props.meta) // o ano não vai mais aqui: a data de lançamento fica sobre o banner
    );
  }

  /**
   * Menu de categorias. Cada item: { id, label, n?, count?, nivel?, temFilhas?, aberto?, bloqueada? }.
   * nivel 1/2 = subcategoria (recuada); temFilhas = mãe (mostra ▸/▾); bloqueada = cadeado (Senha de Bloqueio, #118).
   * Quem usa decide quais itens mostrar (ex.: CLListagem.visiveisNoMenu abre só a árvore onde a pessoa está).
   */
  function CategoryMenu(props) {
    var items = props.items || [];
    return h(
      'nav',
      { className: 'cl-cats', 'aria-label': props.label || 'Categorias' },
      items.map(function (it) {
        var active = it.id === props.active;
        return h(
          'button',
          {
            key: it.id,
            type: 'button',
            'data-id': it.id,
            className: cx('cl-cat', active && 'is-active', it.id === props.focusedId && 'is-focused', it.nivel ? 'cl-cat--n' + it.nivel : '', it.temFilhas && 'cl-cat--mae', it.temFilhas && it.aberto && 'is-aberta'),
            'aria-current': active ? 'true' : undefined,
            'aria-expanded': it.temFilhas ? String(!!it.aberto) : undefined,
            onClick: function () {
              if (props.onSelect) props.onSelect(it.id);
            }
          },
          it.bloqueada ? h(Icon, { name: 'lock', size: 16, className: 'cl-cat__lock' }) : null,
          it.label + (it.n != null ? ' (' + Number(it.n).toLocaleString('pt-BR') + ')' : ''),
          it.count ? h('span', { className: 'cl-cat__count' }, it.count) : null
        );
      })
    );
  }

  /** Chip clicável = botão; chip só informativo = span. */
  function chipTag(onClick) { return onClick ? 'button' : 'span'; }
  function chipProps(onClick, className, label) {
    return onClick
      ? { type: 'button', className: className + ' cl-chip--link', onClick: onClick, 'aria-label': label, title: label }
      : { className: className, 'aria-label': label };
  }

  function MetaChips(props) {
    var genres = props.genres || [];
    return h(
      'div',
      { className: cx('cl-meta', props.className) },
      // Pedido do Cadu (14/dez/2026): ano/data, nota e gêneros levam à listagem já filtrada.
      // Com onYear/onRating/onGenre o chip vira <button> (focável no controle remoto); sem eles continua texto.
      // dateLabel (#344): escreve "Data de Lançamento:" antes da data completa; só a data, solta, ficava estranho
      // dateLabel (#344/#400): "Data Lançamento: 05/10/2007" tudo dentro do mesmo balão (antes o rótulo ficava solto fora dele)
      (props.date || props.year) && (props.dateLabel && props.date
        ? h(chipTag(props.onYear), chipProps(props.onYear, 'cl-chip', props.onYear ? 'Ver títulos de ' + props.year : undefined), h('span', { className: 'cl-meta__rotulo' }, props.dateLabel), ' ' + props.date)
        : h(chipTag(props.onYear), chipProps(props.onYear, 'cl-chip', props.onYear ? 'Ver títulos de ' + props.year : undefined), props.date || props.year)),
      props.rating != null &&
        h(
          chipTag(props.onRating),
          chipProps(props.onRating, 'cl-chip cl-chip--rating', 'Nota ' + (props.source || 'IMDb') + ' ' + formatarNota(props.rating)),
          h(Icon, { name: 'star', size: 16, fill: true }),
          formatarNota(props.rating),
          // semFonte (#200): na tela do filme/série o chip mostra só o número X,XX, sem a palavra da fonte
          !props.semFonte && h('span', { className: 'cl-chip__src' }, props.source || 'IMDb')
        ),
      props.age != null &&
        h('span', { className: 'cl-chip cl-chip--age', 'aria-label': 'Classificação indicativa ' + props.age }, props.age),
      genres.map(function (g) {
        var ir = props.onGenre && (!props.genreOk || props.genreOk(g)) ? function () { props.onGenre(g); } : null;
        return h(chipTag(ir), Object.assign({ key: g }, chipProps(ir, 'cl-chip', ir ? 'Ver títulos de ' + g : undefined)), g);
      }),
      // países de origem (#401): cada um é um balão; o primeiro leva o rótulo (countryLabel); clicar abre a lista filtrada
      (props.countries || []).map(function (c, i) {
        var ir = props.onCountry ? function () { props.onCountry(c); } : null;
        return h(chipTag(ir), Object.assign({ key: 'pais-' + c }, chipProps(ir, 'cl-chip cl-chip--pais', ir ? 'Ver títulos do país ' + c : undefined)), (i === 0 && props.countryLabel ? props.countryLabel + ' ' : '') + c);
      }),
      props.extra
    );
  }

  function CastAvatar(props) {
    return h(
      'div',
      {
        className: cx('cl-cast', props.focused && 'is-focused'), tabIndex: 0, role: props.onClick ? 'link' : 'button', onClick: props.onClick,
        'aria-label': props.name + (props.character ? ' como ' + props.character : ''),
        onKeyDown: function (e) { if (e.key === 'Enter' && props.onClick) props.onClick(e); }
      },
      // pedido do Cadu (21/dez/2026, #202): o PERSONAGEM em cima da foto e o nome real do ator/atriz embaixo.
      // Sem personagem (o Xtream só manda nomes) a faixa de cima fica vazia, para as fotos continuarem alinhadas.
      h('div', { className: 'cl-cast__role' }, props.character || null),
      h(
        'div',
        { className: 'cl-cast__photo' },
        h(Art, { src: props.src, label: props.name, mark: initials(props.name), alt: 'Foto de ' + props.name })
      ),
      h('div', { className: 'cl-cast__name' }, props.name)
    );
  }

  /**
   * Abas das temporadas. Cada item: { label: "Temporada 1", short: "1", episodes? }.
   * As abas quebram para a linha de baixo quando não cabem (nunca barra lateral).
   * No celular (html[data-layout="phone"], ver app.css) aparece o rótulo `title`
   * ("Temporadas:") e cada aba mostra só o `short` (o número). Issue #106.
   */
  function SeasonTabs(props) {
    var seasons = props.seasons || [];
    return h(
      'div',
      { className: 'cl-seasons', role: 'tablist', 'aria-label': props.title || 'Temporadas' },
      props.title && h('span', { className: 'cl-seasons__title', 'aria-hidden': true }, props.title),
      seasons.map(function (s, i) {
        var active = i === props.active;
        return h(
          'button',
          {
            key: i,
            type: 'button',
            role: 'tab',
            'aria-selected': active,
            'aria-label': s.label,
            className: cx('cl-season', active && 'is-active', i === props.focusedIndex && 'is-focused'),
            onClick: function () {
              if (props.onSelect) props.onSelect(i);
            }
          },
          s.short != null
            ? [h('span', { key: 'l', className: 'cl-season__long' }, s.label), h('span', { key: 's', className: 'cl-season__short' }, s.short)]
            : s.label,
          s.episodes != null && h('span', { className: 'cl-season__count' }, s.episodes + ' ep')
        );
      })
    );
  }

  /**
   * Card do episódio. Com `code` (ex.: "T01E01", issue #106) a linha de cima mostra o código
   * e o número some da imagem; com `rating` a nota do episódio fica no canto superior direito
   * da imagem, no formato "X,XX". Com `date` (DD/MM/AAAA, #254) a data do episódio vem ao lado do código.
   */
  function EpisodeCard(props) {
    var hasProgress = props.progress != null && props.progress > 0;
    return h(
      'div',
      { className: cx('cl-ep', props.focused && 'is-focused'), tabIndex: 0, role: 'button', onClick: props.onClick },
      h(
        'div',
        { className: 'cl-ep__still' },
        h(Art, { src: props.still, label: 'Frame do episódio ' + props.number, mark: 'Frame do episódio', alt: 'Cena do episódio ' + props.number }),
        !props.code && h('span', { className: 'cl-ep__num' }, props.number),
        props.rating != null && h(RatingBadge, { value: props.rating, side: props.code ? undefined : 'right' }),
        props.date && props.code && h(DateBadge, { value: props.date }),
        hasProgress && h(ProgressBar, { value: props.progress })
      ),
      h(
        'div',
        { className: 'cl-ep__body' },
        props.code
          ? h('div', { className: 'cl-ep__info cl-ep__code' }, props.code, props.date && h('span', { className: 'cl-ep__date' }, ' · ' + props.date))
          : h('div', { className: 'cl-ep__info' }, 'Temporada ' + pad(props.season) + ' · Episódio ' + pad(props.number)),
        h('div', { className: 'cl-ep__title' }, props.title),
        props.synopsis && h('p', { className: 'cl-ep__syn' }, props.synopsis),
        hasProgress && h('div', { className: 'cl-ep__resume' }, 'Continuar ' + props.progress + '%')
      )
    );
  }

  function ActionButton(props) {
    return h(
      'button',
      {
        type: 'button',
        className: cx('cl-btn', props.variant === 'primary' && 'cl-btn--primary', props.iconeAmarelo && 'cl-btn--estrela', props.focused && 'is-focused', props.loading && 'cl-btn--loading'),
        onClick: props.onClick, disabled: props.disabled || props.loading || undefined, 'aria-busy': props.loading || undefined
      },
      // loading: trava o botão e mostra um anel + luz que passa dentro dele (a largura não muda, o layout não mexe)
      props.loading && h('span', { className: 'cl-btn__loading', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      // iconeAmarelo (#204): ícone preenchido e amarelo, ex.: a estrela do botão "Minha nota" depois de dar nota
      props.icon && !props.loading && h(Icon, { name: props.icon, size: 20, fill: props.iconeAmarelo || undefined }),
      props.children
    );
  }

  function Field(props) {
    return h(
      'label',
      { className: cx('cl-field', props.error && 'has-error', props.className) },
      h('span', { className: 'cl-field__label' }, props.label),
      h('input', {
        className: 'cl-field__input',
        type: props.type || 'text',
        value: props.value == null ? '' : props.value,
        placeholder: props.placeholder,
        autoComplete: 'off',
        autoFocus: props.autoFocus,
        name: props.name,
        onChange: function (e) { if (props.onChange) props.onChange(e.target.value); },
        onKeyDown: props.onKeyDown
      }),
      (props.error || props.hint) && h('span', { className: 'cl-field__hint' }, props.error || props.hint)
    );
  }

  function ProfileItem(props) {
    var add = props.variant === 'add';
    return h(
      'div',
      { className: cx('cl-profile', props.active && 'is-active', props.focused && 'is-focused'), tabIndex: 0, role: 'button', onClick: props.onClick },
      h(
        'span',
        { className: cx('cl-profile__avatar', add ? 'is-add' : 'cl-av-' + (props.color || 'brand')) },
        add ? h(Icon, { name: 'plus', size: 28 }) : (props.avatar || String(props.name || '?').charAt(0).toUpperCase()),
        props.active && h('span', { className: 'cl-profile__check' }, h(Icon, { name: 'check', size: 12 }))
      ),
      h('span', { className: 'cl-profile__name' }, props.name)
    );
  }

  function HubTile(props) {
    return h(
      'button',
      { type: 'button', className: cx('cl-hub', props.big && 'cl-hub--big', props.kids && 'cl-hub--kids', props.focused && 'is-focused'), onClick: props.onClick },
      h(Icon, { name: props.icon, size: props.big ? 40 : 28 }),
      h('span', { className: 'cl-hub__title' }, props.title),
      props.subtitle && h('span', { className: 'cl-hub__sub' }, props.subtitle)
    );
  }

  /* Campo numérico em "slots", para digitar com o teclado da tela (controle remoto). */
  function DigitField(props) {
    var v = String(props.value || ''), shown;
    /* Senha: cada número digitado vira uma bolinha cheia (●); o olho mostra os números de verdade. */
    /* Valor longo (ex.: celular de 13 números): letras menores e espaço fino entre elas, tudo numa linha só (issue #308). */
    var longo = v.length > 10;
    var texto = props.masked && !props.reveal ? v.replace(/./g, '\u25CF').split('').join(longo ? '\u2009' : ' ') : v.split('').join(longo ? '\u2009' : ' ');
    var cursor = props.active ? h('span', { className: 'cl-digits__caret', 'aria-hidden': 'true' }) : null;
    /* O texto de exemplo (placeholder) some quando o foco entra no campo; só o cursor fica (pedido do Cadu, 27/dez/2026). */
    if (!v) shown = h('span', { className: 'cl-digits__empty' }, !props.active && h('span', { className: 'cl-digits__ph' }, props.placeholder || ''), cursor);
    else shown = h('span', null, texto, cursor);
    var el = React.useRef(null);
    /* Foco e cursor andam JUNTOS (issue #92): o campo com o anel de foco é sempre o que recebe os números.
       1) Quando este campo passa a receber os números (ao abrir a tela, ou com Próximo/Enter), o foco vem
          para ele, mas só se o foco estava em lugar nenhum ou em outro campo de números: quem está nas teclas
          do teclado da tela (controle remoto) continua lá. */
    React.useEffect(function () {
      if (!props.active || !el.current) return;
      var a = document.activeElement;
      if (!a || a === document.body || (a !== el.current && a.classList && a.classList.contains('cl-digits'))) el.current.focus({ preventScroll: true });
    }, [props.active]);
    return h(
      'div',
      /* 2) Quando o foco chega ao campo (Tab, Shift+Tab, setas do controle ou toque), ele passa a receber os
            números: antes o Tab mudava só a borda e os números continuavam indo para o campo anterior. */
      { ref: el, className: cx('cl-digits', longo && 'is-long', props.active && 'is-active', props.error && 'has-error', props.disabled && 'is-disabled'), tabIndex: props.disabled ? -1 : 0, role: 'button', 'aria-label': props.label, 'aria-disabled': props.disabled || undefined, onClick: props.disabled ? undefined : props.onClick, onFocus: props.disabled ? undefined : props.onClick },
      h('span', { className: 'cl-digits__label' }, props.label),
      h('span', { className: 'cl-digits__value' }, shown),
      props.masked && props.onToggleReveal && h('button', { type: 'button', className: 'cl-digits__eye', disabled: props.disabled || undefined, 'aria-label': props.reveal ? 'Esconder senha' : 'Mostrar senha', 'aria-pressed': !!props.reveal, onClick: function (e) { e.stopPropagation(); props.onToggleReveal(); } }, h(Icon, { name: props.reveal ? 'eyeoff' : 'eye', size: 24 }))
    );
  }

  function NumericKeypad(props) {
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    function key(label, onClick, extra, aria) {
      return h('button', { type: 'button', key: aria || label, className: cx('cl-key', extra), 'aria-label': aria || label, onClick: onClick }, label);
    }
    return h(
      'div',
      { className: 'cl-keypad', role: 'group', 'aria-label': 'Teclado numérico' },
      keys.map(function (k) { return key(k, function () { props.onDigit(k); }); }),
      h('button', { type: 'button', key: 'bs', className: 'cl-key', 'aria-label': 'Apagar', onClick: props.onBackspace }, h(Icon, { name: 'backspace', size: 28 })),
      key('0', function () { props.onDigit('0'); }),
      h('button', { type: 'button', key: 'ok', className: 'cl-key cl-key--primary', 'aria-label': props.enterLabel || 'Confirmar', onClick: props.onEnter }, h(Icon, { name: 'check', size: 28 }))
    );
  }

  /**
   * PinPrompt: pede uma senha de 4 números (Senha de Bloqueio, issue #118).
   * Com modal:true ela flutua por cima da tela (issue #375).
   * Bolinhas no lugar dos números, teclado numérico na tela (controle remoto e toque) e também
   * as teclas 0–9, Apagar e Enter do teclado de verdade. Ao completar os 4 números e confirmar,
   * chama aoConfirmar(senha); quem usa responde com a mensagem de erro (ou '' se deu certo).
   * props: { titulo, texto, erro, aoConfirmar(pin), aoCancelar?, rotuloCancelar?, bloqueadoAte? (ms do relógio) }
   */
  function PinPrompt(props) {
    var st = React.useState(''), pin = st[0], setPin = st[1];
    var raiz = React.useRef(null);
    var agora = Date.now(), esperando = !!(props.bloqueadoAte && props.bloqueadoAte > agora); // !! : o número 0 apareceria na tela
    var tk = React.useState(0), setTick = tk[1];
    React.useEffect(function () { // foco no 1º número: o controle remoto já sai digitando
      var k = raiz.current && raiz.current.querySelector('.cl-key');
      if (k) k.focus();
    }, []);
    React.useEffect(function () { // relógio da espera depois de muitos erros
      if (!esperando) return;
      var i = setInterval(function () { setTick(Date.now()); }, 1000);
      return function () { clearInterval(i); };
    }, [esperando]);
    React.useEffect(function () { if (props.erro) setPin(''); }, [props.erro, props.tentativa]);
    function digito(d) { if (!esperando) setPin(function (p) { return p.length < 4 ? p + d : p; }); }
    function apagar() { setPin(function (p) { return p.slice(0, -1); }); }
    function confirmar() { if (!esperando && pin.length === 4) props.aoConfirmar(pin); }
    function tecla(e) {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); digito(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); apagar(); }
      else if (e.key === 'Enter' && e.target.classList && !e.target.classList.contains('cl-key')) { e.preventDefault(); confirmar(); }
    }
    var falta = esperando ? Math.ceil((props.bloqueadoAte - Date.now()) / 1000) : 0;
    // Modal (#375): a caixa da senha flutua por cima da tela; o resto da página fica "inerte" (foco e setas só na caixa).
    // Ela vive num elemento próprio no <body> e some junto quando a senha certa libera a categoria.
    var ancora = React.useMemo(function () {
      if (!props.modal) return null;
      var el = document.createElement('div'); el.className = 'cl-pin-raiz'; return el;
    }, [props.modal]);
    React.useEffect(function () {
      if (!ancora) return;
      var travados = [];
      Array.prototype.forEach.call(document.body.children, function (el) { if (!el.inert) { el.inert = true; travados.push(el); } });
      document.body.appendChild(ancora);
      var k = ancora.querySelector('.cl-key'); if (k) k.focus();
      return function () { travados.forEach(function (el) { el.inert = false; }); if (ancora.parentNode) ancora.parentNode.removeChild(ancora); };
    }, [ancora]);
    function teclaModal(e) {
      if (e.key === 'Escape' && props.aoCancelar) { e.preventDefault(); e.stopPropagation(); props.aoCancelar(); return; }
      tecla(e);
    }
    var caixa = h(
      'div',
      { className: 'cl-pin', role: 'dialog', 'aria-modal': props.modal ? 'true' : undefined, 'aria-label': props.titulo, ref: raiz, onKeyDown: props.modal ? teclaModal : tecla },
      h(Icon, { name: 'lock', size: 40, className: 'cl-pin__icone' }),
      h('h2', { className: 'cl-pin__titulo' }, props.titulo),
      props.texto && h('p', { className: 'cl-pin__texto' }, props.texto),
      h(DigitField, { label: 'Senha (4 números)', value: pin, masked: true, active: true, error: !!props.erro, placeholder: '····' }),
      props.erro && h('p', { className: 'cl-pin__erro', role: 'alert' }, props.erro),
      esperando && h('p', { className: 'cl-pin__erro', role: 'alert' }, 'Muitas tentativas. Tente de novo em ' + falta + ' s.'),
      h(NumericKeypad, { onDigit: digito, onBackspace: apagar, onEnter: confirmar, enterLabel: 'OK' }),
      props.aoCancelar && h('button', { type: 'button', className: 'cl-pin__cancelar', onClick: props.aoCancelar }, props.rotuloCancelar || 'Cancelar')
    );
    if (!ancora) return caixa;
    return ReactDOM.createPortal(h('div', { className: 'cl-pin-fundo', onMouseDown: function (e) { if (e.target === e.currentTarget && props.aoCancelar) props.aoCancelar(); } }, caixa), ancora);
  }

  /**
   * Carrossel: no lugar de qualquer barra de rolagem lateral.
   * Mostra `perPage` itens por vez; setas ‹ › e bolinhas; quando o foco (setas do controle)
   * chega a um item fora da vista, o carrossel avança sozinho.
   */
  /** Regime atual da tela (tv | tablet | phone); atualiza sozinho quando a tela muda (CL.layout). */
  function useRegime() {
    var st = React.useState(function () { return document.documentElement.getAttribute('data-layout') || 'tv'; });
    React.useEffect(function () {
      function f() { st[1](document.documentElement.getAttribute('data-layout') || 'tv'); }
      window.addEventListener('cl-layout', f);
      return function () { window.removeEventListener('cl-layout', f); };
    }, []);
    return st[0];
  }

  function Carousel(props) {
    var regime = useRegime();
    var items = React.Children.toArray(props.children), per = window.CLRules.itensPorPagina(props.perPage || 4, regime);
    var pages = Math.max(1, Math.ceil(items.length / per));
    var st = React.useState(0), page = st[0], setPage = st[1];
    var vp = React.useRef(null);
    function ir(p) { setPage(Math.max(0, Math.min(pages - 1, p))); }
    var toque = React.useRef(null);
    // Touchpad do notebook (dois dedos para o lado) e roda do mouse com Shift: rolagem horizontal = trocar de página.
    // Soma o deslocamento até passar de 40 px e espera 350 ms entre páginas (um gesto = uma página, não dez).
    var giro = React.useRef({ soma: 0, ate: 0 });
    function aoRolar(e) {
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx || pages < 2) return;
      var g = giro.current, agora = Date.now();
      if (agora < g.ate) return;
      g.soma += dx;
      if (Math.abs(g.soma) < 40) return;
      var p = page + (g.soma > 0 ? 1 : -1);
      g.soma = 0; g.ate = agora + 350;
      ir(p);
    }
    React.useEffect(function () {
      var el = vp.current; if (!el) return;
      var kids = el.firstChild ? el.firstChild.children : [];
      var alvo = kids[page * per];
      if (alvo && kids[0]) el.scrollTo({ left: alvo.offsetLeft - kids[0].offsetLeft, behavior: 'smooth' });
    }, [page, per, items.length]);
    function aoFocar(e) {
      var el = e.target, kids = vp.current && vp.current.firstChild ? vp.current.firstChild.children : [];
      for (var i = 0; i < kids.length; i++) if (kids[i].contains(el)) { var p = Math.floor(i / per); if (p !== page) setPage(p); break; }
    }
    return h(
      'section',
      { className: cx('cl-carousel', props.className), 'aria-label': props.titulo || 'Carrossel', style: { '--per': per, '--gap': (props.gap || 12) + 'px' } },
      (props.titulo || pages > 1) && h(
        'div',
        { className: 'cl-carousel__head' },
        h('div', { className: 'cl-carousel__title' }, props.tituloHref ? h('a', { className: 'cl-carousel__link', href: props.tituloHref }, props.titulo, h(Icon, { name: 'next', size: 14 })) : props.titulo, props.selo),
        pages > 1 && h(
          'div',
          { className: 'cl-carousel__nav' },
          h('button', { type: 'button', tabIndex: -1, 'aria-label': 'Anteriores', disabled: page === 0, className: 'cl-carousel__btn', onClick: function () { ir(page - 1); } }, h(Icon, { name: 'back', size: 20 })),
          h('span', { className: 'cl-carousel__dots', 'aria-hidden': 'true' }, Array.apply(null, Array(pages)).map(function (_, i) { return h('i', { key: i, className: i === page ? 'on' : '' }); })),
          h('button', { type: 'button', tabIndex: -1, 'aria-label': 'Próximos', disabled: page === pages - 1, className: 'cl-carousel__btn', onClick: function () { ir(page + 1); } }, h(Icon, { name: 'next', size: 20 }))
        )
      ),
      h('div', { className: 'cl-carousel__viewport', ref: vp, onFocus: aoFocar, onWheel: aoRolar,
        onTouchStart: function (e) { toque.current = e.touches[0].clientX; },
        onTouchEnd: function (e) { if (toque.current == null) return; var dx = e.changedTouches[0].clientX - toque.current; toque.current = null; if (Math.abs(dx) > 40) ir(page + (dx < 0 ? 1 : -1)); } }, h('div', { className: 'cl-carousel__track' }, items))
    );
  }

  /** Caixa de escolha (combo), ex.: ordenação da lista. options: [{ value, label }]. */
  function Select(props) {
    return h(
      'label',
      { className: cx('cl-select', props.className) },
      props.label && h('span', { className: 'cl-select__label' }, props.label),
      // disabled: combo sem opções (ex.: filtro País quando a lista não traz país) fica cinza e fora do foco
      h('select', { className: 'cl-select__input', value: props.value, disabled: !!props.disabled, 'aria-label': props.label, onChange: function (e) { if (props.onChange) props.onChange(e.target.value); } },
        (props.options || []).map(function (o) { return h('option', { key: o.value, value: o.value }, o.label); }))
    );
  }

  /**
   * TextKeyboard — teclado na tela para escrever com o controle remoto (issue #64).
   * Letras (a–z e ç), números/símbolos e acentos; ⇧ maiúsculas; Espaço, Apagar, Limpar; Voltar e Avançar.
   * props: value, onChange(texto), onClose() (Voltar/Esc: fecha e o texto fica), onDone() (Avançar).
   * Opcionais: soNumeros (só 0–9, Apagar e Limpar: usado no Entrar, onde usuário e senha são números) e
   * rotuloAvancar (nome da tecla de avançar; no Entrar é "Próximo" no usuário e "Entrar" na senha).
   * O texto muda pela regra pura CLRules.aplicarTecla (testada no Node).
   */
  function TextKeyboard(props) {
    var R = window.CLRules;
    var m = React.useState('abc'), modo = m[0], setModo = m[1];
    var mai = React.useState(false), maiusculas = mai[0], setMaiusculas = mai[1];
    var raiz = React.useRef(null);
    function tecla(t) { props.onChange(R.aplicarTecla(props.value, t, maiusculas)); }
    function trocar(novo) { setModo(modo === novo ? 'abc' : novo); }
    var avancar = props.rotuloAvancar || 'Avançar';
    function chave(rotulo, acao, extra) {
      extra = extra || {};
      if (props.soNumeros) extra = Object.assign({}, extra, { span: extra.span ? extra.span * 5 / 3 : 2 }); // teclado numérico: grade de 10 colunas (5 teclas por linha)
      return h('button', { key: rotulo, type: 'button', className: cx('cl-kb__key', extra.className), style: extra.span ? { gridColumn: 'span ' + extra.span } : undefined, 'aria-label': extra.aria || rotulo, 'aria-pressed': extra.pressed, onClick: acao }, rotulo);
    }
    return h('div', {
      ref: raiz, className: cx('cl-kb', props.soNumeros && 'cl-kb--num'), role: 'group', 'aria-label': 'Teclado na tela',
      onKeyDown: function (e) {
        // Esc/Voltar do controle fecha o teclado (e NÃO volta de página): para o evento aqui
        if (e.key === 'Escape' || e.key === 'BrowserBack' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); props.onClose(); }
      }
    },
      (R.TECLADO[props.soNumeros ? 'digitos' : modo] || []).map(function (linha) {
        return linha.map(function (t) { return chave(maiusculas ? t.toLocaleUpperCase('pt-BR') : t, function () { tecla(t); }, undefined); });
      }),
      !props.soNumeros && chave('⇧ Aa', function () { setMaiusculas(!maiusculas); }, { span: 2, aria: 'Maiúsculas', pressed: maiusculas, className: maiusculas && 'is-on' }),
      !props.soNumeros && chave(modo === 'num' ? 'abc' : '123', function () { trocar('num'); }, { span: 2, aria: modo === 'num' ? 'Letras' : 'Números e símbolos' }),
      !props.soNumeros && chave(modo === 'acentos' ? 'abc' : 'áã', function () { trocar('acentos'); }, { span: 2, aria: modo === 'acentos' ? 'Letras' : 'Acentos' }),
      !props.soNumeros && chave('Espaço', function () { tecla('espaco'); }, { span: 6 }),
      chave('⌫ Apagar', function () { tecla('apagar'); }, { span: 3, aria: 'Apagar' }),
      chave('Limpar', function () { tecla('limpar'); }, { span: 3 }),
      chave('‹ Voltar', props.onClose, { span: 3, aria: 'Voltar' }),
      chave(avancar + ' ›', props.onDone, { span: 3, aria: avancar, className: 'cl-kb__key--primary' })
    );
  }

  /**
   * Seta "Voltar" do topo esquerdo (pedido do Cadu: em todas as telas, volta para a tela anterior).
   * Botão redondo só com a seta; o nome "Voltar" fica no aria-label (leitor de tela e testes).
   * Quem decide PARA ONDE volta é o app (CL.voltar / CLRules.destinoDoVoltar), não o componente.
   */
  function BackButton(props) {
    return h(
      'button',
      { type: 'button', className: 'cl-back', 'aria-label': props.label || 'Voltar', title: props.label || 'Voltar', onClick: props.onClick },
      h(Icon, { name: 'back', size: 28 })
    );
  }

  /** HomeButton: botão Início redondo do topo direito de todas as telas (pedido do Cadu, 14/dez/2026). */
  function HomeButton(props) {
    return h(
      'button',
      { type: 'button', className: cx('cl-back cl-home', props.className), 'aria-label': 'Início', title: 'Início', 'aria-current': props.atual ? 'page' : undefined, onClick: props.onClick },
      h(Icon, { name: 'home', size: 26 })
    );
  }

  /**
   * StarRating — janelinha "Dar nota" com 10 estrelas apagadas. Tocar na 5ª acende da 1ª à 5ª.
   * props: value (nota atual ou 0), onSave(n), onRemove() (opcional, quando já tem nota), onClose().
   * Setas ←/→ mudam a nota no controle remoto; Enter confirma; Esc fecha.
   */
  function StarRating(props) {
    var s = React.useState(props.value || 0), n = s[0], setN = s[1];
    var raiz = React.useRef(null);
    React.useEffect(function () {
      var b = raiz.current && raiz.current.querySelector('.cl-stars__star[data-n="' + Math.max(1, n) + '"]');
      if (b) b.focus();
    }, []);
    return h('div', { className: 'cl-stars-fundo', onClick: function (e) { if (e.target === e.currentTarget) props.onClose(); } },
      h('div', {
        ref: raiz, className: 'cl-stars', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Dar nota',
        onKeyDown: function (e) {
          if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); props.onClose(); }
        }
      },
        h('h2', { className: 'cl-stars__titulo' }, 'Dar nota'),
        h('p', { className: 'cl-stars__texto' }, n ? 'Sua nota: ' + n + ' de 10' : 'Toque numa estrela: a 1ª é a pior, a 10ª é a melhor.'),
        h('div', { className: 'cl-stars__linha', role: 'radiogroup', 'aria-label': 'Nota de 1 a 10' },
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) {
            return h('button', {
              key: i, type: 'button', 'data-n': i, role: 'radio', 'aria-checked': i === n, 'aria-label': i + (i === 1 ? ' estrela' : ' estrelas'),
              className: cx('cl-stars__star', i <= n && 'is-on'), onClick: function () { setN(i); }
            }, h(Icon, { name: 'star', size: 30, fill: i <= n }));
          })),
        h('div', { className: 'cl-stars__acoes' },
          h(ActionButton, { variant: 'primary', icon: 'check', disabled: !n, onClick: function () { if (n) props.onSave(n); } }, 'Salvar nota'),
          props.value ? h(ActionButton, { icon: 'refresh', onClick: props.onRemove }, 'Tirar nota') : null,
          h(ActionButton, { icon: 'back', onClick: props.onClose }, 'Cancelar'))));
  }

  window.CinemaLivre = {
    HomeButton: HomeButton,
    StarRating: StarRating,
    useSegurar: useSegurar,
    PinPrompt: PinPrompt,
    TextKeyboard: TextKeyboard,
    Select: Select,
    useRegime: useRegime,
    Carousel: Carousel,
    DigitField: DigitField,
    NumericKeypad: NumericKeypad,
    Field: Field,
    ProfileItem: ProfileItem,
    HubTile: HubTile,
    Icon: Icon,
    RatingBadge: RatingBadge,
    PosterCard: PosterCard,
    DateBadge: DateBadge,
    StreamingMark: StreamingMark,
    ProgressBar: ProgressBar,
    CategoryMenu: CategoryMenu,
    MetaChips: MetaChips,
    CastAvatar: CastAvatar,
    SeasonTabs: SeasonTabs,
    EpisodeCard: EpisodeCard,
    ActionButton: ActionButton,
    BackButton: BackButton
  };
})();
