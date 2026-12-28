/* Configurações em modal (issues #293-#299): cada botão abre uma caixa; as telas continuam existindo como página própria. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const app = (f) => fs.readFileSync(path.join(__dirname, '..', '..', 'app', f), 'utf8');

const TELAS = { qualidade: 'preferencia.html', apresentacao: 'apresentacao-dados.html', categorias: 'exibir-categorias.html', senha: 'senha-bloqueio.html', versao: 'versao.html' };

test('Configurações abre cada tela numa modal e não navega mais para elas', () => {
  const html = app('configuracoes.html');
  for (const [nome, pagina] of Object.entries(TELAS)) {
    assert.ok(html.includes("abrir('" + nome + "')"), 'falta abrir a modal de ' + nome);
    assert.ok(html.includes('js/config-' + nome + '.js'), 'falta carregar config-' + nome + '.js');
    assert.ok(!html.includes("location.href = '" + pagina), 'ainda navega para ' + pagina);
  }
  assert.ok(!html.includes('embreve.html'), 'Linguagem e Mensagens devem abrir modal "em breve"');
});

test('cada tela de Configurações é um componente reutilizável e a página própria usa o mesmo', () => {
  for (const [nome, pagina] of Object.entries(TELAS)) {
    const js = app('js/config-' + nome + '.js');
    assert.ok(js.includes('window.CLConfig.' + nome + ' ='), nome + ' não se registra em CLConfig');
    assert.ok(js.includes('window.CLConfig.titulos.' + nome), nome + ' sem título para a modal');
    assert.ok(js.includes('p.modal'), nome + ' não diferencia modal de página');
    const pag = app(pagina);
    assert.ok(pag.includes('js/config-' + nome + '.js') && pag.includes('window.CLConfig.' + nome), pagina + ' não usa o componente');
  }
});

test('a modal fecha com Esc/Voltar, prende o foco e devolve o foco', () => {
  const js = app('js/app.js');
  assert.ok(js.includes('CL.modal = function'));
  assert.ok(/Escape[\s\S]{0,200}fechar\(\)/.test(js), 'Esc tem de fechar a modal');
  assert.ok(js.includes('el.inert = true') && js.includes("closest('[inert]')"), 'o fundo tem de ficar inerte e fora das setas');
  assert.ok(js.includes('anterior.focus()'), 'o foco tem de voltar ao botão que abriu');
});
