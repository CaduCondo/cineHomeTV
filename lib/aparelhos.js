/**
 * Telas ao mesmo tempo (aparelhos conectados) no servidor. Roda na função da Vercel (api/sessao.js).
 * Recebe `db` (Firebase Admin) de fora para os testes usarem o emulador.
 *
 * Regra do Cadu (09/dez/2026): o aparelho NOVO sempre entra; se passar do limite de telas do plano,
 * o mais antigo é derrubado e, no próximo batimento, vê o aviso e volta ao login. Quem decide quem cai é
 * R.decidirEntrada (app/js/rules.js), a mesma regra do modo de teste.
 *
 * Por que no servidor: só ele grava em usuarios/{uid}/aparelhos (firestore.rules: write = false para o aparelho);
 * se o aparelho gravasse, quem quisesse poderia se esconder do limite.
 *
 * Custo no Firestore (plano Spark: 20 mil gravações e 50 mil leituras por dia): o batimento só GRAVA o sinal a cada
 * 60 s (a janela de "online" é 120 s), em vez de a cada 30 s.
 */
const R = require('../app/js/rules.js');
const { sincronizarAcesso } = require('./acesso');

const REGRA_ID = /^[A-Za-z0-9_-]{1,64}$/;
const GRAVA_SINAL_A_CADA_MS = 120000; // #352: 1 gravação a cada 2 min por aparelho (era 1 por minuto)
const LIMPA_DEPOIS_DE_MS = 7 * 24 * 3600 * 1000; // aparelho sem sinal há 7 dias some da lista

const ms = (v) => (v === null || v === undefined ? null : typeof v === 'number' ? v : v.toMillis ? v.toMillis() : Date.parse(v));

class ErroDeAparelho extends Error {
  constructor(codigo, status, mensagem) { super(mensagem || codigo); this.codigo = codigo; this.status = status || 400; }
}

function validarId(aparelhoId) {
  if (typeof aparelhoId !== 'string' || !REGRA_ID.test(aparelhoId)) throw new ErroDeAparelho('aparelho_invalido', 400, 'Código do aparelho inválido.');
}

/** Quantas telas o usuário pode usar agora (mesma conta do login: administrador sem limite, sem plano = 0). */
async function limiteDeTelas(db, uid, agora) {
  const u = await db.doc('usuarios/' + uid).get();
  if (!u.exists) throw new ErroDeAparelho('nao_autorizado', 403, 'Conta não encontrada.');
  const periodos = (await db.collection('usuarios/' + uid + '/periodos').get()).docs.map((d) => {
    const p = d.data();
    return { plano: p.plano, telas: p.telas, inicio: new Date(ms(p.inicio)), fim: p.fim === null || p.fim === undefined ? null : new Date(ms(p.fim)) };
  });
  return R.telasPermitidas(periodos, u.data().papel, new Date(agora));
}

/**
 * O aparelho entrou (login feito). Registra e derruba o(s) mais antigo(s) se passou do limite.
 * Retorna { ok:true, derrubados:[ids] }.
 */
async function entrar({ db, uid, aparelhoId, agora }) {
  validarId(aparelhoId);
  agora = agora || Date.now();
  const limite = await limiteDeTelas(db, uid, agora);
  // Mantém `planoAte` em dia no login: é ele que a regra do banco usa para abrir (ou fechar) a lista importada (issue #359).
  await sincronizarAcesso({ db, uid, agora });
  // Sem plano (nunca teve, ou venceu): ENTRA e navega só no conteúdo grátis. Não ocupa tela nem derruba ninguém.
  if (limite <= 0) return { ok: true, semPlano: true, derrubados: [] };
  const colecao = db.collection('usuarios/' + uid + '/aparelhos');
  const docs = (await colecao.get()).docs;
  const lista = docs.map((d) => { const a = d.data(); return { id: d.id, entrouEm: ms(a.entrouEm) || 0, ultimoSinal: ms(a.ultimoSinal) || 0, derrubado: !!a.derrubado }; });
  const decisao = R.decidirEntrada(lista, aparelhoId, limite, agora);
  if (!decisao.ok) throw new ErroDeAparelho('plano_vencido', 403, 'Seu plano venceu.'); // só por segurança: limite <= 0 já saiu acima

  const lote = db.batch();
  lote.set(colecao.doc(aparelhoId), { entrouEm: agora, ultimoSinal: agora, derrubado: false });
  decisao.derrubar.forEach((id) => lote.set(colecao.doc(id), { derrubado: true, derrubadoEm: agora }, { merge: true }));
  lista.filter((a) => a.id !== aparelhoId && agora - a.ultimoSinal > LIMPA_DEPOIS_DE_MS).forEach((a) => lote.delete(colecao.doc(a.id)));
  await lote.commit();
  return { ok: true, derrubados: decisao.derrubar };
}

/**
 * "Estou aberto". Só responde { ok:false, codigo:'derrubado' } quando OUTRO aparelho derrubou este de verdade
 * (documento marcado como derrubado).
 *
 * Causa do "deslogando a todo momento" (25/dez/2026): antes, aparelho sem registro também era tratado como
 * derrubado. Se o registro do login falhasse (servidor fora do ar, função sem a chave, rede caindo), o primeiro
 * batimento depois jogava o usuário no login. Agora aparelho sem registro, ou que ficou sem sinal além da janela
 * de "online" (TV em espera, celular com a tela apagada), volta sozinho pela mesma regra do login: entra e, se
 * passar do limite de telas do plano, o mais antigo cai. Assim o limite continua valendo e ninguém é desligado
 * por falha nossa.
 */
async function batimento({ db, uid, aparelhoId, agora }) {
  validarId(aparelhoId);
  agora = agora || Date.now();
  const ref = db.doc('usuarios/' + uid + '/aparelhos/' + aparelhoId);
  const snap = await ref.get();
  if (snap.exists && snap.data().derrubado) return { ok: false, codigo: 'derrubado' };
  const ultimo = snap.exists ? ms(snap.data().ultimoSinal) || 0 : 0;
  if (!snap.exists || agora - ultimo > R.JANELA_ONLINE_MS) {
    const r = await entrar({ db, uid, aparelhoId, agora });
    return { ok: true, reentrou: true, derrubados: r.derrubados };
  }
  if (agora - ultimo >= GRAVA_SINAL_A_CADA_MS) await ref.update({ ultimoSinal: agora });
  return { ok: true };
}

/** O usuário saiu: libera a vaga na hora. */
async function sair({ db, uid, aparelhoId }) {
  validarId(aparelhoId);
  await db.doc('usuarios/' + uid + '/aparelhos/' + aparelhoId).delete();
  return { ok: true };
}

module.exports = { entrar, batimento, sair, ErroDeAparelho };
