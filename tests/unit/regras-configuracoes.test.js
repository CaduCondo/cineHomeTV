/* Regras das novas Configurações (#408, #413, #414), escritas antes do código (TDD) em formato BDD. */
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/regras-configuracoes.js');
const agora = new Date('2026-12-31T12:00:00Z');
const em = (dias) => new Date(agora.getTime() + dias * 86400000);

test('Dado acesso que vence em 12 dias, quando calcula a validade, então está ativo, faltam 12 dias e a barra é 40%', () => {
  const v = R.validade(em(12), false, agora);
  assert.equal(v.situacao, 'ativo'); assert.equal(v.dias, 12); assert.equal(v.pct, 40);
  assert.equal(v.texto, 'Ativo · faltam 12 dias');
});
test('Dado 1 dia restante, então diz "falta 1 dia" e a barra quase vazia', () => {
  const v = R.validade(em(1), false, agora);
  assert.equal(v.texto, 'Ativo · falta 1 dia'); assert.ok(v.pct <= 5);
});
test('Dado mais de 30 dias restantes, então a barra está cheia', () => {
  assert.equal(R.validade(em(90), false, agora).pct, 100);
});
test('Dado acesso vencido, então situação vencido e sem barra', () => {
  const v = R.validade(em(-2), false, agora);
  assert.equal(v.situacao, 'vencido'); assert.equal(v.pct, 0); assert.equal(v.texto, 'Vencido');
});
test('Dado administrador (sem vencimento), então não tem contagem de dias', () => {
  const v = R.validade(null, true, agora);
  assert.equal(v.situacao, 'semvencimento'); assert.equal(v.dias, null);
});
test('Dado cliente sem nenhum plano, então "Nenhum plano ativo"', () => {
  assert.equal(R.validade(null, false, agora).situacao, 'nenhum');
});
test('Limpar histórico apaga só o continuar assistindo e o último canal do perfil, nunca Minha Lista nem notas', () => {
  const k = R.chavesDoHistorico('ab12');
  assert.deepEqual(k, ['cl.p.ab12.hist', 'cl.tv.ultimoCanal']);
  assert.ok(!k.some((c) => /fav|notas|agenda/.test(c)));
});
test('Texto de suporte nunca leva endereço do vídeo nem da lista', () => {
  const t = R.textoDeSuporte({ versao: '0.5.1', aparelho: '123456', navegador: 'Chrome', video: { nome: 'Canal http://srv.exemplo:8080/live/usuario/senha/1.ts', tipo: 'live', quando: 1767182400000, resolucao: '1920x1080', travamentos: 2 } });
  assert.doesNotMatch(t, /http|srv\.exemplo|senha\/1/);
  assert.match(t, /Código do aparelho: 123456/); assert.match(t, /Travamentos: 2/); assert.match(t, /Ao vivo/);
});
test('Sem nenhum vídeo visto, o texto diz isso', () => {
  assert.match(R.textoDeSuporte({ versao: '1', aparelho: '2', video: null }), /nenhum visto/);
});

test('Buffer (#410): Mínimo < Normal < Alto, e valor desconhecido vira Normal', () => {
  const b = (id) => R.bufferPorId(id).hls.maxBufferLength;
  assert.ok(b('minimo') < b('normal') && b('normal') < b('alto'));
  assert.equal(b('normal'), 40); // o que o app já usava
  assert.equal(R.bufferPorId('lixo').id, 'normal'); assert.equal(R.bufferPorId(undefined).id, 'normal');
});

test('Estado dos botões (#416): cada item mostra o que está valendo', () => {
  const e = R.estadoDosItens({ dados: { nota: true, data: false }, bufferRotulo: 'Alto', perfil: 'Ana', versao: '0.5.1', aparelho: '123456', validade: R.validade(em(12), false, agora) });
  assert.equal(e.apresentacao, 'Nota ligada · Data desligada');
  assert.equal(e.reproducao, 'Buffer: Alto'); assert.equal(e.historico, 'Perfil: Ana');
  assert.equal(e.suporte, 'Versão 0.5.1 · aparelho 123456'); assert.equal(e.plano, 'Ativo · faltam 12 dias');
});
test('Sem plano ou sem perfil, o estado cai no texto padrão', () => {
  const e = R.estadoDosItens({ dados: {}, versao: '1', aparelho: '2', validade: R.validade(null, false, agora) });
  assert.equal(e.plano, 'Seu plano e opções'); assert.equal(e.historico, 'Limpar o que você assistiu');
});
