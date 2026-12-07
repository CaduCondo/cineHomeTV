/**
 * Feedback por e-mail (issue #86). Roda na função da Vercel (api/enviar-feedback.js).
 *
 * Por que no servidor: a chave do Resend é SEGREDO. Ela só existe nas variáveis da Vercel
 * (RESEND_API_KEY); o aparelho nunca a vê. O destino (FEEDBACK_EMAIL_PARA) também é variável,
 * para trocar de e-mail sem mexer no código.
 *
 * Tudo que fala com o mundo de fora entra por parâmetro (fetch, limitador, relógio):
 * os testes usam um Resend falso e nenhum e-mail real sai (tests/unit/feedback.test.js).
 */
const R = require('../app/js/rules.js');
const { ErroDeNegocio } = require('./erros');

const URL_RESEND = 'https://api.resend.com/emails';
/** Remetente de teste do Resend: só entrega para o e-mail dono da conta do Resend (serve para o Cadu). */
const REMETENTE_PADRAO = 'CineHomeTV <onboarding@resend.dev>';
const DOMINIO_LOGIN = '@cinehometv.app'; // igual a lib/criarUsuario.js
/** Limite por usuário: 5 feedbacks por hora (protege a cota do Resend e a caixa de entrada). */
const LIMITE_POR_JANELA = 5;
const JANELA_MS = 60 * 60 * 1000;

/** Lê as variáveis da Vercel. null = feedback desligado (falta chave ou destino). */
function configuracao(env) {
  const chave = (env.RESEND_API_KEY || '').trim();
  const para = (env.FEEDBACK_EMAIL_PARA || '').trim();
  if (!chave || !para) return null;
  return { chave, para, de: (env.FEEDBACK_EMAIL_DE || '').trim() || REMETENTE_PADRAO };
}

/** O login guarda o usuário numérico como "<usuario>@cinehometv.app"; aqui volta a ser só o número. */
function usuarioDoToken(token) {
  const email = (token && token.email) || '';
  return email.endsWith(DOMINIO_LOGIN) ? email.slice(0, -DOMINIO_LOGIN.length) : (email || 'desconhecido');
}

/** Data e hora de Brasília, para o Cadu ler no e-mail sem fazer conta de fuso. */
function quandoBR(agora) {
  return agora.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
}

/**
 * Monta o e-mail. Só TEXTO puro (sem html): o que o usuário escreveu não vira link nem código no
 * leitor de e-mail do administrador (evita injeção de HTML / phishing pelo formulário).
 */
function montarEmail({ usuario, tipo, mensagem, agora }) {
  const rotulo = R.FEEDBACK_TIPOS[tipo];
  return {
    assunto: `[CineHomeTV] Feedback: ${rotulo} (usuário ${usuario})`,
    texto: [
      'Novo feedback enviado pelo app CineHomeTV.',
      '',
      `Usuário: ${usuario}`,
      `Tipo: ${rotulo}`,
      `Quando: ${quandoBR(agora)}`,
      '',
      'Mensagem:',
      mensagem,
    ].join('\n'),
  };
}

/**
 * Regra pura da janela de limite. registro = { inicio, quantidade } ou null.
 * Devolve o novo registro e se este envio é permitido.
 */
function registrarNaJanela(registro, agoraMs) {
  if (!registro || agoraMs - registro.inicio >= JANELA_MS) return { inicio: agoraMs, quantidade: 1, permitido: true };
  if (registro.quantidade >= LIMITE_POR_JANELA) return { inicio: registro.inicio, quantidade: registro.quantidade, permitido: false };
  return { inicio: registro.inicio, quantidade: registro.quantidade + 1, permitido: true };
}

/** Limitador em memória (testes). Mesma interface do LimiteFirestore: consumir(uid, agora) -> boolean. */
class LimiteEmMemoria {
  constructor() { this.registros = new Map(); }
  async consumir(uid, agora) {
    const r = registrarNaJanela(this.registros.get(uid) || null, agora.getTime());
    if (r.permitido) this.registros.set(uid, { inicio: r.inicio, quantidade: r.quantidade });
    return r.permitido;
  }
}

/**
 * Limitador de verdade: guarda a contagem em usuarios/{uid}/limites/feedback (Firestore).
 * Por quê no banco e não em memória: cada chamada da Vercel pode cair numa máquina diferente.
 * Transação: dois cliques ao mesmo tempo não passam do limite. As regras do banco (firestore.rules)
 * proíbem o aparelho de ler ou mexer nesse documento; só o servidor (chave de serviço) grava.
 */
class LimiteFirestore {
  constructor(db) { this.db = db; }
  async consumir(uid, agora) {
    const ref = this.db.doc(`usuarios/${uid}/limites/feedback`);
    return this.db.runTransaction(async (t) => {
      const snap = await t.get(ref);
      const r = registrarNaJanela(snap.exists ? snap.data() : null, agora.getTime());
      if (r.permitido) t.set(ref, { inicio: r.inicio, quantidade: r.quantidade });
      return r.permitido;
    });
  }
}

/** Chama a API do Resend. Qualquer falha vira falha_envio, sem repassar detalhes (nunca a chave). */
async function enviarPeloResend({ fetch, config, email }) {
  let resposta, corpo;
  try {
    resposta = await fetch(URL_RESEND, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: config.de, to: [config.para], subject: email.assunto, text: email.texto }),
    });
    corpo = await resposta.json().catch(() => ({}));
  } catch (e) {
    console.error('feedback: sem conexão com o Resend:', e && e.message);
    throw new ErroDeNegocio('falha_envio', 502, 'Não foi possível enviar agora. Tente de novo mais tarde.');
  }
  if (!resposta.ok) {
    // No log da Vercel fica o motivo do Resend (ex.: remetente não verificado), para o administrador corrigir.
    console.error('feedback: Resend recusou:', resposta.status, corpo && corpo.name, corpo && corpo.message);
    throw new ErroDeNegocio('falha_envio', 502, 'Não foi possível enviar agora. Tente de novo mais tarde.');
  }
  return corpo && corpo.id;
}

/**
 * Fluxo completo. A ordem importa:
 * 1) configurado? 2) mensagem válida? 3) dentro do limite? 4) envia.
 * Assim um pedido inválido não gasta o limite do usuário, e nada sai sem configuração.
 */
async function enviarFeedback({ env, fetch, limitador, uid, usuario, dados, agora }) {
  const config = configuracao(env || {});
  if (!config) throw new ErroDeNegocio('nao_configurado', 503, 'O envio de feedback ainda não está disponível.');
  const v = R.validarFeedback(dados);
  if (!v.ok) throw new ErroDeNegocio('feedback_invalido', 400, v.erro);
  const momento = agora || new Date();
  if (!(await limitador.consumir(uid, momento))) {
    throw new ErroDeNegocio('limite', 429, 'Você já enviou muitos feedbacks. Tente de novo daqui a uma hora.');
  }
  const email = montarEmail({ usuario, tipo: v.dados.tipo, mensagem: v.dados.mensagem, agora: momento });
  const id = await enviarPeloResend({ fetch, config, email });
  return { ok: true, id };
}

module.exports = {
  enviarFeedback, configuracao, montarEmail, usuarioDoToken, registrarNaJanela,
  LimiteEmMemoria, LimiteFirestore, LIMITE_POR_JANELA, JANELA_MS, URL_RESEND,
};
