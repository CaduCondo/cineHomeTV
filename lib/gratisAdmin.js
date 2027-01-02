/**
 * Conteúdo GRÁTIS cadastrado pelo administrador (pedido do CaDu, 02/jan/2027): aparece para TODOS os usuários, com ou sem plano.
 *
 * Regras (valem no SERVIDOR, não só na tela):
 *  - só o administrador grava (a regra do banco também recusa escrita pelo aparelho);
 *  - cada item precisa de licença permitida + link que prova a licença + autor (mesmo validador do app: app/js/regras-gratis.js);
 *  - endereço de provedor de lista (painel Xtream, usuário/senha no link) é RECUSADO: isto NÃO é a lista importada e não há caminho
 *    que copie a lista importada para cá;
 *  - este módulo não lê nada de catalogo/* (a lista importada).
 * Coleção: gratis/{id}. Quem lê: qualquer conta logada (regra do banco).
 */
const G = require('../app/js/regras-gratis.js');
const { ErroDeNegocio } = require('./criarUsuario');

const TIPOS = ['movie', 'series', 'live'];
const MAX_EPISODIOS = 100;
const MAX_ITENS = 300; // cabe no plano grátis do Firestore e na tela

async function exigirAdmin(db, uid) {
  const snap = await db.doc('usuarios/' + uid).get();
  if (!snap.exists || snap.data().papel !== 'admin') throw new ErroDeNegocio('nao_autorizado', 403, 'Só o administrador cadastra conteúdo grátis.');
}

const texto = (v, max) => String(v === undefined || v === null ? '' : v).trim().slice(0, max);

/** Só os campos conhecidos, com tamanho limitado (nada de campo solto vindo do aparelho). */
function limpar(e) {
  e = e || {};
  return {
    tipo: texto(e.tipo, 10), nome: texto(e.nome, 120), ano: Number(e.ano) > 0 ? Math.floor(Number(e.ano)) : null,
    nota: Number(e.nota) > 0 ? Math.min(10, Number(e.nota)) : null, url: texto(e.url, 500), poster: texto(e.poster, 500),
    episodios: (Array.isArray(e.episodios) ? e.episodios : []).slice(0, MAX_EPISODIOS).map((x) => ({ titulo: texto(x && x.titulo, 120), url: texto(x && x.url, 500) })),
    genero: texto(e.genero, 80), sinopse: texto(e.sinopse, 600), licenca: texto(e.licenca, 40), autor: texto(e.autor, 120), prova: texto(e.prova, 500)
  };
}

/** Lista para todos os logados (o servidor só devolve itens que passam no validador). */
async function listarGratis(db) {
  const docs = (await db.collection('gratis').orderBy('criadoEm').limit(MAX_ITENS).get()).docs;
  return docs.map((d) => Object.assign({ id: d.id }, d.data())).filter((i) => G.validarFonte(i).length === 0)
    .map((i) => ({ id: i.id, tipo: i.tipo, nome: i.nome, ano: i.ano, nota: i.nota, url: i.url, poster: i.poster, genero: i.genero, sinopse: i.sinopse, episodios: i.episodios || [], licenca: i.licenca, autor: i.autor, prova: i.prova }));
}

/** Inclui (sem id) ou edita (com id `g-...`). Recusa o que não tem licença comprovada ou parece de provedor. */
async function salvarGratis({ db, adminUid, item, agora }) {
  await exigirAdmin(db, adminUid);
  const dados = limpar(item);
  if (TIPOS.indexOf(dados.tipo) < 0) throw new ErroDeNegocio('item_invalido', 400, 'Escolha Filme, Série ou Canal.');
  if (dados.poster && !/^https:\/\//.test(dados.poster)) throw new ErroDeNegocio('item_invalido', 400, 'O pôster precisa ser um link https.');
  if (G.pareceProvedor(dados.poster)) throw new ErroDeNegocio('item_invalido', 400, 'Endereço de provedor de lista não entra no conteúdo grátis.');
  const id = item && /^g-[a-z0-9-]{3,40}$/.test(item.id || '') ? item.id : 'g-' + (agora || Date.now()).toString(36) + Math.random().toString(36).slice(2, 6);
  const erros = G.validarFonte(Object.assign({ id }, dados));
  if (erros.length) throw new ErroDeNegocio('item_invalido', 400, 'Não foi possível guardar: ' + erros.join('; ') + '.');
  const ref = db.doc('gratis/' + id), antes = await ref.get();
  if (!antes.exists && (await db.collection('gratis').limit(MAX_ITENS).get()).size >= MAX_ITENS) throw new ErroDeNegocio('limite', 400, 'Limite de ' + MAX_ITENS + ' itens.');
  await ref.set(Object.assign({}, dados, { criadoEm: antes.exists ? antes.data().criadoEm : new Date(agora || Date.now()), atualizadoPor: adminUid }));
  return { id, criado: !antes.exists };
}

async function apagarGratis({ db, adminUid, id }) {
  await exigirAdmin(db, adminUid);
  if (!/^g-[a-z0-9-]{3,40}$/.test(id || '')) throw new ErroDeNegocio('item_invalido', 400, 'Item inválido.');
  await db.doc('gratis/' + id).delete();
  return { id };
}

module.exports = { listarGratis, salvarGratis, apagarGratis, limpar };
