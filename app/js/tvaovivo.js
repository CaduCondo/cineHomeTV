/**
 * CineHomeTV — REGRAS DA TV AO VIVO (módulo puro, sem navegador: testado no Node).
 *
 * Usado pela tela da TV ao Vivo em colunas (js/tv.js) e pelo player ao vivo (js/player.js).
 * As telas só chamam estas funções; a regra mora aqui, num lugar só.
 *
 *  - #101 Canais repetidos: "Esporte Max SD/HD/FHD/4K" viram um canal só, com as versões dentro.
 *  - #98  Busca por coluna e "segurar para favoritar".
 *  - #99  Programação do canal (EPG): o que passou (gravação), o que passa agora e lembretes do futuro.
 *  - #102 Qualidade automática: começa na melhor que a internet aguenta e desce sozinha se travar.
 *
 * Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md (seção "TV ao Vivo em colunas").
 */
(function (root) {
  'use strict';

  /* ===================== utilidades ===================== */

  /** Minúsculas e sem acento (mesma regra da busca das listagens). */
  function normalizar(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }
  function doisDigitos(n) { return (n < 10 ? '0' : '') + n; }

  /* ===================== #101 qualidade no nome do canal ===================== */

  /**
   * Marcas de qualidade que os provedores põem no nome, da melhor para a pior.
   * `nivel` serve para ordenar (4 = 4K … 1 = SD; 0 = o nome não diz).
   * Só vale como PALAVRA inteira: "4Kids" e "HDTV" não são qualidade.
   */
  var QUALIDADES = [
    { qualidade: '4K', nivel: 4, re: '4k|uhd|2160p?' },
    { qualidade: 'FHD', nivel: 3, re: 'fhd|full\\s*hd|1080[pi]?' },
    { qualidade: 'HD', nivel: 2, re: 'hd|720p?' },
    { qualidade: 'SD', nivel: 1, re: 'sd|480p?|576p?' }
  ];
  var ANTES = '(^|[\\s\\[\\(|_:\\-])', DEPOIS = '(?=$|[\\s\\]\\)|_:\\-²³¹*+])';

  /** Separa o nome do canal da qualidade: "Esporte Max | FHD" → { base:'Esporte Max', qualidade:'FHD', nivel:3 }. */
  /** Letrinhas em cima que alguns provedores usam ("ᴴᴰ", "ᶠᴴᴰ", "ˢᴰ", "⁴ᴷ") viram letras normais antes de procurar a qualidade (#190). */
  var LETRAS_PEQUENAS = { 'ᴴ': 'H', 'ᴰ': 'D', 'ᶠ': 'F', 'ˢ': 'S', '⁴': '4', 'ᴷ': 'K', 'ᵁ': 'U' };
  /** Etiqueta de codec/taxa de quadros: não é outro canal, só outro jeito de o provedor escrever o nome (#190). */
  var CODEC = /(^|[\s\[\(|_:\-])(h\.?26[45]|hevc|x26[45]|50fps|60fps)(?=$|[\s\]\)|_:\-])/ig;

  function qualidadeDoNome(nome) {
    var texto = String(nome || '').replace(/[ᴴᴰᶠˢ⁴ᴷᵁ]/g, function (c) { return LETRAS_PEQUENAS[c]; }).replace(CODEC, '$1');
    for (var i = 0; i < QUALIDADES.length; i++) {
      var q = QUALIDADES[i], re = new RegExp(ANTES + '(' + q.re + ')' + DEPOIS, 'i');
      var m = re.exec(texto);
      if (!m) continue;
      var base = (texto.slice(0, m.index) + m[1] + texto.slice(m.index + m[0].length))
        .replace(/[²³¹*+]/g, '')
        .replace(/[\[\(]\s*[\]\)]/g, '')            // colchetes que ficaram vazios: "[1080p]" → "[]"
        .replace(/\s+/g, ' ')
        .replace(/([|_:\-])\s*(?:[|_:\-]\s*)+/g, '$1 ')    // separadores repetidos que sobraram no meio: "Canal | | BR" → "Canal | BR"
        .replace(/^[\s|_:\-]+|[\s|_:\-]+$/g, '');   // separadores soltos nas pontas: "Esporte Max |"
      return { base: base, qualidade: q.qualidade, nivel: q.nivel };
    }
    return { base: texto.replace(/\s+/g, ' ').trim(), qualidade: '', nivel: 0 };
  }

  /**
   * Agrupa as versões do mesmo canal (só muda a qualidade) num item só.
   * - id do grupo = id da melhor versão; nome = sem a qualidade (se só há uma versão, o nome original fica);
   * - `cs` = todas as categorias onde alguma versão aparecia; `variantes` da melhor para a pior;
   * - `grupoDe[idDeQualquerVersao]` = id do grupo (para favoritos e "vistos" antigos continuarem valendo).
   * Mantém a ordem em que os canais apareceram na lista do provedor.
   */
  function agruparCanais(canais) {
    var grupos = [], porChave = {};
    (canais || []).forEach(function (c) {
      var q = qualidadeDoNome(c.n), chave = normalizar(q.base);
      var g = porChave[chave];
      if (!g) { g = porChave[chave] = { base: q.base, itens: [] }; grupos.push(g); }
      g.itens.push({ canal: c, q: q });
    });
    var grupoDe = {};
    var lista = grupos.map(function (g) {
      var ordenados = g.itens.slice().sort(function (a, b) { return b.q.nivel - a.q.nivel; }); // sort estável: empate mantém a ordem da lista
      var melhor = ordenados[0].canal, cs = [];
      g.itens.forEach(function (it) { if (it.canal.c && cs.indexOf(it.canal.c) < 0) cs.push(it.canal.c); });
      var logo = ''; g.itens.some(function (it) { logo = it.canal.p || ''; return !!logo; });
      // Gravação (#394): vale o maior prazo entre as versões, e toca pela melhor versão que realmente guarda
      var comGravacao = ordenados.filter(function (it) { return Number(it.canal.arq) > 0; });
      var item = Object.assign({}, melhor, {
        arq: comGravacao.length ? Math.max.apply(null, comGravacao.map(function (it) { return Number(it.canal.arq); })) : 0,
        idGravacao: comGravacao.length ? comGravacao[0].canal.id : melhor.id,
        n: g.itens.length > 1 ? g.base : melhor.n,
        p: logo, c: g.itens[0].canal.c, cs: cs,
        a: Math.max.apply(null, g.itens.map(function (it) { return Number(it.canal.a) || 0; })),
        variantes: ordenados.map(function (it) { return { id: it.canal.id, n: it.canal.n, u: it.canal.u, qualidade: it.q.qualidade, nivel: it.q.nivel }; })
      });
      g.itens.forEach(function (it) { grupoDe[it.canal.id] = item.id; });
      return item;
    });
    return { canais: lista, grupoDe: grupoDe };
  }

  /** Troca ids de versões (favoritos/vistos antigos) pelo id do canal agrupado, sem repetir e sem os que sumiram da lista. */
  function idsDoGrupo(ids, grupoDe) {
    var out = [];
    (ids || []).forEach(function (id) { var g = grupoDe[id]; if (g && out.indexOf(g) < 0) out.push(g); });
    return out;
  }

  /* ===================== #98 busca por coluna e segurar ===================== */

  /** Busca de UMA coluna: desde a primeira letra, sem acento, em qualquer parte do texto do campo `campo`. */
  function filtrarColuna(itens, termo, campo) {
    var t = normalizar(termo);
    if (!t) return itens;
    return itens.filter(function (x) { return normalizar(x[campo]).indexOf(t) >= 0; });
  }

  /** Segurar (dedo, mouse ou OK do controle) por 700 ms favorita/desfavorita; menos que isso é um toque normal. */
  var TEMPO_SEGURAR_MS = 700;
  function ehSegurar(ms) { return ms >= TEMPO_SEGURAR_MS; }

  /** Escolhe até `n` canais espalhados pela lista (do começo ao fim), para conferir a programação sem pedir tudo. */
  function amostraDeCanais(canais, n) {
    var l = (canais || []).filter(function (c) { return c && c.id; });
    if (l.length <= n) return l;
    var passo = l.length / n, out = [];
    for (var i = 0; i < n; i++) out.push(l[Math.floor(i * passo)]);
    return out;
  }

  /* ===================== #99 programação (EPG) ===================== */

  /** O Xtream manda título e resumo em base64; alguns provedores mandam texto puro. Aceita os dois. */
  function textoDoEpg(s) {
    var t = String(s == null ? '' : s).trim();
    if (!t || t.length % 4 !== 0 || !/^[A-Za-z0-9+/]+=*$/.test(t)) return t;
    try {
      var bin = atob(t), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var dec = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      return /[\u0000-\u0008\u000e-\u001f]/.test(dec) ? t : dec; // virou "lixo": era texto puro mesmo
    } catch (e) {
      return t; // não era base64/UTF-8 válido: mostra como veio
    }
  }

  /** Um programa da resposta do Xtream → { titulo, resumo, inicio(ms), fim(ms), inicioServidor, gravado }. */
  function decodificarPrograma(x) {
    var p = {
      titulo: textoDoEpg(x.title) || 'Sem título',
      resumo: textoDoEpg(x.description),
      inicio: Number(x.start_timestamp) * 1000,
      fim: Number(x.stop_timestamp || x.end_timestamp) * 1000
    };
    if (x.start) p.inicioServidor = String(x.start);
    p.gravado = Number(x.has_archive) === 1;
    return p;
  }

  /** Resposta do provedor → lista em ordem de horário, sem repetidos nem horários inválidos. */
  function montarProgramacao(resp) {
    var brutos = resp && Array.isArray(resp.epg_listings) ? resp.epg_listings : [];
    var vistos = {};
    return brutos.map(decodificarPrograma)
      .filter(function (p) {
        var k = p.inicio + '|' + p.titulo;
        if (!(p.fim > p.inicio) || vistos[k]) return false;
        vistos[k] = true; return true;
      })
      .sort(function (a, b) { return a.inicio - b.inicio; });
  }

  function quando(p, agora) { return agora < p.inicio ? 'futuro' : agora < p.fim ? 'agora' : 'passado'; }
  function programaDeAgora(lista, agora) {
    return (lista || []).filter(function (p) { return quando(p, agora) === 'agora'; })[0] || null;
  }

  /**
   * O que acontece ao escolher um programa:
   *  passado → 'gravado' (se o programa ou o canal tem gravação) ou 'sem-gravacao';
   *  agora → 'ao-vivo';  futuro → 'agendar' (lembrete).
   */
  function acaoDoPrograma(p, agora, canalGrava, diasDoCanal) {
    var q = quando(p, agora);
    if (q === 'futuro') return 'agendar';
    if (q === 'agora') return 'ao-vivo';
    if (p.gravado) return 'gravado'; // o provedor marcou este programa como gravado
    if (!canalGrava) return 'sem-gravacao';
    // o canal guarda só os últimos N dias (tv_archive_duration): mais antigo que isso não toca (#394)
    if (diasDoCanal > 0 && p.inicio < agora - diasDoCanal * 86400000) return 'fora-do-limite';
    return 'gravado';
  }
  /** Dias de programas passados que o canal guarda (0 = não guarda). */
  function diasDeGravacao(canal) { return canal && Number(canal.arq) > 0 ? Math.floor(Number(canal.arq)) : 0; }
  /** Selo curto da linha do canal ("⏪ 7d") ou '' (#393). */
  function seloDeGravacao(canal) { var d = diasDeGravacao(canal); return d ? '⏪ ' + d + 'd' : ''; }
  /** Frase fixa da Programação: diz antes do clique se dá para assistir o que já passou (#393). */
  function fraseDeGravacao(canal) {
    var d = diasDeGravacao(canal);
    return d ? 'Você pode assistir programas dos últimos ' + d + (d === 1 ? ' dia.' : ' dias.') : 'Este canal não guarda programas que já passaram.';
  }
  /** Etiqueta embaixo do programa na lista (#394). */
  function etiquetaDoPrograma(p, agora, marcado, canal) {
    var q = quando(p, agora);
    if (q === 'agora') return 'Agora';
    if (q === 'futuro') return marcado ? '⏰ Lembrete marcado' : '⏰ Lembrar';
    var a = acaoDoPrograma(p, agora, diasDeGravacao(canal) > 0, diasDeGravacao(canal));
    return a === 'gravado' ? '▶ Assistir gravado' : a === 'fora-do-limite' ? 'Fora do limite (' + diasDeGravacao(canal) + ' dias)' : 'Sem gravação';
  }


  /* ---------- programação por dia (#173, pedido do Cadu em 16/dez/2026) ---------- */
  var DIAS_PARA_TRAS = 7; // os programas que já passaram podem ser vistos gravados por até 7 dias
  var SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  /** Chave do dia ("2026-12-12", no horário do aparelho) de um instante. */
  function chaveDoDia(ms) { var d = new Date(ms); return d.getFullYear() + '-' + doisDigitos(d.getMonth() + 1) + '-' + doisDigitos(d.getDate()); }
  /** Rótulo da aba: "12/12/26 Sábado". */
  function rotuloDoDia(ms) { var d = new Date(ms); return doisDigitos(d.getDate()) + '/' + doisDigitos(d.getMonth() + 1) + '/' + doisDigitos(d.getFullYear() % 100) + ' ' + SEMANA[d.getDay()]; }
  /**
   * Abas de data da programação: um dia por aba, só dias que têm programa, de 7 dias atrás até o último dia da lista.
   * Devolve [{ chave, rotulo, hoje }] em ordem; hoje sempre aparece (mesmo sem programa) para a aba inicial existir.
   */
  function diasDaProgramacao(lista, agora) {
    var limite = agora - DIAS_PARA_TRAS * 86400000, vistos = {}, dias = [];
    function por(ms) { var k = chaveDoDia(ms); if (!vistos[k]) { vistos[k] = true; dias.push({ chave: k, ms: ms, rotulo: rotuloDoDia(ms), hoje: k === chaveDoDia(agora) }); } }
    (lista || []).forEach(function (p) { if (p.fim > limite) por(Math.max(p.inicio, limite)); });
    por(agora);
    return dias.sort(function (a, b) { return a.ms - b.ms; }).map(function (d) { return { chave: d.chave, rotulo: d.rotulo, hoje: d.hoje }; });
  }
  /** Data de uma chave "2026-12-29" ao meio-dia (meio-dia não muda de dia com o horário de verão). */
  function dataDaChave(chave) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(chave || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12, 0).getTime() : NaN; }
  /** "Hoje", "Ontem", "Amanhã" ou '' (outros dias) para uma chave de dia. */
  function nomeRelativoDoDia(chave, agora) {
    var dif = Math.round((dataDaChave(chave) - dataDaChave(chaveDoDia(agora))) / 86400000);
    return dif === 0 ? 'Hoje' : dif === -1 ? 'Ontem' : dif === 1 ? 'Amanhã' : '';
  }
  /**
   * Texto do meio do controle de data (#346): "Hoje 29/12/2026", "Ontem 28/12/2026", "Amanhã 30/12/2026";
   * nos outros dias o dia da semana: "Sexta 25/12/2026". Um dia por vez na tela, em vez de uma fileira de datas.
   */
  function rotuloDoControle(chave, agora) {
    var ms = dataDaChave(chave), d = new Date(ms);
    var data = doisDigitos(d.getDate()) + '/' + doisDigitos(d.getMonth() + 1) + '/' + d.getFullYear();
    return (nomeRelativoDoDia(chave, agora) || SEMANA[d.getDay()]) + ' ' + data;
  }
  /** Texto de cada botão lateral: Ontem/Hoje/Amanhã quando o dia vizinho é um deles, senão só "dd/mm". */
  function rotuloLateral(chave, agora) {
    var d = new Date(dataDaChave(chave));
    return nomeRelativoDoDia(chave, agora) || doisDigitos(d.getDate()) + '/' + doisDigitos(d.getMonth() + 1);
  }
  /** Chave do dia ao lado (passo -1 ou +1) entre os dias da programação; no primeiro/último dia fica onde está. */
  function diaVizinho(dias, chave, passo) {
    var i = -1;
    (dias || []).forEach(function (d, k) { if (d.chave === chave) i = k; });
    if (i < 0) return chave;
    return dias[Math.max(0, Math.min(dias.length - 1, i + passo))].chave;
  }
  /** Programas que começam no dia da chave, em ordem. */
  function programasDoDia(lista, chave) {
    return (lista || []).filter(function (p) { return chaveDoDia(p.inicio) === chave; }).sort(function (a, b) { return a.inicio - b.inicio; });
  }
  /**
   * Guardado do "programa de agora" (#348): vale até o programa acabar (nunca por mais de 6 h); canal sem programação
   * guarda o "nada" por 30 min, para não perguntar ao provedor toda vez. Assim recarregar a tela não refaz centenas de pedidos.
   */
  var VALE_MAX_MS = 6 * 3600000, VALE_SEM_PROGRAMA_MS = 30 * 60000;
  function agoraGuardadoVale(entrada, agora) {
    if (!entrada || typeof entrada.em !== 'number' || entrada.em > agora) return false;
    if (!entrada.p) return agora - entrada.em < VALE_SEM_PROGRAMA_MS;
    return entrada.p.fim > agora && agora - entrada.em < VALE_MAX_MS;
  }
  /** Tira do guardado o que já venceu e, passando de `max`, os mais antigos. Devolve um objeto novo. */
  function podarGuardado(guardado, agora, max) {
    var chaves = Object.keys(guardado || {}).filter(function (k) { return agoraGuardadoVale(guardado[k], agora); });
    chaves.sort(function (a, b) { return guardado[b].em - guardado[a].em; });
    var novo = {};
    chaves.slice(0, max).forEach(function (k) { novo[k] = guardado[k]; });
    return novo;
  }
  /** Texto da linha do canal: "12:00 às 13:00 - Nome do programa". */
  function linhaDoPrograma(p) { return hora(p.inicio) + (p.fim ? ' às ' + hora(p.fim) : '') + ' - ' + p.titulo; }

  /** "2026-12-09 20:05:00" (horário do servidor) → "2026-12-09:20-05", o formato do timeshift do Xtream. */
  function inicioParaTimeshift(p) {
    var m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/.exec(p.inicioServidor || '');
    if (m) return m[1] + ':' + m[2] + '-' + m[3];
    var d = new Date(p.inicio);
    return d.getFullYear() + '-' + doisDigitos(d.getMonth() + 1) + '-' + doisDigitos(d.getDate()) + ':' + doisDigitos(d.getHours()) + '-' + doisDigitos(d.getMinutes());
  }

  /**
   * Endereço da gravação de um programa que já passou (catch-up do Xtream).
   * Lista M3U não tem esse recurso: devolve ''.
   */
  function urlDaGravacao(meta, idCanal, p) {
    if (!meta || meta.kind !== 'xtream') return '';
    var min = Math.ceil((p.fim - p.inicio) / 60000);
    return meta.server + '/timeshift/' + encodeURIComponent(meta.user) + '/' + encodeURIComponent(meta.pass) + '/' + min + '/' + inicioParaTimeshift(p) + '/' + idCanal + '.m3u8';
  }

  function hora(ms) { var d = new Date(ms); return doisDigitos(d.getHours()) + ':' + doisDigitos(d.getMinutes()); }

  /* ===================== #99 lembretes (agenda) ===================== */

  var GUARDA_LEMBRETE_MS = 6 * 3600000; // lembrete com mais de 6 h é descartado

  /** Marca um lembrete (uma vez só por canal+horário). Programa que já começou não é agendado. */
  function agendar(agenda, canal, p, agora) {
    if (p.inicio <= agora) return agenda;
    var chave = chaveDoLembrete(canal, p);
    if (agenda.some(function (x) { return x.chave === chave; })) return agenda;
    return agenda.concat([{ chave: chave, canal: canal.id, nomeCanal: canal.n, titulo: p.titulo, inicio: p.inicio, avisado: false }]);
  }
  /** Escolher de novo um programa já agendado tira o lembrete. */
  function desagendar(agenda, chave) { return (agenda || []).filter(function (x) { return x.chave !== chave; }); }
  function chaveDoLembrete(canal, p) { return canal.id + '@' + p.inicio; }
  function lembretesNaHora(agenda, agora) {
    return (agenda || []).filter(function (x) { return !x.avisado && x.inicio <= agora && agora - x.inicio < GUARDA_LEMBRETE_MS; });
  }
  function marcarAvisado(agenda, chave, agora) {
    return (agenda || [])
      .filter(function (x) { return agora - x.inicio < GUARDA_LEMBRETE_MS; })
      .map(function (x) { return x.chave === chave ? Object.assign({}, x, { avisado: true }) : x; });
  }

  /* ===================== #101/#102 qualidade automática ===================== */

  /** Velocidade (kbit/s) que cada qualidade costuma pedir. Sem qualidade no nome: tratado como HD. */
  var BANDA_KBPS = { 4: 15000, 3: 6000, 2: 3000, 1: 1000, 0: 3000 };
  var MARGEM = 0.8; // usa só 80% da velocidade medida, para sobrar folga

  /** Melhor versão que a internet medida aguenta. Sem medida (0): a melhor. Nada aguenta: a mais leve. */
  function qualidadeInicial(variantes, bandaKbps) {
    if (!bandaKbps) return variantes[0];
    var cabe = variantes.filter(function (v) { return BANDA_KBPS[v.nivel] <= bandaKbps * MARGEM; })[0];
    return cabe || variantes[variantes.length - 1];
  }
  function qualidadeAbaixo(variantes, idAtual) {
    var i = variantes.map(function (v) { return v.id; }).indexOf(idAtual);
    return i >= 0 && i < variantes.length - 1 ? variantes[i + 1] : null;
  }

  /** 3 travadas (vídeo esperando carregar) em 30 s = a internet não está aguentando essa qualidade. */
  var TRAVADAS_PARA_DESCER = 3, JANELA_TRAVADAS_MS = 30000;
  var TRAVADA_LONGA_MS = 8000; // uma travada só que dure isso também pede qualidade menor
  function travouDemais(travadas, agora) {
    return travadas.filter(function (t) { return agora - t < JANELA_TRAVADAS_MS; }).length >= TRAVADAS_PARA_DESCER;
  }

  /**
   * Erro grave do HLS: dá para o player se recuperar sozinho antes de mostrar a mensagem? (#102)
   * - canal que nem abriu (endereço/lista do canal falhou): não — avisa logo "fora do ar";
   * - erro de rede no meio (um pedaço não veio): 'rede' (o hls.js volta a baixar);
   * - erro de vídeo (decodificação): 'midia' (o hls.js reinicia o decodificador);
   * - no máximo 2 tentativas seguidas; depois, avisa.
   */
  var ERROS_DE_ABERTURA = ['manifestLoadError', 'manifestLoadTimeOut', 'manifestParsingError', 'levelEmptyError'];
  var MAX_RECUPERAR = 2;
  function recuperacaoHls(tipo, detalhe, tentativas) {
    if (tentativas >= MAX_RECUPERAR || ERROS_DE_ABERTURA.indexOf(detalhe) >= 0) return null;
    if (tipo === 'networkError') return 'rede';
    if (tipo === 'mediaError') return 'midia';
    return null;
  }

  function rotuloQualidade(automatica, v) {
    var q = v && v.qualidade;
    if (automatica) return q ? 'Automática · ' + q : 'Automática';
    return q || 'Padrão';
  }

  /** Sobe quando a regra de juntar canais muda: derruba o resultado guardado (CL.loadAgrupado) e ele é refeito. */
  var VERSAO_AGRUPAMENTO = 1;

  var API = {
    VERSAO_AGRUPAMENTO: VERSAO_AGRUPAMENTO,
    normalizar: normalizar,
    QUALIDADES: QUALIDADES, qualidadeDoNome: qualidadeDoNome, agruparCanais: agruparCanais, idsDoGrupo: idsDoGrupo,
    filtrarColuna: filtrarColuna, TEMPO_SEGURAR_MS: TEMPO_SEGURAR_MS, ehSegurar: ehSegurar,
    textoDoEpg: textoDoEpg, amostraDeCanais: amostraDeCanais, decodificarPrograma: decodificarPrograma, montarProgramacao: montarProgramacao,
    chaveDoDia: chaveDoDia, rotuloDoDia: rotuloDoDia, diasDaProgramacao: diasDaProgramacao, rotuloDoControle: rotuloDoControle, rotuloLateral: rotuloLateral, agoraGuardadoVale: agoraGuardadoVale, podarGuardado: podarGuardado, diaVizinho: diaVizinho, programasDoDia: programasDoDia, linhaDoPrograma: linhaDoPrograma, DIAS_PARA_TRAS: DIAS_PARA_TRAS,
    quando: quando, diasDeGravacao: diasDeGravacao, seloDeGravacao: seloDeGravacao, fraseDeGravacao: fraseDeGravacao, etiquetaDoPrograma: etiquetaDoPrograma, programaDeAgora: programaDeAgora, acaoDoPrograma: acaoDoPrograma, urlDaGravacao: urlDaGravacao, hora: hora,
    agendar: agendar, desagendar: desagendar, chaveDoLembrete: chaveDoLembrete, lembretesNaHora: lembretesNaHora, marcarAvisado: marcarAvisado,
    BANDA_KBPS: BANDA_KBPS, qualidadeInicial: qualidadeInicial, qualidadeAbaixo: qualidadeAbaixo,
    TRAVADA_LONGA_MS: TRAVADA_LONGA_MS, travouDemais: travouDemais, recuperacaoHls: recuperacaoHls, rotuloQualidade: rotuloQualidade
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLTvAoVivo = API;
})(typeof window !== 'undefined' ? window : globalThis);
