// A versão do sistema aparece em 3 lugares; este teste impede que fiquem diferentes (issue #61).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..', '..');

test('package.json, version.json e js/app.js têm a mesma versão', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8')).version;
  const ver = JSON.parse(fs.readFileSync(path.join(raiz, 'app', 'version.json'), 'utf8')).versao;
  const app = /CL\.VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(raiz, 'app', 'js', 'app.js'), 'utf8'));
  assert.ok(app, 'CL.VERSION não encontrado em js/app.js');
  assert.equal(ver, pkg);
  assert.equal(app[1], pkg);
});
