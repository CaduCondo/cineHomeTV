/*
 * CineHomeTV — regras puras das "outras fontes" de sinopse, elenco e biografia.
 *
 * Por que existe: o provedor da lista e o TMDB nem sempre trazem a sinopse, o elenco ou a história do ator.
 * Quando faltar, o app procura em outros lugares gratuitos (Wikipédia, Wikidata, TVmaze). Aqui ficam só as
 * decisões que não dependem de internet (limpar o nome do título, saber se o resultado é mesmo a obra/pessoa
 * procurada, aparar o texto); a busca de verdade está em js/fontes.js. Testado no Node (tests/unit/regras-fontes.test.js).
 */
(function (root) {
  'use strict';

  /** Sem acento, minúsculo e só letras/números: "Amélie, O Fabuloso" → "amelie o fabuloso". */
  function normalizar(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  /**
   * Nome que vem da lista do provedor → { titulo, ano } próprios para buscar.
   * Tira o ano em parênteses ("Filme (2019)"), o ano depois de hífen ("Jean-Michel Basquiat - 2026" — foi o que
   * fez o TMDB não achar o filme) e etiquetas da lista como [4K], (Legendado), HD, FHD. O hífen DENTRO do nome
   * ("Jean-Michel") e um número que faz parte do título ("Blade Runner 2049") ficam como estão.
   */
  function tituloParaBusca(nome) {
    var t = String(nome || '').trim(), ano = null, m;
    t = t.replace(/\[[^\]]*\]/g, ' ').replace(/\((legendado|dublado|dual[^)]*|leg|dub|nacional|4k|hd|fhd|uhd)\)/gi, ' ');
    if ((m = /\s*[(\[]((?:19|20)\d{2})[)\]]\s*$/.exec(t))) { ano = Number(m[1]); t = t.slice(0, m.index); }
    else if ((m = /\s+[-–—|:]\s*((?:19|20)\d{2})\s*$/.exec(t))) { ano = Number(m[1]); t = t.slice(0, m.index); }
    t = t.replace(/\s+[-–—|]\s*(4k|uhd|fhd|hd|sd|leg|dub|legendado|dublado)\s*$/i, '').replace(/\s+(4k|uhd|fhd)\s*$/i, '');
    return { titulo: t.replace(/\s+/g, ' ').replace(/[\s\-–—|:]+$/, '').trim(), ano: ano };
  }

  /** O título que a fonte devolveu é o procurado? (igual, ou o procurado seguido de "(filme de 2019)", ": subtítulo"...) */
  function tituloBate(achado, procurado) {
    var a = normalizar(achado), p = normalizar(procurado);
    if (!a || !p) return false;
    return a === p || a.indexOf(p + ' ') === 0;
  }

  var OBRA = /\b(filme|film|movie|serie|series|telenovela|novela|documentario|documentary|minisserie|miniseries|anime|animacao|animation|desenho|programa de televisao|television|televisao|curta metragem|short)\b/;
  var PESSOA = /\b(ator|atriz|actor|actress|cantor|cantora|singer|diretor|diretora|director|cineasta|apresentador|apresentadora|presenter|comediante|comedian|musico|musician|modelo|model|dublador|dubber|humorista|produtor|producer|roteirista|screenwriter|artista|artist|personalidade|dancarino|dancer)\b/;

  /** O começo do texto da Wikipédia fala de uma obra audiovisual? (evita pegar a página de um livro ou de uma cidade) */
  function pareceObra(extrato) { return OBRA.test(normalizar(String(extrato || '').slice(0, 400))); }
  /** O começo do texto fala de uma pessoa do meio artístico? */
  function parecePessoa(extrato) { return PESSOA.test(normalizar(String(extrato || '').slice(0, 400))); }

  /** Tira as marcas HTML (o TVmaze manda <p><b>..</b></p>) e junta os espaços. */
  function semHtml(s) {
    return String(s || '').replace(/<\/p>|<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
      .replace(/&#0?39;|&rsquo;|&lsquo;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  }

  /** Apara o texto em até `max` letras, terminando numa frase inteira quando der (para não cortar no meio). */
  function resumir(texto, max) {
    var t = String(texto || '').replace(/\s+/g, ' ').trim(); max = max || 700;
    if (t.length <= max) return t;
    var corte = t.slice(0, max), fim = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? '));
    return fim > max * 0.5 ? corte.slice(0, fim + 1) : corte.replace(/\s+\S*$/, '') + '…';
  }

  /** O ano da fonte combina com o da lista (tolerância de 1 ano, pois o provedor e as bases divergem)? Sem um dos dois: combina. */
  function anoCombina(anoFonte, anoLista) {
    if (!anoFonte || !anoLista) return true;
    return Math.abs(Number(anoFonte) - Number(anoLista)) <= 1;
  }


  var API = { normalizar: normalizar, tituloParaBusca: tituloParaBusca, tituloBate: tituloBate, pareceObra: pareceObra, parecePessoa: parecePessoa, semHtml: semHtml, resumir: resumir, anoCombina: anoCombina };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLFontesRegras = API;
})(typeof window !== 'undefined' ? window : globalThis);
