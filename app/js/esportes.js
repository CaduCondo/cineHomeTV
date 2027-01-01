/**
 * CineHomeTV — ESPORTES DO DIA (pedido do Cadu, 31/dez/2026, issue #367).
 *
 * Módulo puro (sem navegador). Pega a programação (EPG) dos canais de esporte da lista e devolve os JOGOS DE HOJE,
 * já separados por esporte, cada um com o tema (cor e fundo) do SEU esporte.
 *
 * Regra de ouro: NUNCA chutar o esporte. O erro que o Cadu viu em outro app foi campo de futebol atrás de hóquei e NBA.
 * Por isso o esporte só é "futebol" quando o texto diz futebol (ou é um campeonato/clube conhecido). Sem certeza = "Outros".
 * Regras em docs/REGRAS_DE_NEGOCIO.md ("Esportes do dia").
 */
(function (root) {
  'use strict';

  var L = typeof module !== 'undefined' && module.exports ? require('./listagem.js') : root.CLListagem;
  var norm = L.normalizarTexto;

  /**
   * Esportes, na ordem em que aparecem na tela. A ORDEM DOS PADRÕES IMPORTA: "futebol americano" tem de ser
   * visto antes de "futebol", e "nba" antes de qualquer palavra solta. `fundo` = nome do tema no CSS (esp-fundo--X).
   */
  var MODALIDADES = [
    { id: 'americano', curto: 'Fut. Americano', rotulo: 'Futebol Americano', emoji: '🏈', cor: '#8a4b2a', padroes: [/futebol americano/, /\bnfl\b/, /super ?bowl/, /\bncaa football\b/, /american football/] },
    { id: 'basquete', curto: 'Basquete', rotulo: 'Basquete', emoji: '🏀', cor: '#d9742b', padroes: [/\bnba\b/, /\bnbb\b/, /\bwnba\b/, /basquete/, /basketball/, /\bncaa basket/, /euroliga/, /euroleague/] },
    { id: 'hoquei', curto: 'Hóquei', rotulo: 'Hóquei', emoji: '🏒', cor: '#4aa3d8', padroes: [/\bnhl\b/, /hoquei/, /hockey/, /stanley cup/] },
    { id: 'beisebol', curto: 'Beisebol', rotulo: 'Beisebol', emoji: '⚾', cor: '#2f7d4a', padroes: [/\bmlb\b/, /beisebol/, /baseball/, /world series/] },
    { id: 'volei', curto: 'Vôlei', rotulo: 'Vôlei', emoji: '🏐', cor: '#e0b72f', padroes: [/\bvolei/, /volleyball/, /superliga (feminina|masculina)/, /\bvnl\b/] },
    { id: 'tenis', curto: 'Tênis', rotulo: 'Tênis', emoji: '🎾', cor: '#7da832', padroes: [/\btenis\b/, /\btennis\b/, /\batp\b/, /\bwta\b/, /roland garros/, /wimbledon/, /us open/, /australian open/, /masters 1000/] },
    { id: 'automobilismo', curto: 'Auto', rotulo: 'Automobilismo', emoji: '🏎️', cor: '#c62828', padroes: [/formula ?1/, /\bf1\b/, /formula e\b/, /motogp/, /\bindycar\b/, /nascar/, /stock car/, /automobilismo/, /\bgp d[aeo]s? /, /grande premio/, /grand prix/] },
    { id: 'luta', curto: 'Lutas', rotulo: 'Lutas', emoji: '🥊', cor: '#7b1fa2', padroes: [/\bufc\b/, /\bmma\b/, /\bboxe\b/, /\bboxing\b/, /\bjiu/, /\bcombate\b/, /\bone championship\b/, /\bwwe\b/, /\baew\b/, /\bbellator\b/] },
    { id: 'rugby', curto: 'Rugby', rotulo: 'Rugby', emoji: '🏉', cor: '#5d4037', padroes: [/\brugby\b/, /six nations/, /super rugby/] },
    { id: 'golfe', curto: 'Golfe', rotulo: 'Golfe', emoji: '⛳', cor: '#388e3c', padroes: [/\bgolfe?\b/, /\bpga tour\b/, /\bliv golf\b/, /\bmasters de augusta\b/, /\bthe open\b/] },
    { id: 'handebol', curto: 'Handebol', rotulo: 'Handebol', emoji: '🤾', cor: '#00838f', padroes: [/handebol/, /handball/] },
    { id: 'futsal', curto: 'Futsal', rotulo: 'Futsal', emoji: '⚽', cor: '#26a69a', padroes: [/futsal/] },
    { id: 'futebol', curto: 'Futebol', rotulo: 'Futebol', emoji: '⚽', cor: '#2e8b57', padroes: [
      /futebol/, /\bsoccer\b/, /brasileirao/, /campeonato (brasileiro|paulista|carioca|mineiro|gaucho|baiano|pernambucano|espanhol|italiano|ingles|alemao|frances|portugues)/,
      /libertadores/, /sul-?americana/, /copa do brasil/, /champions league/, /liga dos campeoes/, /europa league/, /premier league/, /la ?liga/, /\bserie [abcd]\b/,
      /bundesliga/, /ligue 1/, /eredivisie/, /primeira liga/, /copa do mundo/, /eurocopa/, /copa america/, /mundial de clubes/, /\bfifa\b/, /\buefa\b/, /\bconmebol\b/,
      /copa do nordeste/, /supercopa/, /recopa/, /\bmls\b/, /fa cup/, /carabao/, /copa del rey/, /coppa italia/, /dfb pokal/, /eliminatorias/, /\bsub ?\d{2}\b/
    ] },
    { id: 'outros', curto: 'Outros', rotulo: 'Outros', emoji: '🏅', cor: '#546e7a', padroes: [] }
  ];

  /** Clubes muito conhecidos: só usados quando o texto é "A x B" e NÃO diz o esporte (ex.: "Flamengo x Palmeiras"). */
  var CLUBES_DE_FUTEBOL = [
    'flamengo', 'palmeiras', 'corinthians', 'sao paulo', 'santos', 'fluminense', 'vasco', 'botafogo', 'gremio', 'internacional', 'atletico mg', 'atletico-mg',
    'cruzeiro', 'bahia', 'fortaleza', 'ceara', 'sport recife', 'vitoria', 'athletico pr', 'athletico-pr', 'coritiba', 'goias', 'bragantino', 'cuiaba', 'juventude',
    'real madrid', 'barcelona', 'atletico de madrid', 'sevilla', 'valencia', 'manchester united', 'manchester city', 'liverpool', 'chelsea', 'arsenal', 'tottenham',
    'bayern', 'borussia dortmund', 'juventus', 'inter de milao', 'milan', 'napoli', 'roma', 'psg', 'paris saint-germain', 'benfica', 'porto', 'sporting', 'boca juniors', 'river plate'
  ];

  /** Programa que NÃO é jogo ao vivo (repetição, debate, resumo). */
  var NAO_E_AO_VIVO = [/reprise/, /\breplay\b/, /melhores momentos/, /compacto/, /\bresumo\b/, /\bgols da\b/, /\bmesa redonda\b/, /\bdebate\b/, /\bprograma\b/, /\bnoticias?\b/, /sportscenter/, /\bgloboesporte\b/, /\bao vivo e a cores\b/];
  /** Sinais de que o programa é uma disputa. */
  var SINAIS_DE_JOGO = [/\bao vivo\b/, /\blive\b/, /\bvs\.?\b/, /\bx\b/, /×/, /\brodada\b/, /\bfinal\b/, /\bsemifinal\b/, /\bgp\b/, /\bgrande premio\b/, /\bround\b/, /\bevento principal\b/];

  /** Canais de esporte: pelo nome da CATEGORIA do provedor ou pelo nome do canal. Adulto nunca entra. */
  var CANAL_DE_ESPORTE = [/esporte/, /sport/, /futebol/, /jogos? do dia/, /\bespn\b/, /premiere/, /combate/, /\bnba\b/, /\bnfl\b/, /\bnhl\b/, /\bufc\b/, /\bf1\b/, /\bdazn\b/, /\bfox sports\b/, /\bbandsports\b/, /\bsportv\b/, /\bcaze\b/, /\bgol(tv)?\b/, /\btnt sports\b/, /\bmax sports\b/, /\bpremier\b/];
  var NAO_E_ESPORTE = [/adult/, /\bxxx\b/, /\+\s*18/, /sex/, /\bpor(no|n)\b/];

  function modalidadePorId(id) { return MODALIDADES.filter(function (m) { return m.id === id; })[0] || MODALIDADES[MODALIDADES.length - 1]; }

  /** Pedaço do título que é só a fase ("Final", "Semifinal", "Rodada 12"...), não o campeonato. */
  var FASE = /^(final|semifinal|quartas de final|oitavas de final|rodada \d+|\d+a? rodada|grupo [a-h]|fase de grupos|playoffs?)$/;

  /**
   * Quebra o título do programa em { casa, fora, competicao, fase }. A TV manda coisas como
   * "Campeonato Inglês : Ipswich Town x Chelsea" ou "Final: Palmeiras x Estudiantes - Copa Libertadores : Final: Palmeiras x Estudiantes":
   * o título é partido em pedaços (por ":", "|" e " - "), o primeiro pedaço com "A x B" (x, vs, × ou contra) vira o confronto e
   * os outros pedaços (sem repetir) viram campeonato e fase. Sem confronto: casa e fora vazios.
   */
  function dividirTitulo(titulo) {
    var t = String(titulo || '').replace(/\s+/g, ' ').trim();
    var pedacos = t.split(/\s*[:|]\s*|\s+[-–]\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var re = /^(.{2,40}?)\s+(?:x|vs\.?|×|contra)\s+(.{2,40}?)(?:\s*[(\[].*)?$/i, confronto = null, vistos = {}, comp = '', fase = '';
    pedacos.forEach(function (p) {
      var m = !confronto && re.exec(p);
      if (m) { confronto = { casa: m[1].trim(), fora: m[2].trim(), texto: p }; return; }
      if (confronto && p === confronto.texto || vistos[norm(p)]) return;
      vistos[norm(p)] = true;
      if (FASE.test(norm(p))) { if (!fase) fase = p; } else if (!comp && !re.test(p)) comp = p;
    });
    return { casa: confronto ? confronto.casa : '', fora: confronto ? confronto.fora : '', competicao: comp, fase: fase };
  }

  /** O texto parece um confronto "Time A x Time B"? Devolve { casa, fora } ou null. */
  function separarTimes(titulo) {
    var d = dividirTitulo(titulo);
    return d.casa ? { casa: d.casa, fora: d.fora } : null;
  }

  function algumPadrao(padroes, k) { return padroes.some(function (re) { return re.test(k); }); }

  /**
   * Em que esporte está este jogo? `texto` = título + resumo; `contexto` = nome do canal e da categoria (dica mais fraca).
   * Ordem de confiança: 1) o texto do programa; 2) clube conhecido num "A x B" sem esporte; 3) nome do canal/categoria
   * (ex.: canal "NBA TV"); 4) "outros". Nunca devolve futebol só porque a lista tem campo de futebol por perto.
   */
  function modalidadeDe(texto, contexto) {
    var k = norm(texto), c = norm(contexto);
    var i, m;
    for (i = 0; i < MODALIDADES.length - 1; i++) { m = MODALIDADES[i]; if (algumPadrao(m.padroes, k)) return m.id; }
    var times = separarTimes(texto);
    if (times) {
      var a = norm(times.casa), b = norm(times.fora);
      if (CLUBES_DE_FUTEBOL.some(function (n) { return a.indexOf(n) >= 0 || b.indexOf(n) >= 0; })) return 'futebol';
    }
    for (i = 0; i < MODALIDADES.length - 1; i++) { m = MODALIDADES[i]; if (m.id !== 'futebol' && algumPadrao(m.padroes, c)) return m.id; }
    return 'outros';
  }

  /** Este programa é um jogo/evento para a tela de Esportes? (não: repetição, debate, programa de estúdio) */
  function ehEvento(programa) {
    var k = norm((programa && programa.titulo) || '');
    if (!k || algumPadrao(NAO_E_AO_VIVO, k)) return false;
    return !!separarTimes(programa.titulo) || algumPadrao(SINAIS_DE_JOGO, k);
  }

  /** Esta categoria/canal é de esporte? Adulto nunca. */
  function canalEhDeEsporte(nomeDoCanal, nomeDaCategoria) {
    var k = norm(nomeDaCategoria) + ' | ' + norm(nomeDoCanal);
    if (algumPadrao(NAO_E_ESPORTE, k)) return false;
    return algumPadrao(CANAL_DE_ESPORTE, k);
  }

  /** Canais de esporte da lista, sem adulto, no máximo `max` (cada um custa um pedido ao provedor). */
  function canaisDeEsporte(canais, categorias, max) {
    var nomes = {};
    (categorias || []).forEach(function (c) { nomes[String(c.id)] = c.name; });
    var out = (canais || []).filter(function (x) {
      if (!x || x.adulto) return false;
      var ids = (x.cs && x.cs.length ? x.cs : (x.c != null && x.c !== '' ? [x.c] : [])).map(String);
      return ids.some(function (i) { return canalEhDeEsporte(x.n, nomes[i]); }) || canalEhDeEsporte(x.n, '');
    });
    return typeof max === 'number' ? out.slice(0, max) : out;
  }

  function mesmoDia(a, b) { var x = new Date(a), y = new Date(b); return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate(); }

  /** 'agora' | 'depois' | 'encerrado' */
  function situacao(p, agora) { return agora < p.inicio ? 'depois' : agora < p.fim ? 'agora' : 'encerrado'; }

  /**
   * Jogos de HOJE. `entradas` = [{ canal: { id, n, p }, categoria: 'nome', programas: [{ titulo, resumo, inicio, fim }] }].
   * O mesmo jogo passando em vários canais vira UM jogo com a lista de canais (o primeiro é o principal).
   * Ordem: ao vivo primeiro, depois os que vão começar, por horário; os encerrados por último.
   */
  function montarJogos(entradas, agora) {
    var porChave = {}, lista = [];
    (entradas || []).forEach(function (e) {
      (e.programas || []).forEach(function (p) {
        // "hoje" = o dia do relógio do aparelho (não UTC); jogo que começou ontem à noite e ainda está rolando também conta
        if (!ehEvento(p) || !(mesmoDia(p.inicio, agora) || (p.inicio <= agora && agora < p.fim))) return;
        var times = separarTimes(p.titulo), partes = dividirTitulo(p.titulo);
        var chave = norm(p.titulo) + '@' + p.inicio;
        var canal = { id: e.canal.id, n: e.canal.n, p: e.canal.p || '' };
        if (porChave[chave]) { if (!porChave[chave].canais.some(function (c) { return c.id === canal.id; })) porChave[chave].canais.push(canal); return; }
        var j = {
          id: chave, titulo: p.titulo, resumo: p.resumo || '', casa: times ? times.casa : '', fora: times ? times.fora : '', competicao: partes.competicao, fase: partes.fase,
          inicio: p.inicio, fim: p.fim, canais: [canal], programa: p,
          modalidade: modalidadeDe(p.titulo + ' ' + (p.resumo || ''), (e.canal.n || '') + ' ' + (e.categoria || '')),
          situacao: situacao(p, agora)
        };
        porChave[chave] = j; lista.push(j);
      });
    });
    var peso = { agora: 0, depois: 1, encerrado: 2 };
    return lista.sort(function (a, b) { return peso[a.situacao] - peso[b.situacao] || a.inicio - b.inicio || (a.titulo < b.titulo ? -1 : 1); });
  }

  /** Esportes que têm jogo hoje, na ordem de MODALIDADES, cada um com seus jogos. */
  function agruparPorModalidade(jogos) {
    return MODALIDADES.map(function (m) {
      return { id: m.id, curto: m.curto, rotulo: m.rotulo, emoji: m.emoji, cor: m.cor, jogos: (jogos || []).filter(function (j) { return j.modalidade === m.id; }) };
    }).filter(function (g) { return g.jogos.length > 0; });
  }

  /**
   * Onde cada titular fica no campo (horizontal, como na TV): em % da largura (x) e da altura (y).
   * A API dá a posição como "linha:coluna" (linha 1 = goleiro, a última = ataque). O time da CASA ocupa a metade
   * esquerda (ataca para a direita); o de FORA, a direita, espelhado. Sem grid (0:0) o jogador não entra no campo.
   */
  function posicoesNoCampo(time, ladoDoTime) {
    var tit = (time && time.titulares || []).filter(function (p) { return p.linha > 0; });
    var linhas = {}, max = 0;
    tit.forEach(function (p) { (linhas[p.linha] = linhas[p.linha] || []).push(p); if (p.linha > max) max = p.linha; });
    var out = [];
    Object.keys(linhas).forEach(function (k) {
      var linha = linhas[k].slice().sort(function (a, b) { return a.coluna - b.coluna; }), n = linha.length;
      var x = 6 + (Number(k) - 1) * (36 / Math.max(max - 1, 1)); // goleiro ~6%, ataque ~42% (nunca encosta no meio)
      linha.forEach(function (p, i) {
        var y = n === 1 ? 50 : 12 + i * (76 / (n - 1));
        out.push(Object.assign({}, p, ladoDoTime === 'fora' ? { x: 100 - x, y: 100 - y } : { x: x, y: y }));
      });
    });
    return out;
  }

  /** Frase para quando a escalação não pode ser mostrada (cada motivo, uma explicação simples). */
  function textoSemEscalacao(motivo) {
    return ({
      nao_saiu: 'A escalação ainda não saiu. Ela costuma sair cerca de 1 hora antes do jogo e aparece aqui sozinha.',
      nao_achei: 'Não encontrei este jogo na fonte de dados esportivos.',
      sem_chave: 'Os detalhes dos jogos ainda não estão ligados neste ambiente.',
      plano: 'O plano atual da fonte de dados não libera os detalhes deste jogo.',
      limite: 'Muitos pedidos hoje. Tente de novo mais tarde.'
    })[motivo] || 'Não consegui buscar a escalação agora. Tente de novo daqui a pouco.';
  }

  /** Situação do jogo em português a partir do código da fonte (NS, 1H, HT...). */
  function situacaoEmPortugues(curto) {
    return ({ TBD: 'Horário a definir', NS: 'Ainda não começou', '1H': 'Primeiro tempo', HT: 'Intervalo', '2H': 'Segundo tempo', ET: 'Prorrogação', BT: 'Intervalo da prorrogação', P: 'Pênaltis',
      SUSP: 'Paralisado', INT: 'Interrompido', FT: 'Encerrado', AET: 'Encerrado na prorrogação', PEN: 'Encerrado nos pênaltis', PST: 'Adiado', CANC: 'Cancelado', ABD: 'Abandonado', AWD: 'Vitória na mesa', WO: 'W.O.', LIVE: 'Ao vivo' })[curto] || '';
  }

  var API = {
    situacaoEmPortugues: situacaoEmPortugues, posicoesNoCampo: posicoesNoCampo, textoSemEscalacao: textoSemEscalacao,
    dividirTitulo: dividirTitulo, MODALIDADES: MODALIDADES, modalidadePorId: modalidadePorId, modalidadeDe: modalidadeDe, separarTimes: separarTimes, ehEvento: ehEvento,
    canalEhDeEsporte: canalEhDeEsporte, canaisDeEsporte: canaisDeEsporte, montarJogos: montarJogos, agruparPorModalidade: agruparPorModalidade, situacao: situacao
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLEsportes = API;
})(typeof window !== 'undefined' ? window : globalThis);
