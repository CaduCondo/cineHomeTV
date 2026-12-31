/**
 * CineHomeTV — ÁREA KIDS (pedido do Cadu, 30/dez/2026).
 *
 * Módulo puro (sem navegador). Junta num só lugar tudo que é para crianças, filmes e séries, separados em duas abas.
 * Como saber se um título é infantil: pelo NOME DA CATEGORIA do provedor (Kids, Infantil, Desenhos, Crianças...), e não
 * pelo gênero "Animação", porque existe animação para adultos. Conteúdo adulto NUNCA entra, e categoria bloqueada pela
 * Senha de Bloqueio (que não foi liberada) também fica de fora. Regras em docs/REGRAS_DE_NEGOCIO.md ("Área Kids").
 */
(function (root) {
  'use strict';

  var L = typeof module !== 'undefined' && module.exports ? require('./listagem.js') : root.CLListagem;
  var norm = L.normalizarTexto;

  /** Nome de categoria (sem acento, minúsculo) que indica conteúdo para crianças. Uma linha por padrão, fácil de mudar. */
  var INFANTIL = [
    /\bkids?\b/, /infantil/, /infantis/, /crianc/, /desenhos?/, /cartoons?/, /\btoons?\b/, /\bturma d[ao]\b/,
    /\bnickelodeon\b/, /\bpixar\b/, /\bjunior\b/, /\bbaby\b/, /\bbebe\b/,
    // Animação e Família (31/dez/2026): o Cadu quer as animações e os desenhos, e os filmes infantis da lista dele
    // costumam estar em categorias com esses nomes. Animação adulta sai pela lista NAO_INFANTIL abaixo.
    /animac/, /animation/, /\bfamilia\b/, /\bfamily\b/
  ];
  /** Nomes que parecem infantis mas não são (ex.: "Desenhos Adultos", "Animação Adulta"). */
  var NAO_INFANTIL = [/adult/, /\+\s*18/, /\bxxx\b/, /hentai/, /anime/];

  /** O nome desta categoria indica conteúdo infantil? */
  function categoriaEhInfantil(nome) {
    var k = norm(nome);
    if (!k || NAO_INFANTIL.some(function (re) { return re.test(k); })) return false;
    return INFANTIL.some(function (re) { return re.test(k); });
  }

  /** Gêneros que o próprio título traz (campo `g` ou `info.genre`): Animação/Família contam como infantil. */
  function generoEhInfantil(x) {
    var g = x.g || (x.info && x.info.genre) || '';
    return String(g).split(/[,/|]/).some(function (t) { return categoriaEhInfantil(t); });
  }

  /** Categorias do título (a principal e as outras, se estiver em várias). */
  function idsDoItem(x) { return (x.cs && x.cs.length ? x.cs : (x.c != null && x.c !== '' ? [x.c] : [])).map(String); }

  /**
   * Títulos infantis de uma lista.
   * @param itens       os títulos (filmes OU séries)
   * @param categorias  [{ id, name }] da lista do provedor
   * @param opcoes      { bloqueadas: [nome limpo de categoria], liberado: boolean, chaveDe: fn(nome) } — Senha de Bloqueio
   */
  function itensInfantis(itens, categorias, opcoes) {
    var o = opcoes || {}, nomes = {}, bloq = {};
    (categorias || []).forEach(function (c) { nomes[String(c.id)] = c.name; });
    (o.bloqueadas || []).forEach(function (b) { bloq[b] = true; });
    var chave = o.chaveDe || function (n) { return norm(n); };
    return (itens || []).filter(function (x) {
      if (!x || x.adulto) return false;                       // adulto nunca entra
      var cats = idsDoItem(x).map(function (i) { return nomes[i]; }).filter(Boolean);
      if (!cats.some(categoriaEhInfantil) && !generoEhInfantil(x)) return false;
      if (!o.liberado && cats.some(function (n) { return bloq[chave(n)]; })) return false; // categoria com senha, ainda trancada
      return true;
    });
  }

  var API = { categoriaEhInfantil: categoriaEhInfantil, generoEhInfantil: generoEhInfantil, itensInfantis: itensInfantis, ABAS: [{ id: 'movie', rotulo: 'Filmes' }, { id: 'series', rotulo: 'Séries' }] };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLKids = API;
})(typeof window !== 'undefined' ? window : globalThis);
