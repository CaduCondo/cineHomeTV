/*
 * Configurações › Apresentação de dados (#261): nota e data de lançamento sobre os banners, por perfil (regras em js/regras-banner.js).
 * Componente reutilizável: abre dentro da modal de Configurações (CL.modal, issues #293+) e também na página própria.
 * Recebe { modal, sair }: em modal o título fica no cabeçalho da caixa; sair() fecha a caixa (ou volta para Configurações na página).
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  var ITENS = [
    { chave: 'nota', rotulo: 'Mostrar a nota sobre os banners', ajuda: 'A nota no formato 7,20, no canto de cima à esquerda.' },
    { chave: 'data', rotulo: 'Mostrar a data de lançamento sobre os banners', ajuda: 'A data no formato DD/MM/AAAA, no canto de cima à direita.' }
  ];
  function Apresentacao(p) {
    var s = React.useState(CL.preferenciaDados()), ap = s[0], setAp = s[1];
    function mudar(chave) { var n = Object.assign({}, ap); n[chave] = !ap[chave]; CL.setPreferenciaDados(n); setAp(CL.preferenciaDados()); }
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Apresentação de dados'),
        h('div', { className: 'btns' }, h(C.ActionButton, { icon: 'back', onClick: p.sair }, 'Configurações'))),
      h('p', { className: 'muted', style: { maxWidth: 760 } }, 'Vale para os banners de Filmes, Séries e dos episódios das temporadas. Cada perfil tem a sua escolha.'),
      h('div', { className: 'opcoes' }, ITENS.map(function (i) {
        return h('label', { key: i.chave, className: 'opcoes__item' + (ap[i.chave] ? ' is-on' : ''), 'data-id': i.chave },
          h('input', { type: 'checkbox', checked: ap[i.chave], onChange: function () { mudar(i.chave); }, 'aria-label': i.rotulo }),
          h('span', null, i.rotulo, h('small', { className: 'muted', style: { display: 'block' } }, i.ajuda)));
      })));
  }
  window.CLConfig.apresentacao = Apresentacao; window.CLConfig.titulos.apresentacao = 'Apresentação de dados';
})();
