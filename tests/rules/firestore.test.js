/**
 * Testes das regras de segurança do Firestore (equivalente ao "RLS").
 * Rodam no emulador local: nenhum dado real é tocado. Comando: npm run test:rules
 * Cenários em BDD (Dado/Quando/Então) nos nomes dos testes.
 */
const { test, before, after, beforeEach } = require('node:test');
const fs = require('node:fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs } = require('firebase/firestore');

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'cinehometv-teste',
    firestore: { rules: fs.readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8085 }
  });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  // Dados de partida gravados "pelo servidor" (sem passar pelas regras).
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'usuarios/admin1'), { papel: 'admin', usuario: '5511982069969' });
    // ana tem plano ativo (planoAte no futuro); bia acabou de se cadastrar (null); caio tinha plano e venceu; dani é conta antiga sem o campo.
    await setDoc(doc(db, 'usuarios/ana'), { papel: 'cliente', usuario: '5511911111111', planoAte: new Date(Date.now() + 30 * 86400000) });
    await setDoc(doc(db, 'usuarios/bia'), { papel: 'cliente', usuario: '5511922222222', planoAte: null });
    await setDoc(doc(db, 'usuarios/caio'), { papel: 'cliente', usuario: '5511933333333', planoAte: new Date(Date.now() - 86400000) });
    await setDoc(doc(db, 'usuarios/dani'), { papel: 'cliente', usuario: '5511944444444' });
    await setDoc(doc(db, 'usuarios/ana/periodos/p1'), { plano: 'mensal', telas: 2 });
    await setDoc(doc(db, 'catalogo/lista'), { filmes: 10 });
    await setDoc(doc(db, 'segredos/lista'), { url: 'x', senha: 'y' });
    await setDoc(doc(db, 'pedidosPix/o1'), { uid: 'ana', estado: 'pendente' });
  });
});
const como = (uid) => env.authenticatedContext(uid).firestore();
const anonimo = () => env.unauthenticatedContext().firestore();

test('Dado alguém sem login, quando tenta ler qualquer coisa, então é negado', async () => {
  await assertFails(getDoc(doc(anonimo(), 'usuarios/ana')));
  await assertFails(getDoc(doc(anonimo(), 'catalogo/lista')));
});

test('Dado um cliente, quando lê a própria conta, então consegue; a conta de outro, não', async () => {
  await assertSucceeds(getDoc(doc(como('ana'), 'usuarios/ana')));
  await assertFails(getDoc(doc(como('ana'), 'usuarios/bia')));
});

test('Dado o administrador, quando lê a conta de qualquer cliente, então consegue', async () => {
  await assertSucceeds(getDoc(doc(como('admin1'), 'usuarios/ana')));
});

test('Dado um cliente, quando tenta virar administrador, então é negado', async () => {
  await assertFails(updateDoc(doc(como('ana'), 'usuarios/ana'), { papel: 'admin' }));
  await assertFails(setDoc(doc(como('ana'), 'usuarios/ana'), { papel: 'admin' }));
});

test('Dado um cliente, quando tenta dar plano a si mesmo, então é negado', async () => {
  await assertFails(setDoc(doc(como('ana'), 'usuarios/ana/periodos/p2'), { plano: 'anual', telas: 5 }));
  await assertSucceeds(getDoc(doc(como('ana'), 'usuarios/ana/periodos/p1')));
});

test('#353: dados pessoais (perfil, favorito) não vão para o banco: nem na própria conta nem na de outro', async () => {
  await assertFails(setDoc(doc(como('ana'), 'usuarios/ana/perfis/p1'), { nome: 'Ana' }));
  await assertFails(setDoc(doc(como('ana'), 'usuarios/ana/perfis/p1/favoritos/f1'), { chave: 'movie:1' }));
  await assertFails(setDoc(doc(como('ana'), 'usuarios/bia/perfis/p1'), { nome: 'X' }));
});

test('Dado a lista do administrador, quando um cliente tenta ler ou gravar o catálogo, então é negado; o administrador grava', async () => {
  await assertFails(getDoc(doc(como('ana'), 'catalogo/lista'))); // desde 02/jan/2027 nem o cliente com plano lê a lista do administrador
  await assertFails(setDoc(doc(como('ana'), 'catalogo/lista'), { filmes: 1 }));
  await assertSucceeds(setDoc(doc(como('admin1'), 'catalogo/lista'), { filmes: 99 }));
});

test('Dado os segredos da lista, quando QUALQUER um (até o administrador) tenta ler ou gravar, então é negado', async () => {
  await assertFails(getDoc(doc(como('ana'), 'segredos/lista')));
  await assertFails(getDoc(doc(como('admin1'), 'segredos/lista')));
  await assertFails(setDoc(doc(como('admin1'), 'segredos/lista'), { url: 'z' }));
});

test('Dado um pedido Pix, quando o cliente cria PENDENTE para si, então consegue; marcar como pago, não', async () => {
  await assertSucceeds(setDoc(doc(como('ana'), 'pedidosPix/o2'), { uid: 'ana', estado: 'pendente' }));
  await assertFails(setDoc(doc(como('ana'), 'pedidosPix/o3'), { uid: 'ana', estado: 'pago' }));
  await assertFails(setDoc(doc(como('ana'), 'pedidosPix/o4'), { uid: 'bia', estado: 'pendente' }));
  await assertFails(updateDoc(doc(como('ana'), 'pedidosPix/o1'), { estado: 'pago' }));
  await assertSucceeds(updateDoc(doc(como('admin1'), 'pedidosPix/o1'), { estado: 'pago' }));
});

test('Dado pedidos Pix, quando um cliente lista os de outro, então é negado', async () => {
  await assertFails(getDoc(doc(como('bia'), 'pedidosPix/o1')));
  await assertSucceeds(getDoc(doc(como('ana'), 'pedidosPix/o1')));
});

test('Dado uma coleção que não existe nas regras, quando alguém tenta usar, então é negado', async () => {
  await assertFails(setDoc(doc(como('admin1'), 'qualquer/coisa'), { a: 1 }));
  await assertFails(getDocs(collection(como('admin1'), 'qualquer')));
});

test('Dado os pagamentos (baixa manual), quando qualquer aparelho tenta ler ou gravar, então é negado: só o servidor mexe em dinheiro', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'pagamentos/x1'), { uid: 'ana', centavos: 4990 }); });
  await assertFails(getDoc(doc(como('ana'), 'pagamentos/x1')));
  await assertFails(getDoc(doc(como('admin1'), 'pagamentos/x1')));
  await assertFails(getDocs(collection(como('admin1'), 'pagamentos')));
  await assertFails(setDoc(doc(como('admin1'), 'pagamentos/x2'), { uid: 'ana', centavos: 1 }));
  await assertFails(updateDoc(doc(como('ana'), 'pagamentos/x1'), { centavos: 1 }));
  await assertFails(deleteDoc(doc(como('admin1'), 'pagamentos/x1')));
});

test('Dado os pedidos de plano, quando aparelho (cliente ou administrador) tenta ler ou gravar, então é negado: só o servidor', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'pedidosPlano/ana'), { uid: 'ana', plano: 'mensal', telas: 1, estado: 'pendente' }); });
  await assertFails(getDoc(doc(como('ana'), 'pedidosPlano/ana')));
  await assertFails(getDoc(doc(como('admin1'), 'pedidosPlano/ana')));
  await assertFails(setDoc(doc(como('ana'), 'pedidosPlano/ana'), { uid: 'ana', plano: 'anual', telas: 5, centavos: 1, estado: 'pendente' }));
  await assertFails(deleteDoc(doc(como('ana'), 'pedidosPlano/ana')));
});

test('Dado um pedido Pix, quando o cliente tenta apagar, então é negado', async () => {
  await assertFails(deleteDoc(doc(como('ana'), 'pedidosPix/o1')));
});

test('Dado o cache do TMDB, quando um usuário logado lê é permitido; gravar pelo aparelho é negado (#161)', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'cache_titulos/filme_x'), { atualizadoEm: 1 }); });
  await assertSucceeds(getDoc(doc(como('ana'), 'cache_titulos/filme_x')));
  await assertFails(getDoc(doc(anonimo(), 'cache_titulos/filme_x')));
  await assertFails(setDoc(doc(como('ana'), 'cache_titulos/filme_y'), { atualizadoEm: 2 }));
  await assertFails(setDoc(doc(como('admin1'), 'cache_titulos/filme_y'), { atualizadoEm: 2 }));
});

test('Dado o código de recuperação de senha, quando QUALQUER um (até o administrador) tenta ler ou gravar, então é negado (só o servidor mexe)', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'recuperacoes/ana'), { hash: 'x', expira: 1 }); });
  for (const uid of ['ana', 'admin1']) {
    await assertFails(getDoc(doc(como(uid), 'recuperacoes/ana')));
    await assertFails(setDoc(doc(como(uid), 'recuperacoes/ana'), { hash: 'y', expira: 9e15 }));
  }
  await assertFails(getDoc(doc(anonimo(), 'recuperacoes/ana')));
});

test('Dado um cliente, quando tenta gravar o e-mail da própria conta direto no banco, então é negado (só o servidor valida e grava)', async () => {
  await assertFails(updateDoc(doc(como('ana'), 'usuarios/ana'), { email: 'ana@exemplo.com' }));
});

// ---- A lista importada é SÓ do administrador (issue #359; decisão do CaDu, 02/jan/2027). O bloqueio é do BANCO, não só da tela. ----
test('Dado um usuário SEM plano (recém-cadastrado), quando tenta ler a lista importada, então o banco nega', async () => {
  await assertFails(getDoc(doc(como('bia'), 'catalogo/lista')));
  await assertFails(getDoc(doc(como('bia'), 'catalogo/atual')));
  await assertFails(getDocs(collection(como('bia'), 'catalogo')));
});
test('Dado um usuário cujo plano VENCEU ou uma conta antiga sem planoAte, quando tenta ler a lista importada, então o banco nega', async () => {
  await assertFails(getDoc(doc(como('caio'), 'catalogo/lista')));
  await assertFails(getDoc(doc(como('dani'), 'catalogo/lista')));
});
test('Dado um usuário COM plano ativo, quando tenta ler ou gravar a lista importada do administrador, então o banco nega (ele cadastra a PRÓPRIA lista)', async () => {
  await assertFails(getDoc(doc(como('ana'), 'catalogo/lista')));
  await assertFails(getDoc(doc(como('ana'), 'catalogo/atual')));
  await assertFails(getDocs(collection(como('ana'), 'catalogo')));
  await assertFails(setDoc(doc(como('ana'), 'catalogo/lista'), { filmes: 1 }));
});
test('Dado o administrador, quando lê e grava a lista importada, então consegue', async () => {
  await assertSucceeds(getDoc(doc(como('admin1'), 'catalogo/lista')));
  await assertSucceeds(setDoc(doc(como('admin1'), 'catalogo/lista'), { filmes: 99 }));
});
test('Dado um usuário sem plano, quando tenta se dar acesso gravando planoAte, então é negado', async () => {
  await assertFails(updateDoc(doc(como('bia'), 'usuarios/bia'), { planoAte: new Date(Date.now() + 999 * 86400000) }));
  await assertFails(setDoc(doc(como('bia'), 'usuarios/bia'), { papel: 'cliente', planoAte: new Date(Date.now() + 999 * 86400000) }));
});
test('Dado os códigos pendentes do cadastro, quando o aparelho tenta ler ou gravar, então é negado (só o servidor)', async () => {
  await assertFails(setDoc(doc(como('bia'), 'cadastros_pendentes/x'), { hash: 'x' }));
  await assertFails(getDoc(doc(anonimo(), 'cadastros_pendentes/x')));
});
test('Dado a coleção de limites do cadastro, quando o aparelho tenta ler ou gravar, então é negado (só o servidor)', async () => {
  await assertFails(setDoc(doc(como('bia'), 'limites_cadastro/x'), { n: 0 }));
  await assertFails(getDoc(doc(como('bia'), 'limites_cadastro/x')));
});
test('Dado o conteúdo grátis do administrador, quando qualquer conta logada lê, então consegue; sem login e gravação pelo aparelho (até admin) são negados', async () => {
  await assertSucceeds(getDoc(doc(como('bia'), 'gratis/g-x')));
  await assertSucceeds(getDoc(doc(como('ana'), 'gratis/g-x')));
  await assertFails(getDoc(doc(anonimo(), 'gratis/g-x')));
  await assertFails(setDoc(doc(como('admin1'), 'gratis/g-x'), { nome: 'X' })); // só o servidor grava, depois de validar licença e prova
  await assertFails(setDoc(doc(como('ana'), 'gratis/g-x'), { nome: 'X' }));
});
