/**
 * Troca o usuário do administrador (010101 -> 5511982069969) no Firebase. Issue #309.
 * Uso (no PC do Cadu, uma vez para o DEV e outra para o PROD):
 *   set GOOGLE_APPLICATION_CREDENTIALS=C:\caminho\chave-do-projeto.json   (a chave de serviço do projeto, FORA do repositório)
 *   node tools/migrar-usuario-admin.js dev     (ou: prod)
 * Opcional: DE=010101 PARA=5511982069969 para outros usuários. A senha não muda. Pode rodar duas vezes.
 */
const admin = require('firebase-admin');
const { migrarUsuario } = require('../lib/migrarUsuario');

const ambiente = process.argv[2];
if (!['dev', 'prod'].includes(ambiente)) { console.error('Diga o ambiente: dev ou prod.'); process.exit(1); }
const projeto = 'cinehometv-' + ambiente;
admin.initializeApp({ projectId: projeto, credential: admin.credential.applicationDefault() });

migrarUsuario({ auth: admin.auth(), db: admin.firestore(), de: process.env.DE || '010101', para: process.env.PARA || '5511982069969' })
  .then((r) => {
    const texto = { migrado: 'Pronto: usuário trocado.', ja_estava: 'Nada a fazer: já estava com o usuário novo.',
      nao_encontrado: 'Não achei o usuário antigo neste projeto.', novo_ocupado: 'O usuário novo já pertence a OUTRA conta. Não mexi em nada.' }[r.situacao];
    console.log('[' + projeto + '] ' + texto);
    process.exit(r.situacao === 'migrado' || r.situacao === 'ja_estava' ? 0 : 2);
  })
  .catch((e) => { console.error('Falhou (nada foi deixado pela metade):', e.message); process.exit(1); });
