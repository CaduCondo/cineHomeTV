/*
 * Configurações › Reprodução (#410): tamanho do buffer (Mínimo, Normal, Alto). Guardado no aparelho (cada TV tem a sua internet).
 * Valores em js/regras-configuracoes.js; quem aplica é js/fonte-video.js, a partir do próximo vídeo HLS.
 * Recebe { modal, sair }.
 */
(function () {
  var h = React.createElement;
  window.CLConfig = window.CLConfig || { titulos: {} };
  function Reproducao(p) {
    var R = window.CLConfigRegras;
    var s = React.useState(R.bufferPorId(CL.get('player.buffer', 'normal')).id), atual = s[0], setAtual = s[1];
    var m = React.useState(''), aviso = m[0], setAviso = m[1];
    function escolher(b) { CL.set('player.buffer', b.id); setAtual(b.id); setAviso('Guardado: buffer ' + b.rotulo + '. Vale a partir do próximo vídeo.'); }
    React.useEffect(function () { var b = document.querySelector('.opcoes__item.is-on'); if (b) b.focus(); }, []);
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Reprodução')),
      h('h2', { className: 'h-md' }, 'Buffer'),
      h('p', { className: 'muted opcoes__explica' }, 'O equilíbrio entre abrir rápido e não travar. Vale para os canais e vídeos em HLS, a partir do próximo vídeo.'),
      h('div', { className: 'opcoes', role: 'radiogroup', 'aria-label': 'Buffer', 'data-testid': 'buffer' },
        R.BUFFERS.map(function (b) {
          var on = b.id === atual;
          return h('button', { key: b.id, type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', 'data-id': 'buffer-' + b.id, className: 'opcoes__item' + (on ? ' is-on' : ''), onClick: function () { escolher(b); } },
            h('span', { className: 'opcoes__bola', 'aria-hidden': 'true' }), h('span', null, b.rotulo, h('small', { className: 'muted', style: { display: 'block' } }, b.explica)));
        })),
      aviso && h('div', { className: 'msg ok', role: 'status', style: { maxWidth: 720 } }, aviso));
  }
  window.CLConfig.reproducao = Reproducao; window.CLConfig.titulos.reproducao = 'Reprodução';
})();
