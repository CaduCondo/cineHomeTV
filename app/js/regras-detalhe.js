/*
 * CineHomeTV — regras da tela do filme/série e da página do ator (pedido do Cadu, 14/dez/2026).
 * Módulo puro (sem tela, sem rede): detalhe.html e ator.html só chamam estas funções, e
 * tests/unit/regras-detalhe.test.js confere cada regra no Node.
 * Regras escritas em docs/REGRAS_DE_NEGOCIO.md, seção "Tela do filme e da série (refeita)".
 */
(function (root) {
  'use strict';
  var K = typeof module !== 'undefined' && module.exports ? require('./regras-catalogo.js') : root.CLCatalogo;
  var L = typeof module !== 'undefined' && module.exports ? require('./listagem.js') : root.CLListagem;
  var norm = L.normalizarTexto;

  function doisDigitos(n) { return (n < 10 ? '0' : '') + n; }

  /** Dia, mês e ano de "2007-10-05", "2007-10-05 00:00:00" ou "5/10/2007"; null se não for uma data completa. */
  function partesDaData(s) {
    s = String(s || '').trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s), d, me, a;
    if (m) { a = +m[1]; me = +m[2]; d = +m[3]; } else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) { d = +m[1]; me = +m[2]; a = +m[3]; } else return null;
    if (a < 1800 || me < 1 || me > 12 || d < 1 || d > 31) return null;
    return { d: d, m: me, a: a };
  }

  /** Data de lançamento no formato do Cadu: DD/MM/AAAA. Sem data completa → '' (a tela mostra só o ano). */
  function dataBR(s) {
    var p = partesDaData(s);
    return p ? doisDigitos(p.d) + '/' + doisDigitos(p.m) + '/' + p.a : '';
  }

  /** Ano de uma data ("2007-10-05", "05/10/2007" ou "2007"); null sem ano. */
  function anoDe(s) {
    var p = partesDaData(s);
    if (p) return p.a;
    var m = /^\s*(\d{4})\s*$/.exec(String(s || ''));
    return m ? +m[1] : null;
  }

  function pagina(tipo) { return tipo === 'series' ? 'series.html' : 'filmes.html'; }

  /** Ano/data → Todos com o filtro "Ano de lançamento". */
  function linkDoAno(tipo, ano) { return ano ? pagina(tipo) + '?c=all&ano=' + encodeURIComponent(String(ano)) : ''; }

  /** Nota → Todos com o filtro "Nota" a partir da parte inteira (6,50 → "6,00 ou mais", que inclui o próprio título). */
  function linkDaNota(tipo, nota) {
    return nota == null || isNaN(Number(nota)) ? '' : pagina(tipo) + '?c=all&nota=' + Math.floor(Number(nota));
  }

  /** Gênero → listagem com a categoria do gênero escolhida no menu. Gênero fora do menu → '' (chip sem link). */
  function linkDoGenero(tipo, nome) {
    var chave = K.chaveDoGenero(nome);
    return chave ? pagina(tipo) + '?c=' + encodeURIComponent('g:' + chave) : '';
  }

  /* ---------------- página do ator ---------------- */

  // descrição do Wikidata que diz "esta pessoa é do cinema/TV" (português e inglês)
  var DO_CINEMA = /\b(ator|atriz|actor|actress|cineasta|diretor|diretora|director|filmmaker|dublador|dubladora|voice actor|humorista|comedian|apresentador|apresentadora|presenter|roteirista|screenwriter|produtor|producer|cantor|cantora|singer|modelo|model|personalidade)\b/i;

  /**
   * Na busca do Wikidata por nome, a pessoa certa: mesmo nome (sem acento/maiúscula) e descrição de cinema/TV.
   * candidatos: [{ id, label, description }]. Ninguém do cinema com esse nome → null (melhor sem foto que foto errada).
   */
  function escolherPessoa(candidatos, nome) {
    var alvo = norm(nome);
    var mesmos = (candidatos || []).filter(function (c) { return norm(c.label) === alvo; });
    return mesmos.filter(function (c) { return DO_CINEMA.test(c.description || ''); })[0] || null;
  }

  /** Endereço da foto no Wikimedia Commons, já pequena (largura em px). */
  function urlDaFoto(arquivo, largura) {
    return arquivo ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(arquivo) + '?width=' + (largura || 300) : '';
  }

  /** O elenco (texto "Fulano, Ciclano") tem esse ator? Compara o nome inteiro, sem acento e sem maiúscula. */
  function temNoElenco(elenco, nome) {
    var alvo = norm(nome);
    return !!alvo && String(elenco || '').split(/[,;|]/).some(function (n) { return norm(n) === alvo; });
  }

  /** Nome do título sem o ano entre parênteses e sem qualidade ("Homônimo (2020) [4K]" → "homonimo"). */
  function tituloLimpo(n) {
    return norm(String(n || '').replace(/[([]\s*(19|20)\d\d\s*[)\]]/g, '').replace(/[([][^)\]]*[)\]]/g, '')).replace(/[^a-z0-9]+/g, ' ').trim();
  }

  /**
   * "Filmes que <ator> participou:": títulos da lista que têm o ator no elenco (do próprio título ou de um
   * detalhe já aberto, `infos[id]`) ou que estão na filmografia dele (`filmografia`: [{ titulo, ano }], Wikidata),
   * com o mesmo nome e, quando os dois têm ano, o mesmo ano (evita filme homônimo de outra época).
   */
  function filmesDoAtor(nome, itens, opcoes) {
    opcoes = opcoes || {};
    var infos = opcoes.infos || {}, filmografia = opcoes.filmografia || [];
    var porTitulo = {};
    filmografia.forEach(function (f) { var k = tituloLimpo(f.titulo); if (k) (porTitulo[k] = porTitulo[k] || []).push(f.ano || null); });
    return (itens || []).filter(function (x) {
      if (temNoElenco(x.cast, nome) || temNoElenco(infos[x.id], nome)) return true;
      var anos = porTitulo[tituloLimpo(x.n)];
      if (!anos) return false;
      return !x.y || anos.some(function (a) { return !a || Number(a) === Number(x.y); });
    });
  }

  /**
   * Papel, nota e data de lançamento de um título da lista, vindos da filmografia do TMDB
   * ([{ titulo, original, ano, papel, nota, data }]). Mesmo nome (ou nome original) e, quando os dois têm ano, mesmo ano.
   * Sem correspondência → {} (a capa mostra só o que o provedor mandou).
   */
  function dadosDaObra(filmografia, item) {
    var k = tituloLimpo(item && item.n);
    if (!k) return {};
    var achou = (filmografia || []).filter(function (f) {
      if (tituloLimpo(f.titulo) !== k && tituloLimpo(f.original) !== k) return false;
      return !item.y || !f.ano || Number(f.ano) === Number(item.y);
    })[0];
    return achou ? { papel: achou.papel || '', nota: achou.nota == null ? null : achou.nota, data: achou.data || '' } : {};
  }

  /**
   * Junta o que o TMDB e o Wikidata sabem da pessoa na ficha da página (o TMDB manda primeiro; o Wikidata completa
   * o que faltar, em especial a nacionalidade, que o TMDB não tem). Nenhum dos dois → null.
   * Todos os campos sempre existem (texto vazio quando ninguém sabe), a tela só esconde o vazio.
   */
  function fichaDoAtor(tmdb, wiki) {
    if (!tmdb && !wiki) return null;
    tmdb = tmdb || {}; wiki = wiki || {};
    return {
      foto: tmdb.foto || wiki.foto || '', nascimento: tmdb.nascimento || wiki.nascimento || '',
      local: tmdb.local || wiki.local || '', nacionalidade: wiki.nacionalidade || '',
      bio: tmdb.bio || wiki.bio || '', link: wiki.link || '', descricao: wiki.descricao || ''
    };
  }

  /* ---------------- fundo promocional, colunas e cliques na prévia (rodada de 20/dez/2026) ---------------- */

  /**
   * Foto promocional (backdrop) para o fundo da tela do filme/série (#193): a do TMDB primeiro, depois a que o provedor mandou.
   * Só endereço http(s) vale (o endereço vai para o CSS: nada de javascript: ou data:). Sem foto → '' e a tela usa o fundo escuro padrão.
   */
  function fundoPromocional(info, tmdb) {
    var candidatos = [tmdb && tmdb.fundo, info && info.backdrop];
    for (var i = 0; i < candidatos.length; i++) { if (/^https?:\/\//i.test(String(candidatos[i] || ''))) return String(candidatos[i]); }
    return '';
  }

  /** Colunas da parte de cima, da esquerda para a direita: filme sem foto lateral (#193); série com imagem à esquerda (#194). */
  function colunasDoDetalhe(tipo) { return tipo === 'series' ? ['imagem', 'texto', 'previa'] : ['texto', 'previa']; }

  var DUPLO_CLIQUE_MS = 400; // dois cliques com até 0,4 s entre eles contam como "clique duplo"

  /**
   * O que um clique (ou OK do controle) na prévia faz (#195):
   *  - prévia parada → 'tocar' (1º clique);
   *  - prévia tocando → 'telaCheia' (2º clique);
   *  - dois cliques rápidos seguidos → 'telaCheia' direto, mesmo parada (já começa tocando lá).
   */
  function acaoDoCliqueNaPrevia(o) {
    var rapido = !!o.ultimoCliqueEm && o.agora - o.ultimoCliqueEm <= DUPLO_CLIQUE_MS;
    return o.tocando || rapido ? 'telaCheia' : 'tocar';
  }

  var API = {
    fundoPromocional: fundoPromocional, colunasDoDetalhe: colunasDoDetalhe, acaoDoCliqueNaPrevia: acaoDoCliqueNaPrevia, DUPLO_CLIQUE_MS: DUPLO_CLIQUE_MS,
    dataBR: dataBR, anoDe: anoDe, linkDoAno: linkDoAno, linkDaNota: linkDaNota, linkDoGenero: linkDoGenero,
    escolherPessoa: escolherPessoa, urlDaFoto: urlDaFoto, temNoElenco: temNoElenco, tituloLimpo: tituloLimpo, filmesDoAtor: filmesDoAtor, dadosDaObra: dadosDaObra, fichaDoAtor: fichaDoAtor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLDetalhe = API;
})(typeof window !== 'undefined' ? window : globalThis);
