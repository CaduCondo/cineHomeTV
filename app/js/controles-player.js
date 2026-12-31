/**
 * CineHomeTV — CONTROLES DO PLAYER DE FILMES E SÉRIES (issue #104).
 *
 * Pedido do Cadu (12/dez/2026): player igual ao da referência.
 *  - Topo: Voltar, código do episódio (S02E01) e, à direita, Reportar, Reiniciar e Configurações.
 *  - Rodapé: Play/Pausa, tempo atual, barra de progresso, tempo total e os botões Episódios (série),
 *    Proporção da tela, Velocidade e Próximo episódio (série).
 *  - Reportar: tela em duas colunas (categorias à esquerda, opções e detalhes à direita).
 *  - Configurações: painel lateral com as faixas de vídeo, áudio e legenda e o estilo da legenda.
 *
 * Três classes, cada uma com um papel:
 *  - ControlesDoPlayer: topo + rodapé + teclas do controle remoto.
 *  - PainelDeReport: a tela Reportar.
 *  - PainelDeConfiguracoes: o painel lateral.
 * As decisões (textos, nomes amigáveis, proporção, validação) ficam em js/regras-player.js, testadas no Node.
 * TV ao Vivo NÃO usa este arquivo: tem a barra de ícones própria (issue #100).
 */
(function () {
  'use strict';
  var P = window.CLRegrasPlayer;

  /* ---------- ícones (grade de 24 px, traço de 2 px, mesma linguagem do design system) ---------- */
  var ICONES = {
    voltar: 'M19 12H5 M11 6l-6 6 6 6',
    reportar: 'M5 21V4 M5 4h12l-2.5 4 2.5 4H5',
    reiniciar: 'M4 12a8 8 0 1 0 2.3-5.7 M4 4v4h4 M10.5 9.5l4 2.5-4 2.5z',
    configuracoes: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    tocar: 'M7 4l13 8-13 8z',
    pausar: 'M8 5v14 M16 5v14',
    episodios: 'M3 8h13v12H3z M7 4h14v12',
    proporcao: 'M3 5h18v14H3z M7 12V9h3 M17 12v3h-3',
    velocidade: 'M4 18a8 8 0 1 1 16 0 M12 18l4-6',
    proximo: 'M6 5l9 7-9 7z M18 5v14',
    video: 'M3 5h18v14H3z M10 9l5 3-5 3z',
    audio: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    legendas: 'M3 6h18v12H3z M11 10.5a2 2 0 1 0 0 3 M17 10.5a2 2 0 1 0 0 3',
    estiloLegenda: 'M4 6h10 M18 6h2 M4 12h4 M12 12h8 M4 18h12 M14 4v4 M8 10v4 M16 16v4'
  };
  function icone(nome) {
    return '<svg class="pc-icone" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONES[nome] + '"/></svg>';
  }

  /** Cria um elemento com classe e texto (texto sempre por textContent: nada que venha da lista vira HTML). */
  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function botao(id, classe, rotulo, nomeIcone, comTexto) {
    var b = el('button', classe);
    b.type = 'button';
    if (id) b.id = id;
    b.setAttribute('aria-label', rotulo);
    b.innerHTML = nomeIcone ? icone(nomeIcone) : '';
    if (comTexto) b.appendChild(el('span', 'pc-rotulo', rotulo));
    return b;
  }

  /* =====================================================================
   * TOPO + RODAPÉ
   * ===================================================================== */
  class ControlesDoPlayer {
    /** r = o Reprodutor (js/player.js): dono do vídeo, da série e do salvar. */
    constructor(r) {
      this.r = r; this.v = r.v;
      this.temEpisodios = false; this.temProximo = false;
      this.proporcao = P.proporcaoPorId(CL.get('player.proporcao', 'auto')).id; // do aparelho: cada TV tem a sua
      this.velocidade = 1;
      this.painel = null; // Reportar ou Configurações aberto
    }

    montar() {
      document.body.classList.add('vod');
      this.v.controls = false; // os controles são os nossos (iguais em todo aparelho)
      this._montarTopo();
      this._montarRodape();
      this._ligarVideo();
      this.aplicarProporcao();
      this.aplicarEstiloDaLegenda();
      var self = this;
      window.addEventListener('resize', function () { self.aplicarProporcao(); });
    }

    /* ----- topo: Voltar, título, Reportar / Reiniciar / Configurações ----- */
    _montarTopo() {
      var self = this, ov = this.r.ov, q = this.r.q;
      ov.innerHTML = '';
      var voltar = botao('back', 'pc-redondo', 'Voltar', 'voltar');
      voltar.onclick = function () { self.r.voltar(); };
      var titulo = el('div', 'pc-titulo'), codigo = P.codigoDoEpisodio(q.get('s'), q.get('n'));
      var ttl = el('span', 'pc-titulo__principal', codigo || this.r.titulo); ttl.id = 'ttl';
      var sub = el('span', 'pc-titulo__sub', codigo ? P.nomeDaSerie(this.r.titulo) : ''); sub.id = 'subttl';
      titulo.append(ttl, sub);
      var acoes = el('div', 'pc-acoes');
      [['reportar', 'Reportar problema', function () { self.abrirReport(); }],
        ['reiniciar', 'Reiniciar', function () { self.reiniciar(); }],
        ['configuracoes', 'Configurações', function () { self.abrirConfiguracoes(); }]
      ].forEach(function (a) {
        var b = botao(a[0], 'pc-acao', a[1], a[0], true);
        b.onclick = a[2];
        acoes.appendChild(b);
      });
      ov.append(voltar, titulo, acoes);
      this.r.fadeEls = [ov];
    }

    /** Série: depois que os episódios chegam, o subtítulo ganha o nome do episódio. */
    mostrarNomeDoEpisodio(nome) {
      var sub = document.getElementById('subttl');
      if (sub && nome) sub.textContent = P.nomeDaSerie(this.r.titulo) + ' · ' + nome;
    }

    /* ----- rodapé: play, tempo, barra, botões ----- */
    _montarRodape() {
      var self = this, rod = el('div', 'pc-rodape');
      rod.id = 'rodape';
      var linha = el('div', 'pc-linha');
      this.btPlay = botao('play', 'pc-redondo pc-play', 'Pausar', 'pausar');
      this.btPlay.onclick = function () { self.alternarPlay(); };
      this.tAtual = el('span', 'pc-tempo', '00:00'); this.tAtual.id = 'tempo-atual';
      this.tTotal = el('span', 'pc-tempo', '00:00'); this.tTotal.id = 'tempo-total';
      // barra de progresso: focável; ← → andam 10 s (controle remoto); clique/arraste no toque e no mouse
      var barra = el('div', 'pc-progresso'); barra.id = 'progresso';
      barra.tabIndex = 0; barra.setAttribute('role', 'slider'); barra.setAttribute('aria-label', 'Progresso do vídeo');
      barra.innerHTML = '<div class="pc-progresso__trilho"><div class="pc-progresso__feito"></div><div class="pc-progresso__bolinha"></div></div>';
      this.barra = barra;
      this.previa = new PreviaDoTempo(this, barra);
      this._ligarBarra(barra);
      linha.append(this.btPlay, this.tAtual, barra, this.tTotal);
      this.botoes = el('div', 'pc-botoes');
      rod.append(linha, this.botoes);
      document.body.appendChild(rod);
      this.rodape = rod;
      this.r.fadeEls.push(rod);
      this.desenharBotoes();
    }

    /** (Re)desenha os botões do rodapé; série ganha Episódios e Próximo quando os episódios chegam. */
    desenharBotoes() {
      var self = this, focado = document.activeElement && document.activeElement.id;
      var acoes = {
        episodios: ['Episódios', function () { self.r.abrirEpisodios(self.r.q.get('s')); }],
        proporcao: ['Proporção: ' + P.proporcaoPorId(this.proporcao).rotulo, function () { self.menuProporcao(); }],
        velocidade: ['Velocidade: ' + P.rotuloDaVelocidade(this.velocidade), function () { self.menuVelocidade(); }],
        proximo: ['Próximo episódio', function () { self.r.irParaProximo(); }]
      };
      this.botoes.innerHTML = '';
      P.botoesDoRodape({ tipo: this.r.tipo, temEpisodios: this.temEpisodios, temProximo: this.temProximo }).forEach(function (id) {
        var b = botao(id, 'pc-botao', acoes[id][0], id, true);
        b.onclick = acoes[id][1];
        self.botoes.appendChild(b);
      });
      if (focado && document.getElementById(focado) && document.activeElement === document.body) document.getElementById(focado).focus();
    }

    /**
     * Toque/mouse na barra. Arrastando, a janelinha mostra a cena daquele ponto e o vídeo só pula ao soltar
     * (pular a cada movimento faria o vídeo carregar de novo sem parar). Mouse parado em cima: só a prévia.
     */
    _ligarBarra(barra) {
      var self = this, arrastando = false;
      function tempoDo(e) {
        var r = barra.getBoundingClientRect(), d = self.v.duration;
        if (!(d > 0) || !r.width) return null;
        return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * d;
      }
      barra.addEventListener('pointerdown', function (e) {
        var t = tempoDo(e); if (t == null) return;
        arrastando = true; self.alvo = t; self.atualizarTempo(); self.previa.mostrar(t);
        if (barra.setPointerCapture) barra.setPointerCapture(e.pointerId);
      });
      barra.addEventListener('pointermove', function (e) {
        var t = tempoDo(e); if (t == null) return;
        if (arrastando) { self.alvo = t; self.atualizarTempo(); self.previa.mostrar(t); }
        else if (e.pointerType === 'mouse') self.previa.mostrar(t);
      });
      function soltar() { if (!arrastando) return; arrastando = false; self._confirmarAlvo(); }
      barra.addEventListener('pointerup', soltar);
      barra.addEventListener('pointercancel', soltar);
      barra.addEventListener('pointerleave', function () { if (!arrastando) self.previa.esconder(0); });
    }

    /** O vídeo vai para o alvo escolhido (controle ou arraste) e a prévia some logo depois. */
    _confirmarAlvo() {
      clearTimeout(this._tAlvo);
      if (this.alvo == null) return;
      this.v.currentTime = this.alvo;
      this.alvo = null;
      this.atualizarTempo();
      this.previa.esconder(900);
    }

    _ligarVideo() {
      var self = this, v = this.v;
      ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked'].forEach(function (ev) { v.addEventListener(ev, function () { self.atualizarTempo(); }); });
      ['play', 'pause'].forEach(function (ev) { v.addEventListener(ev, function () { self.atualizarPlay(); }); });
      // a velocidade volta para 1x quando o navegador recarrega o vídeo (Recarregar, outra qualidade): reaplica
      v.addEventListener('loadedmetadata', function () { v.playbackRate = self.velocidade; self.aplicarProporcao(); });
      this.atualizarPlay();
    }

    atualizarTempo() {
      // enquanto a pessoa escolhe o ponto (alvo), a barra e o tempo mostram o alvo, não onde o vídeo está
      var v = this.v, t = this.alvo != null ? this.alvo : v.currentTime, d = v.duration > 0 && isFinite(v.duration) ? v.duration : 0, pct = d ? Math.min(100, t / d * 100) : 0;
      this.tAtual.textContent = P.formatarTempo(t);
      this.tTotal.textContent = P.formatarTempo(d);
      this.barra.querySelector('.pc-progresso__feito').style.width = pct + '%';
      this.barra.querySelector('.pc-progresso__bolinha').style.left = pct + '%';
      this.barra.setAttribute('aria-valuetext', P.formatarTempo(t) + ' de ' + P.formatarTempo(d));
    }

    atualizarPlay() {
      var pausado = this.v.paused;
      this.btPlay.innerHTML = icone(pausado ? 'tocar' : 'pausar');
      this.btPlay.setAttribute('aria-label', pausado ? 'Tocar' : 'Pausar');
    }

    alternarPlay() { if (this.v.paused) this.v.play().catch(function () {}); else this.v.pause(); }

    /**
     * ← → no controle: cada aperto soma 10 s num alvo e a janelinha mostra a cena dali (como Netflix/Prime).
     * O vídeo só pula quando a pessoa para de apertar (0,7 s), para não ficar carregando a cada toque.
     */
    pular(segundos) {
      var self = this;
      this.alvo = P.alvoDoAvanco(this.alvo != null ? this.alvo : this.v.currentTime, segundos, this.v.duration);
      this.atualizarTempo();
      this.previa.mostrar(this.alvo);
      clearTimeout(this._tAlvo);
      this._tAlvo = setTimeout(function () { self._confirmarAlvo(); }, 700);
    }

    /** Reiniciar: volta ao começo e toca (o histórico é atualizado no próximo salvar). */
    reiniciar() {
      this.v.currentTime = 0;
      this.v.play().catch(function () {});
      this.r._aviso('Reiniciado do começo.');
    }

    /* ----- proporção da tela ----- */
    menuProporcao() {
      var self = this;
      this.r._menu('Proporção da tela', P.PROPORCOES.map(function (p) {
        return { rotulo: p.rotulo, dica: p.descricao, ativa: p.id === self.proporcao, acao: function () { self.escolherProporcao(p.id); } };
      }), document.getElementById('proporcao'));
    }
    escolherProporcao(id) {
      this.proporcao = P.proporcaoPorId(id).id;
      CL.set('player.proporcao', this.proporcao); // a próxima vez que abrir um vídeo nesta TV, já vem assim
      this.aplicarProporcao();
      this.desenharBotoes();
    }
    aplicarProporcao() {
      var e = P.estiloDaProporcao(this.proporcao, window.innerWidth, window.innerHeight), s = this.v.style;
      s.objectFit = e.ajuste;
      s.width = e.largura + 'px'; s.height = e.altura + 'px';
      s.left = Math.round((window.innerWidth - e.largura) / 2) + 'px'; s.top = Math.round((window.innerHeight - e.altura) / 2) + 'px';
      this.v.dataset.proporcao = this.proporcao;
    }

    /* ----- velocidade ----- */
    menuVelocidade() {
      var self = this;
      this.r._menu('Velocidade', P.VELOCIDADES.map(function (x) {
        return { rotulo: P.rotuloDaVelocidade(x), ativa: x === self.velocidade, acao: function () { self.escolherVelocidade(x); } };
      }), document.getElementById('velocidade'));
    }
    escolherVelocidade(x) {
      this.velocidade = x; this.v.playbackRate = x;
      this.desenharBotoes();
    }

    /* ----- estilo da legenda (guardado no aparelho) ----- */
    aplicarEstiloDaLegenda() {
      var st = document.getElementById('estilo-legenda');
      if (!st) { st = el('style'); st.id = 'estilo-legenda'; document.head.appendChild(st); }
      st.textContent = P.cssDaLegenda(CL.get('player.legenda', null));
    }

    /* ----- painéis ----- */
    abrirReport() { this._abrirPainel(new PainelDeReport(this)); }
    abrirConfiguracoes() { this._abrirPainel(new PainelDeConfiguracoes(this)); }
    _abrirPainel(p) {
      this.fecharPainel();
      this.r.fecharMenu();
      this.tocavaAntes = !this.v.paused;
      if (p.pausa) this.v.pause(); // no Reportar o vídeo espera; nas Configurações continua (para ver a mudança)
      this.painel = p;
      p.abrir();
    }
    fecharPainel() {
      if (!this.painel) return;
      var origem = this.painel.origem;
      this.painel.fechar(); this.painel = null;
      if (this.tocavaAntes && this.v.paused) this.v.play().catch(function () {});
      var b = document.getElementById(origem);
      if (b) b.focus();
    }

    /** Controles escondidos (a pessoa está só assistindo)? */
    escondidos() { return this.r.ov.classList.contains('fade'); }

    /**
     * Teclas do controle remoto quando NÃO há painel nem menu aberto (o Reprodutor chama).
     * Escondidos: OK toca/pausa, ← → andam 10 s, ↑ ↓ mostram os controles com o foco no Play.
     * Visíveis: as setas andam entre os botões; na barra de progresso, ← → andam 10 s.
     * Devolve true quando tratou a tecla.
     */
    tecla(e) {
      var k = e.key, foco = document.activeElement;
      var dentro = foco && foco.closest && foco.closest('.overlay, .pc-rodape');
      // foco em outro lugar da tela (contagem do próximo episódio, "Tentar de novo"): o botão trata o OK e as setas andam entre eles
      var outro = foco && foco !== document.body && foco !== this.v && !dentro;
      if (outro) {
        if (/^Arrow/.test(k)) { if (CL.moverFoco(k)) e.preventDefault(); return true; }
        return false;
      }
      if (this.escondidos() || !dentro) {
        if (k === 'Enter' || k === ' ') { e.preventDefault(); this.alternarPlay(); return true; }
        if (k === 'ArrowRight') { e.preventDefault(); this.pular(10); return true; }
        if (k === 'ArrowLeft') { e.preventDefault(); this.pular(-10); return true; }
        if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); this.btPlay.focus(); return true; }
        return false;
      }
      if (foco === this.barra && (k === 'ArrowRight' || k === 'ArrowLeft')) { e.preventDefault(); this.pular(k === 'ArrowRight' ? 10 : -10); return true; }
      if (foco === this.barra && (k === 'Enter' || k === ' ')) { e.preventDefault(); this.alternarPlay(); return true; }
      if (foco && foco.tagName === 'BUTTON' && (k === 'Enter' || k === ' ')) return true; // o próprio botão trata o OK
      if (/^Arrow/.test(k)) { if (CL.moverFoco(k)) e.preventDefault(); return true; }
      return false;
    }
  }

  /* =====================================================================
   * PRÉVIA DA CENA (janelinha acima do marcador da barra de tempo)
   * ===================================================================== */
  /**
   * Um segundo <video>, mudo e pequeno, aberto com o MESMO endereço, só para mostrar o quadro do ponto
   * escolhido. Ele só é criado na primeira vez que a pessoa mexe na barra (não gasta internet à toa) e,
   * no HLS, fica na qualidade mais leve. Se não abrir (provedor recusa duas conexões), a janelinha mostra
   * só o tempo: nunca atrapalha o vídeo principal.
   */
  class PreviaDoTempo {
    constructor(c, barra) {
      this.c = c; this.barra = barra; this.fonte = null; this.falhou = false;
      var el = document.createElement('div');
      el.className = 'pc-previa'; el.id = 'previa'; el.hidden = true; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="pc-previa__quadro"><video class="pc-previa__video" muted playsinline preload="metadata"></video></div><span class="pc-previa__tempo"></span>';
      barra.appendChild(el);
      this.el = el; this.video = el.querySelector('video');
    }

    _abrir() {
      if (this.fonte || this.falhou || !this.c.r.url || !window.FonteDeVideo) return;
      var self = this, v = this.video;
      this.fonte = new FonteDeVideo(v, function (info) {
        // não é erro para a pessoa: o vídeo principal continua; a prévia passa a mostrar só o tempo
        console.warn('Prévia da cena indisponível:', info);
        self.falhou = true; self.el.classList.add('sem-imagem');
      });
      this.fonte.carregar(this.c.r.url);
      v.pause();
      v.addEventListener('playing', function () { v.pause(); }); // carregar() pede play: aqui só queremos o quadro
      var h = this.fonte.hls;
      if (h && window.Hls) h.on(Hls.Events.MANIFEST_PARSED, function () { h.currentLevel = 0; h.autoLevelEnabled = false; }); // qualidade mais leve
    }

    /** Mostra a janelinha no ponto `segundos` (posição, tempo e, logo depois, o quadro). */
    mostrar(segundos) {
      var d = this.c.v.duration;
      if (!(d > 0) || !isFinite(d)) return;
      this._abrir();
      clearTimeout(this._tEsconder);
      var el = this.el, pct = Math.min(100, segundos / d * 100);
      el.hidden = false;
      el.querySelector('.pc-previa__tempo').textContent = P.formatarTempo(segundos);
      el.style.left = P.posicaoDaPrevia(pct, this.barra.clientWidth, el.offsetWidth) + 'px';
      el.dataset.tempo = String(Math.round(segundos));
      // pedir o quadro a cada movimento sobrecarregaria; espera um instante sem mexer
      var self = this;
      clearTimeout(this._tQuadro);
      this._tQuadro = setTimeout(function () { if (!self.falhou && self.video.readyState >= 1) self.video.currentTime = segundos; }, 120);
    }

    esconder(depoisMs) {
      var el = this.el;
      clearTimeout(this._tEsconder);
      this._tEsconder = setTimeout(function () { el.hidden = true; }, depoisMs || 0);
    }
  }

  /* =====================================================================
   * PAINEL: REPORTAR (duas colunas)
   * ===================================================================== */
  class PainelDeReport {
    constructor(c) {
      this.c = c; this.r = c.r; this.pausa = true; this.origem = 'reportar';
      this.categoria = P.REPORT_CATEGORIAS[0].id;
      this.marcadas = {}; this.detalhes = {};
    }

    abrir() {
      var self = this, fundo = el('div', 'pc-painel pc-report');
      fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-label', 'Reportar problema');
      var caixa = el('div', 'pc-report__caixa');
      this.esq = el('div', 'pc-report__categorias');
      this.esq.appendChild(el('h2', 'pc-report__titulo', 'Reportar problema'));
      P.REPORT_CATEGORIAS.forEach(function (cat) {
        var b = el('button', 'pc-cat'); b.type = 'button'; b.dataset.categoria = cat.id;
        b.append(el('span', 'pc-cat__titulo', cat.titulo), el('span', 'pc-cat__desc', cat.descricao));
        b.onclick = function () { self.escolher(cat.id, true); };
        self.esq.appendChild(b);
      });
      this.dir = el('div', 'pc-report__opcoes');
      caixa.append(this.esq, this.dir);
      fundo.appendChild(caixa);
      // tocar fora da caixa (celular/mouse) fecha
      fundo.addEventListener('click', function (e) { if (e.target === fundo) self.c.fecharPainel(); });
      document.body.appendChild(fundo);
      this.el = fundo;
      this.escolher(this.categoria, false);
      this.esq.querySelector('.pc-cat').focus();
    }

    /** Mostra as opções da categoria à direita. Ao trocar, o que já foi marcado/escrito em cada uma é guardado. */
    escolher(id, focarOpcoes) {
      var self = this, cat = P.categoriaDoReport(id);
      this._guardarDetalhes();
      this.categoria = id;
      [].forEach.call(this.esq.querySelectorAll('.pc-cat'), function (b) {
        var on = b.dataset.categoria === id;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var d = this.dir;
      d.innerHTML = '';
      d.appendChild(el('h3', 'pc-report__subtitulo', cat.titulo));
      if (cat.texto) d.appendChild(el('p', 'pc-report__texto', cat.texto));
      var marcadas = this.marcadas[id] = this.marcadas[id] || [];
      cat.opcoes.forEach(function (o) {
        var b = el('button', 'pc-check'); b.type = 'button';
        b.setAttribute('role', 'checkbox'); b.dataset.opcao = o.id;
        b.setAttribute('aria-checked', marcadas.indexOf(o.id) >= 0 ? 'true' : 'false');
        b.append(el('span', 'pc-check__caixa'), el('span', 'pc-check__texto', o.rotulo));
        b.onclick = function () {
          var i = marcadas.indexOf(o.id);
          if (i >= 0) marcadas.splice(i, 1); else marcadas.push(o.id);
          b.setAttribute('aria-checked', i >= 0 ? 'false' : 'true');
          self._mensagem('');
        };
        d.appendChild(b);
      });
      var campo = el('textarea', 'pc-report__detalhes');
      campo.id = 'report-detalhes'; campo.tabIndex = 0; campo.maxLength = P.REPORT_DETALHES_MAX; campo.rows = 3;
      campo.placeholder = id === 'direitos' ? 'Quem é o dono dos direitos e como falar com ele' : 'Adicionar mais detalhes (opcional)';
      campo.setAttribute('aria-label', campo.placeholder);
      campo.value = this.detalhes[id] || '';
      d.appendChild(campo);
      this.msg = el('div', 'pc-report__msg'); this.msg.setAttribute('role', 'alert');
      d.appendChild(this.msg);
      var pe = el('div', 'pc-report__pe');
      if (id === 'carregamento') {
        // melhoria: quem reporta travamento quase sempre quer resolver agora; Recarregar volta do mesmo ponto
        var rec = el('button', 'cl-btn', 'Recarregar o vídeo agora'); rec.type = 'button'; rec.id = 'recarregar';
        rec.onclick = function () { self.c.tocavaAntes = true; self.c.fecharPainel(); self.r.recarregar(); };
        pe.appendChild(rec);
      }
      var enviar = el('button', 'cl-btn cl-btn--primary pc-enviar', id === 'direitos' ? 'Denunciar direitos autorais' : 'Enviar');
      enviar.type = 'button'; enviar.id = 'enviar-report';
      enviar.onclick = function () { self.enviar(); };
      pe.appendChild(enviar);
      d.appendChild(pe);
      if (focarOpcoes) (d.querySelector('.pc-check') || campo).focus();
    }

    _guardarDetalhes() { var c = this.dir && this.dir.querySelector('#report-detalhes'); if (c) this.detalhes[this.categoria] = c.value; }
    _mensagem(texto, ok) { if (this.msg) { this.msg.textContent = texto; this.msg.classList.toggle('is-ok', !!ok); } }

    /** Valida (regra), monta o texto (regra) e manda pelo mesmo caminho do Feedback por e-mail. */
    enviar() {
      var self = this;
      this._guardarDetalhes();
      var v = P.validarReport({ categoria: this.categoria, opcoes: this.marcadas[this.categoria] || [], detalhes: this.detalhes[this.categoria] });
      if (!v.ok) return this._mensagem(v.erro);
      var q = this.r.q, mensagem = P.montarMensagemDoReport(v.dados, {
        tipo: this.r.tipo, titulo: this.r.titulo, serie: P.nomeDaSerie(this.r.titulo),
        codigo: P.codigoDoEpisodio(q.get('s'), q.get('n')), momento: this.r.v.currentTime,
        proporcao: this.c.proporcao, velocidade: this.c.velocidade
      });
      var auth = window.CL && CL.auth;
      if (!auth || typeof auth.enviarFeedback !== 'function') return this._mensagem('O envio de reports ainda não está disponível nesta versão do app.');
      var b = this.dir.querySelector('#enviar-report');
      b.disabled = true; this._mensagem('Enviando…', true);
      auth.enviarFeedback({ tipo: 'problema', mensagem: mensagem }).then(function (r) {
        b.disabled = false;
        if (!r || !r.ok) { self._mensagem((r && r.erro) || 'Não foi possível enviar. Tente de novo.'); b.focus(); return; }
        self._mensagem('Obrigado! Seu report foi enviado ao administrador.', true);
        setTimeout(function () { if (self.c.painel === self) self.c.fecharPainel(); }, 2500);
      }, function (e) {
        // erro inesperado: nunca em silêncio (lição do .catch vazio)
        console.error('Report não enviado:', e);
        b.disabled = false; self._mensagem('Não foi possível enviar. Confira a internet e tente de novo.'); b.focus();
      });
    }

    fechar() { this.el.remove(); }

    /** Setas andam pelos itens (← → passam de uma coluna para a outra); no texto, ← → andam nas letras. */
    tecla(e) {
      var k = e.key, foco = document.activeElement;
      if (foco && foco.tagName === 'TEXTAREA' && (k === 'ArrowLeft' || k === 'ArrowRight' || k === ' ' || k === 'Enter')) return;
      if (/^Arrow/.test(k) && CL.moverFoco(k)) e.preventDefault();
    }
  }

  /* =====================================================================
   * PAINEL: CONFIGURAÇÕES (lateral direita)
   * ===================================================================== */
  class PainelDeConfiguracoes {
    constructor(c) { this.c = c; this.r = c.r; this.f = c.r.fonte; this.pausa = false; this.origem = 'configuracoes'; }

    abrir() {
      var self = this, p = el('div', 'pc-painel pc-config');
      p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Configurações');
      var topo = el('div', 'pc-config__topo');
      var voltar = botao('fechar-config', 'pc-redondo', 'Fechar configurações', 'voltar');
      voltar.onclick = function () { self.c.fecharPainel(); };
      topo.append(voltar, el('h2', 'pc-config__titulo', 'Configurações'));
      this.corpo = el('div', 'pc-config__corpo');
      p.append(topo, this.corpo);
      document.body.appendChild(p);
      this.el = p;
      this.desenhar();
      var marcado = this.corpo.querySelector('[aria-checked="true"]');
      (marcado || voltar).focus();
      // faixas de HLS chegam um pouco depois de abrir o vídeo: redesenha quando mudarem
      this.f.aoMudarFaixas = function () { if (self.c.painel === self) self.desenhar(); };
    }

    /** Monta as quatro seções. Chamado de novo a cada escolha (o foco volta para o mesmo item). */
    desenhar() {
      var self = this, f = this.f, v = this.r.v, foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.item : null;
      this.corpo.innerHTML = '';

      // Idioma (Dublado/Legendado), quando a lista tem as duas versões; a qualidade (4K...) fica em Faixas de vídeo
      var r0 = this.r, ids = r0.idiomasDisponiveis ? r0.idiomasDisponiveis() : null;
      if (ids) this._secao('audio', 'Idioma', ids.map(function (o) {
        return { id: 'i:' + o.idioma, rotulo: o.rotulo, ativo: o.ativo, acao: function () { r0.trocarIdioma(o); } };
      }));

      // Faixas de vídeo: Automática (se houver várias qualidades), cada qualidade e Desativar (só o som)
      var semImagem = document.body.classList.contains('so-audio');
      var vs = f.faixasDeVideo(), auto = f.qualidadeAutomatica(), itensV = [];
      itensV.push({ id: 'v:off', rotulo: 'Desativar (só o som)', ativo: semImagem, acao: function () { document.body.classList.add('so-audio'); } });
      if (vs.length > 1) itensV.push({ id: 'v:auto', rotulo: 'Automática (pela sua internet)', ativo: !semImagem && auto, acao: function () { document.body.classList.remove('so-audio'); f.escolherVideo(-1); } });
      vs.forEach(function (x) {
        itensV.push({ id: 'v:' + x.i, rotulo: P.nomeDaQualidade(x.altura), ativo: !semImagem && (vs.length === 1 || (!auto && x.ativa)), acao: function () { document.body.classList.remove('so-audio'); f.escolherVideo(x.i); } });
      });
      // Filme com mais de uma versão na lista (4K, HD...): troca de versão continuando do mesmo ponto (issue #119)
      var r = this.r, versoes = !vs.length && r._variantes ? r._variantes() : null;
      if (versoes) {
        itensV.push({ id: 'q:auto', rotulo: 'Automática (pela sua internet)', ativo: !semImagem && r.auto, acao: function () { document.body.classList.remove('so-audio'); r.trocarVersaoDoFilme(null); } });
        versoes.forEach(function (x) {
          itensV.push({ id: 'q:' + x.id, rotulo: x.qualidade || 'Padrão', ativo: !semImagem && !r.auto && r.versao && r.versao.id === x.id, acao: function () { document.body.classList.remove('so-audio'); r.trocarVersaoDoFilme(x); } });
        });
      } else if (!vs.length) itensV.push({ id: 'v:0', rotulo: 'Vídeo · única qualidade disponível', ativo: !semImagem, acao: function () { document.body.classList.remove('so-audio'); } });
      this._secao('video', 'Faixas de vídeo', itensV);

      // Faixas de áudio: Desativar (sem som) e cada faixa com o nome do idioma
      var as = f.faixasDeAudio(), nomesA = P.nomesDasFaixas(as, 'audio'), itensA = [];
      itensA.push({ id: 'a:off', rotulo: 'Desativar', ativo: v.muted, acao: function () { v.muted = true; } });
      as.forEach(function (x, i) { itensA.push({ id: 'a:' + x.i, rotulo: nomesA[i], ativo: !v.muted && x.ativa, acao: function () { v.muted = false; f.escolherAudio(x.i); } }); });
      if (!as.length) itensA.push({ id: 'a:padrao', rotulo: 'Padrão', ativo: !v.muted, acao: function () { v.muted = false; } });
      this._secao('audio', 'Faixas de áudio', itensA);

      // Faixas de legendas: Desativar e cada legenda
      var ls = f.faixasDeLegenda(), nomesL = P.nomesDasFaixas(ls, 'legenda'), itensL = [];
      itensL.push({ id: 'l:off', rotulo: 'Desativar', ativo: !ls.some(function (x) { return x.ativa; }), acao: function () { f.escolherLegenda(-1); } });
      ls.forEach(function (x, i) { itensL.push({ id: 'l:' + x.i, rotulo: nomesL[i], ativo: x.ativa, acao: function () { f.escolherLegenda(x.i); } }); });
      this._secao('legendas', 'Faixas de legendas', itensL, ls.length ? '' : 'Este vídeo não tem legendas.');

      // Legendas da internet (issue #392): busca opcional no OpenSubtitles pelo servidor; só filme e série
      if (this.r.tipo !== 'live') this._legendasDaInternet();

      // Configurações de legendas: tamanho, cor e fundo (guardadas no aparelho)
      var pref = P.preferenciaDeLegenda(CL.get('player.legenda', null)), L = P.LEGENDA;
      function grupo(chave, lista) {
        return lista.map(function (o) {
          return { id: 's:' + chave + ':' + o.id, rotulo: o.rotulo, ativo: pref[chave] === o.id, acao: function () { pref[chave] = o.id; CL.set('player.legenda', pref); self.c.aplicarEstiloDaLegenda(); } };
        });
      }
      var sec = this._secao('estiloLegenda', 'Configurações de legendas', []);
      [['tamanho', 'Tamanho', L.tamanhos], ['cor', 'Cor', L.cores], ['fundo', 'Fundo', L.fundos]].forEach(function (g) {
        sec.appendChild(el('div', 'pc-config__grupo', g[1]));
        self._itens(sec, grupo(g[0], g[2]));
      });

      if (foco) { var alvo = this.corpo.querySelector('[data-item="' + foco + '"]'); if (alvo) alvo.focus(); }
    }

    /** Seção "Legendas da internet": buscar → escolher o idioma → baixar → ligar sobre o vídeo. Resultados e erros em português. */
    _legendasDaInternet() {
      var self = this, r = this.r, f = this.f, I = window.CLIdiomas, net = this.net = this.net || { fase: 'inicio', legendas: [], msg: '' }, itens = [];
      function pedirBusca() {
        var ficha = CL.dadosTmdbGuardados(r.tipo, r.q.get('id')) || {};
        var p = { acao: 'buscar', tipo: r.tipo === 'series' ? 'episodio' : 'filme', titulo: ficha.titulo || (r.titulo || '').split(' · ')[0] };
        if (ficha.tmdb_id) p.tmdb = ficha.tmdb_id;
        if (r.tipo === 'series') { p.temporada = r.q.get('s') || 1; p.episodio = r.q.get('n') || 1; }
        net.fase = 'buscando'; net.msg = 'Buscando legendas…';
        CL.auth.legendas(p).then(function (j) {
          if (j && j.ok && j.legendas && j.legendas.length) { net.fase = 'lista'; net.legendas = j.legendas; net.msg = ''; }
          else { net.fase = 'inicio'; net.msg = I.mensagemDeLegenda(j && j.ok ? 'sem_resultado' : j && j.codigo); }
          if (self.c.painel === self) self.desenhar();
        });
      }
      function baixar(l) {
        net.msg = 'Baixando legenda…';
        CL.auth.legendas({ acao: 'baixar', id: l.id }).then(function (j) {
          if (j && j.ok && j.vtt) { f.legendaExterna(j.vtt, I.rotuloDaLegendaNet(l)); net.msg = 'Legenda ligada: ' + I.rotuloDaLegendaNet(l); }
          else net.msg = I.mensagemDeLegenda(j && j.codigo);
          if (self.c.painel === self) self.desenhar();
        });
      }
      if (net.fase === 'lista') net.legendas.forEach(function (l) { itens.push({ id: 'n:' + l.id, rotulo: I.rotuloDaLegendaNet(l), ativo: false, acao: function () { baixar(l); } }); });
      else if (net.fase !== 'buscando') itens.push({ id: 'n:buscar', rotulo: 'Buscar legendas na internet', ativo: false, acao: pedirBusca });
      if (f.temLegendaExterna()) itens.push({ id: 'n:tirar', rotulo: 'Tirar a legenda da internet', ativo: false, acao: function () { f.tirarLegendaExterna(); net.msg = ''; } });
      this._secao('legendas', 'Legendas da internet', itens, net.msg);
    }

    _secao(nomeIcone, titulo, itens, aviso) {
      var s = el('section', 'pc-config__secao');
      s.setAttribute('aria-label', titulo); s.dataset.secao = nomeIcone;
      var h = el('h3', 'pc-config__secao-titulo'); h.innerHTML = icone(nomeIcone); h.appendChild(el('span', '', titulo));
      s.appendChild(h);
      this._itens(s, itens);
      if (aviso) s.appendChild(el('p', 'pc-config__aviso', aviso));
      this.corpo.appendChild(s);
      return s;
    }

    _itens(onde, itens) {
      var self = this;
      itens.forEach(function (it) {
        var b = el('button', 'pc-radio'); b.type = 'button';
        b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', it.ativo ? 'true' : 'false'); b.dataset.item = it.id;
        b.append(el('span', 'pc-radio__bola'), el('span', 'pc-radio__texto', it.rotulo));
        b.onclick = function () { it.acao(); self.desenhar(); };
        onde.appendChild(b);
      });
    }

    fechar() { this.f.aoMudarFaixas = null; this.el.remove(); }
    tecla(e) { if (/^Arrow/.test(e.key) && CL.moverFoco(e.key)) e.preventDefault(); }
  }

  window.ControlesDoPlayer = ControlesDoPlayer;
  window.PainelDeReport = PainelDeReport;
  window.PainelDeConfiguracoes = PainelDeConfiguracoes;
})();
