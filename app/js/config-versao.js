/*
 * Configurações › Versão do sistema: mostra a versão, verifica se há mais nova, atualiza e permite atualizar sozinho.
 * Componente reutilizável: abre dentro da modal de Configurações (CL.modal, issues #293+) e também na página própria.
 * Recebe { modal, sair }: em modal o título fica no cabeçalho da caixa; sair() fecha a caixa (ou volta para Configurações na página).
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  function Versao(p) {
    var s = React.useState({ res: null, erro: '', busy: false, auto: !!CL.prefGet('autoupdate', false) }), st = s[0];
    function set(p) { s[1](function (o) { return Object.assign({}, o, p); }); }
    function verificar() {
      set({ busy: true, erro: '', res: null });
      CL.checarVersao().then(function (r) { set({ busy: false, res: r }); }).catch(function () { set({ busy: false, erro: 'Não consegui verificar agora. Confira a internet e tente de novo.' }); });
    }
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Versão do sistema')),
      h('div', { className: 'result', style: { maxWidth: 560 } },
        h('div', null, h('div', { className: 'lbl' }, 'VERSÃO INSTALADA'), h('div', { className: 'big', id: 'versao-atual' }, CL.VERSION)),
        st.res && !st.res.nova && h('div', { className: 'msg ok', role: 'status' }, 'Você está na versão mais recente (' + st.res.atual + ').'),
        st.res && st.res.nova && h('div', { className: 'msg', role: 'status' }, 'Nova versão disponível: ' + st.res.remota + '.', st.res.notas.length > 0 && h('ul', { style: { margin: '8px 0 0', paddingLeft: 20 } }, st.res.notas.map(function (n, i) { return h('li', { key: i }, n); }))),
        st.erro && h('div', { className: 'msg err', role: 'alert' }, st.erro),
        h('div', { className: 'btns' },
          h(C.ActionButton, { variant: st.res && st.res.nova ? 'secondary' : 'primary', icon: 'refresh', onClick: verificar }, st.busy ? 'Verificando…' : 'Verificar versão'),
          st.res && st.res.nova && h(C.ActionButton, { variant: 'primary', icon: 'check', onClick: function () { CL.atualizarAgora(); } }, 'Atualizar')),
        h('p', { className: 'muted', id: 'creditos-tmdb', style: { fontSize: 13 } }, 'Dados e imagens de filmes e séries: TMDB. Este produto usa a API do TMDB, mas não é endossado nem certificado por ele.'),
        h('label', { className: 'choice', style: { flexDirection: 'row', alignItems: 'center', gap: 12, cursor: 'pointer' } },
          h('input', { type: 'checkbox', id: 'auto', checked: st.auto, style: { width: 24, height: 24 }, onChange: function (e) { CL.prefSet('autoupdate', e.target.checked); set({ auto: e.target.checked }); } }),
          h('span', null, h('b', { style: { display: 'block' } }, 'Atualizar automaticamente'), h('span', null, 'O app confere a versão de tempos em tempos e atualiza sozinho.')))));
  }
  window.CLConfig.versao = Versao; window.CLConfig.titulos.versao = 'Versão do sistema';
})();
