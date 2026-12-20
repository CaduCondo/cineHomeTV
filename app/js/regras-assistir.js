/**
 * CineHomeTV — regras de BUSCA, QUALIDADE DA IMAGEM e CONTINUAR ASSISTINDO (issue #119).
 *
 * Módulo puro (sem tela), testado no Node em tests/unit/regras-assistir.test.js. As telas só chamam:
 *  - ehTv: o teclado na tela só aparece na TV (celular, tablet e computador usam o teclado do aparelho);
 *  - escolherVersao / desceSozinha / versoesDoFilme: qual versão (4K, FHD, HD, SD) tocar, conforme
 *    Configurações › Qualidade da imagem, e quando descer sozinho se travar;
 *  - categoriaInicialTv / voltouParaLista / temporadaInicial: voltar exatamente para onde a pessoa estava;
 *  - progressoDoTitulo / mapaDeProgresso / textoContinuar: a barrinha embaixo da capa e o "Continuar de 12:34".
 * Regras escritas em docs/REGRAS_DE_NEGOCIO.md (seção "Busca, qualidade e continuar assistindo").
 */
(function (root) {
  'use strict';
  // Reaproveita a leitura de qualidade no nome e a qualidade automática da TV ao Vivo (#101/#102)
  var T = root.CLTvAoVivo || (typeof require === 'function' ? require('./tvaovivo.js') : null);

  /* ===================== teclado na tela só na TV ===================== */

  /**
   * Pedaços do "nome do navegador" (user agent) que só aparecem em TV, TV box e pendrive de TV.
   * Samsung (Tizen), LG (webOS), Sony (BRAVIA), Android TV / Google TV, Fire TV (AFT...), Roku, Hisense (VIDAA),
   * Philips, Panasonic (Viera), Sharp (Aquos), HbbTV, Chromecast, Apple TV e consoles.
   */
  var PADRAO_TV = /smart-?tv|smarttv|\btizen\b|web0s|webos|netcast|hbbtv|\bbravia\b|viera|aquos|philipstv|\broku\b|crkey|\baft[a-z]|android ?tv|google ?tv|vidaa|appletv|apple tv|playstation|xbox|\btv safari\b|; ?tv\b/i;

  /**
   * É TV? A escolha em Configurações (Sempre / Nunca) vence; no Automático olha o nome do navegador
   * e se o aparelho não tem mouse nem toque (só controle remoto).
   * Por que não pelo tamanho da tela: monitor grande de computador parecia TV e abria o teclado à toa.
   */
  function ehTv(aparelho) {
    var a = aparelho || {};
    if (a.preferencia === 'sempre') return true;
    if (a.preferencia === 'nunca') return false;
    return PADRAO_TV.test(String(a.ua || '')) || !!a.semPonteiro;
  }

  var OPCOES_TECLADO = [
    { id: 'auto', rotulo: 'Automático (só na TV)' },
    { id: 'sempre', rotulo: 'Sempre (este aparelho é uma TV)' },
    { id: 'nunca', rotulo: 'Nunca (uso o teclado do aparelho)' }
  ];

  /* ===================== qualidade da imagem ===================== */

  /** Opções de Configurações › Qualidade da imagem (nível = o mesmo de CLTvAoVivo.QUALIDADES). */
  var OPCOES_QUALIDADE = [
    { id: 'auto', rotulo: 'Automática (pela sua internet)', nivel: 0 },
    { id: '4K', rotulo: '4K (a melhor, precisa de internet rápida)', nivel: 4 },
    { id: 'FHD', rotulo: 'Full HD', nivel: 3 },
    { id: 'HD', rotulo: 'HD', nivel: 2 },
    { id: 'SD', rotulo: 'SD (mais leve, gasta menos internet)', nivel: 1 }
  ];
  function nivelEfetivo(v) { return v.nivel || 2; } // sem qualidade no nome: tratado como HD (igual BANDA_KBPS[0])

  /**
   * Qual versão tocar.
   * - Automática (ou nada escolhido): a melhor que a internet medida aguenta (regra do ao vivo, #102).
   * - Fixa: a escolhida; sem ela, a melhor ABAIXO dela; se só existe acima, a mais leve que houver.
   * `variantes` vem da melhor para a pior.
   */
  function escolherVersao(variantes, preferencia, bandaKbps) {
    if (!variantes || !variantes.length) return null;
    var op = OPCOES_QUALIDADE.filter(function (o) { return o.id === preferencia; })[0];
    if (!op || op.id === 'auto') return T.qualidadeInicial(variantes, bandaKbps);
    var cabe = variantes.filter(function (v) { return nivelEfetivo(v) <= op.nivel; })[0];
    return cabe || variantes[variantes.length - 1];
  }

  /** Só a Automática desce sozinha quando trava; quem escolheu uma qualidade fixa fica nela. */
  function desceSozinha(preferencia) { return !preferencia || preferencia === 'auto'; }

  /**
   * Outras versões do mesmo filme na lista ("Vingadores 4K", "Vingadores [HD]", "Vingadores").
   * Mesmo nome sem a qualidade e mesmo ano (quando os dois têm ano). Da melhor para a pior; o sem
   * qualidade no nome vai para o fim. Uma versão só: [] (não há o que trocar).
   */
  function versoesDoFilme(filmes, filme) {
    if (!filme) return [];
    var base = T.normalizar(T.qualidadeDoNome(filme.n).base);
    var lista = (filmes || []).filter(function (x) {
      if (T.normalizar(T.qualidadeDoNome(x.n).base) !== base) return false;
      return !(x.y && filme.y && Number(x.y) !== Number(filme.y));
    }).map(function (x) {
      var q = T.qualidadeDoNome(x.n);
      return { id: x.id, e: x.e, qualidade: q.qualidade, nivel: q.nivel };
    });
    if (lista.length < 2) return [];
    return lista.sort(function (a, b) { return b.nivel - a.nivel; }); // sort estável: empate mantém a ordem da lista
  }

  /* ===================== voltar para onde estava ===================== */

  /**
   * Categoria em que a lista de canais abre.
   * 1) No player: o grupo de onde o canal que está tocando foi escolhido (ex.: Favoritos), se ainda tem o canal;
   * 2) a última categoria aberta (no player, só se tiver o canal que está tocando);
   * 3) a categoria do próprio canal; 4) Todos.
   * `contem(idDaCategoria)` diz se o canal que está tocando aparece nela.
   */
  function categoriaInicialTv(o) {
    var noMenu = function (id) { return !!id && o.menuIds.indexOf(id) >= 0; };
    var serve = function (id) { return noMenu(id) && (!o.atual || o.contem(id)); };
    if (o.origem && o.atual && o.origem.canal === o.atual && serve(o.origem.cat)) return o.origem.cat;
    if (noMenu(o.salva) && (!o.noPlayer || serve(o.salva))) return o.salva;
    if (noMenu(o.catDoCanal)) return o.catDoCanal;
    return 'all';
  }

  /** Filmes/Séries voltam no mesmo lugar pelo Voltar do navegador ou quando a pessoa vem do detalhe/player. */
  function voltouParaLista(tipoNavegacao, referrer) {
    if (tipoNavegacao === 'back_forward') return true;
    return tipoNavegacao === 'navigate' && /\/(detalhe|player)\.html/.test(String(referrer || ''));
  }

  /** Aba de temporada que abre: a do último episódio assistido (ou a primeira). */
  function temporadaInicial(chaves, ultimo) {
    var s = ultimo && ultimo.ep ? String(ultimo.ep.s) : '';
    return Math.max(0, (chaves || []).indexOf(s));
  }

  /* ===================== continuar assistindo ===================== */

  function pct(e) { return e && e.dur > 0 ? Math.max(0, Math.min(100, Math.round((e.pos / e.dur) * 100))) : 0; }

  /**
   * Progresso de um título. Filme: o minuto guardado. Série: o do último episódio assistido.
   * `historico` vem do mais recente para o mais antigo (CL.history()). Nada assistido: null.
   */
  function progressoDoTitulo(historico, tipo, id) {
    var e = (historico || []).filter(function (x) { return x.t === tipo && String(x.id) === String(id); })[0];
    var p = pct(e);
    return p > 0 ? { pct: p, pos: e.pos, dur: e.dur, key: e.key, ep: e.ep || null } : null;
  }

  /** Já passou deste ponto do vídeo, o título conta como terminado (créditos). */
  var TERMINADO_PCT = 95;

  /** A entrada do histórico é um título COMEÇADO e NÃO terminado? (#185) Sem duração conhecida, começado basta. */
  function emAndamento(e) {
    if (!e || !(e.pos > 0)) return false;
    return e.dur > 0 ? (e.pos / e.dur) * 100 < TERMINADO_PCT : true;
  }

  /**
   * Ids para o botão "Continuar assistindo" (#185): o episódio/filme MAIS RECENTE de cada título (o histórico vem do mais
   * recente para o mais antigo) e só se ainda estiver em andamento; série não se repete. Canal ao vivo nunca entra.
   */
  function idsParaContinuar(historico, tipo) {
    var vistos = {}, out = [];
    (historico || []).forEach(function (e) {
      if (e.t !== tipo || tipo === 'live' || vistos[e.id]) return;
      vistos[e.id] = true;
      if (emAndamento(e)) out.push(String(e.id));
    });
    return out;
  }

  /** { id: % } de todos os títulos de um tipo, para desenhar a barrinha de muitas capas de uma vez. */
  function mapaDeProgresso(historico, tipo) {
    var m = {};
    (historico || []).forEach(function (x) {
      if (x.t !== tipo || tipo === 'live' || m[x.id] != null) return; // o primeiro é o mais recente
      var p = pct(x);
      if (p > 0) m[x.id] = p;
    });
    return m;
  }

  function doisDigitos(n) { return (n < 10 ? '0' : '') + n; }
  /** "Continuar de 12:34" (ou 1:02:05). Menos de 2 s assistidos: "Assistir" (começa do zero). */
  function textoContinuar(seg) {
    var s = Math.floor(Number(seg) || 0);
    if (s <= 2) return 'Assistir';
    var hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    return 'Continuar de ' + (hh ? hh + ':' + doisDigitos(mm) : mm) + ':' + doisDigitos(ss);
  }

  var API = {
    PADRAO_TV: PADRAO_TV, ehTv: ehTv, OPCOES_TECLADO: OPCOES_TECLADO,
    OPCOES_QUALIDADE: OPCOES_QUALIDADE, escolherVersao: escolherVersao, desceSozinha: desceSozinha, versoesDoFilme: versoesDoFilme,
    categoriaInicialTv: categoriaInicialTv, voltouParaLista: voltouParaLista, temporadaInicial: temporadaInicial,
    progressoDoTitulo: progressoDoTitulo, emAndamento: emAndamento, idsParaContinuar: idsParaContinuar, mapaDeProgresso: mapaDeProgresso, textoContinuar: textoContinuar
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLAssistir = API;
})(typeof window !== 'undefined' ? window : globalThis);
