/**
 * Controle de pagamentos do administrador (pedido do CaDu, 02/jan/2027). Roda na função da Vercel (api/admin.js).
 * Recebe `auth` e `db` (Firebase Admin) de fora para os testes usarem o emulador.
 *
 * Como funciona: o usuário escolhe o plano e paga por fora; o administrador dá a BAIXA aqui. A baixa:
 *   1. confere os dados (app/js/regras-financeiro.js, as mesmas regras do teste);
 *   2. cria o período do plano (R.novoPeriodo: empilha depois do plano atual) em usuarios/{uid}/periodos;
 *   3. guarda o recibo em pagamentos/{id} (quem deu a baixa, quando, valor em centavos);
 *   4. atualiza `planoAte` (lib/acesso.js) para o banco saber até quando o plano do app vale.
 * A baixa só renova o PLANO DO APP. Ela nunca libera a lista importada pelo administrador.
 * A coleção `pagamentos` não tem regra de leitura: nenhum aparelho lê; só esta função (chave de serviço).
 */
const R = require('../app/js/rules.js');
const F = require('../app/js/regras-financeiro.js');
const { ErroDeNegocio } = require('./criarUsuario');
const { lerPeriodos, sincronizarAcesso } = require('./acesso');
const { listarUsuarios } = require('./adminUsuarios');

async function exigirAdmin(db, uid) {
  const snap = await db.doc('usuarios/' + uid).get();
  if (!snap.exists || snap.data().papel !== 'admin') throw new ErroDeNegocio('nao_autorizado', 403, 'Só o administrador usa o painel.');
}

const ms = (v) => (v === null || v === undefined ? null : typeof v === 'number' ? v : v.toMillis ? v.toMillis() : Date.parse(v));

/** Registra a baixa. dados: { uid, plano, telas, valor, forma, pagoEm? }. Devolve { pagamento, periodo }. */
async function registrarBaixa({ db, adminUid, dados, agora }) {
  await exigirAdmin(db, adminUid);
  agora = agora || new Date();
  const alvoRef = db.doc('usuarios/' + String(dados && dados.uid));
  const alvo = await alvoRef.get();
  if (!dados || !dados.uid || !alvo.exists) throw new ErroDeNegocio('usuario_inexistente', 404, 'Usuário não encontrado.');
  const v = F.validarBaixa(Object.assign({}, dados, { usuarioPapel: alvo.data().papel }), agora);
  if (!v.ok) throw new ErroDeNegocio(v.codigo, 400, v.erro);

  const pagRef = db.collection('pagamentos').doc();
  let periodo;
  await db.runTransaction(async (tx) => {
    // Lê os períodos DENTRO da transação: duas baixas seguidas não podem começar no mesmo dia e se atropelar.
    const docs = await tx.get(alvoRef.collection('periodos'));
    const periodos = docs.docs.map((d) => { const p = d.data(); return { plano: p.plano, telas: p.telas, inicio: new Date(ms(p.inicio)), fim: p.fim == null ? null : new Date(ms(p.fim)) }; });
    periodo = R.novoPeriodo(periodos, v.dados.plano, v.dados.telas, agora);
    tx.set(alvoRef.collection('periodos').doc('pg-' + pagRef.id), { plano: periodo.plano, telas: periodo.telas, inicio: periodo.inicio, fim: periodo.fim, origem: 'baixa', pagamentoId: pagRef.id });
    tx.set(pagRef, {
      uid: dados.uid, usuario: alvo.data().usuario, plano: v.dados.plano, telas: v.dados.telas, centavos: v.dados.centavos, forma: v.dados.forma,
      pagoEm: v.dados.pagoEm, registradoEm: agora.getTime(), registradoPor: adminUid, periodoId: 'pg-' + pagRef.id, estornado: false
    });
  });
  await sincronizarAcesso({ db, uid: dados.uid, agora });
  await db.doc('pedidosPlano/' + dados.uid).delete().catch(() => {}); // a baixa atende o pedido do usuário (se havia)
  return { pagamentoId: pagRef.id, usuario: alvo.data().usuario, periodo: { plano: periodo.plano, telas: periodo.telas, inicio: periodo.inicio.getTime(), fim: periodo.fim ? periodo.fim.getTime() : null } };
}

/** Estorna uma baixa registrada errada: some da receita e o período sai do usuário (só a última baixa dele). */
async function estornarBaixa({ db, adminUid, pagamentoId, agora }) {
  await exigirAdmin(db, adminUid);
  agora = agora || new Date();
  const ref = db.doc('pagamentos/' + String(pagamentoId));
  const snap = await ref.get();
  if (!pagamentoId || !snap.exists) throw new ErroDeNegocio('pagamento_inexistente', 404, 'Pagamento não encontrado.');
  const pag = Object.assign({ id: ref.id }, snap.data());
  const docs = (await db.collection('usuarios/' + pag.uid + '/periodos').get()).docs.map((d) => { const p = d.data(); return { id: d.id, inicio: ms(p.inicio), fim: ms(p.fim) }; });
  const v = F.podeEstornar(pag, docs);
  if (!v.ok) {
    const txt = { ja_estornado: 'Este pagamento já foi estornado.', estorno_so_da_ultima: 'Só dá para estornar a última baixa do usuário (existe plano empilhado depois dela).', periodo_inexistente: 'O período deste pagamento não existe mais.' };
    throw new ErroDeNegocio(v.codigo, 409, txt[v.codigo]);
  }
  await db.doc('usuarios/' + pag.uid + '/periodos/' + pag.periodoId).delete();
  await ref.update({ estornado: true, estornadoEm: agora.getTime(), estornadoPor: adminUid });
  await sincronizarAcesso({ db, uid: pag.uid, agora });
  return { pagamentoId: ref.id };
}

/** Tudo do painel financeiro: resumo (receita, vencimentos) + os últimos pagamentos. */
async function listarFinanceiro({ auth, db, adminUid, agora }) {
  await exigirAdmin(db, adminUid);
  agora = agora || new Date();
  const docs = (await db.collection('pagamentos').orderBy('pagoEm', 'desc').limit(1000).get()).docs;
  const pagamentos = docs.map((d) => Object.assign({ id: d.id }, d.data()));
  const { usuarios } = await listarUsuarios({ auth, db, adminUid, agora });
  // Pedidos de plano pendentes: o PREÇO é o da tabela do servidor (o que o aparelho mandou, se mandou, não vale).
  const pedidos = (await db.collection('pedidosPlano').get()).docs.map((d) => d.data()).filter((p) => p.estado === 'pendente')
    .map((p) => ({ uid: p.uid, usuario: p.usuario, plano: p.plano, telas: p.telas, centavos: F.precoDoPlano(p.plano, p.telas), criadoEm: p.criadoEm }))
    .filter((p) => p.centavos !== null).sort((a, b) => a.criadoEm - b.criadoEm);
  return { resumo: F.resumoFinanceiro(pagamentos, usuarios, agora), pagamentos: pagamentos.slice(0, 50).map(paraTela), pedidos };
}

/** Só o que a tela precisa (nada de quem registrou, ids internos etc.). */
function paraTela(p) {
  return { id: p.id, usuario: p.usuario, plano: p.plano, telas: p.telas, centavos: p.centavos, forma: p.forma, pagoEm: p.pagoEm, estornado: !!p.estornado };
}

/** O administrador descarta um pedido (pagou errado, desistiu, engano). */
async function descartarPedido({ db, adminUid, uid }) {
  await exigirAdmin(db, adminUid);
  await db.doc('pedidosPlano/' + String(uid)).delete();
  return { uid };
}

module.exports = { registrarBaixa, estornarBaixa, listarFinanceiro, descartarPedido };
