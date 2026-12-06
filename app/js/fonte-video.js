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

    /** Começa a tocar `url`. Pode ser chamado de novo (Tentar de novo / outro canal). */
    carregar(url) {
      this.parar();
      var self = this;
      var ehHls = /\.m3u8(\?|$)/i.test(url);
      if (ehHls && window.Hls && Hls.isSupported()) {
        // Pelo proxy do servidor.py quando ele existe: o provedor costuma bloquear o navegador (CORS).
        var src = window.CL && CL.hasProxy ? '/proxy?url=' + encodeURIComponent(url) : url;
        this.hls = new Hls({ maxBufferLength: 30 });
        this.hls.on(Hls.Events.ERROR, function (ev, d) {
          if (d.fatal) self.aoErrar({ tipo: 'hls', hlsTipo: d.type, status: d.response ? d.response.code : 0 });
        });
        this.hls.loadSource(src);
        this.hls.attachMedia(this.v);
      } else {
        this.v.src = url;
      }
      // O navegador pode exigir um toque antes de tocar com som; nesse caso os controles aparecem e a pessoa aperta play.
      this.v.play().catch(function () {});
    }

    /** Para e solta a conexão (importante na prévia: senão cada canal visitado continuaria baixando). */
    parar() {
      if (this.hls) { this.hls.destroy(); this.hls = null; }
      if (this.v.getAttribute('src')) { this.v.removeAttribute('src'); this.v.load(); }
    }
  }

  window.FonteDeVideo = FonteDeVideo;
})();
