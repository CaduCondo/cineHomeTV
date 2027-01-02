/*
 * CineHomeTV — catálogo GRÁTIS (o que o usuário SEM PLANO vê). Pedido do CaDu, 01/jan/2027.
 *
 * REGRA DE OURO: "grátis para assistir" NÃO basta. Só entra aqui o que tem licença que permite exibir em outros
 * sistemas (domínio público, licença aberta como Creative Commons, ou transmissão oficial com incorporação
 * autorizada) E a prova dessa licença (link). Sem licença permitida ou sem prova, a fonte é recusada pelo teste.
 *
 * Nada da lista que o administrador importa passa por aqui: este catálogo é escrito à mão neste arquivo e fica
 * no próprio app (sem servidor, sem banco). Para acrescentar uma fonte, veja docs/FONTES-GRATIS.md.
 * Módulo puro (sem navegador): roda no navegador (window.CLGratis) e nos testes (Node).
 */
(function (root) {
  'use strict';

  /** Licenças aceitas. Crédito ao autor é obrigatório nas "CC BY". */
  var LICENCAS_PERMITIDAS = ['Domínio público', 'CC0', 'CC BY 2.5', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0'];

  var G = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/', A = 'assets/Demo/';

  /**
   * As fontes. `prova` = página oficial onde o autor declara a licença. `verificadoEm` = quando alguém abriu a prova.
   * (null = ainda não conferido por uma pessoa: o CaDu ou o Claude devem abrir o link antes de ir para produção.)
   */
  var FONTES = [
    { id: 'g-bbb', tipo: 'movie', nome: 'Big Buck Bunny', ano: 2008, nota: 7.2, url: G + 'BigBuckBunny.mp4', poster: A + 'big-buck-bunny.jpg', genero: 'Animação, Comédia',
      sinopse: 'Um coelho gigante e gentil enfrenta três roedores que decidem atormentar a floresta onde ele vive. Curta aberto da Blender Foundation.',
      licenca: 'CC BY 3.0', autor: 'Blender Foundation', prova: 'https://peach.blender.org/about/', verificadoEm: null },
    { id: 'g-sintel', tipo: 'movie', nome: 'Sintel', ano: 2010, nota: 7.5, url: G + 'Sintel.mp4', poster: A + 'sintel.jpg', genero: 'Animação, Fantasia',
      sinopse: 'Uma jovem guerreira parte em busca de um dragão que ela criou e perdeu. Curta aberto da Blender Foundation.',
      licenca: 'CC BY 3.0', autor: 'Blender Foundation', prova: 'https://durian.blender.org/sharing/', verificadoEm: null },
    { id: 'g-tos', tipo: 'movie', nome: 'Tears of Steel', ano: 2012, nota: 6.5, url: G + 'TearsOfSteel.mp4', poster: A + 'tears-of-steel.png', genero: 'Ficção científica',
      sinopse: 'Um grupo de guerreiros e cientistas tenta salvar o mundo de robôs na Amsterdã do futuro. Curta aberto da Blender Foundation.',
      licenca: 'CC BY 3.0', autor: 'Blender Foundation', prova: 'https://mango.blender.org/about/', verificadoEm: null },
    { id: 'g-ed', tipo: 'movie', nome: "Elephant's Dream", ano: 2006, nota: 6.2, url: G + 'ElephantsDream.mp4', poster: A + 'elephants-dream.jpg', genero: 'Animação, Ficção científica',
      sinopse: 'Dois personagens exploram uma máquina gigantesca e misteriosa. Primeiro filme aberto da Blender Foundation.',
      licenca: 'CC BY 2.5', autor: 'Blender Foundation', prova: 'https://orange.blender.org/license/', verificadoEm: null }
    // Séries e canais ao vivo: ainda sem fonte com licença comprovada (candidatos e motivos em docs/FONTES-GRATIS.md).
  ];

  /**
   * Endereço que parece de PROVEDOR de lista paga (painel Xtream, usuário/senha no link): NUNCA entra no catálogo grátis.
   * Motivo: este catálogo aparece para todos; a lista importada pelo administrador não pode sair por aqui (decisão do CaDu, 02/jan/2027).
   */
  function pareceProvedor(u) {
    u = String(u || '');
    return /\/\/[^/?#]*@/.test(u)                                   // usuário:senha@host
      || /(get|player_api|xmltv|panel_api)\.php/i.test(u)            // painel Xtream / M3U do provedor
      || /[?&;](username|password|user|pass|token)=/i.test(u)        // credenciais no endereço
      || /\/(live|movie|series|timeshift)\/[^/]+\/[^/]+\/[^/]+/i.test(u); // padrão Xtream: /live/USUARIO/SENHA/ID
  }

  /** Lista de problemas da fonte (vazia = pode entrar). */
  function validarFonte(f) {
    var e = [];
    if (!f || !f.id || !f.nome) e.push('falta id ou nome');
    if (!f || ['movie', 'series', 'live'].indexOf(f.tipo) < 0) e.push('tipo inválido');
    if (!f || LICENCAS_PERMITIDAS.indexOf(f.licenca) < 0) e.push('licença não permitida: "grátis para assistir" não basta');
    if (!f || !/^https:\/\//.test(f.prova || '')) e.push('falta o link que prova a licença');
    if (!f || !f.autor) e.push('falta o autor (crédito)');
    if (f && f.tipo === 'series') {
      // Série: cada episódio tem o próprio endereço (https, nunca de provedor). O "url" da série em si não existe.
      var eps = f.episodios || [];
      if (!eps.length) e.push('a série precisa de ao menos um episódio');
      eps.forEach(function (x, i) { if (!x || !/^https:\/\//.test(x.url || '') || pareceProvedor(x.url)) e.push('episódio ' + (i + 1) + ': endereço https válido e que não seja de provedor'); });
    } else if (!f || !/^https:\/\//.test(f.url || '')) e.push('o endereço do vídeo precisa ser https');
    if (f && (pareceProvedor(f.url) || pareceProvedor(f.prova))) e.push('endereço de provedor de lista (painel, usuário ou senha no link) não entra no conteúdo grátis');
    return e;
  }

  /** Catálogo no mesmo formato da lista do app (CL.saveCatalog). Fonte inválida é ignorada (defesa extra; o teste barra antes). */
  /** Só os itens (sem a "meta" de lista): o que o app junta a qualquer lista quando o administrador cadastrou conteúdo para todos. */
  function itensGratis(fontes) {
    var validas = (fontes || []).filter(function (f) { return validarFonte(f).length === 0; }), detalhes = {};
    function item(f, i) {
      return { id: f.id, n: f.nome, y: f.ano, r: f.nota, p: f.poster, c: 'gratis', a: 100 - i, u: f.url,
        info: { plot: f.sinopse + ' Licença: ' + f.licenca + ' · ' + f.autor + '.', genre: f.genero, cast: [] } };
    }
    var filmes = validas.filter(function (f) { return f.tipo === 'movie'; }).map(item);
    var canais = validas.filter(function (f) { return f.tipo === 'live'; }).map(item);
    var series = validas.filter(function (f) { return f.tipo === 'series'; }).map(function (f, i) {
      var it = item(f, i); delete it.u;
      // Detalhe no formato que a tela da série espera (CL.fetchInfo): uma temporada, cada episódio com o próprio endereço (u).
      detalhes[f.id] = { v: 3, plot: it.info.plot, cast: '', genre: f.genero || '', director: '', date: '', backdrop: '', r: f.nota || 0, duration: '', trailer: '',
        eps: { '1': f.episodios.map(function (x, n) { return { id: f.id + '-e' + (n + 1), num: n + 1, title: x.titulo || ('Episódio ' + (n + 1)), ext: '', img: '', plot: '', rating: '', date: '', u: x.url }; }) } };
      return it;
    });
    var cat = [{ id: 'gratis', name: 'Grátis e livres' }];
    return { movie: filmes, series: series, live: canais, detalhes: detalhes,
      cats: { movie: filmes.length ? cat : [], series: series.length ? cat : [], live: canais.length ? cat : [] } };
  }

  function catalogoGratis(extras) {
    var c = itensGratis(FONTES.concat(extras || []));
    c.meta = { kind: 'gratis', name: 'Conteúdo grátis', status: 'Ativa', exp: 0 };
    c.cats.movie = c.cats.movie.length ? c.cats.movie : [{ id: 'gratis', name: 'Grátis e livres' }];
    return c;
  }

  var API = { LICENCAS_PERMITIDAS: LICENCAS_PERMITIDAS, FONTES: FONTES, validarFonte: validarFonte, pareceProvedor: pareceProvedor, itensGratis: itensGratis, catalogoGratis: catalogoGratis };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLGratis = API;
})(typeof window !== 'undefined' ? window : globalThis);
