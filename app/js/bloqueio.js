/**
 * CineHomeTV — SENHA DE BLOQUEIO (issue #118).
 *
 * Módulo puro (sem navegador). Pedido do Cadu (14/dez/2026): a categoria Adultos (TV ao Vivo e
 * Filmes) só mostra o conteúdo depois de digitar uma senha de 4 números. A senha começa "0000"
 * e é trocada em Configurações › Senha de Bloqueio, onde também se escolhe QUAIS categorias de
 * TV ao Vivo, Filmes e Séries ficam bloqueadas.
 *
 * O que é e o que não é (honestidade): é um bloqueio de uso da casa (controle dos pais), guardado
 * no próprio aparelho. A senha não fica escrita: guardamos só um resumo (hash) dela, para ninguém
 * ler "4321" abrindo o armazenamento do navegador. Como são só 10.000 senhas possíveis, depois de
 * 5 erros seguidos a tela espera 30 segundos antes de aceitar outra tentativa.
 *
 * Estado guardado: { hash: string|null, bloqueadas: { live: [chave], movie: [chave], series: [chave] } }
 *  - hash null = ainda é a senha padrão "0000";
 *  - chave = a categoria do menu (ver chaveDoMenu): "adulto" para a categoria Adultos, ou o nome limpo.
 * Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Senha de Bloqueio".
 */
(function (root) {
  'use strict';

  var SENHA_PADRAO = '0000';
  var CHAVE_ADULTO = 'adulto';
  var MAX_ERROS = 5;              // erros seguidos antes de esperar
  var ESPERA_MS = 30 * 1000;      // espera depois de MAX_ERROS erros
  var LIBERADO_MS = 30 * 60000;   // depois da senha certa, a categoria fica aberta por 30 min (não pede a cada troca de canal)
  var TIPOS = ['live', 'movie', 'series'];

  /** Só 4 números, nem mais nem menos. */
  function senhaValida(s) { return /^\d{4}$/.test(String(s == null ? '' : s)); }

  /**
   * Resumo (hash) da senha: FNV-1a de 32 bits rodado duas vezes com um "sal" fixo.
   * Síncrono de propósito: a tela de senha responde na hora mesmo em TV antiga, sem depender
   * de crypto.subtle (que não existe em página http fora do localhost).
   */
  function hashSenha(senha) {
    var s = 'cinehometv-bloqueio:' + String(senha), h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
    for (var i = 0; i < s.length; i++) {
      h1 ^= s.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= s.charCodeAt(s.length - 1 - i); h2 = Math.imul(h2, 0x01000193) >>> 0;
    }
    return ('0000000' + h1.toString(16)).slice(-8) + ('0000000' + h2.toString(16)).slice(-8);
  }

  /** Estado de quem nunca mexeu: senha "0000" e Adultos bloqueada em TV, Filmes e Séries. */
  function estadoPadrao() {
    return { hash: null, bloqueadas: { live: [CHAVE_ADULTO], movie: [CHAVE_ADULTO], series: [CHAVE_ADULTO] }, mostrarAdulto: { live: true, movie: true, series: true } };
  }

  /** Completa um estado guardado (versão antiga, pedaço faltando) com o padrão. Nunca devolve undefined. */
  function normalizar(estado) {
    var p = estadoPadrao(), e = estado && typeof estado === 'object' ? estado : {};
    var b = e.bloqueadas && typeof e.bloqueadas === 'object' ? e.bloqueadas : {};
    var out = { hash: typeof e.hash === 'string' ? e.hash : null, bloqueadas: {} };
    TIPOS.forEach(function (t) { out.bloqueadas[t] = Array.isArray(b[t]) ? b[t].slice() : p.bloqueadas[t]; });
    // "Mostrar Adultos" (#189): só um `false` de verdade esconde; estado antigo ou lixo = continua mostrando
    var m = e.mostrarAdulto && typeof e.mostrarAdulto === 'object' ? e.mostrarAdulto : {};
    out.mostrarAdulto = {};
    TIPOS.forEach(function (t) { out.mostrarAdulto[t] = m[t] !== false; });
    return out;
  }

  /** O botão Adultos aparece no menu deste tipo (live | movie | series)? Configurações › Senha de Bloqueio (#189). */
  function mostraAdulto(estado, tipo) { return normalizar(estado).mostrarAdulto[tipo] !== false; }

  /** Liga ou desliga "Mostrar Adultos" de um tipo. Devolve um estado novo. */
  function definirMostrarAdulto(estado, tipo, mostrar) {
    var e = normalizar(estado);
    e.mostrarAdulto[tipo] = !!mostrar;
    return e;
  }

  /** A senha digitada é a certa? */
  function conferir(estado, senha) {
    var e = normalizar(estado);
    return senhaValida(senha) && hashSenha(senha) === (e.hash || hashSenha(SENHA_PADRAO));
  }

  /**
   * Troca a senha. A pessoa já confirmou a senha atual para entrar na tela; aqui conferimos a nova
   * e a repetição. Devolve { ok, erro, estado } — erro em português, pronto para a tela.
   */
  function trocarSenha(estado, nova, repetida) {
    var e = normalizar(estado);
    if (!senhaValida(nova)) return { ok: false, erro: 'A senha precisa ter 4 números.', estado: e };
    if (String(nova) !== String(repetida)) return { ok: false, erro: 'As duas senhas não são iguais. Digite de novo.', estado: e };
    e.hash = hashSenha(nova);
    return { ok: true, erro: '', estado: e };
  }

  /** Ainda é a senha padrão "0000"? (A tela de Configurações sugere trocar.) */
  function ehPadrao(estado) { return conferir(estado, SENHA_PADRAO); }

  /**
   * Chave que identifica uma categoria do menu na lista de bloqueadas.
   * A categoria Adultos é sempre "adulto" (o nome dela pode mudar); as outras, o nome sem acento e minúsculo
   * (o id do provedor muda a cada importação, o nome não).
   */
  function chaveDoMenu(item) {
    if (!item) return '';
    if (item.chave) return item.chave;
    if (item.adulto && !item.pai) return CHAVE_ADULTO;
    return String(item.rotulo || item.name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9+& ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /** A categoria (ou alguma "mãe" dela) está bloqueada? cadeia = chaves da própria e das mães. */
  function estaBloqueada(estado, tipo, cadeia) {
    var lista = normalizar(estado).bloqueadas[tipo] || [];
    return (cadeia || []).some(function (k) { return k && lista.indexOf(k) >= 0; });
  }

  /** Liga (true) ou desliga (false) o bloqueio de uma categoria. Devolve um estado novo. */
  function alternar(estado, tipo, chave, bloquear) {
    var e = normalizar(estado), l = (e.bloqueadas[tipo] || []).filter(function (k) { return k !== chave; });
    if (bloquear) l.push(chave);
    e.bloqueadas[tipo] = l;
    return e;
  }

  /**
   * Cadeia de chaves de um botão do menu: ele mesmo e todas as mães (Adultos › LGBTQ+ → ['lgbtq+', 'adulto']).
   * menu = a lista inteira (cada item com id e, se for filha, pai).
   */
  function cadeiaDoMenu(menu, id) {
    var por = {}, out = [], visto = {};
    (menu || []).forEach(function (m) { por[m.id] = m; });
    var m = por[id];
    while (m && !visto[m.id]) { visto[m.id] = true; out.push(chaveDoMenu(m)); m = por[m.pai]; }
    return out;
  }

  /** Ids do menu (e das filhas) que estão bloqueados agora — para tirar o conteúdo deles de Favoritos e Recentes. */
  function idsBloqueados(estado, tipo, menu) {
    return (menu || []).filter(function (m) { return estaBloqueada(estado, tipo, cadeiaDoMenu(menu, m.id)); }).map(function (m) { return m.id; });
  }

  // Botões do menu que não são categoria (listas da pessoa, "Todos", "Gênero"): não dá para bloquear,
  // senão a pessoa trancaria a tela inteira sem querer.
  var NAO_BLOQUEAVEIS = ['cont', 'fav', 'lista', 'new', 'all', 'gen', 'alta', 'eventos', 'indica'];

  /**
   * Categorias que a tela de Configurações oferece para bloquear, na ordem do menu, com o nível
   * (para mostrar a árvore) e se está bloqueada agora (por ela mesma ou pela mãe).
   * Devolve [{ id, rotulo, nivel, chave, bloqueada, herdada }] — herdada = bloqueada só porque a mãe está.
   */
  function opcoesDeBloqueio(estado, tipo, menu) {
    var lista = normalizar(estado).bloqueadas[tipo] || [];
    return (menu || []).filter(function (m) { return NAO_BLOQUEAVEIS.indexOf(m.id) < 0 && !m.semFonte; }).map(function (m) {
      var cadeia = cadeiaDoMenu(menu, m.id), chave = cadeia[0];
      var propria = lista.indexOf(chave) >= 0, pelaMae = cadeia.slice(1).some(function (k) { return lista.indexOf(k) >= 0; });
      return { id: m.id, rotulo: m.rotulo, nivel: m.nivel || 0, chave: chave, bloqueada: propria || pelaMae, herdada: pelaMae && !propria };
    });
  }

  /* ---------- tentativas ---------- */

  /** Quanto falta (ms) para aceitar outra tentativa; 0 = pode tentar. t = { erros, desde } */
  function esperaRestante(t, agora) {
    if (!t || t.erros < MAX_ERROS) return 0;
    return Math.max(0, t.desde + ESPERA_MS - agora);
  }

  /** Conta um erro. Passou o tempo de espera: começa a contar de novo. */
  function registrarErro(t, agora) {
    var e = t && esperaRestante(t, agora) === 0 && t.erros >= MAX_ERROS ? { erros: 0, desde: agora } : (t || { erros: 0, desde: agora });
    return { erros: e.erros + 1, desde: agora };
  }

  /** A liberação (senha certa) ainda vale? liberadoEm = quando digitou a senha certa. */
  function liberacaoValida(liberadoEm, agora) { return !!liberadoEm && agora - liberadoEm < LIBERADO_MS; }

  var API = {
    SENHA_PADRAO: SENHA_PADRAO, CHAVE_ADULTO: CHAVE_ADULTO, MAX_ERROS: MAX_ERROS, ESPERA_MS: ESPERA_MS, LIBERADO_MS: LIBERADO_MS, TIPOS: TIPOS,
    mostraAdulto: mostraAdulto, definirMostrarAdulto: definirMostrarAdulto, senhaValida: senhaValida, hashSenha: hashSenha, estadoPadrao: estadoPadrao, normalizar: normalizar, conferir: conferir,
    trocarSenha: trocarSenha, ehPadrao: ehPadrao, chaveDoMenu: chaveDoMenu, estaBloqueada: estaBloqueada, alternar: alternar,
    cadeiaDoMenu: cadeiaDoMenu, opcoesDeBloqueio: opcoesDeBloqueio, NAO_BLOQUEAVEIS: NAO_BLOQUEAVEIS, idsBloqueados: idsBloqueados, esperaRestante: esperaRestante, registrarErro: registrarErro,
    liberacaoValida: liberacaoValida
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLBloqueio = API;
})(typeof window !== 'undefined' ? window : globalThis);
