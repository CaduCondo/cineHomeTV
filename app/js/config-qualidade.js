/*
 * Configurações › Qualidade da imagem (issue #119): a lista de opções vem de js/regras-assistir.js.
 * Por usuário. Automática começa na melhor que a internet aguenta e desce sozinha se travar; uma fixa fica nela.
 * Componente reutilizável: abre dentro da modal de Configurações (CL.modal, issues #293+) e também na página própria.
 * Recebe { modal, sair }: em modal o título fica no cabeçalho da caixa; sair() fecha a caixa (ou volta para Configurações na página).
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  var A = window.CLAssistir;
  var TELAS = {
    qualidade: {
      titulo: 'Qualidade da imagem', opcoes: A.OPCOES_QUALIDADE,
      ler: function () { return CL.qualidadePreferida(); }, gravar: function (v) { CL.prefSet('qualidade', v); },
      explica: 'Vale para a TV ao Vivo e para os filmes que a lista tem em mais de uma versão (4K, Full HD, HD, SD). ' +
        'Na Automática o vídeo começa na melhor qualidade que a sua internet aguenta e, se travar, passa sozinho para uma mais leve. ' +
        'Dentro do player dá para trocar só para o vídeo que está passando.'
    }
  };
  var TELA = TELAS.qualidade;
  /* Filmes e séries que a lista tem dublado E legendado: por qual começam (#372). Dentro do player dá para trocar. */
  var IDIOMA = {
    titulo: 'Filmes e séries começam em', opcoes: [{ id: 'dublado', rotulo: 'Dublado' }, { id: 'legendado', rotulo: 'Legendado' }],
    ler: function () { return CL.prefGet('idiomaInicial', 'dublado'); }, gravar: function (v) { CL.prefSet('idiomaInicial', v); }
  };
  
  function Qualidade(p) {
    var s = React.useState(TELA.ler()), atual = s[0], setAtual = s[1];
    var m = React.useState(''), aviso = m[0], setAviso = m[1];
    function escolher(op) { TELA.gravar(op.id); setAtual(op.id); setAviso('Guardado: ' + op.rotulo + '.'); }
    var detectado = '';
    var si = React.useState(IDIOMA.ler()), idioma = si[0], setIdioma = si[1];
    function escolherIdioma(op) { IDIOMA.gravar(op.id); setIdioma(op.id); setAviso('Guardado: começar ' + op.rotulo.toLowerCase() + '.'); }
    // foco na opção marcada, para o controle remoto já poder dar OK/mudar
    React.useEffect(function () { var b = document.querySelector('.opcoes__item.is-on') || document.querySelector('.opcoes__item'); if (b) b.focus(); }, []);
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, TELA.titulo),
        h('div', { className: 'btns' }, h(C.ActionButton, { icon: 'back', onClick: p.sair }, 'Configurações'))),
      h('div', { className: 'opcoes', role: 'radiogroup', 'aria-label': TELA.titulo },
        TELA.opcoes.map(function (op) {
          var on = op.id === atual;
          return h('button', { key: op.id, type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', 'data-id': op.id, className: 'opcoes__item' + (on ? ' is-on' : ''), onClick: function () { escolher(op); } },
            h('span', { className: 'opcoes__bola', 'aria-hidden': 'true' }), h('span', null, op.rotulo));
        })),
      aviso && h('div', { className: 'msg ok', role: 'status', style: { maxWidth: 720 } }, aviso),
      h('p', { className: 'muted opcoes__explica' }, TELA.explica, detectado ? ' ' + detectado : ''),
      h('h2', { className: 'h-md', style: { marginTop: 24 } }, IDIOMA.titulo),
      h('div', { className: 'opcoes', role: 'radiogroup', 'aria-label': IDIOMA.titulo, 'data-testid': 'idioma-inicial' },
        IDIOMA.opcoes.map(function (op) {
          var on = op.id === idioma;
          return h('button', { key: op.id, type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', 'data-id': 'idioma-' + op.id, className: 'opcoes__item' + (on ? ' is-on' : ''), onClick: function () { escolherIdioma(op); } },
            h('span', { className: 'opcoes__bola', 'aria-hidden': 'true' }), h('span', null, op.rotulo));
        })),
      h('p', { className: 'muted opcoes__explica' }, 'Vale para os filmes e séries que a lista tem nas duas versões. Dentro do player dá para trocar só para o vídeo que está passando.'));
  }
  window.CLConfig.qualidade = Qualidade; window.CLConfig.titulos.qualidade = 'Qualidade da imagem';
})();
