const test = require('node:test');
const assert = require('node:assert/strict');
const { diagnosticar, projetoDaChave } = require('../../lib/diagnostico');

const chave = (id) => JSON.stringify({ project_id: id, private_key: 'SEGREDO' });

test('Dado a chave do projeto dev, quando diagnostica, então mostra só o nome do projeto e nunca o segredo', () => {
  const r = diagnosticar({ VERCEL_ENV: 'production', FIREBASE_SERVICE_ACCOUNT: chave('cinehometv-dev'), TMDB_READ_TOKEN: 'x' });
  assert.equal(r.projetoDaChave, 'cinehometv-dev');
  assert.equal(r.chaveValida, true);
  assert.equal(r.tmdbConfigurado, true);
  assert.doesNotMatch(JSON.stringify(r), /SEGREDO|private_key/);
});

test('Dado o Preview com chave DEV, quando diagnostica, então usa a chave DEV', () => {
  const r = diagnosticar({ VERCEL_ENV: 'preview', FIREBASE_SERVICE_ACCOUNT: chave('cinehometv-prod'), FIREBASE_SERVICE_ACCOUNT_DEV: chave('cinehometv-dev') });
  assert.equal(r.variavelDaChave, 'FIREBASE_SERVICE_ACCOUNT_DEV');
  assert.equal(r.projetoDaChave, 'cinehometv-dev');
});

test('Dado a variável faltando ou com texto que não é JSON, quando diagnostica, então avisa sem quebrar', () => {
  assert.equal(diagnosticar({}).chaveConfigurada, false);
  const r = diagnosticar({ FIREBASE_SERVICE_ACCOUNT: 'isso não é json' });
  assert.equal(r.chaveConfigurada, true);
  assert.equal(r.chaveValida, false);
  assert.equal(projetoDaChave(''), '');
});
