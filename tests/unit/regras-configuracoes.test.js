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

test('Zoom do ao vivo (#412): 100% não muda nada, 120% amplia e valor estranho vira 100%', () => {
  assert.equal(R.cssDoZoom(100), ''); assert.equal(R.cssDoZoom(120), 'scale(1.2)');
  assert.equal(R.cssDoZoom(999), ''); assert.equal(R.zoomValido('abc'), 100);
});
test('Formato do ao vivo (#411): só aparece quando o provedor informa HLS e TS', () => {
  assert.equal(R.formatosDeAoVivo({ formatos: ['m3u8', 'ts'] }).length, 2);
  assert.equal(R.formatosDeAoVivo({ formatos: ['ts'] }).length, 0);
  assert.equal(R.formatosDeAoVivo({ formatos: ['m3u8'] }).length, 0);
  assert.equal(R.formatosDeAoVivo({}).length, 0); assert.equal(R.formatosDeAoVivo(null).length, 0);
});
test('Formato escolhido: usa a preferência se for válida; senão o formato que o app já usava', () => {
  const meta = { formatos: ['M3U8', 'TS'], liveExt: 'm3u8' };
  assert.equal(R.formatoEscolhido(meta, 'ts'), 'ts');
  assert.equal(R.formatoEscolhido(meta, 'mkv'), 'm3u8');
  assert.equal(R.formatoEscolhido({ formatos: ['ts'], liveExt: 'ts' }, 'm3u8'), 'ts'); // provedor só tem TS: ignora a preferência
  assert.equal(R.formatoEscolhido(null, 'ts'), 'm3u8');
});
test('Diagnóstico (#415): mostra só o medido e nunca endereço', () => {
  const l = R.linhasDeDiagnostico({ resolucao: '1920x1080', bufferS: 23.44, travamentos: 2, kbps: 4500, formato: 'm3u8' });
  assert.deepEqual(l, ['Resolução: 1920x1080', 'Buffer à frente: 23,4 s', 'Travamentos: 2', 'Internet medida: 4,5 Mbps', 'Formato: M3U8']);
  assert.match(R.linhasDeDiagnostico({}).join(' '), /ainda não medida/);
  assert.doesNotMatch(l.join(' '), /http/);
});
