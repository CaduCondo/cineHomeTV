/**
 * Diagnóstico do ambiente do servidor (issue #304). Funções puras, testadas em tests/unit.
 * Serve para o administrador conferir, sem adivinhar, se o servidor da Vercel está com a chave do MESMO projeto
 * Firebase que o site usa no navegador (a causa de "sem permissão" mesmo sendo administrador).
 * Nada aqui devolve segredo: só o NOME do projeto (que já é público em firebase-config.js) e "sim/não" das variáveis.
 */
const { escolherChave } = require('./firebaseAdmin');

/** Lê o project_id do JSON da chave sem expor mais nada. Devolve '' se a variável faltar ou não for JSON. */
function projetoDaChave(texto) {
  try { return (JSON.parse(texto).project_id || '').trim(); } catch (e) { return ''; }
}

/** Monta o retorno de /api/saude a partir das variáveis de ambiente. */
function diagnosticar(env) {
  const chave = escolherChave(env);
  const projeto = projetoDaChave(chave.texto);
  return {
    ambienteVercel: env.VERCEL_ENV || 'local',
    variavelDaChave: chave.variavel,
    chaveConfigurada: !!chave.texto,
    projetoDaChave: projeto,
    chaveValida: !!projeto,
    tmdbConfigurado: !!env.TMDB_READ_TOKEN,
    resendConfigurado: !!env.RESEND_API_KEY
  };
}

module.exports = { diagnosticar, projetoDaChave };
