/**
 * "Conteúdos em Alta" da TV ao Vivo (issue #126): os 10 canais mais abertos por TODOS os usuários, agora.
 * Cada abertura soma 1 no "balde" da hora (coleção em_alta, um documento por canal e por hora). O ranking
 * junta as últimas JANELA_HORAS horas. Canal adulto nunca é registrado (a tela também não o mostra).
 * Pure: recebe `db` de fora ({ somar(id, dados), listarDesde(hora) }) para testar sem banco.
 */
const JANELA_HORAS = 3;
const HORA_MS = 3600000;
const MAX_LOTE = 50; // um aparelho não soma mais que isso por envio (evita inflar o ranking)

/** Nome do canal sem acento/símbolos/qualidade (SD, HD...): o mesmo canal em listas diferentes tem a mesma chave. */
function chaveDoCanal(nome) {
  return String(nome || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/\b(sd|hd|fhd|uhd|4k|h265|h264)\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const horaDe = (agora) => Math.floor(agora / HORA_MS);

/** Soma aberturas (n, de 1 a MAX_LOTE: o aparelho agrupa em lote, #352). Devolve false se o pedido não vale (sem nome ou nome gigante). */
async function registrar({ db, nome, agora, n }) {
  const chave = chaveDoCanal(nome);
  if (!chave || String(nome).length > 120) return false;
  const hora = horaDe(agora || Date.now());
  await db.somar(hora + '_' + chave, { chave, nome: String(nome).slice(0, 120), hora }, Math.min(Math.max(parseInt(n, 10) || 1, 1), MAX_LOTE));
  return true;
}

/** Os 10 mais abertos nas últimas horas: [{ chave, nome, n }]. */
async function top10({ db, agora, limite }) {
  const hoje = horaDe(agora || Date.now());
  const docs = await db.listarDesde(hoje - JANELA_HORAS + 1);
  const por = {};
  docs.forEach((d) => { const x = por[d.chave] || (por[d.chave] = { chave: d.chave, nome: d.nome, n: 0 }); x.n += d.n || 0; });
  return Object.values(por).sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome)).slice(0, limite || 10);
}

module.exports = { chaveDoCanal, registrar, top10, JANELA_HORAS, MAX_LOTE };
