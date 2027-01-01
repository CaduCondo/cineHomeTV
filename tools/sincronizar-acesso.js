/**
 * Grava `planoAte` em TODAS as contas que ainda não têm (issue #456). Rode UMA vez em cada ambiente, ANTES de publicar
 * a regra nova do banco, para ninguém com plano ficar sem ver a lista até o próximo login.
 * Uso (no PC do Cadu):
 *   set GOOGLE_APPLICATION_CREDENTIALS=C:\caminho\chave-do-projeto.json   (chave de serviço, FORA do repositório)
 *   node tools/sincronizar-acesso.js dev     (ou: prod)
 * Pode rodar mais de uma vez: só grava quando muda. Não mexe em senha, plano nem papel.
 */
const admin = require('firebase-admin');
const { sincronizarAcesso } = require('../lib/acesso');

const ambiente = process.argv[2];
if (!['dev', 'prod'].includes(ambiente)) { console.error('Diga o ambiente: dev ou prod.'); process.exit(1); }
const projeto = 'cinehometv-' + ambiente;
admin.initializeApp({ projectId: projeto, credential: admin.credential.applicationDefault() });
const db = admin.firestore();

(async () => {
  let total = 0, gravados = 0, comPlano = 0;
  for (const ref of await db.collection('usuarios').listDocuments()) {
    const r = await sincronizarAcesso({ db, uid: ref.id });
    total++; if (r.mudou) gravados++; if (r.planoAte) comPlano++;
  }
  console.log('[' + projeto + '] ' + total + ' contas conferidas, ' + gravados + ' atualizadas, ' + comPlano + ' com plano ativo agora.');
})().catch((e) => { console.error('Falhou:', e.message); process.exit(1); });
