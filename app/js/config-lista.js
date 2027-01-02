/*
 * Configurações › Lista (#409): só para o ADMINISTRADOR (regra da #359). Resumo da lista publicada (vencimento, última
 * atualização, quantos canais/filmes/séries) e as ações Atualizar lista e Trocar lista.
 * Nunca mostra usuário, senha nem servidor da lista. Quem não é administrador não vê o botão em Configurações
 * e, se abrir a tela direto, vê só um aviso. Recebe { modal, sair }.
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  function Lista(p) {
    var s = React.useState({ busy: false, msg: '', err: '', n: 0 }), st = s[0];
    function patch(x) { s[1](function (o) { return Object.assign({}, o, x); }); }
    if (!CL.podeConfigurarLista()) return h('div', { className: 'msg', role: 'status', 'data-testid': 'lista-so-admin' }, 'Para ter a sua lista, ative um plano.');
    var m = CL.meta() || {}, c = m.counts || {};
    function atualizar() {
      if (st.busy) return;
      patch({ busy: true, err: '', msg: 'Atualizando…' });
      CL.reload(function (t) { patch({ msg: t }); })
        .then(function () { patch({ busy: false, msg: 'Lista atualizada.', n: st.n + 1 }); })
        .catch(function (e) { patch({ busy: false, msg: '', err: CL.netError(e) }); });
    }
    var linhas = [
      ['Tipo', m.kind === 'xtream' ? 'Usuário e senha (Xtream)' : m.kind === 'm3u' ? 'Lista M3U' : 'Demonstração'],
      m.status && ['Situação', m.status],
      m.exp && ['Vencimento', CL.fmtDate(m.exp)],
      m.updated && ['Atualizada em', new Date(m.updated).toLocaleString('pt-BR')],
      ['Conteúdo', CL.num(c.live) + ' canais · ' + CL.num(c.movie) + ' filmes · ' + CL.num(c.series) + ' séries']
    ].filter(Boolean);
    return h('div', null,
      p.modal ? null : h('div', { className: 'topbar' }, h('h1', { className: 'h-title' }, 'Lista')),
      h('div', { className: 'result', style: { maxWidth: 620 }, 'data-testid': 'lista-resumo' },
        linhas.map(function (r) { return h('div', { key: r[0] }, h('div', { className: 'lbl' }, r[0].toUpperCase()), h('div', { style: { font: '500 18px/24px var(--font-sans)' } }, r[1])); }),
        st.err && h('div', { className: 'msg err', role: 'alert' }, st.err),
        st.msg && !st.err && h('div', { className: 'msg', role: 'status' }, st.msg),
        h('div', { className: 'btns' },
          h(C.ActionButton, { variant: 'primary', icon: 'refresh', onClick: atualizar }, st.busy ? 'Atualizando…' : 'Atualizar lista'),
          h(C.ActionButton, { icon: 'plus', onClick: function () { location.href = 'lista.html?trocar=1'; } }, 'Trocar lista'))));
  }
  window.CLConfig.lista = Lista; window.CLConfig.titulos.lista = 'Lista';
})();
