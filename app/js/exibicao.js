/**
 * CineHomeTV — CATEGORIAS QUE APARECEM (issues #258/#259, pedido do CaDu de 27/dez/2026).
 *
 * Módulo puro (sem navegador). Em Configurações › Categorias a pessoa escolhe, com caixa de marcar,
 * quais categorias de TV ao Vivo, Filmes e Séries aparecem no menu da tela. Marcada = aparece; desmarcada = oculta.
 *
 * Estado guardado (por usuário): { live: [chave], movie: [chave], series: [chave] } — só as OCULTAS.
 * Quem nunca mexeu não tem nada oculto. A chave é a mesma do bloqueio (CLBloqueio.chaveDoMenu): o nome limpo,
 * porque o id do provedor muda quando a lista é importada de novo.
 * A categoria Adultos NÃO usa esta lista: ela segue "Mostrar Adultos" da Senha de Bloqueio (CLBloqueio.mostraAdulto),
 * e a tela de categorias pede a senha antes de mudar.
 * Regra em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Categorias que aparecem".
 */
(function (root) {
  'use strict';

  var TIPOS = ['live', 'movie', 'series'];

  // Botões do menu que não são categoria da lista (Todos, Minha lista, Gênero...): nunca podem sumir,
  // senão a pessoa ficaria com o menu vazio.
  function ehCategoria(item, B) {
    return B.NAO_BLOQUEAVEIS.indexOf(item.id) < 0 && item.id !== 'notas' && String(item.id).indexOf('ano:') !== 0 && !item.semFonte;
  }

  /** Completa um estado guardado com o padrão (nada oculto). Nunca devolve undefined. */
  function normalizar(estado) {
    var e = estado && typeof estado === 'object' ? estado : {}, out = {};
    TIPOS.forEach(function (t) { out[t] = Array.isArray(e[t]) ? e[t].slice() : []; });
    return out;
  }

  /** Mostra (true) ou oculta (false) uma categoria. Devolve um estado novo. */
  function definirVisivel(estado, tipo, chave, visivel) {
    var e = normalizar(estado), l = e[tipo].filter(function (k) { return k !== chave; });
    if (!visivel) l.push(chave);
    e[tipo] = l;
    return e;
  }

  /**
   * Linhas da tela de categorias, na ordem do menu: [{ id, rotulo, nivel, chave, adulto, visivel, herdada }].
   * herdada = oculta só porque a categoria-mãe está oculta (a caixa fica desmarcada e travada).
   * mostrarAdulto = valor atual de "Mostrar Adultos" deste tipo (decide a caixa da Adultos).
   */
  function opcoes(estado, tipo, menu, B, mostrarAdulto) {
    var ocultas = normalizar(estado)[tipo];
    return (menu || []).filter(function (m) { return ehCategoria(m, B); }).map(function (m) {
      var cadeia = B.cadeiaDoMenu(menu, m.id), chave = cadeia[0];
      var propria = ocultas.indexOf(chave) >= 0, pelaMae = cadeia.slice(1).some(function (k) { return ocultas.indexOf(k) >= 0; });
      var adulto = !!m.adulto && !m.pai;
      return {
        id: m.id, rotulo: m.rotulo, nivel: m.nivel || 0, chave: chave, adulto: adulto,
        visivel: adulto ? mostrarAdulto !== false : !(propria || pelaMae), herdada: !adulto && pelaMae && !propria
      };
    });
  }

  /** Tira do menu as categorias ocultas (e as filhas delas). Os botões que não são categoria ficam sempre. */
  function filtrarMenu(estado, tipo, menu, B) {
    var ocultas = normalizar(estado)[tipo];
    if (!ocultas.length) return menu;
    return (menu || []).filter(function (m) {
      if (!ehCategoria(m, B) || (m.adulto && !m.pai)) return true;
      return !B.cadeiaDoMenu(menu, m.id).some(function (k) { return ocultas.indexOf(k) >= 0; });
    });
  }

  /** Ids do menu que estão ocultos agora (a própria categoria ou a mãe oculta). Adultos fica de fora: segue "Mostrar Adultos". */
  function idsOcultos(estado, tipo, menu, B) {
    var ocultas = normalizar(estado)[tipo];
    if (!ocultas.length) return [];
    return (menu || []).filter(function (m) {
      return ehCategoria(m, B) && !(m.adulto && !m.pai) && B.cadeiaDoMenu(menu, m.id).some(function (k) { return ocultas.indexOf(k) >= 0; });
    }).map(function (m) { return m.id; });
  }

  /**
   * Tira de ctx.itens os títulos/canais das categorias ocultas, para que sumam também de "Todos", da Minha lista etc. (#258).
   * montarMenu(ctx) e itensDoMenu(id, ctx) são as funções da tela (Filmes/Séries: CLCatalogo; TV ao Vivo: CLListagem).
   */
  function semOcultos(estado, tipo, ctx, montarMenu, itensDoMenu, B) {
    if (!normalizar(estado)[tipo].length) return ctx; // nada oculto: nem monta o menu (montar o menu de 43 mil títulos é a parte cara)
    var ids = idsOcultos(estado, tipo, montarMenu(ctx), B);
    if (!ids.length) return ctx;
    var fora = {};
    ids.forEach(function (id) { itensDoMenu(id, ctx).forEach(function (x) { fora[x.id] = true; }); });
    return Object.assign({}, ctx, { itens: ctx.itens.filter(function (x) { return !fora[x.id]; }) });
  }

  var API = { idsOcultos: idsOcultos, semOcultos: semOcultos, TIPOS: TIPOS, normalizar: normalizar, definirVisivel: definirVisivel, opcoes: opcoes, filtrarMenu: filtrarMenu };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLExibicao = API;
})(typeof window !== 'undefined' ? window : globalThis);
