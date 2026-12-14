/**
 * CineHomeTV — REGRAS DO PLAYER DE FILMES E SÉRIES (módulo puro, sem navegador: testado no Node).
 *
 * Issue #104 (pedido do Cadu, 12/dez/2026): player igual ao da referência, com
 *  - topo: Voltar, código do episódio (S02E01), Reportar, Reiniciar e Configurações;
 *  - rodapé: tempo, barra de progresso, Episódios, Proporção da tela, Velocidade e Próximo episódio;
 *  - Reportar: categorias e opções traduzidas, corrigidas e melhoradas;
 *  - Configurações: faixas de vídeo, áudio e legenda com nomes amigáveis e o estilo da legenda.
 *
 * As telas (js/controles-player.js) só chamam estas funções; a regra mora aqui, num lugar só.
 * Regras em linguagem simples: docs/REGRAS_DE_NEGOCIO.md (seção "Player de filmes e séries").
 */
(function (root) {
  'use strict';

  /* ===================== topo ===================== */

  function dois(n) { return (n < 10 ? '0' : '') + n; }

  /** S02E01 a partir da temporada e do número do episódio. Faltando um dos dois: '' (filme). */
  function codigoDoEpisodio(temporada, numero) {
    var s = parseInt(temporada, 10), e = parseInt(numero, 10);
    if (!(s >= 0) || !(e >= 0)) return '';
    return 'S' + dois(s) + 'E' + dois(e);
  }

  /** O título guardado no histórico é "Série · T1 E2"; no topo só interessa o nome da série. */
  function nomeDaSerie(titulo) {
    return String(titulo || '').replace(/\s*·\s*T\d+\s*E\d+\s*$/, '').trim();
  }

  /* ===================== rodapé ===================== */

  /** 28 -> "00:28"; 4566 -> "1:16:06" (igual ao player de referência). Valor inválido: "00:00". */
  function formatarTempo(segundos) {
    var s = Math.floor(Number(segundos));
    if (!isFinite(s) || s < 0) s = 0;
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h > 0 ? h + ':' + dois(m) + ':' + dois(r) : dois(m) + ':' + dois(r);
  }

  /** Quais botões aparecem no rodapé, na ordem. Filme: sem Episódios nem Próximo episódio. */
  function botoesDoRodape(o) {
    var serie = o && o.tipo === 'series', b = [];
    if (serie && o.temEpisodios) b.push('episodios');
    b.push('proporcao', 'velocidade');
    if (serie && o.temProximo) b.push('proximo');
    return b;
  }

  /* ===================== prévia da cena (barra de tempo) ===================== */

  /**
   * Com o controle remoto, cada ← → soma ±10 s num ALVO (o vídeo só pula quando a pessoa para de apertar),
   * como na Netflix/Prime. O alvo não passa do começo nem chega ao fim exato (senão o vídeo termina sem querer).
   */
  function alvoDoAvanco(atual, passo, duracao) {
    var a = Math.max(0, (Number(atual) || 0) + passo);
    return duracao > 0 && isFinite(duracao) ? Math.min(duracao - 1, a) : a;
  }

  /** Posição (px, a partir da esquerda da barra) da janelinha da prévia: centrada no marcador, sem sair da barra. */
  function posicaoDaPrevia(pct, larguraBarra, larguraPrevia) {
    var centro = larguraBarra * pct / 100, esq = centro - larguraPrevia / 2;
    if (larguraPrevia >= larguraBarra) return Math.round((larguraBarra - larguraPrevia) / 2);
    return Math.round(Math.max(0, Math.min(larguraBarra - larguraPrevia, esq)));
  }

  /**
   * Cartão do próximo episódio (aparece nos créditos): qual cena mostrar. Uma cena logo depois da abertura
   * (1min30), mas nunca além de 10% do episódio (em episódio curto, o começo). Duração desconhecida: 5 s.
   */
  function pontoDoQuadroDoProximo(duracao) {
    if (!(duracao > 0) || !isFinite(duracao)) return 5;
    return Math.min(90, Math.round(duracao * 0.1));
  }

  /* ===================== proporção da tela ===================== */

  /**
   * As TVs variam (16:9, 21:9, antigas 4:3) e os vídeos também: a pessoa escolhe como a imagem ocupa a tela.
   * razao = largura/altura da caixa forçada; sem razao a caixa é a tela inteira.
   */
  var PROPORCOES = [
    { id: 'auto', rotulo: 'Automática', descricao: 'Mostra a imagem inteira, sem cortar', ajuste: 'contain' },
    { id: 'preencher', rotulo: 'Preencher a tela', descricao: 'Sem faixas pretas; corta um pouco das bordas', ajuste: 'cover' },
    { id: 'esticar', rotulo: 'Esticar', descricao: 'Ocupa a tela toda, deformando a imagem', ajuste: 'fill' },
    { id: '16:9', rotulo: '16:9', descricao: 'Formato das TVs atuais', ajuste: 'fill', razao: 16 / 9 },
    { id: '4:3', rotulo: '4:3', descricao: 'Formato das TVs antigas', ajuste: 'fill', razao: 4 / 3 },
    { id: '21:9', rotulo: '21:9 (cinema)', descricao: 'Formato de cinema, mais largo', ajuste: 'fill', razao: 21 / 9 }
  ];

  /** Proporção pelo id; valor velho ou estranho guardado no aparelho volta para Automática. */
  function proporcaoPorId(id) {
    return PROPORCOES.filter(function (p) { return p.id === id; })[0] || PROPORCOES[0];
  }

  /**
   * Tamanho (px) e ajuste (object-fit) do vídeo numa tela W x H.
   * Proporção fixa: a maior caixa daquele formato que cabe na tela (o vídeo fica no meio).
   */
  function estiloDaProporcao(id, larguraTela, alturaTela) {
    var p = proporcaoPorId(id), W = Math.round(larguraTela), H = Math.round(alturaTela);
    if (!p.razao) return { ajuste: p.ajuste, largura: W, altura: H };
    if (W / H > p.razao) return { ajuste: p.ajuste, largura: Math.round(H * p.razao), altura: H };
    return { ajuste: p.ajuste, largura: W, altura: Math.round(W / p.razao) };
  }

  /* ===================== velocidade ===================== */

  var VELOCIDADES = [0.5, 0.75, 1, 1.25, 1.5, 2];

  /** 1 -> "Normal"; 1.5 -> "1,5x" (vírgula, como se escreve no Brasil). */
  function rotuloDaVelocidade(v) {
    return Number(v) === 1 ? 'Normal' : String(Number(v)).replace('.', ',') + 'x';
  }

  /* ===================== nomes amigáveis das faixas ===================== */

  /** Códigos ISO 639 (2 e 3 letras) e nomes em inglês/português -> nome em português. */
  var IDIOMAS = {
    Português: ['pt', 'por', 'pob', 'portuguese', 'português', 'portugues'],
    Inglês: ['en', 'eng', 'english', 'inglês', 'ingles'],
    Espanhol: ['es', 'spa', 'spanish', 'español', 'espanol', 'espanhol', 'castellano'],
    Francês: ['fr', 'fra', 'fre', 'french', 'français', 'francês'],
    Alemão: ['de', 'deu', 'ger', 'german', 'deutsch', 'alemão'],
    Italiano: ['it', 'ita', 'italian', 'italiano'],
    Japonês: ['ja', 'jpn', 'japanese', 'japonês'],
    Coreano: ['ko', 'kor', 'korean', 'coreano'],
    Chinês: ['zh', 'zho', 'chi', 'chinese', 'chinês', 'mandarin'],
    Russo: ['ru', 'rus', 'russian', 'russo'],
    Árabe: ['ar', 'ara', 'arabic', 'árabe'],
    Hindi: ['hi', 'hin', 'hindi'],
    Turco: ['tr', 'tur', 'turkish', 'turco'],
    Polonês: ['pl', 'pol', 'polish', 'polonês'],
    Holandês: ['nl', 'nld', 'dut', 'dutch', 'holandês']
  };
  var CODIGO_PARA_IDIOMA = {};
  Object.keys(IDIOMAS).forEach(function (nome) { IDIOMAS[nome].forEach(function (c) { CODIGO_PARA_IDIOMA[c] = nome; }); });

  /** "por", "pt-BR", "English" -> "Português"/"Inglês". Desconhecido ou "und" (indefinido): null. */
  function nomeDoIdioma(codigo) {
    var c = String(codigo || '').trim().toLowerCase();
    if (!c) return null;
    return CODIGO_PARA_IDIOMA[c] || CODIGO_PARA_IDIOMA[c.split(/[-_]/)[0]] || null;
  }

  /** Nome com cara de dado técnico do arquivo ("2, AUDIO, aac, 124 kb/s, por"): não serve para mostrar. */
  var TECNICO = /\b(aac|ac-?3|e-?ac-?3|mp3|opus|h\.?26[45]|hevc|avc|kb\/s|hz|timedtext|subrip|srt|audio|video|und)\b|^\d+\s*,/i;

  /** Acha um idioma no fim ou no meio de um nome técnico ("..., 48000 Hz, por"). */
  function idiomaDentroDoNome(nome) {
    var partes = String(nome || '').split(/[\s,;()\[\]]+/).reverse();
    for (var i = 0; i < partes.length; i++) { var n = nomeDoIdioma(partes[i]); if (n) return n; }
    return null;
  }

  /** Um nome para a faixa: idioma em português; senão o nome dela, se for legível; senão "Áudio 3"/"Legenda 3". */
  function nomeDaFaixa(faixa, tipo, i) {
    faixa = faixa || {};
    var idioma = nomeDoIdioma(faixa.idioma) || nomeDoIdioma(faixa.nome) || idiomaDentroDoNome(faixa.nome);
    if (idioma) return idioma;
    var nome = String(faixa.nome || '').trim();
    if (nome && !TECNICO.test(nome)) return nome;
    return (tipo === 'legenda' ? 'Legenda ' : 'Áudio ') + (i + 1);
  }

  /** Nomes de uma lista de faixas; dois "Inglês" viram "Inglês" e "Inglês (2)" para a pessoa diferenciar. */
  function nomesDasFaixas(lista, tipo) {
    var vistos = {};
    return (lista || []).map(function (f, i) {
      var n = nomeDaFaixa(f, tipo, i);
      vistos[n] = (vistos[n] || 0) + 1;
      return vistos[n] > 1 ? n + ' (' + vistos[n] + ')' : n;
    });
  }

  /** Qualidade pela altura da imagem: 1080 -> "Full HD (1080p)". */
  function nomeDaQualidade(altura) {
    var h = Math.round(Number(altura)) || 0;
    if (h >= 2160) return '4K (' + h + 'p)';
    if (h >= 1440) return '2K (' + h + 'p)';
    if (h >= 1080) return 'Full HD (' + h + 'p)';
    if (h >= 720) return 'HD (' + h + 'p)';
    if (h >= 480) return 'SD (' + h + 'p)';
    if (h > 0) return 'Baixa (' + h + 'p)';
    return 'Vídeo';
  }

  /* ===================== configurações de legenda ===================== */

  var LEGENDA = {
    tamanhos: [
      { id: 'pequena', rotulo: 'Pequena', escala: 80 }, { id: 'media', rotulo: 'Média', escala: 100 },
      { id: 'grande', rotulo: 'Grande', escala: 130 }, { id: 'enorme', rotulo: 'Muito grande', escala: 160 }
    ],
    cores: [{ id: 'branca', rotulo: 'Branca', css: '#ffffff' }, { id: 'amarela', rotulo: 'Amarela', css: '#ffd400' }],
    fundos: [{ id: 'nenhum', rotulo: 'Sem fundo', css: 'transparent' }, { id: 'escuro', rotulo: 'Fundo escuro', css: 'rgba(0, 0, 0, 0.75)' }]
  };
  var LEGENDA_PADRAO = { tamanho: 'media', cor: 'branca', fundo: 'nenhum' };

  function achar(lista, id) { return lista.filter(function (x) { return x.id === id; })[0]; }

  /** Preferência guardada -> preferência válida (o que não existir volta ao padrão). */
  function preferenciaDeLegenda(p) {
    p = p || {};
    return {
      tamanho: achar(LEGENDA.tamanhos, p.tamanho) ? p.tamanho : LEGENDA_PADRAO.tamanho,
      cor: achar(LEGENDA.cores, p.cor) ? p.cor : LEGENDA_PADRAO.cor,
      fundo: achar(LEGENDA.fundos, p.fundo) ? p.fundo : LEGENDA_PADRAO.fundo
    };
  }

  /** CSS que o navegador aplica às legendas do vídeo (::cue). Sem fundo, ganha contorno para ler em cena clara. */
  function cssDaLegenda(p) {
    p = preferenciaDeLegenda(p);
    var t = achar(LEGENDA.tamanhos, p.tamanho), c = achar(LEGENDA.cores, p.cor), f = achar(LEGENDA.fundos, p.fundo);
    return 'video::cue { font-size: ' + t.escala + '%; color: ' + c.css + '; background-color: ' + f.css + ';' +
      (p.fundo === 'nenhum' ? ' text-shadow: 0 0 4px #000, 0 2px 2px #000;' : '') + ' }';
  }

  /* ===================== Reportar ===================== */

  /**
   * Categorias e opções do report. Traduzidas do player de referência, CORRIGIDAS (lá "Áudio e vídeo"
   * repetia a descrição de Legendas e havia erros de inglês) e MELHORADAS (Travando ganhou opções e
   * Direitos autorais pede quem é o dono, para a denúncia ser útil).
   */
  var REPORT_CATEGORIAS = [
    {
      id: 'carregamento', titulo: 'Travando ou carregando', descricao: 'O vídeo está borrado, trava ou não carrega.',
      opcoes: [
        { id: 'borrado', rotulo: 'A imagem está borrada ou com qualidade baixa' },
        { id: 'travando', rotulo: 'O vídeo para toda hora para carregar' },
        { id: 'nao_abre', rotulo: 'O vídeo não abre ou fica com a tela preta' }
      ]
    },
    {
      id: 'legendas', titulo: 'Legendas', descricao: 'As legendas não estão funcionando direito.',
      opcoes: [
        { id: 'erro_texto', rotulo: 'A legenda tem erros de ortografia, pontuação, gramática ou tradução' },
        { id: 'fora_de_sincronia', rotulo: 'A legenda não acompanha o áudio' },
        { id: 'exibicao', rotulo: 'A legenda aparece errada (rápida demais ou não muda com a fala)' },
        { id: 'idioma', rotulo: 'Não há legenda no idioma que eu quero' }
      ]
    },
    {
      id: 'audio_video', titulo: 'Áudio e vídeo', descricao: 'O som ou a imagem não estão funcionando direito.',
      opcoes: [
        { id: 'dessincronizado', rotulo: 'O som não combina com a imagem (está adiantado ou atrasado)' },
        { id: 'volume', rotulo: 'O som está ausente, baixo demais, alto demais ou oscilando' },
        { id: 'falhas', rotulo: 'O som tem cortes, chiado ou distorção' },
        { id: 'imagem', rotulo: 'Às vezes a imagem some ou fica estranha' },
        { id: 'dublagem', rotulo: 'A dublagem é ruim ou difícil de entender' }
      ]
    },
    {
      id: 'outro', titulo: 'Outro problema', descricao: 'Há outra coisa errada com o filme ou a série.',
      opcoes: [
        { id: 'classificacao', rotulo: 'A classificação indicativa está errada' },
        { id: 'ordem', rotulo: 'Os episódios ou as temporadas estão fora de ordem' },
        { id: 'titulo', rotulo: 'O título ou a descrição estão errados' },
        { id: 'imagens', rotulo: 'As imagens estão erradas, enganam ou mostram spoiler' }
      ]
    },
    {
      id: 'direitos', titulo: 'Direitos autorais', descricao: 'Denunciar conteúdo publicado sem autorização.',
      texto: 'Se você é dono dos direitos deste conteúdo (ou representa quem é) e ele está aqui sem autorização, ' +
        'conte nos detalhes quem é o dono e como falar com ele. A denúncia vai para o administrador do app, ' +
        'que analisa e toma as providências o quanto antes.',
      opcoes: []
    }
  ];
  var REPORT_DETALHES_MAX = 1000;     // a mensagem toda precisa caber no limite do feedback por e-mail (2000)
  var REPORT_DETALHES_MIN = 5;        // menos que isso não dá para entender o que aconteceu
  var REPORT_DIREITOS_MIN = 10;       // denúncia sem quem é o dono não tem como ser analisada

  function categoriaDoReport(id) { return achar(REPORT_CATEGORIAS, id) || null; }

  /** dados: { categoria, opcoes:[ids], detalhes } -> { ok:true, dados } ou { ok:false, erro }. */
  function validarReport(dados) {
    dados = dados || {};
    var cat = categoriaDoReport(dados.categoria);
    if (!cat) return { ok: false, erro: 'Escolha o tipo do problema.' };
    var validas = cat.opcoes.map(function (o) { return o.id; });
    var opcoes = (dados.opcoes || []).filter(function (o, i, l) { return validas.indexOf(o) >= 0 && l.indexOf(o) === i; });
    var detalhes = String(dados.detalhes == null ? '' : dados.detalhes).trim();
    if (detalhes.length > REPORT_DETALHES_MAX) return { ok: false, erro: 'Os detalhes podem ter no máximo ' + REPORT_DETALHES_MAX + ' letras.' };
    if (cat.id === 'direitos') {
      if (detalhes.length < REPORT_DIREITOS_MIN) return { ok: false, erro: 'Conte quem é o dono dos direitos e como falar com ele.' };
    } else if (!opcoes.length && detalhes.length < REPORT_DETALHES_MIN) {
      return { ok: false, erro: 'Marque pelo menos uma opção ou escreva o que aconteceu.' };
    }
    return { ok: true, dados: { categoria: cat.id, opcoes: opcoes, detalhes: detalhes } };
  }

  /**
   * Texto que chega no e-mail do administrador. Traz o que ajuda a achar o problema (título, episódio,
   * momento do vídeo, proporção e velocidade) e NUNCA o link do vídeo: nele vão o usuário e a senha da lista.
   * ctx: { tipo, titulo, serie, codigo, momento, proporcao, velocidade }
   */
  function montarMensagemDoReport(dados, ctx) {
    ctx = ctx || {};
    var cat = categoriaDoReport(dados.categoria), linhas = ['[Report do player] ' + cat.titulo, ''];
    if (ctx.tipo === 'series') linhas.push('Série: ' + (ctx.serie || ctx.titulo || '?') + (ctx.codigo ? ' · ' + ctx.codigo : ''));
    else linhas.push('Filme: ' + (ctx.titulo || '?'));
    linhas.push('Momento do vídeo: ' + formatarTempo(ctx.momento));
    if (dados.opcoes.length) {
      linhas.push('', 'Problemas marcados:');
      dados.opcoes.forEach(function (id) { linhas.push('- ' + achar(cat.opcoes, id).rotulo); });
    }
    if (dados.detalhes) linhas.push('', 'Detalhes: ' + dados.detalhes);
    linhas.push('', 'Proporção: ' + proporcaoPorId(ctx.proporcao).rotulo + ' · Velocidade: ' + rotuloDaVelocidade(ctx.velocidade || 1));
    return linhas.join('\n');
  }

  var API = {
    codigoDoEpisodio: codigoDoEpisodio, nomeDaSerie: nomeDaSerie,
    formatarTempo: formatarTempo, botoesDoRodape: botoesDoRodape, alvoDoAvanco: alvoDoAvanco, posicaoDaPrevia: posicaoDaPrevia, pontoDoQuadroDoProximo: pontoDoQuadroDoProximo,
    PROPORCOES: PROPORCOES, proporcaoPorId: proporcaoPorId, estiloDaProporcao: estiloDaProporcao,
    VELOCIDADES: VELOCIDADES, rotuloDaVelocidade: rotuloDaVelocidade,
    nomeDoIdioma: nomeDoIdioma, nomeDaFaixa: nomeDaFaixa, nomesDasFaixas: nomesDasFaixas, nomeDaQualidade: nomeDaQualidade,
    LEGENDA: LEGENDA, preferenciaDeLegenda: preferenciaDeLegenda, cssDaLegenda: cssDaLegenda,
    REPORT_CATEGORIAS: REPORT_CATEGORIAS, REPORT_DETALHES_MAX: REPORT_DETALHES_MAX,
    categoriaDoReport: categoriaDoReport, validarReport: validarReport, montarMensagemDoReport: montarMensagemDoReport
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLRegrasPlayer = API;
})(typeof window !== 'undefined' ? window : globalThis);
