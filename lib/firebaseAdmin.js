/**
 * Firebase Admin na Vercel. A chave de serviço vem SÓ de variável de ambiente (JSON em uma linha),
 * configurada no painel da Vercel. Nunca no repositório. No emulador (testes) não precisa de chave.
 *
 * Dois projetos Firebase (issue #301): o site DEV (branch develop = "Preview" na Vercel) usa o banco cinehometv-dev
 * e o site oficial usa cinehometv-prod. A chave de serviço só enxerga o projeto a que pertence; se o DEV usasse a
 * chave do PROD, o servidor leria o banco errado e o administrador veria "sem permissão". Por isso:
 *  - Preview (DEV) usa FIREBASE_SERVICE_ACCOUNT_DEV quando ela existe;
 *  - Production usa FIREBASE_SERVICE_ACCOUNT;
 *  - sem a _DEV, o Preview cai na chave única (comportamento de antes).
 */
// firebase-admin só é carregado quando precisa (assim a escolha da chave testa sem instalar o pacote)
let admin = null;

/** Escolhe qual variável de ambiente tem a chave deste ambiente. Função pura (testada em tests/unit). */
function escolherChave(env) {
  const noPreview = env.VERCEL_ENV === 'preview';
  const texto = (noPreview && env.FIREBASE_SERVICE_ACCOUNT_DEV) || env.FIREBASE_SERVICE_ACCOUNT;
  return { texto: texto || '', variavel: noPreview && env.FIREBASE_SERVICE_ACCOUNT_DEV ? 'FIREBASE_SERVICE_ACCOUNT_DEV' : 'FIREBASE_SERVICE_ACCOUNT' };
}

/** Projeto Firebase da chave em uso (não é segredo): ajuda a diagnosticar DEV x PROD nos logs. */
let projetoDaChave = null;

function iniciar() {
  admin = admin || require('firebase-admin');
  if (admin.apps.length) return admin;
  const emulador = process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST;
  if (emulador) {
    admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'cinehometv-teste' });
  } else {
    const chave = escolherChave(process.env);
    if (!chave.texto) throw new Error('Falta a variável ' + chave.variavel + ' na Vercel.');
    const json = JSON.parse(chave.texto);
    projetoDaChave = json.project_id || null;
    admin.initializeApp({ credential: admin.credential.cert(json) });
  }
  return admin;
}

/** Para o log: de qual projeto Firebase é a chave em uso. */
function projetoEmUso() { return projetoDaChave; }

module.exports = { iniciar, escolherChave, projetoEmUso };
