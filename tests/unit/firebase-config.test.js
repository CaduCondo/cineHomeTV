const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../js/firebase-config.js');

test('o site oficial usa PROD; localhost e outros usam DEV', () => {
  assert.equal(F.ambienteDoHost('caducondo.github.io'), 'prod');
  assert.equal(F.ambienteDoHost('localhost'), 'dev');
  assert.equal(F.ambienteDoHost('preview.vercel.app'), 'dev');
});

test('cada ambiente aponta para o projeto certo e não mistura', () => {
  assert.equal(F.CONFIG.dev.projectId, 'cinehometv-dev');
  assert.equal(F.CONFIG.prod.projectId, 'cinehometv-prod');
  assert.notEqual(F.CONFIG.dev.apiKey, F.CONFIG.prod.apiKey);
});

test('nenhuma chave de serviço ou segredo vai no arquivo de configuração', () => {
  const texto = JSON.stringify(F.CONFIG);
  assert.doesNotMatch(texto, /private_key|client_secret|BEGIN PRIVATE/i);
});
