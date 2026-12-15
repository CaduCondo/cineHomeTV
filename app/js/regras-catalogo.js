/**
 * CineHomeTV — MENU E FILTROS DE FILMES E SÉRIES (issue #110).
 *
 * Módulo puro (sem navegador). A tela (js/listing.js) só chama estas funções.
 * Reaproveita a busca, a ordenação e os nomes de categoria de js/listagem.js (CLListagem).
 * Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md (seção "Minha lista e categorias").
 *
 * Por que um módulo separado: a TV ao Vivo continua com o menu antigo (CLListagem.montarMenu,
 * com Favoritos e Canais vistos recentemente); Filmes e Séries passaram a ter outro menu.
 */
(function (root) {
  'use strict';

  var L = typeof module !== 'undefined' && module.exports ? require('./listagem.js') : root.CLListagem;
  // Limpeza de categorias e gêneros (issue #116). Opcional: sem o módulo, os nomes vêm como antes.
  var G = typeof module !== 'undefined' && module.exports ? require('./categorias.js') : root.CLCategorias;
  var norm = L.normalizarTexto;

  var ANO_PREMIO = 2026;               // "Oscar 2026": muda aqui quando sair a lista do ano seguinte
  var NOTAS = [9, 8, 7, 6, 5];         // faixas do combo Nota: "9,00 ou mais"... "5,00 ou mais"

  /**
   * Categorias especiais que a lista do provedor NÃO informa (ninguém manda "top da semana" nem
   * "está no cinema"). Elas ficam no menu, com (0) e um aviso, até existir uma fonte de fora
   * (ctx.externos[id] = ids dos títulos, na ordem da fonte). Nunca inventamos esses dados.
   */
  var ESPECIAIS = ['top7', 'top30', 'cine', 'premio'];

  /** Rótulo de cada botão fixo; o do prêmio depende do tipo (Oscar para filmes, Emmy para séries). */
  function rotulo(id, tipo) {
    return {
      all: 'Todos', lista: 'Minha lista', 'new': 'Últimos Incluídos', top7: 'Top Semanal', top30: 'Top Mensal',
      cine: 'Nos Cinemas', premio: tipo === 'series' ? 'Emmy Awards' : 'Oscar ' + ANO_PREMIO
    }[id];
  }

  /** Botões fixos na ordem do Cadu. "Nos Cinemas" só existe em filmes. */
  function fixos(tipo) {
    return ['all', 'lista', 'new', 'top7', 'top30'].concat(tipo === 'series' ? [] : ['cine']).concat(['premio']);
  }

  /**
   * Converte a categoria guardada no aparelho (versão antiga do menu) para a nova:
   * Favoritos → Minha lista; Continuar assistindo e anos → Todos (os anos viraram o filtro Ano);
   * categoria do provedor "c:ID" → gênero "g:ID".
   */
  function idDoMenu(id) {
    id = String(id || 'all');
    if (id === 'fav') return 'lista';
    if (id === 'cont' || id.indexOf('ano:') === 0) return 'all';
    if (id.indexOf('c:') === 0) return 'g:' + id.slice(2);
    return id;
  }

  /* ---------- gêneros ---------- */

  /** Nome limpo da categoria do provedor pelo id ("Filmes - Drama" → "Drama"). */
  function mapaCategorias(categorias) {
    var m = {}, nomes = {};
    (categorias || []).forEach(function (c) { nomes[c.id] = c.name; m[c.id] = L.limparNomeCategoria(c.name); });
    // subcategoria (issue #116): guarda também o nome da mãe ("NETFLIX | Ação" → mãe NETFLIX = streaming)
    (categorias || []).forEach(function (c) { if (c.pai && nomes[c.pai]) m['^' + c.id] = L.limparNomeCategoria(nomes[c.pai]); });
    return m;
  }

  /** Um nome vira gêneros limpos: "Action" = "Ação"; "Lançamentos"/"4K" não é gênero (issue #116). */
  function generosDoNome(n) {
    if (G) return G.generos(n);
    return [{ chave: norm(n), nome: n.charAt(0).toUpperCase() + n.slice(1) }];
  }

  /** Gênero único do conteúdo adulto: ele não se mistura com Ação, Drama etc. */
  function generoAdulto() { var r = G ? G.ROTULO_ADULTO : 'Adulto'; return { chave: norm(r), nome: r }; }

  /**
   * Gêneros de um título, cada um como { chave, nome }: a categoria do provedor (se não for um
   * streaming) mais os gêneros que vieram junto com o título (campo `g`, ou `info.genre` da demonstração),
   * separados por vírgula. "Ação" e "acao" são o mesmo gênero (chave sem acento).
   */
  function generosDoItem(x, cats) {
    if (x.adulto) return [generoAdulto()];
    var nomes = [];
    var nc = cats[x.c];
    if (nc && !L.ehStreaming(nc)) nomes.push(nc);
    var extra = x.g || (x.info && x.info.genre) || '';
    String(extra).split(/[,/|]/).forEach(function (s) { if (s.trim()) nomes.push(s.trim()); });
    var vistos = {}, out = [];
    nomes.forEach(function (n) {
      generosDoNome(n).forEach(function (g) { if (!vistos[g.chave]) { vistos[g.chave] = true; out.push(g); } });
    });
    return out;
  }

  /** Streaming do título: só quando a categoria do provedor é um streaming (Netflix, Disney+...). */
  function streamingDoItem(x, cats) {
    var nc = [cats[x.c], cats['^' + x.c]].filter(function (n) { return n && L.ehStreaming(n); })[0];
    return nc ? [{ chave: norm(nc), nome: nc }] : [];
  }

  /** País (ainda não vem na lista do provedor; fica pronto para quando houver fonte: campo `pais`). */
  function paisDoItem(x) {
    return (x.pais || []).map(function (p) { return { chave: norm(p), nome: p }; });
  }

  /** Lista de gêneros do catálogo inteiro, A–Z, cada um com seu id de menu "g:chave". */
  function generosDoCatalogo(itens, cats) {
    var por = {};
    itens.forEach(function (x) { generosDoItem(x, cats).forEach(function (g) { if (!por[g.chave]) por[g.chave] = g.nome; }); });
    return Object.keys(por).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); }).map(function (k) { return { chave: k, nome: por[k] }; });
  }

  /* ---------- itens de cada botão ---------- */

  /** Títulos de uma lista de ids, na ordem dos ids, sem os que sumiram da lista do provedor. */
  function porIds(itens, ids) {
    var por = {};
    itens.forEach(function (x) { por[x.id] = x; });
    return (ids || []).map(function (i) { return por[i]; }).filter(Boolean);
  }

  /** Há fonte de dados para a categoria especial? (Sem fonte, a tela explica em vez de mostrar vazio sem motivo.) */
  function temFonte(id, ctx) { return !!(ctx.externos && ctx.externos[id]); }

  /**
   * Itens de um botão do menu.
   * ids: all | lista | new | top7 | top30 | cine | premio | g:CHAVE (gênero) — os antigos passam por idDoMenu.
   * ctx: { tipo, itens, categorias, minhaLista[ids na ordem em que foram adicionados], externos{} }
   */
  function itensDoMenu(id, ctx) {
    id = idDoMenu(id);
    var adulto = 'g:' + generoAdulto().chave;
    // conteúdo adulto só na própria categoria (e na Minha lista, se a pessoa pôs lá) — issue #116
    var itens = id === 'lista' || id === adulto ? ctx.itens : L.semAdulto(ctx.itens);
    if (id === 'all') return itens;
    if (id === 'lista') return porIds(itens, (ctx.minhaLista || []).slice().reverse()); // o último adicionado primeiro
    if (id === 'new') return L.itensDoMenu('new', ctx);
    if (ESPECIAIS.indexOf(id) >= 0) return porIds(itens, (ctx.externos || {})[id]);
    if (id.indexOf('g:') === 0) {
      var chave = id.slice(2), cats = mapaCategorias(ctx.categorias);
      // aceita tanto a chave do gênero ("drama") quanto o id da categoria antiga do provedor
      var porCat = cats[chave] ? norm(cats[chave]) : chave;
      return itens.filter(function (x) { return generosDoItem(x, cats).some(function (g) { return g.chave === porCat; }); });
    }
    return itens;
  }

  /**
   * Ordem enquanto a pessoa não escolhe outra no combo: Minha lista e as listas de fora seguem
   * a própria ordem (último adicionado / posição no top); Últimos Incluídos segue a data; o resto A–Z.
   */
  function ordemPadrao(id) {
    id = idDoMenu(id);
    if (id === 'lista' || ESPECIAIS.indexOf(id) >= 0) return 'historico';
    if (id === 'new') return 'recentes';
    return 'az';
  }

  /**
   * Menu da esquerda de Filmes/Séries, na ordem pedida pelo Cadu (12/dez/2026):
   * Todos · Minha lista · Últimos Incluídos · Top Semanal · Top Mensal · Nos Cinemas (só filmes) ·
   * Oscar 2026 (séries: Emmy Awards) · gêneros A–Z. Fixos aparecem mesmo com (0); gênero vazio não aparece.
   */
  function montarMenu(ctx) {
    var menu = fixos(ctx.tipo).map(function (id) {
      return { id: id, rotulo: rotulo(id, ctx.tipo), n: itensDoMenu(id, ctx).length, semFonte: ESPECIAIS.indexOf(id) >= 0 && !temFonte(id, ctx) };
    });
    var adulto = generoAdulto();
    generosDoCatalogo(ctx.itens, mapaCategorias(ctx.categorias)).forEach(function (g) {
      if (g.chave === adulto.chave) return;                 // vai no fim do menu
      var m = { id: 'g:' + g.chave, rotulo: g.nome, n: itensDoMenu('g:' + g.chave, ctx).length };
      if (m.n > 0) menu.push(m);
    });
    var ma = { id: 'g:' + adulto.chave, rotulo: adulto.nome, n: itensDoMenu('g:' + adulto.chave, ctx).length, adulto: true };
    if (ma.n > 0) menu.push(ma);
    return menu;
  }

  /* ---------- filtros de "Todos" ---------- */

  var CAMPOS = ['ano', 'pais', 'streaming', 'genero', 'nota'];

  /** Valores de um título para cada filtro (sempre lista de { chave, nome }). */
  function valores(campo, x, cats) {
    if (campo === 'ano') return x.y ? [{ chave: String(x.y), nome: String(x.y) }] : [];
    if (campo === 'pais') return paisDoItem(x);
    if (campo === 'streaming') return streamingDoItem(x, cats);
    if (campo === 'genero') return generosDoItem(x, cats);
    return [];
  }

  /** O título passa no filtro? Nota é "a partir de" (8 = nota 8,00 ou mais); os outros são "igual a". */
  function passa(campo, valor, x, cats) {
    if (!valor) return true;
    if (campo === 'nota') return x.r != null && x.r >= Number(valor);
    return valores(campo, x, cats).some(function (v) { return v.chave === valor; });
  }

  function filtrar(itens, filtros, cats, exceto) {
    return itens.filter(function (x) {
      return CAMPOS.every(function (c) { return c === exceto || passa(c, (filtros || {})[c], x, cats); });
    });
  }

  /** Aplica todos os filtros escolhidos de uma vez: cada um restringe mais. filtros: { ano, pais, streaming, genero, nota } */
  function aplicarFiltros(itens, filtros, categorias) { return filtrar(itens, filtros, mapaCategorias(categorias)); }

  /** "8" → "8,00 ou mais" (nota sempre com duas casas e vírgula, regra do Cadu). */
  function rotuloNota(n) { return n.toFixed(2).replace('.', ',') + ' ou mais'; }

  /**
   * Opções de cada combo com a contagem, considerando os OUTROS filtros já escolhidos
   * (assim nunca aparece uma opção que leva a lista vazia). Ano do mais novo ao mais antigo; o resto A–Z.
   * Devolve { ano:[{valor, rotulo, n}], pais, streaming, genero, nota }.
   */
  function opcoesDosFiltros(itens, filtros, categorias) {
    var cats = mapaCategorias(categorias), out = {};
    itens = L.semAdulto(itens); // os combos são de "Todos", que não mostra conteúdo adulto (issue #116)
    CAMPOS.forEach(function (campo) {
      var base = filtrar(itens, filtros, cats, campo);
      if (campo === 'nota') {
        out.nota = NOTAS.map(function (n) {
          return { valor: String(n), rotulo: rotuloNota(n), n: base.filter(function (x) { return x.r != null && x.r >= n; }).length };
        }).filter(function (o) { return o.n > 0; });
        return;
      }
      var por = {};
      base.forEach(function (x) {
        valores(campo, x, cats).forEach(function (v) { if (!por[v.chave]) por[v.chave] = { valor: v.chave, rotulo: v.nome, n: 0 }; por[v.chave].n++; });
      });
      var lista = Object.keys(por).map(function (k) { return por[k]; });
      out[campo] = campo === 'ano'
        ? lista.sort(function (a, b) { return Number(b.valor) - Number(a.valor); })
        : lista.sort(function (a, b) { return a.valor.localeCompare(b.valor, 'pt-BR'); });
    });
    return out;
  }

  /** Mensagem da lista vazia, por categoria (nunca vazia sem explicar o motivo). */
  function mensagemVazia(id, ctx) {
    id = idDoMenu(id);
    if (id === 'lista') return 'Sua lista está vazia. Abra um título e toque em "Add lista".';
    if (ESPECIAIS.indexOf(id) >= 0 && !temFonte(id, ctx)) return 'A lista do provedor não informa "' + rotulo(id, ctx.tipo) + '". Esta categoria vai funcionar quando ligarmos uma fonte de fora (catálogo de filmes e séries).';
    return 'Nada encontrado.';
  }

  var API = {
    ANO_PREMIO: ANO_PREMIO, CAMPOS: CAMPOS,
    idDoMenu: idDoMenu, montarMenu: montarMenu, itensDoMenu: itensDoMenu, ordemPadrao: ordemPadrao, temFonte: temFonte,
    aplicarFiltros: aplicarFiltros, opcoesDosFiltros: opcoesDosFiltros, mensagemVazia: mensagemVazia, generosDoItem: generosDoItem
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLCatalogo = API;
})(typeof window !== 'undefined' ? window : globalThis);
