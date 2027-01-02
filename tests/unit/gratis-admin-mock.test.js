// Modo de teste do conteúdo grátis do administrador: espelha lib/gratisAdmin.js (só admin grava, licença e prova, recusa provedor).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const src = fs.readFileSync(__dirname + '/../../app/js/auth.js', 'utf8');
test('auth.js do modo de teste expõe gratisListar/gratisSalvar/gratisApagar', () => {
  for (const m of ['gratisListar', 'gratisSalvar', 'gratisApagar']) assert.match(src, new RegExp('ServicoAuth\\.prototype\\.' + m + ' '));
  assert.match(src, /validarFonte/);
});
