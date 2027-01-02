// Testes (escritos ANTES do código) dos tipos de usuário e do cadastro feito pelo próprio usuário (issue #359 e cadastro com WhatsApp).
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

const AGORA = new Date('2027-01-10T12:00:00Z');
const ativo = [{ plano: 'mensal', telas: 1, inicio: new Date('2027-01-01T00:00:00Z'), fim: new Date('2027-02-01T00:00:00Z') }];
const vencido = [{ plano: 'mensal', telas: 1, inicio: new Date('2026-11-01T00:00:00Z'), fim: new Date('2026-12-01T00:00:00Z') }];

test('Dado o administrador, então o tipo é admin (mesmo sem períodos)', () => {
  assert.equal(R.tipoDoUsuario('admin', [], AGORA), 'admin');
});
test('Dado um cliente com plano ativo, então o tipo é com_plano', () => {
  assert.equal(R.tipoDoUsuario('cliente', ativo, AGORA), 'com_plano');
});
test('Dado um cliente que acabou de se cadastrar (sem períodos), então o tipo é sem_plano', () => {
  assert.equal(R.tipoDoUsuario('cliente', [], AGORA), 'sem_plano');
});
test('Dado um cliente com plano vencido, então vira sem_plano (decisão do CaDu, 30/dez/2026)', () => {
  assert.equal(R.tipoDoUsuario('cliente', vencido, AGORA), 'sem_plano');
});
test('Só admin e com_plano veem a lista importada; sem_plano vê apenas o conteúdo grátis', () => {
  assert.equal(R.veListaImportada('admin'), true);
  assert.equal(R.veListaImportada('com_plano'), true);
  assert.equal(R.veListaImportada('sem_plano'), false);
  assert.equal(R.veListaImportada('qualquer-coisa'), false, 'na dúvida, não mostra');
});
test('Só o admin mexe na configuração da lista', () => {
  assert.equal(R.podeConfigurarLista('admin'), true);
  assert.equal(R.podeConfigurarLista('com_plano'), false);
  assert.equal(R.podeConfigurarLista('sem_plano'), false);
});

test('Cadastro: WhatsApp obrigatório com 13 números', () => {
  const ok = R.validarCadastro({ usuario: '5511999998888', senha: 'Abc@1234', confirmar: 'Abc@1234', email: 'a@b.com' });
  assert.equal(ok.ok, true);
  const sem = R.validarCadastro({ usuario: '', senha: 'Abc@1234', confirmar: 'Abc@1234', email: 'a@b.com' });
  assert.equal(sem.ok, false);
  assert.equal(sem.campo, 'usuario');
  assert.equal(R.validarCadastro({ usuario: '11999998888', senha: 'Abc@1234', confirmar: 'Abc@1234', email: 'a@b.com' }).campo, 'usuario');
});
test('Cadastro: senha segue a regra do login e precisa ser repetida igual', () => {
  const fraca = R.validarCadastro({ usuario: '5511999998888', senha: 'abc', confirmar: 'abc', email: 'a@b.com' });
  assert.deepEqual([fraca.ok, fraca.campo], [false, 'senha']);
  const diferente = R.validarCadastro({ usuario: '5511999998888', senha: 'Abc@1234', confirmar: 'Abc@12345', email: 'a@b.com' });
  assert.deepEqual([diferente.ok, diferente.campo], [false, 'confirmar']);
});
test('Cadastro: e-mail é obrigatório (recebe o código que confirma) e precisa ser válido', () => {
  const base = { usuario: '5511999998888', senha: 'Abc@1234', confirmar: 'Abc@1234' };
  assert.deepEqual([R.validarCadastro(Object.assign({ email: '' }, base)).ok, R.validarCadastro(Object.assign({ email: '' }, base)).campo], [false, 'email']);
  assert.equal(R.validarCadastro(Object.assign({ email: 'a@b.com' }, base)).ok, true);
  assert.deepEqual([R.validarCadastro(Object.assign({ email: 'xis' }, base)).ok, R.validarCadastro(Object.assign({ email: 'xis' }, base)).campo], [false, 'email']);
});
test('Cadastro: o WhatsApp colado com símbolos vira só números (sem o 55, o app coloca)', () => {
  assert.equal(R.limparTelefone('(11) 99999-8888'), '5511999998888');
});
