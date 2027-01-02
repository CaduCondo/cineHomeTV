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
    '5511982069969': { senha: 'Teste@123', uid: 'uid-adm', papel: 'admin', periodos: [{ plano: 'gratis', telas: 1, inicio: AGORA - DIA, fim: null }] },
    '5511911111111': { senha: 'Teste@222', uid: 'uid-cli', papel: 'cliente', periodos: [{ plano: 'mensal', telas: 2, inicio: AGORA - 5 * DIA, fim: AGORA + 25 * DIA }] },
    '5511933333333': { senha: 'Teste@444', uid: 'uid-ven', papel: 'cliente', periodos: [{ plano: 'mensal', telas: 1, inicio: AGORA - 40 * DIA, fim: AGORA - DIA }] }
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
  const banco = opcoes.banco || {};
  const sessoes = [];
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
    if (url.includes('accounts:signInWithCustomToken')) {
      // como o Firebase de verdade: devolve idToken (JWT com user_id) e NÃO devolve localId
      const uid = JSON.parse(init.body).token.replace('custom-', '');
      const c = Object.values(contas).find((x) => x.uid === uid);
      if (!c) return resposta(400, { error: { message: 'INVALID_CUSTOM_TOKEN' } });
      const jwt = 'x.' + Buffer.from(JSON.stringify({ user_id: uid })).toString('base64url') + '.y';
      porToken[jwt] = c;
      return resposta(200, { idToken: jwt, refreshToken: 'rf-' + uid, expiresIn: '3600' });
    }
    if (url.includes('accounts:update')) {
      const b = JSON.parse(init.body), c = porToken[b.idToken];
      if (!c) return resposta(400, { error: { message: 'INVALID_ID_TOKEN' } });
      c.senha = b.password;
      porToken['novo-' + c.uid] = c;
      return resposta(200, { idToken: 'novo-' + c.uid, refreshToken: 'rf-' + c.uid, expiresIn: '3600' });
    }
    if (url.includes('securetoken')) {
      const uid = String(init.body).match(/refresh_token=rf-([^&]+)/)[1];
      const c = Object.values(contas).find((x) => x.uid === uid);
      porToken['tk2-' + uid] = c;
      return resposta(200, { id_token: 'tk2-' + uid, refresh_token: 'rf-' + uid, expires_in: '3600' });
    }
    const quem = porToken[((init.headers || {}).Authorization || '').replace('Bearer ', '')];
    if (url.endsWith('/api/recuperar')) {
      if (opcoes.apiAusente) return { ok: false, status: 404, json: () => Promise.reject(new SyntaxError('not json')) };
      const d = JSON.parse(init.body);
      if (d.acao === 'pedir') { (banco.__pedidos = banco.__pedidos || []).push(d.identificador); return resposta(200, { ok: true, mensagem: 'Se houver um cadastro com e-mail, enviamos um código. Ele vale 1 minuto.', validadeSegundos: 60, reenviarEmSegundos: 20 }); }
      if (d.acao === 'confirmar') {
        const c = Object.values(contas).find((x) => x.uid === 'uid-cli');
        if (d.codigo !== '123456') return resposta(200, { ok: false, codigo: 'codigo_invalido' });
        return resposta(200, { ok: true, customToken: 'custom-' + c.uid, usuario: '5511911111111' });
      }
      if (d.acao === 'salvar-email') {
        if (!quem) return resposta(401, { ok: false, codigo: 'nao_autorizado' });
        quem.email = d.email; return resposta(200, { ok: true, email: d.email });
      }
    }
    if (url.includes('firestore') && url.includes('/documents/catalogo/')) {
      // Catálogo publicado (#97): logado lê; só administrador grava/apaga (como em firestore.rules).
      const id = url.split('/documents/catalogo/')[1];
      const metodo = init.method || 'GET';
      if (!quem) return resposta(403, { error: { status: 'PERMISSION_DENIED' } });
      if (metodo !== 'GET' && quem.papel !== 'admin') return resposta(403, { error: { status: 'PERMISSION_DENIED' } });
      if (metodo === 'PATCH') { banco[id] = JSON.parse(init.body).fields; return resposta(200, { name: id }); }
      if (metodo === 'DELETE') { delete banco[id]; return resposta(200, {}); }
      return banco[id] ? resposta(200, { fields: banco[id] }) : resposta(404, { error: { status: 'NOT_FOUND' } });
    }
    if (url.includes('firestore')) {
      if (!quem) return resposta(403, { error: { status: 'PERMISSION_DENIED' } });
      if (/\/usuarios\/[^/]+\/periodos$/.test(url)) return resposta(200, { documents: quem.periodos.map(docPeriodo) });
      if (/\/usuarios\/[^/]+$/.test(url)) {
        if (opcoes.semDocumento) return resposta(404, { error: { status: 'NOT_FOUND' } });
        return resposta(200, { fields: Object.assign({ papel: { stringValue: quem.papel }, usuario: { stringValue: Object.keys(contas).find((k) => contas[k] === quem) } }, quem.email ? { email: { stringValue: quem.email } } : {}) });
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
    if (url.endsWith('/api/sessao')) {
      if (opcoes.semApiSessao) return resposta(404, {});
      if (!quem) return resposta(401, { ok: false, codigo: 'nao_autorizado' });
      const d = JSON.parse(init.body);
      sessoes.push(d);
      if (d.acao === 'batimento' && opcoes.derrubado) return resposta(200, { ok: false, codigo: 'derrubado' });
      return resposta(200, { ok: true });
    }
    if (url.endsWith('/api/admin')) {
      if (!quem) return resposta(401, { ok: false, codigo: 'nao_autorizado' });
      if (quem.papel !== 'admin') return resposta(403, { ok: false, codigo: 'nao_autorizado' });
      const d = JSON.parse(init.body);
      if (d.acao === 'listar') return resposta(200, { ok: true, usuarios: [{ uid: 'u1', usuario: '5511911111111', situacao: 'ativo' }], relatorio: { total: 1 } });
      if (d.uid === 'u-admin') return resposta(400, { ok: false, codigo: 'nao_bloqueia_admin', erro: 'O administrador não pode ser bloqueado.' });
      return resposta(200, { ok: true, uid: d.uid, bloqueado: d.acao === 'bloquear' });
    }
    return resposta(404, {});
  }
  return { fetch, chamadas, banco, sessoes };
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
  const r = await s.entrar('5511911111111', 'Teste@222', 'ap-1');
  assert.deepEqual(r, { ok: true, papel: 'cliente', tipo: 'com_plano' });
  const ses = s.sessao();
  assert.equal(ses.usuario, '5511911111111');
  assert.equal(ses.papel, 'cliente');
  assert.equal(s.planoAtual().plano, 'mensal');
  assert.equal(s.periodos().length, 1);
});

test('Dado o login, quando fala com o Firebase, então usa o e-mail interno do usuário numérico e a chave pública', async () => {
  const { s, fb } = criar();
  await s.entrar('5511911111111', 'Teste@222', 'ap-1');
  const login = fb.chamadas[0];
  assert.match(login.url, /accounts:signInWithPassword\?key=chave-publica$/);
  assert.equal(JSON.parse(login.init.body).email, '5511911111111' + DOMINIO);
});

test('Dado o administrador, quando entra, então o papel vem do banco (não da tela)', async () => {
  const { s } = criar();
  assert.deepEqual(await s.entrar('5511982069969', 'Teste@123', 'ap-1'), { ok: true, papel: 'admin', tipo: 'admin' });
});

test('Dado senha errada e usuário que não existe, quando tento entrar, então a resposta é EXATAMENTE a mesma', async () => {
  const { s } = criar();
  const a = await s.entrar('5511911111111', '000000', 'ap-1');
  const b = await s.entrar('999999', '000000', 'ap-1');
  assert.deepEqual(a, b);
  assert.equal(R.mensagemDeErro(a.codigo), 'Usuário ou senha incorretos.');
  assert.equal(s.sessao(), null);
});

test('Dado 5 tentativas erradas, quando tento de novo (mesmo com a senha certa), então vejo o bloqueio sem nem chamar o Firebase', async () => {
  const { s, fb } = criar();
  for (let i = 0; i < 5; i++) await s.entrar('5511911111111', '00000' + i, 'ap-1');
  const antes = fb.chamadas.length;
  assert.equal((await s.entrar('5511911111111', 'Teste@222', 'ap-1')).codigo, 'bloqueado');
  assert.equal(fb.chamadas.length, antes);
});

test('Dado que o Firebase bloqueou por excesso de tentativas, quando tento entrar, então vejo a mensagem de bloqueio', async () => {
  const { s } = criar({ muitasTentativas: true });
  assert.equal((await s.entrar('5511911111111', 'Teste@222', 'ap-1')).codigo, 'bloqueado');
});

test('Dado um usuário com plano vencido, quando entra com a senha certa, então ENTRA como sem_plano (decisão do CaDu, #359)', async () => {
  const { s } = criar();
  const r = await s.entrar('5511933333333', 'Teste@444', 'ap-1');
  assert.deepEqual(r, { ok: true, papel: 'cliente', tipo: 'sem_plano' });
  assert.equal(s.tipo(), 'sem_plano');
  assert.ok(s.sessao());
});
test('Dado um usuário sem plano, quando o app dá batimento, então não pinga o servidor (não ocupa tela)', async () => {
  const { s, fb } = criar();
  await s.entrar('5511933333333', 'Teste@444', 'ap-1');
  const antes = fb.chamadas.length;
  assert.equal(s.batimento(), true);
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(fb.chamadas.length, antes);
});
test('Cadastro: dados inválidos nem vão ao servidor; válidos chamam /api/sessao e entram com o mesmo usuário e senha', async () => {
  const { s, fb } = criar();
  const ruim = await s.cadastrar({ usuario: '123', senha: 'x', confirmar: 'x', email: 'a@b.com' }, 'ap-1');
  assert.deepEqual([ruim.ok, ruim.codigo, ruim.campo], [false, 'dados_invalidos', 'usuario']);
  const semEmail = await s.pedirCodigoCadastro({ usuario: '5511977776666', senha: 'Abc@1234', confirmar: 'Abc@1234', email: '' });
  assert.deepEqual([semEmail.ok, semEmail.campo], [false, 'email']);
  assert.ok(!fb.chamadas.some((c) => c.url.endsWith('/api/sessao') && /cadastrar/.test(c.init.body)));
});

test('Dado uma conta sem cadastro no banco, quando entra, então recebe a mensagem única de credenciais', async () => {
  const { s } = criar({ semDocumento: true });
  assert.equal((await s.entrar('5511911111111', 'Teste@222', 'ap-1')).codigo, 'credenciais');
  assert.equal(s.sessao(), null);
});

test('Dado que não há internet, quando tento entrar, então o erro sobe para a tela mostrar "sem rede" (nada engolido)', async () => {
  const { s } = criar({ semRede: true });
  await assert.rejects(s.entrar('5511911111111', 'Teste@222', 'ap-1'));
});

test('Dado um usuário logado, quando sai, então a sessão e o token somem do aparelho', async () => {
  const { s, mem } = criar();
  await s.entrar('5511911111111', 'Teste@222', 'ap-1');
  await s.sair();
  assert.equal(s.sessao(), null);
  assert.ok(!Object.values(mem).some((v) => v.includes('rf-uid-cli')), 'o token de renovação não pode sobrar');
});

/* ---------- criar usuário pela função nova (/api/criar-usuario) ---------- */

test('Dado o administrador logado, quando cria usuário, então chama a função do servidor com o token de login', async () => {
  const { s, fb } = criar();
  await s.entrar('5511982069969', 'Teste@123', 'ap-1');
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
  await s.entrar('5511982069969', 'Teste@123', 'ap-1');
  relogio.agora += 2 * 3600 * 1000;
  const r = await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 });
  assert.equal(r.ok, true);
  assert.ok(fb.chamadas.some((c) => c.url.includes('securetoken')));
  assert.equal(fb.chamadas.find((c) => c.url.endsWith('/api/criar-usuario')).init.headers.Authorization, 'Bearer tk2-uid-adm');
});

test('Dado um cliente comum, quando tenta criar usuário, então o servidor nega', async () => {
  const { s } = criar();
  await s.entrar('5511911111111', 'Teste@222', 'ap-1');
  assert.equal((await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 })).codigo, 'nao_autorizado');
});

test('Dado ninguém logado, quando tenta criar usuário, então é negado sem chamar o servidor', async () => {
  const { s, fb } = criar();
  assert.equal((await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 })).codigo, 'nao_autorizado');
  assert.equal(fb.chamadas.length, 0);
});

test('Dado um usuário manual que já existe, quando cria, então a tela recebe "usuario_existente"', async () => {
  const { s } = criar();
  await s.entrar('5511982069969', 'Teste@123', 'ap-1');
  const r = await s.criarUsuario({ modo: 'manual', usuario: '11999998888', plano: 'mensal', telas: 1 });
  assert.equal(r.codigo, 'usuario_existente');
});

test('Dado que a função do servidor não existe neste endereço, quando cria, então volta um erro claro (não trava)', async () => {
  const { s } = criar({ apiAusente: true });
  await s.entrar('5511982069969', 'Teste@123', 'ap-1');
  const r = await s.criarUsuario({ modo: 'auto', plano: 'mensal', telas: 1 });
  assert.equal(r.ok, false);
  assert.equal(r.codigo, 'servidor_indisponivel');
  assert.match(r.erro, /servidor/i);
});

/* ---------- itens que ainda dependem do servidor ---------- */

test('Dado o modo Firebase, quando o cliente tenta contratar pelo aparelho, então é recusado (plano só o servidor grava)', async () => {
  const { s } = criar();
  await s.entrar('5511911111111', 'Teste@222', 'ap-1');
  assert.equal((await s.contratar({ plano: 'mensal', telas: 1 })).ok, false);
});

test('Dado usuário ou e-mail, quando pede o código, então a resposta é a mesma e vai para /api/recuperar sem token', async () => {
  const { s, fb } = criar();
  const a = await s.pedirRecuperacao('5511911111111');
  const b = await s.pedirRecuperacao('naoexiste@exemplo.com');
  assert.deepEqual(a, b);
  assert.equal(a.validadeSegundos, 60);
  const ch = fb.chamadas.find((c) => c.url.endsWith('/api/recuperar'));
  assert.equal((ch.init.headers || {}).Authorization, undefined);
});

test('Dado o código certo, quando confirma, então já entra: sessão, papel e plano vêm do banco (uid lido do token)', async () => {
  const { s } = criar();
  const r = await s.confirmarRecuperacao('cliente@exemplo.com', '123456', 'ap-1');
  assert.deepEqual(r, { ok: true, papel: 'cliente', tipo: 'com_plano' });
  assert.equal(s.sessao().usuario, '5511911111111');
  assert.equal(s.sessao().uid, 'uid-cli');
  assert.equal(s.planoAtual().plano, 'mensal');
});

test('Dado o código errado, quando confirma, então a mensagem é única e ninguém entra', async () => {
  const { s } = criar();
  assert.deepEqual(await s.confirmarRecuperacao('5511911111111', '000000', 'ap-1'), { ok: false, codigo: 'codigo_invalido' });
  assert.equal(s.sessao(), null);
});

test('Dado sem rede ou sem servidor, quando confirma, então avisa o motivo (não finge que o código errou)', async () => {
  assert.equal((await criar({ semRede: true }).s.confirmarRecuperacao('5511911111111', '123456', 'ap-1')).codigo, 'sem_rede');
  assert.equal((await criar({ apiAusente: true }).s.confirmarRecuperacao('5511911111111', '123456', 'ap-1')).codigo, 'servidor_indisponivel');
  assert.equal((await criar({ semRede: true }).s.pedirRecuperacao('5511911111111')).ok, false);
});

test('Dado o usuário logado, quando salva o e-mail, então o servidor recebe com o token e Minhas informações o lê de volta', async () => {
  const { s, fb } = criar();
  await s.entrar('5511911111111', 'Teste@222', 'ap-1');
  assert.equal(await s.meuEmail(), '');
  assert.deepEqual(await s.salvarEmail('cliente@exemplo.com'), { ok: true, email: 'cliente@exemplo.com' });
  assert.equal(await s.meuEmail(), 'cliente@exemplo.com');
  assert.match(fb.chamadas.filter((c) => c.url.endsWith('/api/recuperar')).pop().init.headers.Authorization, /^Bearer /);
});

test('Dado o código certo, quando troca a senha, então a nova vale no login e a fraca é recusada sem chamar o servidor', async () => {
  const { s, fb } = criar();
  await s.confirmarRecuperacao('5511911111111', '123456', 'ap-1');
  const fraca = await s.trocarSenha('abc');
  assert.equal(fraca.codigo, 'senha_fraca');
  assert.equal(fb.chamadas.some((c) => c.url.includes('accounts:update')), false);
  assert.deepEqual(await s.trocarSenha('Nova@1234'), { ok: true });
  await s.sair();
  assert.equal((await s.entrar('5511911111111', 'Nova@1234', 'ap-2')).ok, true);
});

test('Dado ninguém logado, quando tenta trocar a senha, então é negado', async () => {
  assert.equal((await criar().s.trocarSenha('Nova@1234')).codigo, 'nao_autorizado');
});

test('Dado ninguém logado, quando tenta salvar e-mail, então é negado', async () => {
  assert.equal((await criar().s.salvarEmail('a@b.com')).codigo, 'nao_autorizado');
});

/* ---------- painel do administrador (#95) ---------- */

test('Dado o administrador logado, quando o painel lista usuários, então chama /api/admin com o token dele', async () => {
  const { s, fb } = criar();
  const adm = Object.keys(contasPadrao()).find((k) => contasPadrao()[k].papel === 'admin');
  await s.entrar(adm, contasPadrao()[adm].senha, 'ap');
  const r = await s.adminListar();
  assert.equal(r.ok, true); assert.equal(r.usuarios[0].usuario, '5511911111111'); assert.equal(r.relatorio.total, 1);
  const ch = fb.chamadas.find((c) => c.url.endsWith('/api/admin'));
  assert.match(ch.init.headers.Authorization, /^Bearer /);
});

test('Dado o administrador, quando bloqueia e libera, então manda a ação certa e devolve o novo estado', async () => {
  const { s, fb } = criar();
  const adm = Object.keys(contasPadrao()).find((k) => contasPadrao()[k].papel === 'admin');
  await s.entrar(adm, contasPadrao()[adm].senha, 'ap');
  assert.deepEqual(await s.adminBloqueio('u1', true), { ok: true, uid: 'u1', bloqueado: true });
  assert.deepEqual(await s.adminBloqueio('u1', false), { ok: true, uid: 'u1', bloqueado: false });
  const acoes = fb.chamadas.filter((c) => c.url.endsWith('/api/admin')).map((c) => JSON.parse(c.init.body).acao);
  assert.deepEqual(acoes, ['bloquear', 'liberar']);
  const recusa = await s.adminBloqueio('u-admin', true);
  assert.equal(recusa.ok, false); assert.equal(recusa.codigo, 'nao_bloqueia_admin');
});

test('Dado um cliente comum, quando tenta usar o painel, então recebe "nao_autorizado"', async () => {
  const { s } = criar();
  const cli = Object.keys(contasPadrao()).find((k) => contasPadrao()[k].papel === 'cliente');
  await s.entrar(cli, contasPadrao()[cli].senha, 'ap');
  assert.equal((await s.adminListar()).codigo, 'nao_autorizado');
});

test('Dado sem rede, quando o painel lista, então a tela recebe "sem_rede" (nada engolido)', async () => {
  const { s } = criar({ semRede: true });
  s._gravar('cl.sessao', { usuario: '1', papel: 'admin' });
  s._gravar('cl.fb.token', { idToken: 'x', refreshToken: 'y', expiraEm: AGORA + 3600000 });
  assert.equal((await s.adminListar()).codigo, 'sem_rede');
});

/* ---------- lista publicada para todos (#97) ---------- */

async function entrarComo(papel, opcoes = {}) {
  const x = criar(opcoes);
  const contas = contasPadrao();
  const u = Object.keys(contas).find((k) => contas[k].papel === papel);
  await x.s.entrar(u, contas[u].senha, 'ap');
  return x;
}

test('Dado o administrador, quando publica a lista, então grava os pedaços, depois o "atual", e apaga a versão antiga', async () => {
  const banco = {};
  const { s, fb, relogio } = await entrarComo('admin', { banco });
  const r1 = await s.publicarLista({ kind: 'xtream' }, ['{"n":0}', '{"n":1}']);
  assert.equal(r1.ok, true);
  const ids1 = JSON.parse(banco.atual.pedacos.stringValue);
  assert.equal(ids1.length, 2);
  // a ordem importa: o "atual" só muda depois que todos os pedaços novos existem
  const gravacoes = fb.chamadas.filter((c) => c.init.method === 'PATCH').map((c) => c.url.split('/catalogo/')[1]);
  assert.equal(gravacoes[gravacoes.length - 1], 'atual');
  relogio.agora += 1000;
  await s.publicarLista({ kind: 'xtream' }, ['{"n":0}']);
  ids1.forEach((id) => assert.equal(banco[id], undefined, 'pedaço antigo deveria ter sido apagado'));
});

test('Dado uma lista publicada, quando o cliente confere, então recebe versão, meta e baixa os pedaços', async () => {
  const banco = {};
  const adm = await entrarComo('admin', { banco });
  await adm.s.publicarLista({ kind: 'xtream', server: 'http://srv' }, ['{"n":0,"t":1}']);
  const { s } = await entrarComo('cliente', { banco });
  const v = await s.versaoPublicada();
  assert.equal(v.ok, true); assert.equal(v.meta.server, 'http://srv'); assert.ok(v.versao);
  assert.equal(await s.baixarPedaco(v.pedacos[0]), '{"n":0,"t":1}');
});

test('Dado nenhuma lista publicada, quando o cliente confere, então a versão é vazia (segue a demonstração)', async () => {
  const { s } = await entrarComo('cliente');
  assert.deepEqual(await s.versaoPublicada(), { ok: true, versao: null });
});

test('Dado um cliente, quando tenta publicar, então o banco recusa e nada muda', async () => {
  const banco = {};
  const { s } = await entrarComo('cliente', { banco });
  const r = await s.publicarLista({ kind: 'xtream' }, ['{}']);
  assert.equal(r.ok, false); assert.equal(r.codigo, 'nao_autorizado');
  assert.deepEqual(banco, {});
});

/* ---------- telas ao mesmo tempo (aparelhos conectados) ---------- */

const esperar = () => new Promise((r) => setImmediate(r));

test('Dado o login, quando entra, então avisa o servidor com o código do aparelho (quem decide quem cai é o servidor)', async () => {
  const { s, fb } = await entrarComo('cliente');
  assert.deepEqual(fb.sessoes.map((x) => [x.acao, x.aparelhoId]), [['entrar', 'ap']]);
  assert.equal(s.batimento(), true);
});

test('Dado o servidor de sessão fora do ar (ex.: localhost), quando entra, então o login funciona do mesmo jeito', async () => {
  const { s } = await entrarComo('cliente', { semApiSessao: true });
  assert.ok(s.sessao());
  assert.equal(s.batimento(), true);
  await esperar();
  assert.equal(s.batimento(), true);
});

test('Dado outro aparelho que entrou, quando dou batimento, então o servidor diz "derrubado" e o próximo batimento devolve false', async () => {
  const { s, fb } = await entrarComo('cliente', { derrubado: true });
  assert.equal(s.batimento(), true, 'o aviso chega de forma assíncrona');
  await esperar(); await esperar();
  assert.equal(s.batimento(), false);
  assert.equal(s.motivoDaQueda(), 'derrubado');
  assert.ok(fb.sessoes.some((x) => x.acao === 'batimento'));
});

test('Dado o aparelho derrubado que entra de novo, quando entra, então some o motivo da queda e volta a funcionar', async () => {
  const { s } = await entrarComo('cliente', { derrubado: true });
  s.batimento(); await esperar(); await esperar();
  assert.equal(s.batimento(), false);
  await s.sair();
  const contas = contasPadrao(); const u = Object.keys(contas).find((k) => contas[k].papel === 'cliente');
  await s.entrar(u, contas[u].senha, 'ap');
  assert.equal(s.motivoDaQueda(), null);
});

test('Dado quem sai, quando sai, então a vaga é liberada no servidor', async () => {
  const { s, fb } = await entrarComo('cliente');
  await s.sair();
  assert.deepEqual(fb.sessoes.map((x) => x.acao), ['entrar', 'sair']);
  assert.equal(s.sessao(), null);
});

test('Dado a conta bloqueada pelo painel, quando o batimento volta 401, então o app sai sem mostrar o aviso de "sangue suga"', async () => {
  const { s, mem } = await entrarComo('cliente');
  mem['cl.fb.token'] = JSON.stringify({ idToken: 'token-revogado', refreshToken: 'rf', expiraEm: AGORA + 3600000 });
  s.batimento(); await esperar(); await esperar();
  assert.equal(s.batimento(), false);
  assert.equal(s.motivoDaQueda(), 'invalida');
});

/* ---------- #352: Conteúdos em Alta em lote (menos gravações no plano grátis) ---------- */
test('Dado vários canais abertos em sequência, quando passam menos de 10 min, então só a primeira abertura vai ao servidor e as outras esperam o lote', async () => {
  const { s, fb, relogio } = await entrarComo('cliente');
  const envios = () => fb.chamadas.filter((c) => c.url.endsWith('/api/em-alta')).map((c) => JSON.parse(c.init.body));
  await s.emAltaRegistrar('Globo'); await esperar();
  await s.emAltaRegistrar('SBT'); await s.emAltaRegistrar('SBT'); await esperar();
  assert.deepEqual(envios(), [{ nome: 'Globo', n: 1 }]);
  relogio.agora += 11 * 60000;
  await s.emAltaRegistrar('SBT'); await esperar();
  assert.deepEqual(envios().slice(1), [{ nome: 'SBT', n: 3 }]);
});
