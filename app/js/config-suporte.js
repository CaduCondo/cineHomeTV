/*
 * Configurações › Sobre e suporte (#414): versão, código do aparelho e dados do último vídeo para mandar ao suporte.
 * O texto vem de CLConfigRegras.textoDeSuporte e NUNCA leva o endereço do vídeo nem usuário/senha da lista.
 * O código do aparelho é gerado e guardado no aparelho (o navegador não deixa ler o MAC). Recebe { modal, sair }.
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  function dados() { return { versao: CL.VERSION, aparelho: CL.deviceCode(), navegador: navigator.userAgent, video: CL.ultimoVideo() }; }

  function Suporte(p) {
    var s = React.useState(''), aviso = s[0], setAviso = s[1];
    var d = dados(), v = d.video;
    var texto = window.CLConfigRegras.textoDeSuporte(d);
    function copiar() {
      var ok = function () { setAviso('Copiado. Cole na conversa com o suporte.'); };
      var falhou = function () { setAviso('Não consegui copiar. Selecione o texto abaixo e copie.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, falhou); else falhou();
    }
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Sobre e suporte')),
      h('div', { className: 'result', style: { maxWidth: 620 } },
        h('div', null, h('div', { className: 'lbl' }, 'VERSÃO DO APP'), h('div', { className: 'big', 'data-testid': 'suporte-versao' }, d.versao)),
        h('div', null, h('div', { className: 'lbl' }, 'CÓDIGO DESTE APARELHO'), h('div', { className: 'big', 'data-testid': 'suporte-aparelho' }, d.aparelho)),
        h('div', null, h('div', { className: 'lbl' }, 'ÚLTIMO VÍDEO'),
          v ? h('div', { 'data-testid': 'suporte-video' }, v.nome + ' · ' + (v.tipo === 'live' ? 'Ao vivo' : v.tipo === 'series' ? 'Série' : 'Filme') + (v.resolucao ? ' · ' + v.resolucao : '') + ' · travamentos: ' + (v.travamentos || 0))
            : h('div', { className: 'muted', 'data-testid': 'suporte-video' }, 'Nenhum vídeo visto neste aparelho ainda.')),
        h('pre', { className: 'muted', 'data-testid': 'suporte-texto', style: { whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 13, margin: 0 } }, texto),
        aviso && h('div', { className: 'msg', role: 'status' }, aviso),
        h('div', { className: 'btns' }, h(C.ActionButton, { variant: 'primary', icon: 'check', onClick: copiar }, 'Copiar dados'))));
  }
  window.CLConfig.suporte = Suporte; window.CLConfig.titulos.suporte = 'Sobre e suporte';
})();
