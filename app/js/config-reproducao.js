/*
 * Configurações › Reprodução (#410, #411, #412): buffer, zoom do ao vivo e formato do ao vivo. Tudo guardado no aparelho
 * (cada TV tem a sua internet e a sua tela). Valores em js/regras-configuracoes.js; quem aplica é o player,
 * a partir do próximo vídeo. O Formato do ao vivo só aparece quando o provedor informa HLS e TS (#411).
 * Recebe { modal, sair }.
 */
(function () {
  var h = React.createElement;
  window.CLConfig = window.CLConfig || { titulos: {} };

  /** Um grupo de opções (radio): título, ajuda e as opções com a escolhida marcada. */
  function Grupo(p) {
    return h('div', { style: { marginTop: p.primeiro ? 0 : 24 } },
      h('h2', { className: 'h-md' }, p.titulo),
      h('p', { className: 'muted opcoes__explica' }, p.ajuda),
      h('div', { className: 'opcoes', role: 'radiogroup', 'aria-label': p.titulo, 'data-testid': p.teste },
        p.opcoes.map(function (o) {
          var on = o.id === p.atual;
          return h('button', { key: o.id, type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', 'data-id': p.teste + '-' + o.id, className: 'opcoes__item' + (on ? ' is-on' : ''), onClick: function () { p.aoEscolher(o); } },
            h('span', { className: 'opcoes__bola', 'aria-hidden': 'true' }), h('span', null, o.rotulo, o.explica && h('small', { className: 'muted', style: { display: 'block' } }, o.explica)));
        })));
  }

  function Reproducao(p) {
    var R = window.CLConfigRegras, meta = CL.meta() || {};
    var s = React.useState({ buffer: R.bufferPorId(CL.get('player.buffer', 'normal')).id, zoom: R.zoomValido(CL.get('player.zoomAoVivo', 100)), formato: R.formatoEscolhido(meta, CL.get('player.formatoAoVivo', '')), aviso: '' }), st = s[0];
    function set(x) { s[1](function (o) { return Object.assign({}, o, x); }); }
    React.useEffect(function () { var b = document.querySelector('.opcoes__item.is-on'); if (b) b.focus(); }, []);
    var formatos = R.formatosDeAoVivo(meta);
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Reprodução')),
      h(Grupo, { primeiro: true, titulo: 'Buffer', teste: 'buffer', ajuda: 'O equilíbrio entre abrir rápido e não travar. Vale para os canais e vídeos em HLS, a partir do próximo vídeo.', atual: st.buffer,
        opcoes: R.BUFFERS, aoEscolher: function (b) { CL.set('player.buffer', b.id); set({ buffer: b.id, aviso: 'Guardado: buffer ' + b.rotulo + '. Vale a partir do próximo vídeo.' }); } }),
      h(Grupo, { titulo: 'Zoom do ao vivo', teste: 'zoom', ajuda: 'Aumenta a imagem do canal em tela cheia para tirar as faixas pretas. Vale só para a TV ao Vivo.', atual: st.zoom,
        opcoes: R.ZOOMS.map(function (z) { return { id: z, rotulo: z + '%' }; }), aoEscolher: function (o) { CL.set('player.zoomAoVivo', o.id); set({ zoom: o.id, aviso: 'Guardado: zoom ' + o.id + '%. Vale a partir do próximo canal.' }); } }),
      formatos.length > 0 && h(Grupo, { titulo: 'Formato do ao vivo', teste: 'formato', ajuda: 'Como o canal chega do provedor. Se um canal não abrir, volte para HLS.', atual: st.formato,
        opcoes: formatos, aoEscolher: function (o) { CL.set('player.formatoAoVivo', o.id); set({ formato: o.id, aviso: 'Guardado: formato ' + o.rotulo + '. Vale a partir do próximo canal.' }); } }),
      st.aviso && h('div', { className: 'msg ok', role: 'status', style: { maxWidth: 720, marginTop: 16 } }, st.aviso));
  }
  window.CLConfig.reproducao = Reproducao; window.CLConfig.titulos.reproducao = 'Reprodução';
})();
