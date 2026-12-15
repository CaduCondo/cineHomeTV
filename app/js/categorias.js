/**
 * CineHomeTV — LIMPEZA DAS CATEGORIAS DA LISTA E "CANAIS ADULTO" (issue #116).
 *
 * Módulo puro (sem navegador). Pedido do Cadu (13/dez/2026): a lista real do provedor traz
 * "muita sujeira, muita categoria" em canais, filmes e séries; e o conteúdo adulto tem de ficar
 * junto numa categoria "Canais Adulto", com as subcategorias pelo nome original ("XXX | ...").
 *
 * Por que aqui e não na importação: a lista do provedor fica guardada EXATAMENTE como veio.
 * Esta limpeza é só a forma de MOSTRAR — trocar uma regra (ou o ajuste do administrador) muda a
 * tela na hora, sem importar a lista de novo e sem perder nada.
 *
 * O que faz (regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Categorias limpas"):
 *  1. nome limpo: tira enfeites (⭐, ====), bandeira do país ("|BR|") e o tipo ("Filmes - ");
 *  2. esconde o que não é conteúdo (Área do cliente, avisos, suporte, teste, separador);
 *  3. junta nomes repetidos ("Esportes" e "⭐ Esportes ⭐");
 *  4. junta categorias com o mesmo começo ("GLOBOS | CAPITAIS" + "GLOBOS | SUDESTE" → GLOBOS › CAPITAIS, SUDESTE);
 *  5. adulto (XXX, adulto, +18, pornô) → uma categoria só, com as subcategorias pelo nome sem o "XXX";
 *  6. Filmes/Séries: gêneros unificados (Action = Ação) e "categorias que não são gênero" fora do menu.
 * O administrador pode trocar a decisão de qualquer categoria (Automático/Mostrar/Esconder/Adulto).
 */
(function (root) {
  'use strict';

  var L = typeof module !== 'undefined' && module.exports ? require('./listagem.js') : root.CLListagem;
  var norm = L.normalizarTexto;

  var ID_ADULTO = 'adulto';                 // id da categoria-mãe do conteúdo adulto
  // Nome da categoria adulta: "Adultos" na TV ao Vivo, em Filmes e em Séries (árvore do Cadu, 14/dez/2026, issue #118;
  // antes era "Canais Adulto" na TV e "Adulto" nos filmes).
  var ROTULO_ADULTO_TV = 'Adultos';
  var ROTULO_ADULTO = 'Adultos';
  var CHAVE_AJUSTES = 'cats.ajustes';       // onde o ajuste do administrador fica guardado no aparelho

  /* ---------- regras automáticas (fáceis de mudar: uma linha por padrão) ---------- */

  /** Nome (sem acento, minúsculo) que indica conteúdo adulto. */
  var ADULTO = [
    /(^|[^a-z0-9])x{3,}([^a-z0-9]|$)/,    // "XXX", "XXX | ...", mas não "XXXTENTACION"
    /\badult/, /\+\s*18\b/, /\b18\s*\+/, /\bporn/, /\berotic/, /\bhentai\b/, /\bsexy\s*hot\b/, /\bplayboy\b/, /\bbrazzers\b/
  ];

  /** Nome que NÃO é conteúdo: serviço do provedor, aviso, teste. */
  var ESCONDER = [
    /\barea do cliente\b/, /^avisos?\b/, /^informac/, /^informativo/, /\bsuporte\b/, /\btestes?\b/,
    /\brenovac/, /\bpagamento/, /\bvencimento/, /\bwhats\s*app\b/, /\bcontato\b/, /\batendimento\b/, /\brevenda\b/
  ];

  /** Categoria de filme/série que não é gênero: os títulos continuam em "Todos", mas ela sai do menu. */
  var NAO_GENERO = [
    /lancament/, /\b4k\b/, /\buhd\b/, /\bfhd\b/, /\bhd\b/, /legendad/, /dublad/, /\bdub\b/, /\bleg\b/, /^cinema$/, /\bcinemas?\b/,
    /^(19|20)\d\d$/, /\b(19|20)\d\d\b/, /em alta/, /destaques?/, /^recentes?$/, /^novos?$/, /^novidades?$/, /\btop\b/, /mais vistos/,
    /^todos$/, /^geral$/, /^variados$/, /^outros$/, /colec/, /\bsaga\b/
  ];

  /** Gêneros que aparecem em inglês e português: a chave é o nome sem acento, minúsculo. */
  var GENEROS = {
    action: 'Ação', acao: 'Ação', adventure: 'Aventura', aventura: 'Aventura', animation: 'Animação', animacao: 'Animação',
    comedy: 'Comédia', comedia: 'Comédia', crime: 'Crime', documentary: 'Documentário', documentario: 'Documentário',
    documentarios: 'Documentário', drama: 'Drama', family: 'Família', familia: 'Família', fantasy: 'Fantasia', fantasia: 'Fantasia',
    history: 'História', historia: 'História', horror: 'Terror', terror: 'Terror', music: 'Música', musica: 'Música',
    musical: 'Musical', mystery: 'Mistério', misterio: 'Mistério', romance: 'Romance', 'science fiction': 'Ficção científica',
    'sci-fi': 'Ficção científica', 'sci fi': 'Ficção científica', scifi: 'Ficção científica', 'ficcao cientifica': 'Ficção científica',
    thriller: 'Suspense', suspense: 'Suspense', war: 'Guerra', guerra: 'Guerra', western: 'Faroeste', faroeste: 'Faroeste',
    kids: 'Infantil', infantil: 'Infantil', news: 'Notícias', noticias: 'Notícias', reality: 'Reality', 'reality show': 'Reality',
    soap: 'Novela', novela: 'Novela', novelas: 'Novela', talk: 'Talk show', 'talk show': 'Talk show', politics: 'Política',
    politica: 'Política', 'tv movie': 'Filme de TV', biography: 'Biografia', biografia: 'Biografia', sport: 'Esporte',
    esporte: 'Esporte', esportes: 'Esporte', anime: 'Anime', animes: 'Anime', dorama: 'Dorama', doramas: 'Dorama', 'k-drama': 'Dorama'
  };

  /* ---------- nome ---------- */

  // Enfeites que alguns provedores põem no nome: emojis, estrelas, setas, bolinhas.
  var ENFEITES = /[←-⇿⌀-⏿①-➿⤀-⯿　-〿️‍]|[\uD83C-\uD83E][\uDC00-\uDFFF]|[•·«»]/g;
  // Bandeira do país no começo: "|BR| ", "[BR] ", "BR: ", "BR | ", "(PT) "
  var PAIS = /^\s*[[(|]?\s*(br|pt|pt-br|us|uk|en|es|lat|latam)\s*[\])|:]\s*/i;
  // Separador sobrando nas pontas: "=====", "-----", "| ", " :"
  var PONTAS = /^[\s=_*#~|:\-–—.]+|[\s=_*#~|:\-–—.]+$/g;

  // "Filmes I Adultos LGBTQ+": alguns provedores usam um "I" maiúsculo no lugar da barra "|" (issue #118)
  var PREFIXO_I = /^\s*(?:[Ff][Ii][Ll][Mm][Ee][Ss]?|[Ss][ÉéEe][Rr][Ii][Ee][Ss]?|[Cc][Aa][Nn][Aa][Ii][Ss]?)\s+I\s+/; // "I" maiúsculo de propósito

  /** Nome para mostrar: sem enfeite, sem bandeira, sem "Filmes - ", sem espaço duplo. Mantém maiúsculas como vieram. */
  function limparNome(nome) {
    var s = String(nome == null ? '' : nome).replace(ENFEITES, ' ').replace(PONTAS, '').replace(PREFIXO_I, '');
    var sem = s.replace(PAIS, '');
    if (sem.trim()) s = sem;                         // "BR" sozinho continua "BR"
    s = L.limparNomeCategoria(s.replace(PONTAS, '')); // tira "Filmes - ", "Séries | ", "Canais: "
    return s.replace(PONTAS, '').replace(/\s+/g, ' ').trim();
  }

  // Símbolo que o provedor põe no começo do nome ("⚡ Band", "⏰ Animes", "▶ Alemanha", "⛔ LGBTQ+").
  // A limpeza tira o símbolo do nome, mas a TV ao Vivo usa ele para montar os grupos (issue #118).
  var SIMBOLO = /^\s*([←-⇿⌀-⏿①-➿⤀-⯿]|[\uD83C-\uD83E][\uDC00-\uDFFF])/;
  function simboloDe(nome) { var m = SIMBOLO.exec(String(nome == null ? '' : nome)); return m ? m[1] : ''; }

  /** Chave que identifica a categoria pelo NOME (o id do provedor pode mudar a cada importação). */
  function chaveDe(nome) { return norm(limparNome(nome)).replace(/\s+/g, ' ').trim(); }

  /** Começos que o provedor repete em todo nome e que nunca devem aparecer (já normalizados). */
  var PREFIXOS_REPETIDOS = { '24 horas': true, 'canais': true };

  /** Divide "GLOBOS | CAPITAIS" / "JOGOS DO DIA - NBA" / "XXX: Fulano" em { grupo, sub }, ou null. */
  function separarGrupo(limpo) {
    var m = /^(.+?)\s*(?:\||:|\s[-–—]\s)\s*(.+)$/.exec(limpo);
    return m && m[1].trim() && m[2].trim() ? { grupo: m[1].trim(), sub: m[2].trim() } : null;
  }

  /** Subcategoria adulta: o nome original sem "XXX", "Adulto(s)", "+18"; nada sobrando = "Outros". */
  function nomeAdulto(limpo) {
    var s = String(limpo).replace(/(^|[^a-z0-9])x{3,}(?=[^a-z0-9]|$)/gi, '$1').replace(/\b(canais|filmes|s[ée]ries)?\s*adult[oa]?s?\b/gi, '')
      .replace(/\+\s*18|18\s*\+/g, '').replace(/\bporn[ôo]?s?\b/gi, '').replace(PONTAS, '').replace(/\s+/g, ' ').trim();
    var sep = separarGrupo(s);                      // "| BRAZZERS" já saiu nas pontas; "Filmes | Fulano" → "Fulano"
    if (sep && !sep.grupo.replace(PONTAS, '')) s = sep.sub;
    return s || 'Outros';
  }

  /* ---------- decidir ---------- */

  /**
   * O que fazer com a categoria: 'adulto' | 'esconder' | 'normal'.
   * O ajuste do administrador (pelo nome) vence: 'mostrar' força normal; 'esconder'/'adulto' forçam o resto.
   */
  function classificar(nome, ajustes) {
    var a = (ajustes || {})[chaveDe(nome)];
    if (a === 'mostrar') return 'normal';
    if (a === 'esconder' || a === 'adulto') return a;
    if (simboloDe(nome) === '⛔') return 'adulto'; // o provedor marca o adulto com ⛔ na frente do nome
    var n = norm(nome);
    if (ADULTO.some(function (re) { return re.test(n); })) return 'adulto';
    var limpo = norm(limparNome(nome));
    if (!limpo || !/[a-z0-9]/.test(limpo)) return 'esconder'; // separador "=====", "★★★" ou vazio
    if (ESCONDER.some(function (re) { return re.test(limpo); })) return 'esconder';
    return 'normal';
  }

  /** Mesma decisão, mas dizendo se veio do ajuste do administrador (para a tela de ajuste). */
  function decisao(nome, ajustes) {
    var a = (ajustes || {})[chaveDe(nome)];
    return { automatica: classificar(nome, null), final: classificar(nome, ajustes), ajuste: a || 'auto' };
  }

  /* ---------- organizar a lista para mostrar ---------- */

  /**
   * Recebe as categorias e os itens COMO VIERAM do provedor e devolve cópias organizadas:
   *  - categorias: [{ id, name, pai?, filhas?[], adulto? }] (mães primeiro, cada uma seguida das filhas);
   *  - itens: sem os que só estavam em categoria escondida; `cs` = todas as categorias (filha + mãe);
   *    `adulto: true` quando o item está numa categoria adulta;
   *  - escondidos: quantos itens saíram.
   * opcoes: { ajustes, rotuloAdulto, nomeAdultoCompleto }
   *  - nomeAdultoCompleto (Filmes/Séries, issue #118): a subcategoria adulta fica com o nome do provedor
   *    ("Club Do Desejo - Adultos"), como o Cadu listou; na TV ao Vivo o nome perde o "XXX"/"Adultos" ("LGBTQ+").
   * Cada categoria leva `simbolo` (o ⚡/⏰/▶ do começo do nome original), usado nos grupos da TV ao Vivo.
   */
  function organizar(categorias, itens, opcoes) {
    opcoes = opcoes || {};
    var ajustes = opcoes.ajustes || {}, rotuloAdulto = opcoes.rotuloAdulto || ROTULO_ADULTO, completo = !!opcoes.nomeAdultoCompleto;
    var canon = {};       // id do provedor → id que vale (nomes repetidos viram um)
    var maeDe = {};       // id que vale → id da categoria-mãe
    var esconde = {}, adultos = {};
    var normais = [], porChave = {}, filhasAdulto = [], porChaveAdulto = {};

    (categorias || []).forEach(function (c) {
      var id = String(c.id), tipo = classificar(c.name, ajustes), limpo = limparNome(c.name);
      if (tipo === 'esconder') { esconde[id] = true; return; }
      if (tipo === 'adulto') {
        var nome = completo ? (limpo || 'Outros') : nomeAdulto(limpo), k = norm(nome);
        if (porChaveAdulto[k]) { canon[id] = porChaveAdulto[k].id; return; }
        var f = { id: id, name: nome, pai: ID_ADULTO, adulto: true };
        porChaveAdulto[k] = f; filhasAdulto.push(f); canon[id] = id; adultos[id] = true; maeDe[id] = ID_ADULTO;
        return;
      }
      var chave = norm(limpo);
      if (porChave[chave]) { canon[id] = porChave[chave].id; return; } // nome repetido: junta
      var n = { id: id, name: limpo };
      var sb = simboloDe(c.name); if (sb) n.simbolo = sb;
      porChave[chave] = n; normais.push(n); canon[id] = id;
    });

    function comSimbolo(o, de) { if (de.simbolo) o.simbolo = de.simbolo; return o; }
    // começos usados por 2 ou mais categorias viram categoria-mãe
    var usos = {};
    normais.forEach(function (c) { var s = separarGrupo(c.name); if (s) { var k = norm(s.grupo); usos[k] = (usos[k] || 0) + 1; } });
    var saida = [], maes = {};
    normais.forEach(function (c) {
      var s = separarGrupo(c.name), k = s && norm(s.grupo);
      var real = s && porChave[k];                                  // "Esportes" existe e veio "Esportes | Futebol"
      if (real && real !== c) {
        maeDe[c.id] = real.id; (real.filhas = real.filhas || []).push(c.id);
        saida.push(comSimbolo({ id: c.id, name: s.sub, pai: real.id }, c)); return;
      }
      // "24 Horas - X" e "Canais - X" são prefixos repetidos do provedor (issue #125): saem mesmo com uma categoria só
      if (!s || (usos[k] < 2 && !PREFIXOS_REPETIDOS[k])) { saida.push(c); return; }             // começo usado por uma só: fica como está
      var idMae = 'grp:' + k.replace(/\s+/g, '-');
      if (!maes[idMae]) { maes[idMae] = comSimbolo({ id: idMae, name: s.grupo, filhas: [] }, c); saida.push(maes[idMae]); }
      maes[idMae].filhas.push(c.id); maeDe[c.id] = idMae;
      saida.push(comSimbolo({ id: c.id, name: s.sub, pai: idMae }, c));
    });

    if (filhasAdulto.length) {
      saida.push({ id: ID_ADULTO, name: rotuloAdulto, adulto: true, filhas: filhasAdulto.map(function (f) { return f.id; }) });
      saida = saida.concat(filhasAdulto);
    }

    var escondidos = 0;
    var novos = [];
    (itens || []).forEach(function (x) {
      var ids = (x.cs && x.cs.length ? x.cs : (x.c != null && x.c !== '' ? [x.c] : [])).map(String);
      if (!ids.length) { novos.push(x); return; }
      var conhecidos = ids.filter(function (i) { return canon[i] || esconde[i]; });
      if (!conhecidos.length) { novos.push(x); return; }          // categoria que não está na lista: como veio
      var vale = [];
      ids.forEach(function (i) {
        if (esconde[i]) return;
        var c = canon[i] || i;
        if (vale.indexOf(c) < 0) vale.push(c);
      });
      if (!vale.length) { escondidos++; return; }
      var cs = vale.slice();
      vale.forEach(function (c) { var m = maeDe[c]; if (m && cs.indexOf(m) < 0) cs.push(m); });
      var y = Object.assign({}, x, { c: vale[0], cs: cs });
      if (vale.some(function (c) { return adultos[c]; })) y.adulto = true;
      novos.push(y);
    });
    return { categorias: saida, itens: novos, escondidos: escondidos };
  }

  /* ---------- gêneros (Filmes e Séries) ---------- */

  function capitalizar(s) {
    var t = String(s).trim();
    if (t.length > 3 && t === t.toUpperCase()) t = t.toLowerCase(); // "NACIONAIS" → "nacionais"
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /**
   * Gêneros de um nome ("Sci-Fi & Fantasy" → Ficção científica + Fantasia), cada um { chave, nome }.
   * Nome que não é gênero (Lançamentos, 4K, Legendados, ano...) → lista vazia.
   */
  function generos(nome) {
    var limpo = limparNome(nome);
    if (!limpo) return [];
    var partes = limpo.split(/\s*&\s*|\s+and\s+|\s*\/\s*/i).filter(Boolean);
    var out = [], vistos = {};
    partes.forEach(function (p) {
      var k = norm(p).replace(/\s+/g, ' ').trim();
      if (!k || NAO_GENERO.some(function (re) { return re.test(k); })) return;
      var nomeG = GENEROS[k] || capitalizar(p), chave = norm(nomeG);
      if (!vistos[chave]) { vistos[chave] = true; out.push({ chave: chave, nome: nomeG }); }
    });
    return out;
  }

  var API = {
    ID_ADULTO: ID_ADULTO, ROTULO_ADULTO: ROTULO_ADULTO, ROTULO_ADULTO_TV: ROTULO_ADULTO_TV, CHAVE_AJUSTES: CHAVE_AJUSTES,
    limparNome: limparNome, simboloDe: simboloDe, itemEhAdulto: function (x) { return !!(x && x.adulto); }, chaveDe: chaveDe, separarGrupo: separarGrupo, nomeAdulto: nomeAdulto,
    classificar: classificar, decisao: decisao, organizar: organizar, generos: generos
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLCategorias = API;
})(typeof window !== 'undefined' ? window : globalThis);
