// Testes (escritos ANTES do código — TDD) das regras do player de filmes e séries (issue #104).
// Ver docs/REGRAS_DE_NEGOCIO.md, seção "Player de filmes e séries".
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../app/js/regras-player.js');

// ---------- topo: código do episódio ----------
test('código do episódio no formato S02E01', () => {
  assert.equal(P.codigoDoEpisodio(2, 1), 'S02E01');
  assert.equal(P.codigoDoEpisodio('1', '12'), 'S01E12');
  assert.equal(P.codigoDoEpisodio(10, 105), 'S10E105');
  assert.equal(P.codigoDoEpisodio('', 3), '');   // filme ou dado faltando: sem código
  assert.equal(P.codigoDoEpisodio(1, null), '');
});

test('nome da série sem o "· T1 E2" que vem no título do histórico', () => {
  assert.equal(P.nomeDaSerie('Minha Série · T1 E2'), 'Minha Série');
  assert.equal(P.nomeDaSerie('Filme Sozinho'), 'Filme Sozinho');
});

// ---------- rodapé: tempo ----------
test('tempo: até 1 hora em MM:SS; acima, H:MM:SS; inválido vira 00:00', () => {
  assert.equal(P.formatarTempo(28), '00:28');
  assert.equal(P.formatarTempo(605.9), '10:05');
  assert.equal(P.formatarTempo(4566), '1:16:06');
  assert.equal(P.formatarTempo(NaN), '00:00');
  assert.equal(P.formatarTempo(Infinity), '00:00');
  assert.equal(P.formatarTempo(-3), '00:00');
});

test('botões do rodapé: série tem Episódios e Próximo; filme não', () => {
  assert.deepEqual(P.botoesDoRodape({ tipo: 'series', temEpisodios: true, temProximo: true }), ['episodios', 'proporcao', 'velocidade', 'proximo']);
  assert.deepEqual(P.botoesDoRodape({ tipo: 'series', temEpisodios: true, temProximo: false }), ['episodios', 'proporcao', 'velocidade']);
  assert.deepEqual(P.botoesDoRodape({ tipo: 'movie', temEpisodios: true, temProximo: true }), ['proporcao', 'velocidade']);
});

// ---------- proporção da tela ----------
test('existem as proporções para TVs diferentes', () => {
  assert.deepEqual(P.PROPORCOES.map((p) => p.id), ['auto', 'preencher', 'esticar', '16:9', '4:3', '21:9']);
  assert.equal(P.proporcaoPorId('xyz').id, 'auto'); // valor velho/estranho guardado: volta para Automática
});

test('Automática mostra tudo sem cortar; Preencher corta as bordas; Esticar deforma para caber', () => {
  assert.deepEqual(P.estiloDaProporcao('auto', 1920, 1080), { ajuste: 'contain', largura: 1920, altura: 1080 });
  assert.deepEqual(P.estiloDaProporcao('preencher', 1920, 1080), { ajuste: 'cover', largura: 1920, altura: 1080 });
  assert.deepEqual(P.estiloDaProporcao('esticar', 1920, 1080), { ajuste: 'fill', largura: 1920, altura: 1080 });
});

test('proporção fixa: maior caixa daquele formato que cabe na tela', () => {
  assert.deepEqual(P.estiloDaProporcao('4:3', 1920, 1080), { ajuste: 'fill', largura: 1440, altura: 1080 });
  assert.deepEqual(P.estiloDaProporcao('16:9', 1920, 1080), { ajuste: 'fill', largura: 1920, altura: 1080 });
  assert.deepEqual(P.estiloDaProporcao('21:9', 1920, 1080), { ajuste: 'fill', largura: 1920, altura: 823 });
  assert.deepEqual(P.estiloDaProporcao('16:9', 390, 844), { ajuste: 'fill', largura: 390, altura: 219 }); // celular em pé
});

// ---------- velocidade ----------
test('velocidades de 0,5x a 2x, com "Normal" no 1x', () => {
  assert.deepEqual(P.VELOCIDADES, [0.5, 0.75, 1, 1.25, 1.5, 2]);
  assert.equal(P.rotuloDaVelocidade(1), 'Normal');
  assert.equal(P.rotuloDaVelocidade(1.5), '1,5x');
  assert.equal(P.rotuloDaVelocidade(0.75), '0,75x');
  assert.equal(P.rotuloDaVelocidade(2), '2x');
});

// ---------- nomes amigáveis das faixas ----------
test('idioma por código ou nome vira nome em português', () => {
  assert.equal(P.nomeDoIdioma('por'), 'Português');
  assert.equal(P.nomeDoIdioma('pt-BR'), 'Português');
  assert.equal(P.nomeDoIdioma('eng'), 'Inglês');
  assert.equal(P.nomeDoIdioma('en'), 'Inglês');
  assert.equal(P.nomeDoIdioma('English'), 'Inglês');
  assert.equal(P.nomeDoIdioma('spa'), 'Espanhol');
  assert.equal(P.nomeDoIdioma('und'), null);
  assert.equal(P.nomeDoIdioma(''), null);
});

test('faixa técnica ("2, AUDIO, aac, 124 kb/s, por") vira "Português"; nomes repetidos ganham número', () => {
  const nomes = P.nomesDasFaixas([
    { nome: '2, AUDIO, aac, 124 kb/s, 48000 Hz, por', idioma: '' },
    { nome: '3, AUDIO, aac, 124 kb/s, 48000 Hz, eng', idioma: 'eng' },
    { nome: 'Dublado', idioma: '' },
    { nome: '', idioma: 'eng' },
    { nome: 'AUDIO aac', idioma: '' },
  ], 'audio');
  assert.deepEqual(nomes, ['Português', 'Inglês', 'Dublado', 'Inglês (2)', 'Áudio 5']);
  assert.deepEqual(P.nomesDasFaixas([{ nome: '0, TIMEDTEXT, por' }], 'legenda'), ['Português']);
});

test('qualidade do vídeo pelo tamanho da imagem', () => {
  assert.equal(P.nomeDaQualidade(2160), '4K (2160p)');
  assert.equal(P.nomeDaQualidade(1080), 'Full HD (1080p)');
  assert.equal(P.nomeDaQualidade(720), 'HD (720p)');
  assert.equal(P.nomeDaQualidade(520), 'SD (520p)');
  assert.equal(P.nomeDaQualidade(360), 'Baixa (360p)');
  assert.equal(P.nomeDaQualidade(0), 'Vídeo');
});

// ---------- configurações de legenda ----------
test('estilo da legenda: padrão médio, branco e sem fundo; valor estranho volta ao padrão', () => {
  assert.deepEqual(P.preferenciaDeLegenda(null), { tamanho: 'media', cor: 'branca', fundo: 'nenhum' });
  assert.deepEqual(P.preferenciaDeLegenda({ tamanho: 'gigante', cor: 'amarela' }), { tamanho: 'media', cor: 'amarela', fundo: 'nenhum' });
  const css = P.cssDaLegenda({ tamanho: 'grande', cor: 'amarela', fundo: 'escuro' });
  assert.match(css, /::cue/);
  assert.match(css, /font-size: 130%/);
  assert.match(css, /#ffd400/);
  assert.match(css, /rgba\(0, 0, 0, 0\.75\)/);
});

// ---------- Reportar ----------
test('as 5 categorias do report, traduzidas e sem descrição repetida', () => {
  assert.deepEqual(P.REPORT_CATEGORIAS.map((c) => c.id), ['carregamento', 'legendas', 'audio_video', 'outro', 'direitos']);
  const descricoes = P.REPORT_CATEGORIAS.map((c) => c.descricao);
  assert.equal(new Set(descricoes).size, descricoes.length); // o original repetia a de Legendas em Áudio e vídeo
  assert.equal(P.REPORT_CATEGORIAS.find((c) => c.id === 'legendas').opcoes.length, 4);
  assert.equal(P.REPORT_CATEGORIAS.find((c) => c.id === 'audio_video').opcoes.length, 5);
  assert.equal(P.REPORT_CATEGORIAS.find((c) => c.id === 'outro').opcoes.length, 4);
  assert.equal(P.REPORT_CATEGORIAS.find((c) => c.id === 'direitos').opcoes.length, 0);
  P.REPORT_CATEGORIAS.forEach((c) => c.opcoes.forEach((o) => assert.doesNotMatch(o.rotulo, /\b(the|is|subtitle|audio doesn)\b/i)));
});

test('report precisa de uma opção marcada ou de detalhes', () => {
  assert.equal(P.validarReport({ categoria: 'legendas', opcoes: [], detalhes: '' }).erro, 'Marque pelo menos uma opção ou escreva o que aconteceu.');
  assert.equal(P.validarReport({ categoria: 'legendas', opcoes: ['fora_de_sincronia'] }).ok, true);
  assert.equal(P.validarReport({ categoria: 'outro', opcoes: [], detalhes: 'O pôster é de outro filme' }).ok, true);
  assert.equal(P.validarReport({ categoria: 'xyz', opcoes: ['a'] }).erro, 'Escolha o tipo do problema.');
});

test('report ignora opção que não é da categoria e limita os detalhes', () => {
  const r = P.validarReport({ categoria: 'legendas', opcoes: ['idioma', 'inventada', 'volume'], detalhes: '  só em inglês  ' });
  assert.deepEqual(r.dados, { categoria: 'legendas', opcoes: ['idioma'], detalhes: 'só em inglês' });
  assert.equal(P.validarReport({ categoria: 'outro', opcoes: ['ordem'], detalhes: 'x'.repeat(1001) }).erro, 'Os detalhes podem ter no máximo 1000 letras.');
});

test('denúncia de direitos autorais pede quem é o dono e como falar com ele', () => {
  assert.equal(P.validarReport({ categoria: 'direitos', detalhes: '' }).erro, 'Conte quem é o dono dos direitos e como falar com ele.');
  assert.equal(P.validarReport({ categoria: 'direitos', detalhes: 'Estúdio X, contato@x' }).ok, true);
});

test('mensagem do report traz categoria, opções, título, episódio e momento; nunca o link do vídeo', () => {
  const v = P.validarReport({ categoria: 'legendas', opcoes: ['fora_de_sincronia', 'idioma'], detalhes: 'Atrasa uns 2 s' });
  const msg = P.montarMensagemDoReport(v.dados, { tipo: 'series', serie: 'Minha Série', codigo: 'S01E02', momento: 754, proporcao: '4:3', velocidade: 1, url: 'http://provedor/u/senha/1.mp4' });
  assert.match(msg, /^\[Report do player\] Legendas/);
  assert.match(msg, /Série: Minha Série · S01E02/);
  assert.match(msg, /Momento do vídeo: 12:34/);
  assert.match(msg, /- A legenda não acompanha o áudio/);
  assert.match(msg, /- Não há legenda no idioma que eu quero/);
  assert.match(msg, /Detalhes: Atrasa uns 2 s/);
  assert.match(msg, /Proporção: 4:3 · Velocidade: Normal/);
  assert.doesNotMatch(msg, /senha|http/);
  assert.ok(msg.length <= 2000); // limite do feedback por e-mail
  const filme = P.montarMensagemDoReport(P.validarReport({ categoria: 'outro', opcoes: ['titulo'] }).dados, { tipo: 'movie', titulo: 'Filme X', momento: 5 });
  assert.match(filme, /Filme: Filme X/);
});

// ---------- prévia da cena na barra de tempo (pedido do Cadu, 12/dez/2026) ----------
test('avançar/voltar com o controle soma no alvo e não passa do começo nem do fim', () => {
  assert.equal(P.alvoDoAvanco(100, 10, 600), 110);
  assert.equal(P.alvoDoAvanco(5, -10, 600), 0);
  assert.equal(P.alvoDoAvanco(595, 10, 600), 599);  // meio segundo antes do fim, para não terminar o vídeo sem querer
  assert.equal(P.alvoDoAvanco(30, 10, NaN), 40);    // duração ainda desconhecida: só não fica negativo
});

test('janelinha da prévia fica centrada no marcador, sem sair da barra', () => {
  assert.equal(P.posicaoDaPrevia(50, 1000, 240), 380);  // meio da barra: 500 - 120
  assert.equal(P.posicaoDaPrevia(2, 1000, 240), 0);     // perto do começo: encosta na esquerda
  assert.equal(P.posicaoDaPrevia(99, 1000, 240), 760);  // perto do fim: encosta na direita
  assert.equal(P.posicaoDaPrevia(50, 200, 240), -20);   // barra menor que a janela: centra mesmo assim
});

// ---------- cartão do próximo episódio nos créditos (pedido do Cadu, 12/dez/2026) ----------
test('quadro do próximo episódio: uma cena do começo, depois da abertura, sem passar de 10% do episódio', () => {
  assert.equal(P.pontoDoQuadroDoProximo(2700), 90);  // episódio de 45 min: 1min30
  assert.equal(P.pontoDoQuadroDoProximo(30), 3);     // episódio curto: 10%
  assert.equal(P.pontoDoQuadroDoProximo(NaN), 5);    // duração desconhecida: 5 s
});
