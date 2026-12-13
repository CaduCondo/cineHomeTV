/**
 * CineHomeTV — REPRODUTOR (player).
 *
 * Classe `Reprodutor`: toca filme, episódio e canal ao vivo (HLS); mostra
 * mensagens claras por tipo de erro com "Tentar de novo"; retoma de onde
 * parou; troca de canal pelas setas ↑ ↓ (ao vivo).
 * As decisões (qual erro é qual, quando retomar, qual o próximo canal) vêm de
 * js/rules.js, testadas no Node. Aqui só ficam as ligações com a tela.
 */
(function () {
  'use strict';
  var R = window.CLRules;

  /** Lê os parâmetros da URL; se vier só `key`, busca no histórico do perfil. */
  function lerParametros() {
    var q = new URLSearchParams(location.search);
    if (q.get('key') && !q.get('u')) {
      var e = CL.history().filter(function (x) { return x.key === q.get('key'); })[0];
      if (e) q = new URLSearchParams({ u: e.u || '', title: e.title, p: e.p || '', t: e.t, id: e.id, key: e.key, resume: q.get('resume') || '', s: e.ep ? e.ep.s : '', n: e.ep ? e.ep.n : '', eid: e.ep ? e.ep.eid : '' });
    }
    return q;
  }

  class Reprodutor {
    constructor(el) {
      this.v = el.video; this.ov = el.overlay; this.st = el.status;
      this.q = lerParametros();
      this.url = this.q.get('u'); this.titulo = this.q.get('title') || '';
      this.tipo = this.q.get('t') || 'movie'; this.key = this.q.get('key');
      this.ultimoSalvo = 0; this.lista = [];
      var self = this;
      this.fonte = new FonteDeVideo(this.v, function (info) { self._erro(info); });
    }

    iniciar() {
      var self = this;
      document.getElementById('ttl').textContent = this.titulo;
      document.title = this.titulo + ' · CineHomeTV';
      document.getElementById('back').onclick = function () { self.voltar(); };
      if (this.tipo === 'live') this._prepararTroca();
      if (this.tipo === 'series') this._prepararProximo();
      this.v.addEventListener('loadedmetadata', function () { self._retomar(); self._desconfiarDoAviso(); });
      this.v.addEventListener('timeupdate', function () { var n = Date.now(); if (n - self.ultimoSalvo > 5000) { self.ultimoSalvo = n; self._salvar(); } self._contagem(); });
      this.v.addEventListener('ended', function () { if (self.proximo && !self.cancelado) self.irParaProximo(); });
      this.v.addEventListener('pause', function () { self._salvar(); });
      window.addEventListener('pagehide', function () { self._salvar(); });
      this._teclas(); this._despertar();
      if (this.url) this._botao('recarregar', '↻ Recarregar', function () { self.recarregar(); });
      if (!this.url) return this._mostrar('Este título é só demonstração e não tem vídeo. Os da categoria "Cinema livre" e os canais de teste tocam de verdade.', false);
      CL.ready.then(function () { return self._conferirAntes(); }).then(function (ok) { if (ok) self._carregar(); });
    }

    /* ---------- Lista do provedor vencida (pedido do Cadu, 13/dez/2026) ----------
       Vencida a assinatura, o provedor não dá erro: troca o canal por um vídeo de 10 s "Your service has
       expired" (em inglês, sem dizer o que fazer). O player confere com o painel e explica em português. */

    /** Antes de tocar: se a data de vencimento guardada já passou, confirma com o painel (pode ter sido renovada). */
    _conferirAntes() {
      var m = CL.meta();
      if (!m || m.kind !== 'xtream' || R.situacaoDaConta({ status: m.status, exp: m.exp }, Date.now()) !== 'vencida') return Promise.resolve(true);
      return this._conferirLista().then(function (vencida) { return !vencida; });
    }

    /** Canal que virou vídeo curto (duração finita): suspeita do aviso de vencimento; o painel confirma. */
    _desconfiarDoAviso() {
      if (R.pareceAvisoDoProvedor(this.tipo, this.v.duration)) this._conferirLista();
    }

    /**
     * Pergunta ao painel se a lista venceu. Se venceu (ou o login não vale mais): para o vídeo e mostra o
     * motivo com o caminho para resolver. Devolve true quando mostrou o aviso. Conta ativa: não mexe em nada.
     */
    _conferirLista() {
      var self = this;
      if (this.conferindo) return this.conferindo; // evita perguntar duas vezes ao mesmo tempo
      this.conferindo = CL.situacaoDaLista().then(function (r) {
        self.conferindo = null;
        if (r.situacao !== 'vencida' && r.situacao !== 'login_recusado') return false;
        self.fonte.parar();
        self._mostrarListaVencida(r.situacao === 'vencida' ? 'lista_vencida' : 'login_recusado', r.exp);
        return true;
      });
      return this.conferindo;
    }

    _mostrarListaVencida(codigo, exp) {
      var admin = CL.isAdmin(), self = this;
      this._mostrar(R.mensagemDeErro(codigo, { exp: exp, admin: admin }), !admin);
      if (!admin) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cl-btn'; b.id = 'atualizar-lista'; b.style.marginTop = '12px';
      b.textContent = 'Atualizar lista';
      b.onclick = function () { self._salvar(); location.href = 'lista.html?trocar=1'; };
      this.st.appendChild(b); b.focus();
    }

    /** Liga o vídeo à fonte (arquivo direto ou HLS, ver js/fonte-video.js). Usado também por "Tentar de novo". */
    _carregar() {
      this._limpar();
      this.fonte.carregar(this.url);
    }

    _erro(info) {
      var codigo = R.classificarErroDeMidia(info), self = this;
      if (codigo === 'abortado') return;
      var verFormato = codigo === 'formato_nao_suportado' || codigo === 'decodificacao';
      // Resposta imediata. "Formato" quase sempre esconde outro motivo: espera a conferência para não dizer errado.
      if (verFormato) this._mostrarAviso('Conferindo por que o vídeo não abriu…'); else this._mostrar(R.mensagemDeErro(codigo), true);
      // Antes de culpar o vídeo, confere se a lista do provedor venceu: vencida, ele recusa ou troca o vídeo
      // por um aviso, e o navegador só diz "formato" ou "fora do ar" (pedido do Cadu, 13/dez/2026).
      this._conferirLista().then(function (vencida) {
        if (vencida || !verFormato) return;
        // O navegador diz "formato" também quando o provedor recusa (403). Descobre o motivo real (issue #94).
        return self._sondar().then(function (sonda) {
          var motivo = R.classificarSonda(Object.assign({ status: 200 }, sonda, { nome: self.titulo }));
          if (codigo === 'decodificacao' && /^formato/.test(motivo)) motivo = R.ehAltaQualidade(self.titulo) ? 'formato_4k' : 'decodificacao';
          self._mostrar(R.mensagemDeErro(motivo), true);
          if (/^formato|decodificacao/.test(motivo)) self._oferecerOutraVersao();
        });
      });
    }

    /** Pergunta ao servidor local o que o provedor responde para este vídeo. Sem servidor local (site): {}. */
    _sondar() {
      if (!CL.hasProxy || !/^https?:/i.test(this.url)) return Promise.resolve({});
      return fetch('/proxy?sonda=1&url=' + encodeURIComponent(this.url)).then(function (r) { return r.json(); })
        .catch(function (e) { console.warn('Sonda do vídeo falhou:', e); return {}; }); // sem sonda: fica a mensagem de formato
    }

    /** Filme que não toca: se a lista tem o mesmo título em outra versão (ex.: sem 4K), oferece um botão. */
    _oferecerOutraVersao() {
      if (this.tipo !== 'movie') return;
      var self = this, atual = { id: this.q.get('id'), n: this.titulo };
      CL.loadKind('movie').then(function (filmes) {
        var alt = R.outrasVersoes(filmes, atual)[0];
        if (!alt) return;
        var url = CL.urlDoPlayer('movie', alt);
        if (!url) return;
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'cl-btn'; b.id = 'outra-versao'; b.style.marginTop = '12px'; b.style.marginLeft = '12px';
        b.textContent = 'Assistir outra versão: ' + alt.n;
        b.onclick = function () { location.replace(url); };
        self.st.appendChild(b); b.focus();
      });
    }

    _mostrar(texto, comBotao) {
      this.st.innerHTML = '';
      var caixa = document.createElement('div'); caixa.className = 'msg err'; caixa.setAttribute('role', 'alert'); caixa.textContent = texto;
      this.st.appendChild(caixa);
      if (comBotao) {
        var self = this, b = document.createElement('button');
        b.type = 'button'; b.className = 'cl-btn'; b.id = 'retry'; b.style.marginTop = '12px'; b.textContent = 'Tentar de novo';
        b.onclick = function () { self._carregar(); };
        this.st.appendChild(b); b.focus();
      }
    }
    /** Texto neutro (sem cara de erro e sem botão) enquanto o player confere algo. */
    _mostrarAviso(texto) {
      this.st.innerHTML = '';
      var caixa = document.createElement('div'); caixa.className = 'msg'; caixa.setAttribute('role', 'status'); caixa.textContent = texto;
      this.st.appendChild(caixa);
    }
    _limpar() { this.st.innerHTML = ''; }

    /** Retoma de onde parou (se o endereço pediu e a regra permitir). */
    _retomar() {
      if (this.posRecarregar > 0) { this.v.currentTime = this.posRecarregar; this.posRecarregar = 0; return; } // Recarregar: mesmo ponto
      if (!this.q.get('resume') || this.tipo === 'live') return;
      var h = CL.get('p.' + (CL.profile() || {}).id + '.hist', {})[this.key];
      var pos = R.posicaoParaRetomar(h);
      if (pos) this.v.currentTime = pos;
    }

    _salvar() {
      if (!this.key) return;
      var base = { key: this.key, t: this.tipo, id: this.q.get('id'), title: this.titulo, p: this.q.get('p'), u: this.url };
      if (this.tipo === 'live') return CL.saveProgress(Object.assign(base, { pos: 0, dur: 0 }));
      if (!(this.v.duration > 0)) return;
      CL.saveProgress(Object.assign(base, { pos: this.v.currentTime, dur: this.v.duration, ep: this.q.get('eid') ? { s: this.q.get('s'), n: this.q.get('n'), eid: this.q.get('eid') } : undefined }));
    }

    /** Ao vivo: lista os canais da mesma categoria para trocar com ↑ ↓. */
    _prepararTroca() {
      var self = this;
      CL.loadKind('live').then(function (todos) {
        var atual = todos.filter(function (c) { return c.id === self.q.get('id'); })[0];
        self.lista = atual ? todos.filter(function (c) { return c.c === atual.c; }) : [];
        if (self.lista.length > 1) document.getElementById('dica').textContent = '↑ ↓ trocam de canal';
      });
    }

    zapear(direcao) {
      var prox = R.canalVizinho(this.lista, this.q.get('id'), direcao);
      if (!prox) return;
      var u = CL.streamUrl('live', prox);
      location.replace('player.html?' + new URLSearchParams({ u: u, title: prox.n, p: prox.p || '', t: 'live', id: prox.id, key: 'live:' + prox.id }));
    }

    /* ---------- Próximo episódio (issue #62) ----------
       Série: descobre o episódio seguinte (mesma temporada ou a próxima). Se existir, a barra ganha o
       botão "Próximo episódio" e, perto do fim, aparece a contagem com "Assistir agora" e "Cancelar".
       Último episódio da série ou filme: nada disso aparece. As regras ficam em js/rules.js. */
    _prepararProximo() {
      var self = this;
      this.proximo = null; this.cancelado = false; this.caixa = null; this.serie = null;
      this.segundos = Number(CL.prefGet('contagemProximo', R.CONTAGEM_PROXIMO_S)) || R.CONTAGEM_PROXIMO_S;
      CL.loadKind('series').then(function (todas) {
        var item = todas.filter(function (x) { return x.id === self.q.get('id'); })[0];
        if (!item) return null;
        if (item.eps) return { item: item, eps: item.eps };
        return CL.fetchInfo('series', item).then(function (info) { return { item: item, eps: info && info.eps }; });
      }).then(function (r) {
        if (!r || !r.eps) return;
        self.serie = r;
        // Atalho Episódios (issue #63): trocar de episódio sem sair do vídeo
        self._botao('episodios', '☰ Episódios', function () { self.abrirEpisodios(self.q.get('s')); }, document.getElementById('recarregar'));
        var p = R.proximoEpisodio(r.eps, self.q.get('s'), self.q.get('eid'));
        if (!p || !CL.urlDoPlayer('series', r.item, p.ep, p.temporada)) return;
        self.proximo = { item: r.item, ep: p.ep, temporada: p.temporada };
        var b = self._botao('proximo', 'Próximo episódio ›', function () { self.irParaProximo(); }, document.getElementById('recarregar'));
        b.title = 'T' + p.temporada + ' E' + p.ep.num + (p.ep.title ? ' · ' + p.ep.title : '');
      }).catch(function (e) {
        // Sem os episódios não há "próximo" nem lista; o vídeo atual continua. Registrado para não sumir em silêncio.
        console.warn('Episódios indisponíveis:', e);
      });
    }

    /** Cria um botão na barra de cima (antes de `antes`, ou antes da dica). Reaproveitado por todos os atalhos. */
    _botao(id, texto, acao, antes) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cl-btn'; b.id = id; b.textContent = texto;
      b.onclick = acao;
      this.ov.insertBefore(b, antes || document.getElementById('dica'));
      return b;
    }

    /* ---------- Recarregar e Episódios (issue #63) ---------- */

    /** Reabre o vídeo quando trava: filme/episódio do mesmo ponto; ao vivo, no ao vivo. */
    recarregar() {
      this.posRecarregar = R.posicaoAoRecarregar(this.tipo, this.v.currentTime);
      this._carregar();
    }

    /** Painel por cima do vídeo com os episódios da temporada `s` (o atual destacado). */
    abrirEpisodios(s) {
      var self = this, r = this.serie;
      this.fecharEpisodios();
      var painel = document.createElement('div');
      painel.className = 'episodios'; painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Episódios');
      var topo = document.createElement('div'); topo.className = 'episodios__topo';
      R.ordemDasTemporadas(r.eps).forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'cl-btn' + (t === String(s) ? ' cl-btn--primary' : ''); b.textContent = 'Temporada ' + (t.length < 2 ? '0' + t : t);
        b.onclick = function () { self.abrirEpisodios(t); };
        topo.appendChild(b);
      });
      var fechar = document.createElement('button');
      fechar.type = 'button'; fechar.className = 'cl-btn'; fechar.textContent = 'Fechar';
      fechar.onclick = function () { self.fecharEpisodios(); };
      topo.appendChild(fechar);
      painel.appendChild(topo);
      var lista = document.createElement('div'); lista.className = 'episodios__lista';
      var foco = null;
      R.episodiosDaTemporada(r.eps, s).forEach(function (ep) {
        var atual = String(ep.id) === String(self.q.get('eid'));
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'episodios__item' + (atual ? ' is-atual' : '');
        b.textContent = 'E' + ep.num + (ep.title ? ' · ' + ep.title : '') + (atual ? ' (assistindo)' : '');
        if (atual) { b.setAttribute('aria-current', 'true'); foco = b; }
        b.onclick = function () {
          if (atual) return self.fecharEpisodios();
          var u = CL.urlDoPlayer('series', r.item, ep, s);
          if (!u) return self._mostrar('Este episódio não tem vídeo.', false);
          self._salvar();
          location.replace(u);
        };
        lista.appendChild(b);
      });
      painel.appendChild(lista);
      document.body.appendChild(painel);
      this.painel = painel;
      (foco || lista.firstChild || fechar).focus();
    }

    fecharEpisodios() {
      if (this.painel) { this.painel.remove(); this.painel = null; }
    }

    /** Setas ↑ ↓ andam pelos botões do painel de episódios; Esc fecha. */
    _teclasDoPainel(e) {
      if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.fecharEpisodios(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      var bs = [].slice.call(this.painel.querySelectorAll('button')), i = bs.indexOf(document.activeElement);
      var passo = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
      var alvo = bs[Math.max(0, Math.min(bs.length - 1, i + passo))];
      if (alvo) { alvo.focus(); alvo.scrollIntoView({ block: 'nearest' }); }
    }

    irParaProximo() {
      if (!this.proximo) return;
      this._salvar();
      location.replace(CL.urlDoPlayer('series', this.proximo.item, this.proximo.ep, this.proximo.temporada));
    }

    /** Mostra/atualiza/esconde a contagem a cada passo do vídeo. */
    _contagem() {
      if (!this.proximo) return;
      var n = this.cancelado ? null : R.segundosDaContagem(this.v.currentTime, this.v.duration, this.segundos);
      if (n == null) { if (this.caixa) { this.caixa.remove(); this.caixa = null; } return; }
      if (!this.caixa) this._criarCaixa();
      this.caixa.querySelector('.contagem__texto').textContent = 'Próximo episódio em ' + n + ' s';
    }

    _criarCaixa() {
      var self = this, c = document.createElement('div');
      c.className = 'contagem'; c.setAttribute('role', 'status');
      c.innerHTML = '<div class="contagem__texto"></div><div class="contagem__titulo"></div><div class="btns"></div>';
      c.querySelector('.contagem__titulo').textContent = 'T' + this.proximo.temporada + ' E' + this.proximo.ep.num + (this.proximo.ep.title ? ' · ' + this.proximo.ep.title : '');
      var agora = document.createElement('button'), cancelar = document.createElement('button');
      agora.type = cancelar.type = 'button';
      agora.className = 'cl-btn cl-btn--primary'; agora.textContent = 'Assistir agora';
      cancelar.className = 'cl-btn'; cancelar.textContent = 'Cancelar';
      agora.onclick = function () { self.irParaProximo(); };
      cancelar.onclick = function () { self.cancelado = true; self._contagem(); self.v.focus(); };
      c.querySelector('.btns').append(agora, cancelar);
      document.body.appendChild(c);
      this.caixa = c;
      agora.focus(); // controle remoto: OK já assiste; seta para o lado chega no Cancelar
    }

    voltar() { history.length > 1 ? history.back() : (location.href = 'home.html'); }

    _teclas() {
      var self = this;
      document.addEventListener('keydown', function (e) {
        if (self.painel) return self._teclasDoPainel(e); // painel de episódios aberto: as teclas são dele
        var foco = document.activeElement;
        if (e.key === 'Escape' || e.key === 'Backspace') return self.voltar();
        if (foco && foco.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.v.paused ? self.v.play() : self.v.pause(); }
        if (self.tipo === 'live') {
          if (e.key === 'ArrowUp') { e.preventDefault(); self.zapear(-1); }
          if (e.key === 'ArrowDown') { e.preventDefault(); self.zapear(1); }
        } else {
          if (e.key === 'ArrowRight') self.v.currentTime += 10;
          if (e.key === 'ArrowLeft') self.v.currentTime -= 10;
        }
      });
    }

    /** Some o cabeçalho depois de 3 s sem mexer. */
    _despertar() {
      var self = this, tm;
      function acordar() { self.ov.classList.remove('fade'); clearTimeout(tm); tm = setTimeout(function () { if (!self.v.paused) self.ov.classList.add('fade'); }, 3000); }
      ['mousemove', 'keydown', 'click'].forEach(function (e) { document.addEventListener(e, acordar); });
      acordar();
    }
  }

  window.Reprodutor = Reprodutor;
})();
