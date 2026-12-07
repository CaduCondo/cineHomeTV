// Testes (escritos ANTES do código — TDD) do login de verdade pelo Firebase (issues #17 e #19).
// Aqui o "Firebase" é FALSO: um fetch de mentira responde como o Google responderia.
// O teste de integração com o Firebase de verdade (emulador) fica em tests/api/login-firebase.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { ServicoAuthFirebase, DOMINIO } = require('../../app/js/auth-firebase.js');
const R = require('../../app/js/rules.js');

const AGORA = Date.parse('2026-12-03T12:00:00Z');
const DIA = 86400000;
const iso = (ms) => new Date(ms).toISOString();

/** Contas do Firebase falso: usuário numérico -> { senha, uid, papel, periodos } */
function contasPadrao() {
  return {
    '010101': { senha: '123456', uid: 'uid-adm', papel: 'admin', periodos: [{ plano: 'gratis', telas: 1, inicio: AGORA - DIA, fim: null }] },
    '111111': { senha: '222222', uid: 'uid-cli', papel: 'cliente', periodos: [{ plano: 'mensal', telas: 2, inicio: AGORA - 5 * DIA, fim: AGORA + 25 * DIA }] },
    '333333': { senha: '444444', uid: 'uid-ven', papel: 'cliente', periodos: [{ plano: 'mensal', telas: 1, inicio: AGORA - 40 * DIA, fim: AGORA - DIA }] }
  };
}

/** Converte um período para o formato do Firestore REST (como o servidor grava). */
function docPeriodo(p) {
  return { fields: { plano: { stringValue: p.plano }, telas: { integerValue: String(p.telas) }, inicio: { timestampValue: iso(p.inicio) }, fim: p.fim === null ? { nullValue: null } : { timestampValue: iso(p.fim) } } };
}

/** fetch falso: imita Identity Toolkit (login), Secure Token (renovar), Firestore REST e a nossa API. */
function firebaseFalso(opcoes = {}) {
  const contas = opcoes.contas || contasPadrao();
  const chamadas = [];
  const resposta = (status, corpo) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(corpo) });
  const porToken = {};
  async function fetch(url, init = {}) {
    chamadas.push({ url, init });
    if (opcoes.semRede) throw new TypeError('Failed to fetch');
    if (url.includes('accounts:signInWithPassword')) {
      const b = JSON.parse(init.body);
      if (opcoes.muitasTentativas) return resposta(400, { error: { message: 'TOO_MANY_ATTEMPTS_TRY_LATER : Access disabled' } });
      const usuario = b.email.replace(DOMINIO, '');
      const c = contas[usuario];
      if (!c || c.senha !== b.password) return resposta(400, { error: { message: 'INVALID_LOGIN_CREDENTIALS' } });
      const tk = 'tk-' + c.uid;
      porToken[tk] = c;
      return resposta(200, { idToken: tk, refreshToken: 'rf-' + c.uid, localId: c.uid, expiresIn: '3600' });
    }
    if (url.includes('securetoken')) {
      const uid = String(init.body).match(/refresh_token=rf-([^&]+)/)[1];
      const c = Object.values(contas).find((x) => x.uid === uid);
      porToken['tk2-' + uid] = c;
      return resposta(200, { id_token: 'tk2-' + uid, refresh_token: 'rf-' + uid, expires_in: '3600' });
    }
    const quem = porToken[((init.headers || {}).Authorization || '').replace('Bearer ', '')];
    if (url.includes('firestore')) {
      if (!quem) return resposta(403, { error: { status: 'PERMISSION_DENIED' } });
      if (/\/usuarios\/[^/]+\/periodos$/.test(url)) return resposta(200, { documents: quem.periodos.map(docPeriodo) });
      if (/\/usuarios\/[^/]+$/.test(url)) {
        if (opcoes.semDocumento) return resposta(404, { error: { status: 'NOT_FOUND' } });
        return resposta(200, { fields: { papel: { stringValue: quem.papel }, usuario: { stringValue: Object.keys(contas).find((k) => contas[k] === quem) } } });
      }
    }
    if (url.endsWith('/api/criar-usuario')) {
      if (opcoes.apiAusente) return { ok: false, status: 404, json: () => Promise.reject(new SyntaxError('not json')) };
      if (!quem) return resposta(401, { ok: false, codigo: 'nao_autorizado' });
      if (quem.papel !== 'admin') return resposta(403, { ok: false, codigo: 'nao_autorizado', erro: 'Só o administrador cria usuários.' });
      const d = JSON.parse(init.body);
      if (d.usuario === '11999998888') return resposta(409, { ok: false, codigo: 'usuario_existente', erro: 'Esse usuário já existe.' });
      return resposta(200, { ok: true, usuario: d.modo === 'manual' ? d.usuario : '654321', senha: '987654', periodo: { plano: d.plano, telas: d.telas, inicio: iso(AGORA), fim: iso(AGORA + 30 * DIA) } });
    }
    if (url.endsWith('/api/enviar-feedback')) {
      if (opcoes.apiAusente) return { ok: false, status: 404, json: () => Promise.reject(new SyntaxError('not json')) };
      if (!quem) return resposta(401, { ok: false, codigo: 'nao_autorizado' });
      if (opcoes.feedbackLimite) return resposta(429, { ok: false, codigo: 'limite', erro: 'Você já enviou muitos feedbacks. Tente de novo daqui a uma hora.' });
      return resposta(200, { ok: true, id: 'email-1' });
    }
    return resposta(404, {});
  }
  return { fetch, chamadas };
}

function criar(opcoes = {}) {
  const mem = {};
  const storage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  const relogio = { agora: AGORA };
  const fb = firebaseFalso(opcoes);
  const s = new ServicoAuthFirebase({ storage, fetch: fb.fetch, relogio: () => relogio.agora, config: { apiKey: 'chave-publica', projectId: 'cinehometv-teste' } });
  return { s, fb, relogio, mem };
}

/* ---------- entrar (#19) ---------- */

test('Dado um cliente com plano ativo, quando entra com a senha certa, então a sessão guarda usuário, papel e plano', async () => {
  const { s } = criar();
  const r = await s.entrar('111111', '222222', 'ap-1');
  assert.deepEqual(r, { ok: true, papel: 'cliente' });
  const ses = s.sessao();
  assert.equal(ses.usuario, '111111');
  assert.equal(ses.papel, 'cliente');
  assert.equal(s.planoAtual().plano, 'mensal');
  assert.equal(s.periodos().length, 1);
});

test('Dado o login, quando fala com o Firebase, então usa o e-mail interno do usuário numérico e a chave pública', async () => {
  const { s, fb } = criar();
  await s.entrar('111111', '222222', 'ap-1');
  const login = fb.chamadas[0];
  assert.match(login.url, /accounts:signInWithPassword\?key=chave-publica$/);
  assert.equal(JSON.parse(login.init.body).email, '111111' + DOMINIO);
});

test('Dado o administrador, quando entra, então o papel vem do banco (não da tela)', async () => {
  const { s } = criar();
  assert.deepEqual(await s.entrar('010101', '123456', 'ap-1'), { ok: true, papel: 'admin' });
});

test('Dado senha errada e usuário que não existe, quando tento entrar, então a resposta é EXATAMENTE a mesma', async () => {
  const { s } = criar();
  const a = await s.entrar('111111', '000000', 'ap-1');
  const b = await s.entrar('999999', '000000', 'ap-1');
  assert.deepEqual(a, b);
  assert.equal(R.mensagemDeErro(a.codigo), 'Usuário ou senha incorretos.');
  assert.equal(s.sessao(), null);
});

test('Dado 5 tentativas erradas, quando tento de novo (mesmo com a senha certa), então vejo o bloqueio sem nem chamar o Firebase', async () => {
  const { s, fb } = criar();
  for (let i = 0; i < 5; i++) await s.entrar('111111', '00000' + i, 'ap-1');
  const antes = fb.chamadas.length;
  assert.equal((await s.entrar('111111', '222222', 'ap-1')).codigo, 'bloqueado');
  assert.equal(fb.chamadas.length, antes);
});

test('Dado que o Firebase bloqueou por excesso de tentativas, quando tento entrar, então vejo a mensagem de bloqueio', async () => {
  const { s } = criar({ muitasTentativas: true });
  assert.equal((await s.entrar('111111', '222222', 'ap-1')).codigo, 'bloqueado');
});

test('Dado um usuário com plano vencido, quando entra com a senha certa, então vê "plano vencido" e não fica logado', async () => {
  const { s } = criar();
  assert.equal((await s.entrar('333333', '444444', 'ap-1')).codigo, 'plano_vencido');
  assert.equal(s.sessao(), null);
});

test('Dado uma conta sem cadastro no banco, quando entra, então recebe a mensagem única de credenciais', async () => {
  const { s } = criar({ semDocumento: true });
  assert.equal((await s.entrar('111111', '222222', 'ap-1')).codigo, 'credenciais');
  assert.equal(s.sessao(), null);
});

test('Dado que não há internet, quando tento entrar, então o erro sobe para a tela mostrar "sem rede" (nada engolido)', async () => {
  const { s } = criar({ semRede: true });
  await assert.rejects(s.entrar('111111', '222222', 'ap-1'));
});

test('Dado um usuário logado, quando sai, então a sessão e o token somem do aparelho', async () => {
  const { s, mem } = criar();
  await s.entrar('111111', '222222', 'ap-1');
  await s.sair();
  assert.equal(s.sessao(), null);
  assert.ok(!Object.values(mem).some((v) => v.includes('rf-uid-cli')), 'o token de renovação não pode sobrar');
});

/* ---------- criar usuário pela função nova (/api/criar-usuario) ---------- */

test('Dado o administrador logado, quando cria usuário, então chama a função do servidor com o token de login', async () => {
  const { s, fb } = criar();
  await s.entrar('010101', '123456', 'ap-1');
  const r = await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 2 });
  assert.equal(r.ok, true);
  assert.equal(r.usuario, '654321');
  assert.equal(r.senha, '987654');
  assert.ok(r.periodo.fim instanceof Date, 'as datas voltam como Date para a tela formatar');
  const api = fb.chamadas.find((c) => c.url.endsWith('/api/criar-usuario'));
  assert.equal(api.init.method, 'POST');
  assert.equal(api.init.headers.Authorization, 'Bearer tk-uid-adm');
  assert.deepEqual(JSON.parse(api.init.body), { modo: 'auto', plano: 'mensal', telas: 2 });
});

test('Dado o token vencido, quando o administrador cria usuário, então o token é renovado antes', async () => {
  const { s, fb, relogio } = criar();
  await s.entrar('010101', '123456', 'ap-1');
  relogio.agora += 2 * 3600 * 1000;
  const r = await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 });
  assert.equal(r.ok, true);
  assert.ok(fb.chamadas.some((c) => c.url.includes('securetoken')));
  assert.equal(fb.chamadas.find((c) => c.url.endsWith('/api/criar-usuario')).init.headers.Authorization, 'Bearer tk2-uid-adm');
});

test('Dado um cliente comum, quando tenta criar usuário, então o servidor nega', async () => {
  const { s } = criar();
  await s.entrar('111111', '222222', 'ap-1');
  assert.equal((await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 })).codigo, 'nao_autorizado');
});

test('Dado ninguém logado, quando tenta criar usuário, então é negado sem chamar o servidor', async () => {
  const { s, fb } = criar();
  assert.equal((await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 })).codigo, 'nao_autorizado');
  assert.equal(fb.chamadas.length, 0);
});

test('Dado um usuário manual que já existe, quando cria, então a tela recebe "usuario_existente"', async () => {
  const { s } = criar();
  await s.entrar('010101', '123456', 'ap-1');
  const r = await s.criarUsuario({ modo: 'manual', usuario: '11999998888', plano: 'mensal', telas: 1 });
  assert.equal(r.codigo, 'usuario_existente');
});

test('Dado que a função do servidor não existe neste endereço, quando cria, então volta um erro claro (não trava)', async () => {
  const { s } = criar({ apiAusente: true });
  await s.entrar('010101', '123456', 'ap-1');
  const r = await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 });
  assert.equal(r.ok, false);
  assert.equal(r.codigo, 'servidor_indisponivel');
  assert.match(r.erro, /servidor/i);
});

/* ---------- feedback pela função /api/enviar-feedback (issue #86) ---------- */

test('Dado um cliente logado, quando envia feedback, então chama a função do servidor com o token e só tipo e mensagem', async () => {
  const { s, fb } = criar();
  await s.entrar('111111', '222222', 'ap-1');
  const r = await s.enviarFeedback({ tipo: 'sugestao', mensagem: '  Coloquem legendas  ' });
  assert.deepEqual(r, { ok: true });
  const api = fb.chamadas.find((c) => c.url.endsWith('/api/enviar-feedback'));
  assert.equal(api.init.headers.Authorization, 'Bearer tk-uid-cli');
  assert.deepEqual(JSON.parse(api.init.body), { tipo: 'sugestao', mensagem: 'Coloquem legendas' });
});

test('Dado mensagem curta, quando envia feedback, então a tela recebe o aviso sem chamar o servidor', async () => {
  const { s, fb } = criar();
  await s.entrar('111111', '222222', 'ap-1');
  const antes = fb.chamadas.length;
  const r = await s.enviarFeedback({ tipo: 'sugestao', mensagem: 'oi' });
  assert.equal(r.ok, false); assert.equal(r.codigo, 'feedback_invalido'); assert.match(r.erro, /pelo menos 5/);
  assert.equal(fb.chamadas.length, antes);
});

test('Dado o limite de envios, quando envia feedback, então a tela recebe o aviso do servidor', async () => {
  const { s } = criar({ feedbackLimite: true });
  await s.entrar('111111', '222222', 'ap-1');
  const r = await s.enviarFeedback({ tipo: 'problema', mensagem: 'O canal travou' });
  assert.equal(r.codigo, 'limite'); assert.match(r.erro, /uma hora/);
});

test('Dado ninguém logado, quando envia feedback, então é negado sem chamar o servidor', async () => {
  const { s, fb } = criar();
  assert.equal((await s.enviarFeedback({ tipo: 'elogio', mensagem: 'Muito bom!' })).codigo, 'nao_autorizado');
  assert.equal(fb.chamadas.length, 0);
});

test('Dado que a função do servidor não existe (app local), quando envia feedback, então volta um erro claro', async () => {
  const { s } = criar({ apiAusente: true });
  await s.entrar('111111', '222222', 'ap-1');
  const r = await s.enviarFeedback({ tipo: 'elogio', mensagem: 'Muito bom!' });
  assert.equal(r.codigo, 'servidor_indisponivel'); assert.match(r.erro, /site publicado/);
});

test('Dado que a rede cai, quando envia feedback, então volta "sem rede"', async () => {
  const { s } = criar();
  await s.entrar('111111', '222222', 'ap-1');
  s.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
  assert.equal((await s.enviarFeedback({ tipo: 'elogio', mensagem: 'Muito bom!' })).codigo, 'sem_rede');
});

/* ---------- itens que ainda dependem do servidor ---------- */

test('Dado o modo Firebase, quando o cliente tenta contratar pelo aparelho, então é recusado (plano só o servidor grava)', async () => {
  const { s } = criar();
  await s.entrar('111111', '222222', 'ap-1');
  assert.equal((await s.contratar({ plano: 'mensal', telas: 1 })).ok, false);
});

test('Esqueci minha senha responde sempre igual', async () => {
  const { s } = criar();
  const a = await s.pedirRecuperacao('111111');
  const b = await s.pedirRecuperacao('999999');
  assert.deepEqual(a, b);
});
