const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../app/js/firebase-config.js');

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

test('Dado o site publicado, quando alguém pede o modo de teste, então continua no login de verdade (Firebase)', () => {
  assert.equal(F.modoLogin('caducondo.github.io', 'teste'), 'firebase');
  assert.equal(F.modoLogin('cinehometv.vercel.app', 'teste'), 'firebase');
});

test('Dado o computador local, quando pede o modo de teste, então usa as contas de exemplo; sem pedir, usa o Firebase', () => {
  assert.equal(F.modoLogin('localhost', 'teste'), 'teste');
  assert.equal(F.modoLogin('127.0.0.1', 'teste'), 'teste');
  assert.equal(F.modoLogin('localhost', null), 'firebase');
  assert.equal(F.modoLogin('localhost', 'qualquer'), 'firebase');
});

test('Dado o computador local, quando pede ?ambiente=prod, então usa o banco de produção; no site publicado o pedido é ignorado', () => {
  assert.equal(F.ambienteDoHost('localhost', 'prod'), 'prod');
  assert.equal(F.ambienteDoHost('localhost', 'dev'), 'dev');
  assert.equal(F.ambienteDoHost('localhost', 'qualquer'), 'dev');
  assert.equal(F.ambienteDoHost('cinehometv.vercel.app', 'prod'), 'dev');
  assert.equal(F.atual('localhost', 'prod').projectId, 'cinehometv-prod');
});
