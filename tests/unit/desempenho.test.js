// Testes do desempenho do sistema (pedido do CaDu, 01/jan/2027). Regras em linguagem simples:
// docs/REGRAS_DE_NEGOCIO.md, seção "Desempenho do sistema".
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../../app/js/desempenho.js');
const M = require('../../tools/desempenho/medir.js');
const { juntar } = require('../../tools/desempenho/anteriores.js');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tela = (p95, kb) => ({ telas: [{ id: 'home', nome: 'Home', p95, kb }], carga: [{ usuarios: 25, p95: 800, erros: 0 }] });

test('Dado tempo dentro do limite e igual ao de antes, Então é bom', () => {
  const r = D.avaliar(tela(100, 200), [tela(100, 200), tela(110, 200)]);
  assert.equal(r.status, 'bom');
});

test('Dado tempo acima do limite fixo, Então é ruim', () => {
  const r = D.avaliar(tela(500, 200), []);
  assert.equal(r.status, 'ruim');
  assert.match(r.itens.find((i) => i.id === 'tempo-home').motivo, /limite/);
});

test('Dado tempo 60% pior que o de antes (e ainda dentro do limite), Então pede atenção', () => {
  const r = D.avaliar(tela(160, 200), [tela(100, 200)]);
  assert.equal(r.status, 'atencao');
  assert.match(r.itens.find((i) => i.id === 'tempo-home').motivo, /60% pior/);
});

test('Dado tempo que mais que dobrou, Então é ruim mesmo dentro do limite', () => {
  const r = D.avaliar(tela(250, 200), [tela(100, 200)]);
  assert.equal(r.itens.find((i) => i.id === 'tempo-home').status, 'ruim');
});

test('Dado piora pequena em números (ruído do CI), Então não alarma', () => {
  // 10 ms -> 20 ms dobrou, mas são só 10 ms: é oscilação da máquina, não piora de verdade
  assert.equal(D.avaliar(tela(20, 200), [tela(10, 200)]).status, 'bom');
});

test('Dado peso da tela crescendo 30%, Então pede atenção', () => {
  const r = D.avaliar(tela(100, 300), [tela(100, 200)]);
  assert.equal(r.itens.find((i) => i.id === 'peso-home').status, 'atencao');
});

test('Dado perto do limite (80% ou mais), Então pede atenção mesmo sem histórico', () => {
  assert.equal(D.avaliar(tela(330, 200), []).itens.find((i) => i.id === 'tempo-home').status, 'atencao');
});

test('Dado qualquer erro numa carga, Então é ruim', () => {
  const r = D.avaliar({ telas: [], carga: [{ usuarios: 10, p95: 100, erros: 2 }] }, []);
  assert.equal(r.status, 'ruim');
});

test('Dado o teste de 100 usuários, Então usa o limite de estresse (mais folgado que o de 25)', () => {
  const r = D.avaliar({ telas: [], carga: [{ usuarios: 100, p95: 6000, erros: 0 }] }, []);
  assert.equal(r.itens.find((i) => i.id === 'carga-100').limite, D.ORCAMENTO.estresseP95Ms);
  assert.equal(r.itens.find((i) => i.id === 'carga-100').status, 'bom');
});

test('Dado o histórico, Então compara com a MEDIANA (uma rodada estranha não decide sozinha)', () => {
  const r = D.avaliar(tela(110, 200), [tela(100, 200), tela(102, 200), tela(900, 200)]);
  assert.equal(r.itens.find((i) => i.id === 'tempo-home').antes, 102);
  assert.equal(r.status, 'bom');
});

test('Dado medição sem nada, Então o resumo diz que não há medidas (nunca "bom")', () => {
  assert.match(D.avaliar({ telas: [], carga: [] }, []).resumo, /Sem medidas/);
});

test('percentil e mediana', () => {
  assert.equal(D.percentil([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.95), 10);
  assert.equal(D.percentil([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.5), 5);
  assert.equal(D.mediana([3, 1, 2]), 2);
  assert.equal(D.mediana([]), null);
});

const rodada = (over) => Object.assign({ passou: true, duracao_total: 600, total: 400, aprovados: 400, desempenho: { status: 'bom', resumo: 'ok' } }, over);

test('Painel: rodada que falhou vira alerta ruim', () => {
  const p = D.painel({ ambientes: { DEV: [rodada({ passou: false })], PROD: [] } });
  assert.equal(p.geral, 'ruim');
  assert.match(p.alertas[0].texto, /DEV.*FALHOU/);
});

test('Painel: desempenho em atenção vira alerta com o resumo', () => {
  const p = D.painel({ ambientes: { DEV: [rodada({ desempenho: { status: 'atencao', resumo: '2 pedindo atenção.' } })], PROD: [] } });
  assert.equal(p.geral, 'atencao');
  assert.match(p.alertas[0].texto, /2 pedindo atenção/);
});

test('Painel: CI 30% mais lento (e mais de 2 minutos) vira atenção', () => {
  const p = D.painel({ ambientes: { DEV: [rodada({ duracao_total: 600 }), rodada({ duracao_total: 900 })], PROD: [] } });
  assert.match(p.alertas[0].texto, /50% mais lento/);
});

test('Painel: tudo bom não tem alerta; sem dados é "vazio"', () => {
  assert.equal(D.painel({ ambientes: { DEV: [rodada()], PROD: [rodada()] } }).alertas.length, 0);
  assert.equal(D.painel({}).vazio, true);
});

test('Carga nunca roda fora da própria máquina', () => {
  const realExit = process.exit; const realErr = console.error; let codigo = null;
  process.exit = (c) => { codigo = c; throw new Error('exit'); }; console.error = () => {};
  try { assert.throws(() => M.conferirEndereco('https://cinehometv.vercel.app')); } finally { process.exit = realExit; console.error = realErr; }
  assert.equal(codigo, 2);
  assert.doesNotThrow(() => M.conferirEndereco('http://localhost:8080'));
});

test('Só os arquivos locais da tela contam (fontes e CDN de fora não)', () => {
  const html = '<link href="css/a.css"><script src="js/b.js"></script><script src="https://cdn.x/y.js"></script><link href="//fonts/z.css">';
  assert.deepEqual(M.dependencias(html, '/app/home.html'), ['/app/css/a.css', '/app/js/b.js']);
});

test('O histórico junta só as rodadas que mediram, da mais antiga à mais nova', () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'hist-'));
  fs.mkdirSync(path.join(pasta, 'DEV'));
  fs.writeFileSync(path.join(pasta, 'DEV', '2027-01-01T01.json'), JSON.stringify({ desempenho: tela(100, 200) }));
  fs.writeFileSync(path.join(pasta, 'DEV', '2027-01-01T02.json'), JSON.stringify({ desempenho: {} }));
  fs.writeFileSync(path.join(pasta, 'DEV', '2027-01-01T03.json'), JSON.stringify({ desempenho: tela(120, 200) }));
  assert.deepEqual(juntar(pasta, 'DEV').map((d) => d.telas[0].p95), [100, 120]);
  assert.deepEqual(juntar(pasta, 'PROD'), []);
});
