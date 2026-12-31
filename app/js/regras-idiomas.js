/*
 * CineHomeTV — áudio e legenda na tela do filme/série (pedido do CaDu, 31/dez/2026).
 * Módulo puro (sem tela, sem rede). Regra de ouro: só mostrar o que é REAL.
 *
 * O provedor Xtream não informa os idiomas de cada título (na amostra real, get_vod_info vem com
 * "subtitles": [] e sem dados de áudio). Por isso a tela junta só três fontes:
 *   1. faixas CONFIRMADAS: o que o player enxergou dentro do vídeo quando a pessoa abriu o título;
 *   2. etiqueta da lista: [L], Legendado, Dub, Dual... no nome ou no nome da categoria;
 *   3. idioma original do TMDB.
 * Regras escritas em docs/REGRAS_DE_NEGOCIO.md, seção "Áudio e legenda na tela do título".
 */
(function (root) {
  'use strict';
  var P = typeof module !== 'undefined' && module.exports ? require('./regras-player.js') : root.CLRegrasPlayer;

  /** Tira acento e põe em minúsculas, para comparar "Áudio" com "audio". */
  function simples(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  // Etiquetas do nome: [L], (Legendado), "Dublado", [DUB], "Dual Áudio". \b evita pegar "Dublin" ou "Legend".
  var NOME_LEG = /\[\s*l\s*\]|\(\s*l\s*\)|\blegendad[oa]s?\b|\bleg\b/;
  var NOME_DUB = /\[\s*d\s*\]|\bdublad[oa]s?\b|\bdub\b|\bdublagem\b/;
  var NOME_DUAL = /\bdual\b|\bdual[\s-]*audio\b/;

  /** 'legendado' | 'dublado' | 'dual' | null. O nome do título manda; a categoria só entra se o nome não disser. */
  function versaoDaLista(nome, categorias) {
    var n = simples(nome);
    if (NOME_DUAL.test(n)) return 'dual';
    if (NOME_LEG.test(n)) return 'legendado';
    if (NOME_DUB.test(n)) return 'dublado';
    var cats = (categorias || []).map(simples);
    for (var i = 0; i < cats.length; i++) {
      if (NOME_DUAL.test(cats[i])) return 'dual';
      if (NOME_LEG.test(cats[i])) return 'legendado';
      if (NOME_DUB.test(cats[i])) return 'dublado';
    }
    return null;
  }

  /** Idiomas reconhecidos nas faixas do player ({ nome, idioma }), sem repetir. Faixa de nome técnico, sem idioma, fica de fora. */
  function idiomasDasFaixas(faixas) {
    var out = [];
    (faixas || []).forEach(function (f) {
      var n = P.nomeDoIdioma(f.idioma) || P.nomeDoIdioma(f.nome);
      if (n && out.indexOf(n) < 0) out.push(n);
    });
    return out;
  }

  /** Código do TMDB (en, ja...) → nome em português; sem código → ''. Código desconhecido fica em maiúsculas. */
  function idiomaOriginal(codigo) {
    var c = String(codigo || '').trim();
    return c ? (P.nomeDoIdioma(c) || c.toUpperCase()) : '';
  }

  var AVISO = 'A lista não informa os idiomas de cada título. As faixas de áudio e legenda aparecem aqui depois que você abrir o vídeo uma vez.';

  /**
   * O que a tela mostra. Entrada: { versao, original (código TMDB), vistas: {audio:[nomes], legenda:[nomes]} | null }.
   * Saída: { linhas: [{ rotulo, valor, origem: 'confirmado'|'lista'|'tmdb' }], aviso }.
   * `aviso` só existe enquanto não há faixa confirmada (tela diz de onde vem o que falta).
   */
  function linhasDeIdioma(e) {
    var linhas = [], orig = idiomaOriginal(e.original), v = e.vistas;
    var viuAlgo = !!(v && ((v.audio && v.audio.length) || (v.legenda && v.legenda.length)));
    if (viuAlgo) {
      if (v.audio && v.audio.length) linhas.push({ rotulo: 'Áudio', valor: v.audio.join(', '), origem: 'confirmado' });
      linhas.push({ rotulo: 'Legenda', valor: v.legenda && v.legenda.length ? v.legenda.join(', ') : 'Nenhuma detectada ao abrir o vídeo', origem: 'confirmado' });
      return { linhas: linhas, aviso: '' };
    }
    if (e.versao === 'dublado') {
      linhas.push({ rotulo: 'Áudio', valor: 'Português (dublado)', origem: 'lista' });
      if (orig) linhas.push({ rotulo: 'Idioma original', valor: orig, origem: 'tmdb' });
    } else if (e.versao === 'legendado') {
      if (orig) linhas.push({ rotulo: 'Áudio', valor: orig + ' (original)', origem: 'tmdb' });
      linhas.push({ rotulo: 'Legenda', valor: 'Legendado (idioma não informado pela lista)', origem: 'lista' });
    } else if (e.versao === 'dual') {
      linhas.push({ rotulo: 'Áudio', valor: 'Dual (dublado e original)', origem: 'lista' });
      if (orig) linhas.push({ rotulo: 'Idioma original', valor: orig, origem: 'tmdb' });
    } else if (orig) {
      linhas.push({ rotulo: 'Idioma original', valor: orig, origem: 'tmdb' });
    }
    return { linhas: linhas, aviso: AVISO };
  }

  /** Códigos da função /api/legendas (OpenSubtitles) → frase clara para a pessoa. */
  var MSG_LEGENDA = {
    sem_chave: 'A busca de legendas ainda não está ligada neste site.',
    cota_esgotada: 'O limite de legendas da internet de hoje foi atingido. Tente de novo amanhã.',
    precisa_login: 'O serviço de legendas pediu login para baixar. Avise o administrador.',
    nao_autorizado: 'Entre na sua conta para buscar legendas.',
    indisponivel: 'Não foi possível buscar legendas agora. Tente de novo em instantes.',
    sem_resultado: 'Nenhuma legenda encontrada para este título.'
  };
  function mensagemDeLegenda(codigo) { return MSG_LEGENDA[codigo] || MSG_LEGENDA.indisponivel; }

  /** Rótulo de uma opção da busca: "Português (Brasil) · nome da versão". */
  function rotuloDaLegendaNet(l) { return l.nomeIdioma + (l.nome ? ' · ' + String(l.nome).slice(0, 40) : ''); }

  var API = { versaoDaLista: versaoDaLista, idiomasDasFaixas: idiomasDasFaixas, idiomaOriginal: idiomaOriginal, linhasDeIdioma: linhasDeIdioma, mensagemDeLegenda: mensagemDeLegenda, rotuloDaLegendaNet: rotuloDaLegendaNet };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLIdiomas = API;
})(typeof window !== 'undefined' ? window : globalThis);
