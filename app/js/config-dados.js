/*
 * Configurações › Dados deste aparelho (#350, #351): exportar e importar o backup dos dados pessoais (arquivo .json)
 * e pedir ao navegador para não apagar os dados sozinho. Regras puras em js/dados-locais.js.
 * Componente reutilizável: abre dentro da modal de Configurações (CL.modal) e também na página própria.
 * Recebe { modal, sair }.
 */
(function () {
  var h = React.createElement, C = window.CinemaLivre;
  window.CLConfig = window.CLConfig || { titulos: {} };

  function Dados() {
    var s = React.useState({ msg: '', erro: '' }), st = s[0];
    function set(p) { s[1](function (o) { return Object.assign({ msg: '', erro: '' }, p); }); }
    function exportar() {
      var b = window.CLDadosLocais.exportar(window.localStorage, CL.usuario());
      var blob = new Blob([JSON.stringify(b)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = window.CLDadosLocais.nomeDoArquivo(); a.id = 'baixar-backup';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      set({ msg: 'Backup baixado. Guarde o arquivo em lugar seguro.' });
    }
    function importar(e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var res = window.CLDadosLocais.importar(window.localStorage, CL.usuario(), String(r.result || ''));
        if (!res.ok) return set({ erro: res.erro });
        set({ msg: 'Dados restaurados neste aparelho. Abra Perfis para conferir.' });
        if (CL.aplicarNotaNasCapas) CL.aplicarNotaNasCapas();
      };
      r.onerror = function () { set({ erro: 'Não consegui ler o arquivo. Tente de novo.' }); };
      r.readAsText(f); e.target.value = '';
    }
    return h('div', { style: { maxWidth: 560 } },
      h('p', { className: 'muted' }, 'Seus perfis, minha lista, favoritos, notas e histórico ficam só neste aparelho. Baixe um backup para não perder se limpar o navegador ou trocar de aparelho.'),
      CL.dadosProtegidos === false && h('div', { className: 'msg', role: 'status', 'data-testid': 'dados-sem-protecao' }, 'Este navegador pode apagar os dados do app se faltar espaço. Baixe o backup de vez em quando.'),
      st.msg && h('div', { className: 'msg ok', role: 'status', 'data-testid': 'dados-msg' }, st.msg),
      st.erro && h('div', { className: 'msg err', role: 'alert', 'data-testid': 'dados-erro' }, st.erro),
      h('div', { className: 'btns' },
        h(C.ActionButton, { variant: 'primary', icon: 'check', id: 'exportar-dados', onClick: exportar }, 'Exportar meus dados'),
        h('label', { className: 'btn-arquivo' }, h(C.ActionButton, { variant: 'secondary', icon: 'refresh', id: 'importar-dados', onClick: function () { document.getElementById('arquivo-backup').click(); } }, 'Importar backup'),
          h('input', { type: 'file', id: 'arquivo-backup', accept: '.json,application/json', style: { display: 'none' }, onChange: importar }))));
  }
  window.CLConfig.dados = Dados; window.CLConfig.titulos.dados = 'Dados deste aparelho';
})();
