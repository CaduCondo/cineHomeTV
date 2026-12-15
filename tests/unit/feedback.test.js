/**
 * Feedback por e-mail (issue #86) — escrito ANTES do código (TDD).
 * O Resend aqui é FALSO (um fetch que só anota o pedido): nenhum e-mail real sai nos testes.
 * Comando: npm run test:unit
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');
const F = require('../../lib/feedback.js');

const AGORA = new Date('2026-12-07T21:00:00Z');
const ENV = { RESEND_API_KEY: 're_teste_falsa', FEEDBACK_EMAIL_PARA: 'dono@exemplo.com' };

/** Resend falso: guarda o que recebeu e responde como o de verdade. */
function resendFalso(status, corpo) {
  const pedidos = [];
  const fetch = async (url, op) => {
    pedidos.push({ url, op, corpo: JSON.parse(op.body) });
    return { ok: status < 300, status, json: async () => corpo };
  };
  return { fetch, pedidos };
}
const enviar = (extra) => F.enviarFeedback(Object.assign({
  env: ENV, fetch: resendFalso(200, { id: 'email-1' }).fetch, limitador: new F.LimiteEmMemoria(),
  uid: 'uid-1', usuario: '111111', dados: { tipo: 'sugestao', mensagem: 'Adorei o app, coloquem legendas!' }, agora: AGORA
}, extra));

// ---------- regra pura (a mesma na tela e no servidor) ----------
test('Dado tipo e mensagem válidos, quando valido o feedback, então passa com a mensagem sem espaços nas pontas', () => {
  const v = R.validarFeedback({ tipo: 'problema', mensagem: '   O canal travou   ' });
  assert.equal(v.ok, true);
  assert.deepEqual(v.dados, { tipo: 'problema', mensagem: 'O canal travou' });
});

test('Dado mensagem vazia ou curta demais, quando valido, então recusa com aviso', () => {
  assert.equal(R.validarFeedback({ tipo: 'elogio', mensagem: '   ' }).ok, false);
  const v = R.validarFeedback({ tipo: 'elogio', mensagem: 'oi' });
  assert.equal(v.ok, false);
  assert.match(v.erro, /pelo menos 5/);
});

test('Dado mensagem maior que o limite, quando valido, então recusa', () => {
  const v = R.validarFeedback({ tipo: 'elogio', mensagem: 'a'.repeat(R.FEEDBACK_MAX + 1) });
  assert.equal(v.ok, false);
  assert.match(v.erro, /2000/);
});

test('Dado um tipo que não existe, quando valido, então recusa', () => {
  assert.equal(R.validarFeedback({ tipo: 'spam', mensagem: 'mensagem qualquer' }).ok, false);
  assert.deepEqual(Object.keys(R.FEEDBACK_TIPOS), ['sugestao', 'problema', 'elogio']);
});

// ---------- configuração (variáveis da Vercel) ----------
test('Dado que a chave ou o destino não estão cadastrados, então o feedback fica indisponível', () => {
  assert.equal(F.configuracao({}), null);
  assert.equal(F.configuracao({ RESEND_API_KEY: 'x' }), null);
  assert.equal(F.configuracao({ FEEDBACK_EMAIL_PARA: 'a@b.com' }), null);
});

test('Dado só a chave e o destino, então o remetente padrão é o de teste do Resend', () => {
  const c = F.configuracao(ENV);
  assert.equal(c.chave, 're_teste_falsa');
  assert.equal(c.para, 'dono@exemplo.com');
  assert.equal(c.de, 'CineHomeTV <onboarding@resend.dev>');
  assert.equal(F.configuracao(Object.assign({ FEEDBACK_EMAIL_DE: 'App <app@meudominio.com>' }, ENV)).de, 'App <app@meudominio.com>');
});

// ---------- e-mail ----------
test('O e-mail leva tipo, usuário, data e a mensagem em texto puro', () => {
  const e = F.montarEmail({ usuario: '111111', tipo: 'problema', mensagem: '<b>oi</b> o canal travou', agora: AGORA });
  assert.equal(e.assunto, '[CineHomeTV] Feedback: Problema (usuário 111111)');
  assert.match(e.texto, /Usuário: 111111/);
  assert.match(e.texto, /Tipo: Problema/);
  assert.match(e.texto, /07\/12\/2026/);
  assert.match(e.texto, /<b>oi<\/b> o canal travou/); // vai como texto: o leitor de e-mail não interpreta HTML
  assert.equal(e.html, undefined);
});

// ---------- envio ----------
test('Dado um usuário logado, quando envia, então o Resend recebe chave, remetente, destino e texto', async () => {
  const r = resendFalso(200, { id: 'email-1' });
  const res = await enviar({ fetch: r.fetch });
  assert.deepEqual(res, { ok: true, id: 'email-1' });
  assert.equal(r.pedidos.length, 1);
  const p = r.pedidos[0];
  assert.equal(p.url, 'https://api.resend.com/emails');
  assert.equal(p.op.method, 'POST');
  assert.equal(p.op.headers.Authorization, 'Bearer re_teste_falsa');
  assert.deepEqual(p.corpo.to, ['dono@exemplo.com']);
  assert.equal(p.corpo.from, 'CineHomeTV <onboarding@resend.dev>');
  assert.match(p.corpo.subject, /Sugestão/);
  assert.match(p.corpo.text, /Adorei o app/);
  assert.equal(p.corpo.html, undefined);
});

test('Dado que a chave não está cadastrada, quando envia, então recusa com nao_configurado e não chama o Resend', async () => {
  const r = resendFalso(200, {});
  await assert.rejects(enviar({ env: {}, fetch: r.fetch }), { codigo: 'nao_configurado', status: 503 });
  assert.equal(r.pedidos.length, 0);
});

test('Dado mensagem inválida, quando envia, então recusa com 400 e não chama o Resend', async () => {
  const r = resendFalso(200, {});
  await assert.rejects(enviar({ fetch: r.fetch, dados: { tipo: 'sugestao', mensagem: 'oi' } }), { codigo: 'feedback_invalido', status: 400 });
  assert.equal(r.pedidos.length, 0);
});

test('Dado que o Resend recusa, quando envia, então devolve falha_envio (502) sem expor a chave', async () => {
  const r = resendFalso(403, { name: 'validation_error', message: 'You can only send testing emails to your own email address' });
  await assert.rejects(enviar({ fetch: r.fetch }), (e) => e.codigo === 'falha_envio' && e.status === 502 && !/re_teste/.test(e.message));
});

test('Dado que a rede cai ao falar com o Resend, quando envia, então devolve falha_envio', async () => {
  const fetch = async () => { throw new Error('ECONNRESET'); };
  await assert.rejects(enviar({ fetch }), { codigo: 'falha_envio' });
});

// ---------- limite de envios ----------
test('Dado 5 feedbacks na última hora, quando o usuário manda o 6º, então é recusado (429) e o Resend não é chamado', async () => {
  const limitador = new F.LimiteEmMemoria();
  for (let i = 0; i < 5; i++) await enviar({ limitador });
  const r = resendFalso(200, {});
  await assert.rejects(enviar({ limitador, fetch: r.fetch }), { codigo: 'limite', status: 429 });
  assert.equal(r.pedidos.length, 0);
});

test('Dado que passou uma hora, quando o usuário manda de novo, então volta a poder', async () => {
  const limitador = new F.LimiteEmMemoria();
  for (let i = 0; i < 5; i++) await enviar({ limitador });
  const depois = new Date(AGORA.getTime() + 60 * 60 * 1000 + 1);
  assert.deepEqual(await enviar({ limitador, agora: depois }), { ok: true, id: 'email-1' });
});

test('O limite é por usuário: outro usuário não é afetado', async () => {
  const limitador = new F.LimiteEmMemoria();
  for (let i = 0; i < 5; i++) await enviar({ limitador });
  assert.equal((await enviar({ limitador, uid: 'uid-2', usuario: '222222' })).ok, true);
});

test('A regra pura da janela: 5 por hora', () => {
  assert.deepEqual(F.registrarNaJanela(null, AGORA.getTime()), { inicio: AGORA.getTime(), quantidade: 1, permitido: true });
  const cheio = { inicio: AGORA.getTime(), quantidade: 5 };
  assert.equal(F.registrarNaJanela(cheio, AGORA.getTime() + 1000).permitido, false);
  assert.equal(F.registrarNaJanela(cheio, AGORA.getTime() + F.JANELA_MS).quantidade, 1);
});

// ---------- quem está logado ----------
test('O usuário numérico sai do e-mail interno do login', () => {
  assert.equal(F.usuarioDoToken({ email: '111111@cinehometv.app' }), '111111');
  assert.equal(F.usuarioDoToken({}), 'desconhecido');
});
