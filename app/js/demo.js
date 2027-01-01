/* Catálogo de demonstração: filmes abertos da Blender com vídeo de verdade + vitrine com pôsteres fictícios + títulos de exemplo.
   Nenhum pôster de filme comercial nem foto de ator fica no repositório (ver tools/gerar_imagens_demo.py). */
CL.demoCatalog = function () {
  var A = 'assets/Demo/', G = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/', P = 'assets/Pessoas/';
  var CATS = [['free', 'Cinema livre (com vídeo)'], ['lanc', 'Lançamentos'], ['acao', 'Ação'], ['comedia', 'Comédia'], ['drama', 'Drama'], ['ficcao', 'Ficção científica'], ['terror', 'Terror'], ['doc', 'Documentários'], ['nf', 'Netflix'], ['ds', 'Disney+'], ['ap', 'Apple TV+'], ['kids', 'Kids | Infantil']];
  var GENRE = { free: 'Animação', lanc: 'Drama', acao: 'Ação, Aventura', comedia: 'Comédia', drama: 'Drama', ficcao: 'Ficção científica', terror: 'Terror, Suspense', doc: 'Documentário', nf: 'Drama', ds: 'Aventura', ap: 'Drama', kids: 'Animação, Família' };
  var CAST = ['Ana Souza', 'Bruno Lima', 'Clara Reis', 'Diego Rocha', 'Elisa Prado', 'Fábio Dias', 'Gabriela Melo', 'Hugo Neves'];
  var n = 100;
  // personagens de exemplo (#287): na lista real eles vêm do TMDB; na demonstração aparecem para mostrar o layout (personagem em cima da foto, ator embaixo)
  var PERSONAGEM = ['Dra. Helena', 'Capitão Duarte', 'Lia', 'Inspetor Matos', 'Dona Cecília', 'Tadeu', 'Rafaela', 'Seu Otávio'];
  function cast(k) { return [0, 1, 2, 3].map(function (i) { return { name: CAST[(k + i) % CAST.length], character: PERSONAGEM[(k + i) % PERSONAGEM.length], img: '' }; }); }
  // data de lançamento completa dos títulos de vitrine (#286); os demais mostram só o ano
  var DATAS = { v1: '2010-07-16', v2: '2012-07-20', v3: '2015-05-14', v4: '2016-01-07', v5: '2017-07-21', v6: '2018-10-04', v7: '2021-12-16' };
  function mock(title, year, rating, cat) {
    n--;
    return { id: 'x' + n, n: title, y: year, r: rating, p: '', c: cat, a: n, info: { plot: 'Sinopse de exemplo de "' + title + '". Em uma lista real, este texto vem do provedor ou do catálogo.', genre: GENRE[cat], cast: cast(n) } };
  }
  function real(id, title, year, rating, poster, cat, order) {
    return { id: id, n: title, y: year, d: DATAS[id] || '', r: rating, p: A + poster, c: cat, a: order, info: { plot: 'Sinopse de exemplo de "' + title + '". Este título é só uma vitrine, sem vídeo.', genre: GENRE[cat], cast: cast(order) } };
  }
  var movie = [
    { id: 'd1', n: 'Big Buck Bunny', y: 2008, r: 7.2, p: A + 'big-buck-bunny.jpg', c: 'free', a: 99, u: G + 'BigBuckBunny.mp4', info: { plot: 'Um coelho gigante e gentil enfrenta três roedores que decidem atormentar a floresta. Curta de animação aberto da Blender Foundation.', genre: 'Animação, Comédia', cast: [] } },
    { id: 'd2', n: 'Sintel', y: 2010, r: 7.5, p: A + 'sintel.jpg', c: 'free', a: 98, u: G + 'Sintel.mp4', info: { plot: 'Uma jovem guerreira parte em busca de um dragão que ela criou e perdeu. Curta aberto da Blender Foundation.', genre: 'Animação, Fantasia', cast: [] } },
    { id: 'd3', n: 'Tears of Steel', y: 2012, r: 6.5, p: A + 'tears-of-steel.png', c: 'free', a: 97, u: G + 'TearsOfSteel.mp4', info: { plot: 'Um grupo de guerreiros e cientistas tenta salvar o mundo de robôs na Amsterdã do futuro. Curta aberto da Blender Foundation.', genre: 'Ficção científica', cast: [] } },
    { id: 'd4', n: "Elephant's Dream", y: 2006, r: 6.2, p: A + 'elephants-dream.jpg', c: 'free', a: 96, u: G + 'ElephantsDream.mp4', info: { plot: 'Dois personagens exploram uma máquina gigantesca e misteriosa. Primeiro curta aberto da Blender Foundation.', genre: 'Animação', cast: [] } },
    real('v1', 'Horizonte Partido', 2010, 8.8, 'horizonte-partido.jpg', 'ficcao', 95),
    real('v2', 'Guardião da Meia-Noite', 2012, 8.4, 'guardiao-da-meia-noite.jpg', 'acao', 94),
    real('v3', 'Estrada de Poeira', 2015, 8.1, 'estrada-de-poeira.jpg', 'acao', 93),
    real('v4', 'Gelo e Silêncio', 2015, 8.0, 'gelo-e-silencio.jpg', 'drama', 92),
    real('v5', 'Maré Baixa', 2017, 7.8, 'mare-baixa.jpg', 'drama', 91),
    real('v6', 'Simbionte', 2018, 6.6, 'simbionte.jpg', 'acao', 90),
    real('v7', 'Teia Partida', 2021, 8.2, 'teia-partida.jpg', 'acao', 89)
  ];
  [
    ['A Casa do Lago Seco', 2025, 7.1, 'lanc'], ['Rota 66 Norte', 2025, 6.4, 'lanc'], ['O Último Trem', 2024, 7.9, 'lanc'], ['Nuvens de Agosto', 2025, 6.8, 'lanc'],
    ['Cidade em Chamas', 2023, 6.9, 'acao'], ['Operação Farol', 2022, 7.3, 'acao'], ['Fúria no Deserto', 2021, 6.2, 'acao'], ['Ponto de Ruptura', 2020, 7.0, 'acao'],
    ['Domingo em Família', 2024, 7.4, 'comedia'], ['Os Vizinhos do 12', 2022, 6.7, 'comedia'], ['Casamento por Engano', 2021, 6.1, 'comedia'], ['Férias Perfeitas', 2019, 7.2, 'comedia'],
    ['Cartas para Ninguém', 2023, 8.1, 'drama'], ['A Margem do Rio', 2022, 7.7, 'drama'], ['Silêncio de Inverno', 2020, 8.3, 'drama'], ['O Peso do Nome', 2018, 7.5, 'drama'],
    ['Órbita Zero', 2024, 7.6, 'ficcao'], ['Planeta Esquecido', 2021, 6.9, 'ficcao'], ['Código Delta', 2019, 7.2, 'ficcao'],
    ['A Casa dos Ecos', 2023, 6.5, 'terror'], ['Noite sem Fim', 2022, 6.0, 'terror'], ['O Porão', 2020, 6.8, 'terror'],
    ['Super Bichinhos', 2024, 7.0, 'kids'], ['A Turma do Quintal', 2023, 7.4, 'kids'], ['Noites de Vidro', 2024, 7.9, 'nf'], ['Ilha Sem Mapa', 2023, 7.2, 'nf'], ['O Jogo da Casa', 2025, 6.8, 'nf'], ['Reino das Marés', 2022, 8.1, 'ds'], ['Cavaleiros do Vale', 2021, 7.0, 'ds'], ['Órbita 9', 2024, 7.7, 'ap'], ['Planeta Azul Profundo', 2022, 8.0, 'doc'], ['Vozes da Floresta', 2021, 7.8, 'doc'], ['Cidades Invisíveis', 2019, 7.4, 'doc']
  ].forEach(function (m) { movie.push(mock(m[0], m[1], m[2], m[3])); });

  /* séries */
  function episodes(seasons, base) {
    var eps = {};
    seasons.forEach(function (count, si) {
      eps[String(si + 1)] = [];
      for (var i = 1; i <= count; i++) eps[String(si + 1)].push({ id: base + 's' + (si + 1) + 'e' + i, num: i, title: 'Episódio ' + i, plot: 'Sinopse curta de exemplo do episódio ' + i + '.', rating: String(7 + (i % 10) / 5) }); // nota de exemplo (issue #106)
    });
    return eps;
  }
  var mafia = {
    id: 'sd1', n: 'Terra da Máfia', y: 2025, r: 8.0, p: A + 'terra-da-mafia.jpg', c: 'drama', a: 99, eps: episodes([10, 9], 'mf'),
    info: {
      plot: 'Série fictícia de exemplo. Duas famílias disputam o controle de uma cidade do interior, e Henrique Duarte, o homem que resolve os problemas de uma delas, precisa decidir de que lado fica.', genre: 'Crime, Drama',
      cast: [
        { name: 'Marcos Albuquerque', character: 'Henrique Duarte', img: P + 'marcos-albuquerque.jpg' }, { name: 'Paulo Bastos', character: 'Conrado Leme', img: P + 'paulo-bastos.jpg' },
        { name: 'Helena Martins', character: 'Mariana Leme', img: P + 'helena-martins.jpg' }, { name: 'Ricardo Teles', character: 'Caio Leme', img: P + 'ricardo-teles.jpg' },
        { name: 'Joana Freitas', character: 'Joana Duarte', img: P + 'joana-freitas.jpg' }, { name: 'Laura Pires', character: '', img: P + 'laura-pires.jpg' },
        { name: 'André Bonfim', character: '', img: P + 'andre-bonfim.jpg' }, { name: 'Jéssica Moura', character: '', img: P + 'jessica-moura.jpg' }
      ]
    }
  };
  /* títulos de exemplo para os episódios da temporada 2 */
  ['Retorno', 'Novas regras', 'O preço', 'Fronteira', 'Sem volta', 'Outro lado', 'Carta na manga', 'Conversa adiada', 'Ponto final'].forEach(function (t, i) { mafia.eps['2'][i].title = t; });
  var series = [mafia];
  [
    ['Farol do Sul', 2021, 7.8, 'drama', [8, 8]], ['Noite no Mercado', 2019, 8.2, 'drama', [10, 10, 8]], ['Rio Acima', 2023, 6.9, 'drama', [6]],
    ['Linha de Frente', 2022, 7.5, 'crime', [8, 8]], ['Fronteira Fria', 2020, 8.0, 'crime', [10, 6]], ['Casa de Vidro', 2016, 8.4, 'crime', [10, 10, 10]],
    ['Vizinhos', 2018, 7.0, 'comedia', [12, 12]], ['O Escritório do Zé', 2017, 7.3, 'comedia', [10, 8]],
    ['Mundo Selvagem', 2022, 8.3, 'doc', [6, 6]], ['Amigos da Floresta', 2023, 7.6, 'kids', [8]], ['Pequenos Exploradores', 2022, 7.2, 'kids', [6, 6]]
  ].forEach(function (s, i) {
    n--;
    series.push({ id: 'sx' + n, n: s[0], y: s[1], r: s[2], p: '', c: s[3], a: 90 - i, eps: episodes(s[4], 'x' + n), info: { plot: 'Sinopse de exemplo de "' + s[0] + '". Em uma lista real, este texto vem do provedor ou do catálogo.', genre: s[3] === 'crime' ? 'Crime, Drama' : s[3] === 'doc' ? 'Documentário' : s[3] === 'comedia' ? 'Comédia' : s[3] === 'kids' ? 'Animação, Família' : 'Drama', cast: cast(n) } });
  });

  /* canais */
  var live = [
    { id: 'l1', n: 'Canal de teste (HLS 1)', p: '', c: 'test', a: 50, u: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
    { id: 'l2', n: 'Canal de teste (HLS 2)', p: '', c: 'test', a: 49, u: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_4x3/bipbop_4x3_variant.m3u8' }
  ];
  [['Canal Aberto 1', 'abertos'], ['Canal Aberto 2', 'abertos'], ['Canal Aberto 3', 'abertos'], ['Notícias 24h', 'noticias'], ['Jornal Hoje', 'noticias'], ['Esporte Total', 'esportes'], ['Futebol Ao Vivo', 'esportes'], ['Arena Esportes', 'esportes'], ['Cine Clássicos', 'filmes'], ['Cine Ação', 'filmes'], ['Mundo Kids', 'infantil'], ['Desenhos 24h', 'infantil']].forEach(function (c, i) {
    live.push({ id: 'lx' + i, n: c[0], p: '', c: c[1], a: 40 - i });
  });

  return {
    meta: { kind: 'demo', name: 'Demonstração', status: 'Ativa', exp: 0 },
    movie: movie, series: series, live: live,
    cats: {
      movie: CATS.map(function (c) { return { id: c[0], name: c[1] }; }),
      series: [{ id: 'drama', name: 'Drama' }, { id: 'crime', name: 'Crime' }, { id: 'comedia', name: 'Comédia' }, { id: 'doc', name: 'Documentários' }, { id: 'kids', name: 'Kids' }],
      live: [{ id: 'test', name: 'Canais de teste (tocam)' }, { id: 'abertos', name: 'Abertos' }, { id: 'noticias', name: 'Notícias' }, { id: 'esportes', name: 'Esportes' }, { id: 'filmes', name: 'Filmes' }, { id: 'infantil', name: 'Infantil' }]
    }
  };
};

/* Histórico de exemplo para a home da demonstração (só se o perfil ainda não assistiu nada) */
CL.seedDemoHistory = function () {
  var p = CL.profile();
  if (!p || CL.get('seeded.' + p.id) || CL.history().length) return;
  CL.set('seeded.' + p.id, true);
  var A = 'assets/Demo/', G = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/';
  CL.saveProgress({ key: 'series:sd1:mfs2e8', t: 'series', id: 'sd1', title: 'Terra da Máfia · T2 E8', p: A + 'terra-da-mafia.jpg', u: '', pos: 20, dur: 100, ep: { s: '2', n: 8, eid: 'mfs2e8' } });
  CL.saveProgress({ key: 'movie:d2', t: 'movie', id: 'd2', title: 'Sintel', p: A + 'sintel.jpg', u: G + 'Sintel.mp4', pos: 300, dur: 888 });
  CL.saveProgress({ key: 'movie:v1', t: 'movie', id: 'v1', title: 'Horizonte Partido', p: A + 'horizonte-partido.jpg', u: '', pos: 45, dur: 148 });
  CL.saveProgress({ key: 'movie:d1', t: 'movie', id: 'd1', title: 'Big Buck Bunny', p: A + 'big-buck-bunny.jpg', u: G + 'BigBuckBunny.mp4', pos: 120, dur: 596 });
};
