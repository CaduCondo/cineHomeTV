/**
 * Acesso à lista importada (tipo de usuário, issue #359). Roda no servidor, com a chave de serviço.
 *
 * Por quê: as regras do banco (firestore.rules) não conseguem "somar períodos de plano". Então o SERVIDOR guarda no
 * documento do usuário o campo `planoAte` (até quando o plano vale; null = sem plano) e a regra do banco só compara
 * esse campo com a hora do banco. O aparelho não consegue gravar `planoAte` (regra: write = false em usuarios/).
 * Vencer sozinho não exige nova gravação: a regra compara `planoAte` com o relógio do banco.
 */
const R = require('../app/js/rules.js');

const SEM_FIM = new Date('9999-12-31T00:00:00Z'); // plano que não vence (Grátis do administrador)

const ms = (v) => (v === null || v === undefined ? null : typeof v === 'number' ? v : v.toMillis ? v.toMillis() : Date.parse(v));

/** Lê os períodos do usuário no banco no formato de app/js/rules.js. */
async function lerPeriodos(db, uid) {
  return (await db.collection('usuarios/' + uid + '/periodos').get()).docs.map((d) => {
    const p = d.data();
    return { plano: p.plano, telas: p.telas, inicio: new Date(ms(p.inicio)), fim: p.fim === null || p.fim === undefined ? null : new Date(ms(p.fim)) };
  });
}

/**
 * Calcula e grava `planoAte` só se mudou. Devolve { planoAte: Date|null, mudou: boolean }.
 * Chame depois de QUALQUER mudança de plano (criar usuário, baixa do Pix) e no login.
 */
async function sincronizarAcesso({ db, uid, agora }) {
  const quando = new Date(agora || Date.now());
  const ref = db.doc('usuarios/' + uid);
  const snap = await ref.get();
  if (!snap.exists) return { planoAte: null, mudou: false };
  const periodos = await lerPeriodos(db, uid);
  let novo = null;
  if (R.planoAtivo(periodos, quando)) novo = R.fimDoAcesso(periodos) || SEM_FIM;
  const atual = snap.data().planoAte;
  const igual = ms(atual) === (novo ? novo.getTime() : null) && 'planoAte' in snap.data();
  if (igual) return { planoAte: novo, mudou: false };
  await ref.update({ planoAte: novo });
  return { planoAte: novo, mudou: true };
}

module.exports = { sincronizarAcesso, lerPeriodos, SEM_FIM };
