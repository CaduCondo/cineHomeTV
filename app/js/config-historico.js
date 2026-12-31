/*
 * Configurações › Perfil e histórico (#413): limpar o Continuar assistindo e o último canal do perfil.
 * Regra do que apaga: js/regras-configuracoes.js. Minha Lista, notas e agenda NUNCA são apagadas.
 * Confirmação na própria tela (nada de confirm nativo, #285). Recebe { modal, sair }.
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  function Historico(p) {
    var s = React.useState('ask'), fase = s[0], setFase = s[1]; // ask → confirmando → feito
    var perfil = CL.profile();
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Perfil e histórico')),
      h('div', { className: 'result', style: { maxWidth: 560 } },
        h('p', null, 'Perfil atual: ', h('b', null, perfil ? perfil.name : 'nenhum')),
        h('p', { className: 'muted' }, 'Limpar apaga o "Continuar assistindo" (e a barrinha de quanto você já viu) e o último canal visto. Minha Lista e suas notas continuam como estão.'),
        fase === 'feito' && h('div', { className: 'msg ok', role: 'status', 'data-testid': 'historico-limpo' }, 'Histórico limpo.'),
        fase === 'confirmando' && h('div', { className: 'msg', role: 'alert', 'data-testid': 'historico-confirma' }, 'Apagar o histórico deste perfil? Não dá para desfazer.'),
        h('div', { className: 'btns' },
          fase !== 'confirmando' && h(C.ActionButton, { variant: 'primary', icon: 'refresh', onClick: function () { setFase('confirmando'); } }, 'Limpar histórico'),
          fase === 'confirmando' && h(C.ActionButton, { variant: 'primary', icon: 'check', onClick: function () { CL.limparHistorico(); setFase('feito'); } }, 'Sim, apagar'),
          fase === 'confirmando' && h(C.ActionButton, { variant: 'secondary', onClick: function () { setFase('ask'); } }, 'Cancelar'),
          h(C.ActionButton, { variant: 'secondary', icon: 'user', onClick: function () { location.href = 'perfis.html'; } }, 'Trocar de perfil'))));
  }
  window.CLConfig.historico = Historico; window.CLConfig.titulos.historico = 'Perfil e histórico';
})();
