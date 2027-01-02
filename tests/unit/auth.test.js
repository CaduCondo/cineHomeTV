// Testes (escritos ANTES do código — TDD) do serviço de login e de criação de usuário.
// O serviço usa dados de TESTE em memória; depois troca para o Supabase sem mudar as telas.
const test = require('node:test');
const assert = require('node:assert/strict');
const { ServicoAuth, CONTAS_DE_TESTE } = require('../../app/js/auth.js');
const R = require('../../app/js/rules.js');

/** Armazenamento em memória e relógio controlado, para o teste não depender do navegador. */
function criar(agoraInicial = Date.parse('2026-11-27T12:00:00Z')) {
  const mem = {};
  const storage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  const relogio = { agora: agoraInicial };
  const s = new ServicoAuth({ storage, relogio: () => relogio.agora });
  return { s, relogio, storage };
}
const ADM = CONTAS_DE_TESTE.admin, CLI = CONTAS_DE_TESTE.cliente, VEN = CONTAS_DE_TESTE.vencido, LOT = CONTAS_DE_TESTE.lotado;

test('entra com usuário e senha certos', async () => {
  const { s } = criar();
  const r = await s.entrar(CLI.usuario, CLI.senha, 'aparelho-1');
  assert.equal(r.ok, true);
  assert.equal(s.sessao().usuario, CLI.usuario);
  assert.equal(s.sessao().papel, 'cliente');
});

test('senha errada e usuário inexistente dão EXATAMENTE a mesma resposta', async () => {
  const { s } = criar();
  const a = await s.entrar(CLI.usuario, '000000', 'a');
  const b = await s.entrar('999999', '000000', 'a');
  assert.deepEqual(a, b);
  assert.equal(R.mensagemDeErro(a.codigo), 'Usuário ou senha incorretos.');
});

test('5 erros bloqueiam; o bloqueio vale também para usuário que não existe e solta com o tempo', async () => {
  const { s, relogio } = criar();
  for (let i = 0; i < 5; i++) await s.entrar('999999', 'x', 'a');
  assert.equal((await s.entrar('999999', 'x', 'a')).codigo, 'bloqueado');
  // mesmo com a senha certa, enquanto bloqueado, não entra
  for (let i = 0; i < 5; i++) await s.entrar(CLI.usuario, 'x', 'b');
  assert.equal((await s.entrar(CLI.usuario, CLI.senha, 'b')).codigo, 'bloqueado');
  relogio.agora += 6 * 60000;
  assert.equal((await s.entrar(CLI.usuario, CLI.senha, 'b')).ok, true);
});

test('plano vencido ENTRA como sem_plano (só depois de acertar a senha) e não ocupa tela (#359)', async () => {
  const { s } = criar();
  const r = await s.entrar(VEN.usuario, VEN.senha, 'a');
  assert.equal(r.ok, true);
  assert.equal(r.tipo, 'sem_plano');
  assert.equal(s.tipo(), 'sem_plano');
  assert.equal(s.batimento(), true);
  await s.sair();
  assert.equal((await s.entrar(VEN.usuario, 'errada', 'a')).codigo, 'credenciais');
});
test('cadastro pelo próprio usuário: pede o código, sem o código certo não cria, com ele nasce sem plano e entra', async () => {
  const { s } = criar();
  const d = { usuario: '5511977776666', senha: 'Abc@1234', confirmar: 'Abc@1234', email: 'novo@exemplo.com' };
  assert.equal((await s.pedirCodigoCadastro(d)).ok, true);
  assert.equal((await s.cadastrar(Object.assign({ codigo: '000000' }, d), 'a')).codigo, 'codigo_invalido');
  const r = await s.cadastrar(Object.assign({ codigo: '123456' }, d), 'a');
  assert.equal(r.ok, true);
  assert.equal(r.tipo, 'sem_plano');
  await s.sair();
  assert.equal((await s.pedirCodigoCadastro(d)).codigo, 'usuario_existente');
  assert.equal((await s.pedirCodigoCadastro(Object.assign({}, d, { usuario: '5511977776655' }))).codigo, 'email_em_uso');
  assert.equal((await s.pedirCodigoCadastro({ usuario: '', senha: 'Abc@1234', confirmar: 'Abc@1234', email: 'a@b.com' })).codigo, 'dados_invalidos');
});

test('limite de telas: com a tela do plano em uso por outro aparelho, o NOVO entra e o antigo é derrubado', async () => {
  const { s } = criar();
  const r = await s.entrar(LOT.usuario, LOT.senha, 'meu-aparelho');
  assert.equal(r.ok, true);
  assert.equal(s.batimento(), true);
  const db = JSON.parse(s.storage.getItem('cl.mock.db'));
  assert.equal(db.aparelhos[LOT.usuario].find((a) => a.id === 'outro-aparelho').derrubado, true);
});

/** Entra em dois aparelhos da mesma conta e devolve a sessão do primeiro para "voltar" a ele (o teste usa um navegador só). */
async function doisAparelhos(s, conta, id1, id2) {
  await s.entrar(conta.usuario, conta.senha, id1);
  const sessao1 = s.storage.getItem('cl.sessao');
  const entrou2 = await s.entrar(conta.usuario, conta.senha, id2);
  const sessao2 = s.storage.getItem('cl.sessao');
  return { entrou2, voltarPara1: () => s.storage.setItem('cl.sessao', sessao1), voltarPara2: () => s.storage.setItem('cl.sessao', sessao2) };
}

test('cliente com 2 telas aceita 2 aparelhos; o 3º entra e derruba o mais antigo', async () => {
  const { s, relogio } = criar();
  assert.equal((await s.entrar(CLI.usuario, CLI.senha, 'a1')).ok, true);
  const sessao1 = s.storage.getItem('cl.sessao');
  relogio.agora += 1000;
  assert.equal((await s.entrar(CLI.usuario, CLI.senha, 'a2')).ok, true);
  assert.equal(s.batimento(), true, 'com 2 telas os dois seguem online');
  relogio.agora += 1000;
  assert.equal((await s.entrar(CLI.usuario, CLI.senha, 'a3')).ok, true);
  s.storage.setItem('cl.sessao', sessao1);
  assert.equal(s.batimento(), false, 'o a1 (mais antigo) foi derrubado');
});

test('plano de 1 tela: logar em dois aparelhos derruba o primeiro; o segundo segue online', async () => {
  const { s } = criar();
  const { entrou2, voltarPara1, voltarPara2 } = await doisAparelhos(s, LOT, 'a1', 'a2');
  assert.equal(entrou2.ok, true);
  voltarPara1();
  assert.equal(s.batimento(), false);
  voltarPara2();
  assert.equal(s.batimento(), true);
});

test('o aparelho derrubado que entra de novo volta e derruba o outro ("faça o login novamente e derrube ele")', async () => {
  const { s } = criar();
  const { voltarPara1 } = await doisAparelhos(s, LOT, 'a1', 'a2');
  voltarPara1();
  assert.equal(s.batimento(), false);
  assert.equal((await s.entrar(LOT.usuario, LOT.senha, 'a1')).ok, true);
  assert.equal(s.batimento(), true);
  const db = JSON.parse(s.storage.getItem('cl.mock.db'));
  assert.equal(db.aparelhos[LOT.usuario].find((a) => a.id === 'a2').derrubado, true);
});

test('o motivo da queda é "derrubado" (mostra o aviso); no aparelho que segue online não há motivo', async () => {
  const { s } = criar();
  const { voltarPara1, voltarPara2 } = await doisAparelhos(s, LOT, 'a1', 'a2');
  voltarPara2();
  assert.equal(s.batimento(), true);
  assert.equal(s.motivoDaQueda(), null);
  voltarPara1();
  assert.equal(s.batimento(), false);
  assert.equal(s.motivoDaQueda(), 'derrubado');
});

test('sem sinal por mais de 5 minutos, o aparelho libera a tela', async () => {
  const { s, relogio } = criar();
  await s.entrar(LOT.usuario, LOT.senha, 'x').catch(() => {});
  const { s: s2, relogio: r2 } = criar();
  await s2.entrar(CLI.usuario, CLI.senha, 'a1');
  await s2.entrar(CLI.usuario, CLI.senha, 'a2');
  r2.agora += 6 * 60000;
  assert.equal((await s2.entrar(CLI.usuario, CLI.senha, 'a3')).ok, true);
});

test('administrador entra em vários aparelhos', async () => {
  const { s } = criar();
  for (const d of ['a', 'b', 'c', 'd']) assert.equal((await s.entrar(ADM.usuario, ADM.senha, d)).ok, true);
});

test('sair derruba a sessão e libera a tela', async () => {
  const { s } = criar();
  await s.entrar(CLI.usuario, CLI.senha, 'a1');
  await s.sair();
  assert.equal(s.sessao(), null);
});

test('batimento mantém o aparelho online; aparelho derrubado é avisado', async () => {
  const { s } = criar();
  await s.entrar(CLI.usuario, CLI.senha, 'a1');
  assert.equal(s.batimento(), true);
  s.derrubarAparelho(CLI.usuario, 'a1');
  assert.equal(s.batimento(), false);
});

// ---------- criar usuário (só administrador) ----------
test('administrador cria usuário com o celular de 13 números e senha que cumpre a regra', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  const r = await s.criarUsuario({ usuario: '5511999998888', plano: 'mensal', telas: 2 });
  assert.equal(r.ok, true);
  assert.equal(r.usuario, '5511999998888');
  assert.equal(R.validarSenha(r.senha).ok, true);
  // o usuário criado consegue entrar
  const e = await s.entrar(r.usuario, r.senha, 'novo');
  assert.equal(e.ok, true);
});

test('criação exige 13 números e recusa usuário repetido', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  assert.equal((await s.criarUsuario({ usuario: '123', plano: 'mensal', telas: 1 })).codigo, 'usuario_invalido');
  assert.equal((await s.criarUsuario({ usuario: '11999998888', plano: 'mensal', telas: 1 })).codigo, 'usuario_invalido'); // 11 números não vale mais
  assert.equal((await s.criarUsuario({ plano: 'mensal', telas: 1 })).codigo, 'usuario_invalido'); // sem usuário: não há mais sorteio
  const ok = await s.criarUsuario({ usuario: '5511999998888', plano: 'mensal', telas: 1 });
  assert.equal(ok.ok, true);
  assert.equal((await s.criarUsuario({ usuario: '5511999998888', plano: 'mensal', telas: 1 })).codigo, 'usuario_existente');
});

test('degustação cria usuário com 1 tela e 2 horas', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  const r = await s.criarUsuario({ usuario: '5511999997777', plano: 'degustacao' });
  assert.equal(r.ok, true);
  assert.equal(r.periodo.telas, 1);
  assert.equal(r.periodo.fim.getTime() - r.periodo.inicio.getTime(), 2 * 3600 * 1000);
});

test('quem não é administrador não cria usuário (o servidor confere, não a tela)', async () => {
  const { s } = criar();
  await s.entrar(CLI.usuario, CLI.senha, 'a');
  assert.equal((await s.criarUsuario({ usuario: '5511999995555', plano: 'gratis', telas: 1 })).codigo, 'nao_autorizado');
});

test('sem login ninguém cria usuário', async () => {
  const { s } = criar();
  assert.equal((await s.criarUsuario({ usuario: '5511999995555', plano: 'mensal', telas: 1 })).codigo, 'nao_autorizado');
});

test('senhas não ficam guardadas em texto', async () => {
  const { storage } = criar();
  const { s } = { s: new ServicoAuth({ storage, relogio: () => 1 }) };
  await s.entrar(CLI.usuario, CLI.senha, 'a');
  assert.ok(!storage.getItem('cl.mock.db').includes(CLI.senha));
});

// ---------- recuperar senha ----------
test('pedir recuperação responde igual para usuário que existe e que não existe', async () => {
  const { s } = criar();
  assert.deepEqual(await s.pedirRecuperacao(CLI.usuario), await s.pedirRecuperacao('999999'));
});

// ---------- contratar (empilha) ----------
test('contratar um plano com outro ativo empilha e mantém as telas atuais até o fim', async () => {
  const { s, relogio } = criar();
  await s.entrar(CLI.usuario, CLI.senha, 'a1');
  const antes = s.planoAtual();
  const r = await s.contratar({ plano: 'anual', telas: 1 });
  assert.equal(r.ok, true);
  assert.equal(r.periodo.inicio.getTime(), R.fimDoPeriodo(antes).getTime()); // o novo começa quando o atual termina de verdade: fim do dia do vencimento (#472)
  assert.equal(s.planoAtual().telas, 2);
});

test('cliente não pode contratar Grátis nem Degustação', async () => {
  const { s } = criar();
  await s.entrar(CLI.usuario, CLI.senha, 'a1');
  assert.equal((await s.contratar({ plano: 'gratis', telas: 1 })).codigo, 'plano_nao_permitido');
  assert.equal((await s.contratar({ plano: 'degustacao', telas: 1 })).codigo, 'plano_nao_permitido');
});

// ---------- pagante de 4 telas com plano de 2 telas na fila (issue #62) ----------
const P4 = CONTAS_DE_TESTE.pagante4;

test('pagante de 4 telas: aceita 4 aparelhos e o 5º entra derrubando só o mais antigo', async () => {
  const { s, relogio } = criar();
  const sessoes = [];
  for (const d of ['a1', 'a2', 'a3', 'a4']) {
    assert.equal((await s.entrar(P4.usuario, P4.senha, d)).ok, true);
    sessoes.push(s.storage.getItem('cl.sessao'));
    relogio.agora += 1000;
  }
  assert.equal((await s.entrar(P4.usuario, P4.senha, 'a5')).ok, true);
  const vivos = [];
  for (const sessao of sessoes) { s.storage.setItem('cl.sessao', sessao); vivos.push(s.batimento()); }
  assert.deepEqual(vivos, [false, true, true, true]);
});

test('quando o plano de 4 telas termina, o de 2 telas começa e o limite cai para 2', async () => {
  const { s, relogio } = criar();
  await s.entrar(P4.usuario, P4.senha, 'a1');
  assert.equal(s.planoAtual().telas, 4);
  relogio.agora += 4 * 86400000; // passou do fim do primeiro plano
  await s.sair();
  assert.equal((await s.entrar(P4.usuario, P4.senha, 'b1')).ok, true);
  assert.equal(s.planoAtual().telas, 2);
  assert.equal((await s.entrar(P4.usuario, P4.senha, 'b2')).ok, true);
  const sessaoB2 = s.storage.getItem('cl.sessao');
  assert.equal((await s.entrar(P4.usuario, P4.senha, 'b3')).ok, true); // 3º aparelho no plano de 2 telas: derruba o b1
  s.storage.setItem('cl.sessao', sessaoB2);
  assert.equal(s.batimento(), true);
});

test('o pagante de 4 telas tem um plano na fila (próximo plano)', async () => {
  const { s } = criar();
  await s.entrar(P4.usuario, P4.senha, 'a1');
  const futuros = s.periodos().filter((p) => p.inicio.getTime() > relogioDe(s));
  assert.equal(futuros.length, 1);
  assert.equal(futuros[0].telas, 2);
});
function relogioDe(s) { return s.agora(); }

/* ---------- painel do administrador (#95), modo de teste ---------- */

test('Dado o administrador, quando lista usuários no modo de teste, então vê as contas de exemplo com situação e relatório', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  const r = await s.adminListar();
  assert.equal(r.ok, true);
  const cli = r.usuarios.find((u) => u.usuario === CLI.usuario);
  assert.equal(cli.situacao, 'ativo');
  assert.equal(r.usuarios.find((u) => u.usuario === VEN.usuario).situacao, 'vencido');
  assert.equal(r.relatorio.total, r.usuarios.length);
});

test('Dado um cliente bloqueado pelo administrador, quando tenta entrar, então vê a MESMA mensagem de senha errada', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  assert.deepEqual(await s.adminBloqueio(CLI.usuario, true), { ok: true, uid: CLI.usuario, bloqueado: true });
  await s.sair();
  const bloqueado = await s.entrar(CLI.usuario, CLI.senha, 'b');
  const errado = await s.entrar(VEN.usuario, '000000', 'c');
  assert.deepEqual(bloqueado, errado);
});

test('Dado um cliente liberado de novo, quando entra, então consegue', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  await s.adminBloqueio(CLI.usuario, true);
  await s.adminBloqueio(CLI.usuario, false);
  await s.sair();
  assert.equal((await s.entrar(CLI.usuario, CLI.senha, 'b')).ok, true);
});

test('Dado o modo de teste, quando o administrador tenta se bloquear ou um cliente tenta bloquear, então é recusado', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  assert.equal((await s.adminBloqueio(ADM.usuario, true)).codigo, 'nao_bloqueia_admin');
  await s.sair();
  await s.entrar(CLI.usuario, CLI.senha, 'b');
  assert.equal((await s.adminBloqueio(VEN.usuario, true)).codigo, 'nao_autorizado');
  assert.equal((await s.adminListar()).codigo, 'nao_autorizado');
});

/* ---------- lista publicada para todos (#97), modo de teste ---------- */

test('Dado o administrador no modo de teste, quando publica, então o administrador recebe a versão e os pedaços, e o cliente NÃO (catalogo/* é só do admin)', async () => {
  const { s, relogio } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  const r = await s.publicarLista({ kind: 'm3u', name: 'Minha' }, ['{"n":0,"t":2}', '{"n":1,"t":2}']);
  assert.equal(r.ok, true);
  const v = await s.versaoPublicada();
  await s.sair();
  await s.entrar(CLI.usuario, CLI.senha, 'b');
  assert.equal((await s.versaoPublicada()).codigo, 'nao_autorizado');
  assert.equal(v.versao, r.versao); assert.equal(v.meta.name, 'Minha'); assert.equal(v.pedacos.length, 2);
  assert.equal(await s.baixarPedaco(v.pedacos[1]), '{"n":1,"t":2}');
  relogio.agora += 1000;
  assert.equal((await s.publicarLista({}, ['x'])).codigo, 'nao_autorizado');
});

test('Dado nenhuma publicação no modo de teste, quando confere, então a versão é vazia', async () => {
  const { s } = criar();
  await s.entrar(ADM.usuario, ADM.senha, 'a');
  assert.deepEqual(await s.versaoPublicada(), { ok: true, versao: null });
});

test('Dado o código certo, quando troca a senha, então a nova vale no login e a fraca é recusada', async () => {
  const { s } = criar();
  await s.pedirRecuperacao('5511911111111');
  await s.confirmarRecuperacao('5511911111111', '123456', 'ap-1');
  assert.equal((await s.trocarSenha('abc')).codigo, 'senha_fraca');
  assert.deepEqual(await s.trocarSenha('Nova@1234'), { ok: true });
  await s.sair();
  assert.equal((await s.entrar('5511911111111', 'Nova@1234', 'ap-2')).ok, true);
  assert.equal((await s.entrar('5511911111111', 'Teste@222', 'ap-3')).ok, false);
});
