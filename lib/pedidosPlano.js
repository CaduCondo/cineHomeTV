/**
 * Pedido de plano feito pelo próprio usuário (02/jan/2027, pedido do CaDu). Roda em api/sessao.js (mesma função do
 * login de telas, para não passar de 12 funções no plano Hobby da Vercel).
 *
 * Fluxo: o usuário escolhe plano e telas, vê o preço e toca em "Pedir este plano". Aqui só nasce um PEDIDO PENDENTE:
 * nenhum acesso é liberado. Ele paga por fora e o administrador dá a baixa no painel (lib/pagamentos.js), que renova
 * o plano e encerra o pedido. O plano é pelo USO DO APP, com a lista do próprio usuário; nunca promete canais/filmes.
 * O PREÇO vem da tabela do servidor (app/js/regras-financeiro.js), nunca do aparelho.
 * A coleção `pedidosPlano` não tem regra de leitura nem de gravação: só o servidor (chave de serviço) mexe nela.
 */
const F = require('../app/js/regras-financeiro.js');
const { ErroDeAparelho } = require('./aparelhos');

/** Um pedido por usuário (o id é o uid): pedir de novo troca a escolha em vez de juntar pedidos. */
async function pedirPlano({ db, uid, corpo, agora }) {
  const u = await db.doc('usuarios/' + uid).get();
  if (!u.exists) throw new ErroDeAparelho('nao_autorizado', 403, 'Conta não encontrada.');
  if (u.data().papel === 'admin') throw new ErroDeAparelho('admin', 400, 'O administrador não precisa pedir plano.');
  const v = F.validarPedido(corpo || {});
  if (!v.ok) throw new ErroDeAparelho(v.codigo, 400, v.erro);
  const pedido = { uid, usuario: u.data().usuario, plano: v.dados.plano, telas: v.dados.telas, centavos: v.dados.centavos, estado: 'pendente', criadoEm: agora || Date.now() };
  await db.doc('pedidosPlano/' + uid).set(pedido);
  return { ok: true, pedido: paraTela(pedido) };
}

/** O pedido pendente do próprio usuário (ou null). */
async function meuPedido({ db, uid }) {
  const s = await db.doc('pedidosPlano/' + uid).get();
  return { ok: true, pedido: s.exists && s.data().estado === 'pendente' ? paraTela(s.data()) : null };
}

/** O usuário desistiu do pedido. */
async function cancelarPedido({ db, uid }) {
  await db.doc('pedidosPlano/' + uid).delete();
  return { ok: true };
}

function paraTela(p) { return { plano: p.plano, telas: p.telas, centavos: p.centavos, criadoEm: p.criadoEm }; }

module.exports = { pedirPlano, meuPedido, cancelarPedido };
