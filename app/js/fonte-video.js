/**
 * CineHomeTV — FONTE DE VÍDEO (reaproveitada pelo player e pela prévia do canal).
 *
 * Classe `FonteDeVideo`: liga um <video> a um endereço, seja arquivo direto
 * (mp4) ou transmissão HLS (.m3u8, canais ao vivo). Antes este código vivia
 * dentro do player; a prévia da TV ao Vivo (issue #61) precisa do mesmo, então
 * ficou num lugar só para não duplicar (mesmo proxy, mesmos erros).
 *
 * Erros NUNCA são engolidos: quem cria a fonte passa `aoErrar(info)` e decide
 * a mensagem (via CLRules.classificarErroDeMidia).
 */
(function () {
  'use strict';

  class FonteDeVideo {
    /**
     * @param {HTMLVideoElement} video
     * @param {(info: object) => void} aoErrar recebe { tipo: 'hls'|'html5', ... }
     */
    constructor(video, aoErrar) {
      this.v = video;
      this.aoErrar = aoErrar || function () {};
      this.hls = null;
      var self = this;
      // Erro do próprio navegador (arquivo direto): formato que não toca, rede, etc.
      this.v.addEventListener('error', function () {
        if (!self.v.getAttribute('src') && !self.hls) return; // vídeo esvaziado de propósito (parar): não é erro
        self.aoErrar({ tipo: 'html5', codigo: self.v.error ? self.v.error.code : 0 });
      });
    }

    /**
     * Começa a tocar `url`. Pode ser chamado de novo (Tentar de novo / outro canal / outra qualidade).
     * Qualidade (#102): mais tentativas para cada pedaço, mais folga de carga, começa pela velocidade
     * de internet que o aparelho já mediu, e se recupera sozinho de erro passageiro antes de avisar.
     */
    carregar(url) {
      this.parar();
      var self = this, T = window.CLTvAoVivo;
      var ehHls = /\.m3u8(\?|$)/i.test(url);
      if (ehHls && window.Hls && Hls.isSupported()) {
        // Pelo proxy do servidor.py quando ele existe: o provedor costuma bloquear o navegador (CORS).
        var src = window.CL && CL.hasProxy ? '/proxy?url=' + encodeURIComponent(url) : url;
        var banda = window.CL ? Number(CL.get('bandaKbps', 0)) : 0;
        var cfg = {
          maxBufferLength: 40, maxMaxBufferLength: 90, backBufferLength: 30, // Normal; Configurações › Reprodução pode trocar (#410)
          fragLoadingMaxRetry: 6, levelLoadingMaxRetry: 4, manifestLoadingMaxRetry: 1,
          capLevelToPlayerSize: false, startLevel: -1
        };
        if (window.CL && window.CLConfigRegras) Object.assign(cfg, CLConfigRegras.bufferPorId(CL.get('player.buffer', 'normal')).hls);
        if (banda > 0) cfg.abrEwmaDefaultEstimate = banda * 1000; // começa já na qualidade que a internet aguenta
        this.hls = new Hls(cfg);
        this.tentativas = 0;
        this.hls.on(Hls.Events.FRAG_LOADED, function () { self.tentativas = 0; }); // voltou a baixar: zera as tentativas
        this.hls.on(Hls.Events.ERROR, function (ev, d) {
          if (!d.fatal) return;
          var jeito = T ? T.recuperacaoHls(d.type, d.details, self.tentativas) : null;
          if (jeito) {
            self.tentativas++;
            console.warn('Vídeo: recuperando sozinho (' + d.details + ', tentativa ' + self.tentativas + ')');
            if (jeito === 'rede') self.hls.startLoad(); else self.hls.recoverMediaError();
            return;
          }
          self.aoErrar({ tipo: 'hls', hlsTipo: d.type, status: d.response ? d.response.code : 0, detalhe: d.details });
        });
        ['AUDIO_TRACKS_UPDATED', 'SUBTITLE_TRACKS_UPDATED', 'MANIFEST_PARSED'].forEach(function (ev) {
          self.hls.on(Hls.Events[ev], function () { if (self.aoMudarFaixas) self.aoMudarFaixas(); if (self.aoVerFaixas) self.aoVerFaixas(); });
        });
        this.hls.loadSource(src);
        this.hls.attachMedia(this.v);
      } else {
        this.v.src = url;
      }
      // O navegador pode exigir um toque antes de tocar com som; nesse caso os controles aparecem e a pessoa aperta play.
      this.v.play().catch(function () {});
    }

    /** Velocidade de internet medida pelo hls.js (kbit/s); 0 quando ainda não mediu. */
    bandaKbps() {
      var b = this.hls && this.hls.bandwidthEstimate;
      return b > 0 ? Math.round(b / 1000) : 0;
    }

    /* ----- Faixas de áudio e legenda (#100: botões "Áudio" e "Legendas" do player) ----- */

    /** [{ i, nome, ativa }] — HLS (hls.js) ou arquivo direto (quando o navegador expõe as faixas). */
    faixasDeAudio() {
      if (this.hls) {
        var atual = this.hls.audioTrack;
        return (this.hls.audioTracks || []).map(function (t, i) { return { i: i, nome: t.name || t.lang || 'Áudio ' + (i + 1), idioma: t.lang || '', ativa: i === atual }; });
      }
      var a = this.v.audioTracks || [];
      return Array.prototype.map.call(a, function (t, i) { return { i: i, nome: t.label || t.language || 'Áudio ' + (i + 1), idioma: t.language || '', ativa: !!t.enabled }; });
    }
    escolherAudio(i) {
      if (this.hls) { this.hls.audioTrack = i; return; }
      Array.prototype.forEach.call(this.v.audioTracks || [], function (t, k) { t.enabled = k === i; });
    }
    /**
     * Faixas de vídeo (#104, painel Configurações): as qualidades do HLS, ou a única do arquivo direto.
     * [{ i, altura, kbps, ativa }]; nenhuma ativa = qualidade automática.
     */
    faixasDeVideo() {
      var h = this.hls;
      if (h && h.levels && h.levels.length) {
        return h.levels.map(function (l, i) { return { i: i, altura: l.height || 0, kbps: Math.round((l.bitrate || 0) / 1000), ativa: !h.autoLevelEnabled && h.currentLevel === i }; });
      }
      return this.v.videoHeight ? [{ i: 0, altura: this.v.videoHeight, kbps: 0, ativa: true }] : [];
    }
    /** HLS com mais de uma qualidade: a automática (pela internet) está ligada? */
    qualidadeAutomatica() { return !!this.hls && this.hls.autoLevelEnabled; }
    /** i = -1 volta para a automática. Arquivo direto só tem uma qualidade: nada a fazer. */
    escolherVideo(i) { if (this.hls) this.hls.currentLevel = i; }

    /** Legenda baixada da internet (issue #392): WebVTT já pronto, ligada sobre o vídeo. Só uma por vez. */
    legendaExterna(vtt, rotulo) {
      this.tirarLegendaExterna();
      var url = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
      var t = document.createElement('track');
      t.kind = 'subtitles'; t.label = rotulo; t.src = url; t.default = true; t.dataset.externa = '1';
      this.v.appendChild(t);
      this._urlExterna = url;
      t.addEventListener('load', function () { t.track.mode = 'showing'; });
      t.track.mode = 'showing';
    }
    tirarLegendaExterna() {
      Array.prototype.forEach.call(this.v.querySelectorAll('track[data-externa]'), function (t) { t.track.mode = 'disabled'; t.remove(); });
      if (this._urlExterna) { URL.revokeObjectURL(this._urlExterna); this._urlExterna = null; }
    }
    temLegendaExterna() { return !!this.v.querySelector('track[data-externa]'); }

    /** Legendas; i = -1 desliga. */
    faixasDeLegenda() {
      if (this.hls) {
        var atual = this.hls.subtitleTrack;
        return (this.hls.subtitleTracks || []).map(function (t, i) { return { i: i, nome: t.name || t.lang || 'Legenda ' + (i + 1), idioma: t.lang || '', ativa: i === atual }; });
      }
      return Array.prototype.filter.call(this.v.textTracks || [], function (t) { return t.kind === 'subtitles' || t.kind === 'captions'; })
        .map(function (t, i) { return { i: i, nome: t.label || t.language || 'Legenda ' + (i + 1), idioma: t.language || '', ativa: t.mode === 'showing' }; });
    }
    escolherLegenda(i) {
      if (this.hls) { this.hls.subtitleTrack = i; this.hls.subtitleDisplay = i >= 0; return; }
      var k = 0;
      Array.prototype.forEach.call(this.v.textTracks || [], function (t) {
        if (t.kind !== 'subtitles' && t.kind !== 'captions') return;
        t.mode = k++ === i ? 'showing' : 'disabled';
      });
    }

    /** Para e solta a conexão (importante na prévia: senão cada canal visitado continuaria baixando). */
    parar() {
      if (this.hls) { this.hls.destroy(); this.hls = null; }
      if (this.v.getAttribute('src')) { this.v.removeAttribute('src'); this.v.load(); }
    }
  }

  window.FonteDeVideo = FonteDeVideo;
})();
