// Garante que nenhuma tela use alert/confirm/prompt nativos do navegador (pedido do Cadu, 27/dez/2026, issue #285).
// Mensagens têm de passar por CL.avisar / CL.confirmar (caixa do app, com foco do controle remoto).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..', '..');
// Pastas do app e do painel; bibliotecas de terceiros (.min.js) ficam de fora.
const PASTAS = ['app', 'admin'];
const PADRAO = /(^|[^\w.$])(?:window\.)?(alert|confirm|prompt)\s*\(/;

function arquivos(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'assets' ? [] : arquivos(p);
    return /\.(js|html)$/.test(e.name) && !/\.min\.js$/.test(e.name) ? [p] : [];
  });
}

test('nenhuma tela ou script usa alert/confirm/prompt nativos', () => {
  const achados = [];
  for (const pasta of PASTAS) for (const f of arquivos(path.join(RAIZ, pasta))) {
    fs.readFileSync(f, 'utf8').split('\n').forEach((linha, i) => {
      const m = PADRAO.exec(linha.replace(/\/\/.*$/, ''));
      if (m) achados.push(`${path.relative(RAIZ, f)}:${i + 1} usa ${m[2]}()`);
    });
  }
  assert.deepEqual(achados, [], 'Use CL.avisar / CL.confirmar:\n' + achados.join('\n'));
});

test('a caixa do app existe e as mensagens estão centralizadas em CLRules.MENSAGENS', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'app/js/app.js'), 'utf8');
  assert.match(app, /CL\.avisar\s*=/);
  assert.match(app, /CL\.confirmar\s*=/);
  const R = require('../../app/js/rules.js');
  assert.ok(R.MENSAGENS.canalExemplo && R.MENSAGENS.apagarLista);
});
