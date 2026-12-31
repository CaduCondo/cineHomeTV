// Testes (escritos ANTES do código — TDD) das regras da TV ao Vivo em colunas.
// Issues #98 (colunas, busca, favoritar segurando), #99 (programação), #101 (canais repetidos) e #102 (qualidade).
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../app/js/tvaovivo.js');

const canal = (id, n, c, extra) => Object.assign({ id: String(id), n: n, p: '', c: String(c || '1'), a: 0 }, extra || {});
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');

/* ---------- #101 qualidade no nome do canal ---------- */
test('qualidade no nome: 4K/UHD, FHD/Full HD/1080, HD/720, SD/480 e sem qualidade', () => {
  assert.deepEqual(T.qualidadeDoNome('Esporte Max 4K'), { base: 'Esporte Max', qualidade: '4K', nivel: 4 });
  assert.deepEqual(T.qualidadeDoNome('Esporte Max UHD'), { base: 'Esporte Max', qualidade: '4K', nivel: 4 });
  assert.deepEqual(T.qualidadeDoNome('Esporte Max FHD'), { base: 'Esporte Max', qualidade: 'FHD', nivel: 3 });
  assert.deepEqual(T.qualidadeDoNome('Esporte Max Full HD'), { base: 'Esporte Max', qualidade: 'FHD', nivel: 3 });
  assert.deepEqual(T.qualidadeDoNome('Esporte Max [1080p]'), { base: 'Esporte Max', qualidade: 'FHD', nivel: 3 });
  assert.deepEqual(T.qualidadeDoNome('Esporte Max HD'), { base: 'Esporte Max', qualidade: 'HD', nivel: 2 });
  assert.deepEqual(T.qualidadeDoNome('Esporte Max | SD'), { base: 'Esporte Max', qualidade: 'SD', nivel: 1 });
  assert.deepEqual(T.qualidadeDoNome('Esporte Max'), { base: 'Esporte Max', qualidade: '', nivel: 0 });
});

test('qualidade no nome: não confunde palavras que só contêm as letras (HDTV, "SDS", "4Kids")', () => {
  assert.equal(T.qualidadeDoNome('Canal SDS Notícias').nivel, 0);
  assert.equal(T.qualidadeDoNome('4Kids TV').nivel, 0);
  assert.equal(T.qualidadeDoNome('Canal HD²').base, 'Canal');
});

test('agrupar: mesmo canal em SD/HD/FHD/4K vira um só, com as versões da melhor para a pior', () => {
  const lista = [canal(1, 'Esporte Max SD', 41), canal(2, 'Esporte Max HD', 41), canal(3, 'Esporte Max 4K', 41), canal(4, 'Esporte Max FHD', 43), canal(5, 'Notícias 24h', 42)];
  const g = T.agruparCanais(lista);
  assert.equal(g.canais.length, 2);
  const em = g.canais[0];
  assert.equal(em.n, 'Esporte Max');
  assert.equal(em.id, '3'); // id do grupo = id da melhor versão (estável enquanto a lista não mudar)
  assert.deepEqual(em.variantes.map((v) => v.qualidade), ['4K', 'FHD', 'HD', 'SD']);
  assert.deepEqual(em.cs, ['41', '43']); // aparece em todas as categorias onde alguma versão aparecia
  assert.equal(g.canais[1].n, 'Notícias 24h');
  assert.equal(g.grupoDe['1'], '3');
  assert.equal(g.grupoDe['5'], '5');
});

test('agrupar: canal de uma versão só mantém o nome original (ex.: "Canal 1 HD")', () => {
  const g = T.agruparCanais([canal(1, 'Canal 1 HD'), canal(2, 'Canal 2 HD')]);
  assert.deepEqual(g.canais.map((c) => c.n), ['Canal 1 HD', 'Canal 2 HD']);
});

test('agrupar: usa o primeiro símbolo (logo) que existir entre as versões e ignora maiúsculas/acentos', () => {
  const g = T.agruparCanais([canal(1, 'ESPORTE MAX HD'), canal(2, 'Esporte Máx FHD', 1, { p: 'logo.png' })]);
  assert.equal(g.canais.length, 1);
  assert.equal(g.canais[0].p, 'logo.png');
});

test('converter ids antigos (favoritos e vistos de uma versão) para o canal agrupado, sem repetir', () => {
  const g = T.agruparCanais([canal(1, 'X SD'), canal(2, 'X HD'), canal(3, 'Y')]);
  assert.deepEqual(T.idsDoGrupo(['1', '2', '3', '99'], g.grupoDe), ['2', '3']);
});

/* ---------- #98 busca por coluna ---------- */
test('busca da coluna filtra desde a primeira letra, sem acento, em qualquer parte do nome', () => {
  const cats = [{ id: 'a', rotulo: 'Esportes' }, { id: 'b', rotulo: 'Notícias' }, { id: 'c', rotulo: 'Filmes e Séries' }];
  assert.deepEqual(T.filtrarColuna(cats, 'not', 'rotulo').map((c) => c.id), ['b']);
  assert.deepEqual(T.filtrarColuna(cats, 'SERIES', 'rotulo').map((c) => c.id), ['c']);
  assert.deepEqual(T.filtrarColuna(cats, '', 'rotulo').length, 3);
  assert.deepEqual(T.filtrarColuna(cats, '  ', 'rotulo').length, 3);
});

/* ---------- #98 favoritar segurando ---------- */
test('segurar: só conta como "segurar" a partir de 700 ms; antes disso é um toque normal', () => {
  assert.equal(T.TEMPO_SEGURAR_MS, 700);
  assert.equal(T.ehSegurar(699), false);
  assert.equal(T.ehSegurar(700), true);
});

/* ---------- #99 programação (EPG) ---------- */
test('decodificar a programação do Xtream (título/resumo em base64, horários em segundos)', () => {
  const p = T.decodificarPrograma({ title: b64('Jornal da Noite'), description: b64('Resumo com acentuação'), start_timestamp: '1000', stop_timestamp: '4600', start: '2026-12-09 20:00:00', has_archive: 1 });
  assert.deepEqual(p, { titulo: 'Jornal da Noite', resumo: 'Resumo com acentuação', inicio: 1000000, fim: 4600000, inicioServidor: '2026-12-09 20:00:00', gravado: true });
});

test('decodificar: texto que não é base64 passa como veio; sem título vira "Sem título"', () => {
  assert.equal(T.decodificarPrograma({ title: 'Futebol ao vivo!', start_timestamp: 1, stop_timestamp: 2 }).titulo, 'Futebol ao vivo!');
  assert.equal(T.decodificarPrograma({ start_timestamp: 1, stop_timestamp: 2 }).titulo, 'Sem título');
});

test('programação: ordena por horário, tira repetidos e acha o programa de agora', () => {
  const ag = 5000;
  const lista = T.montarProgramacao({ epg_listings: [
    { title: b64('C'), start_timestamp: 9, stop_timestamp: 12 },
    { title: b64('A'), start_timestamp: 1, stop_timestamp: 4 },
    { title: b64('B'), start_timestamp: 4, stop_timestamp: 9 },
    { title: b64('B'), start_timestamp: 4, stop_timestamp: 9 }
  ] });
  assert.deepEqual(lista.map((p) => p.titulo), ['A', 'B', 'C']);
  assert.equal(T.programaDeAgora(lista, ag).titulo, 'B');
  assert.equal(T.programaDeAgora([], ag), null);
  assert.deepEqual(T.montarProgramacao(null), []);
});

test('quando = passado | agora | futuro', () => {
  const p = { inicio: 1000, fim: 2000 };
  assert.equal(T.quando(p, 999), 'futuro');
  assert.equal(T.quando(p, 1000), 'agora');
  assert.equal(T.quando(p, 1999), 'agora');
  assert.equal(T.quando(p, 2000), 'passado');
});

test('ação ao escolher um programa: passado com gravação assiste gravado; sem gravação avisa; agora assiste; futuro agenda', () => {
  const ag = 5000;
  assert.equal(T.acaoDoPrograma({ inicio: 1000, fim: 2000, gravado: true }, ag, false), 'gravado');
  assert.equal(T.acaoDoPrograma({ inicio: 1000, fim: 2000, gravado: false }, ag, true), 'gravado'); // o canal guarda gravações
  assert.equal(T.acaoDoPrograma({ inicio: 1000, fim: 2000, gravado: false }, ag, false), 'sem-gravacao');
  assert.equal(T.acaoDoPrograma({ inicio: 4000, fim: 6000 }, ag, false), 'ao-vivo');
  assert.equal(T.acaoDoPrograma({ inicio: 6000, fim: 7000 }, ag, false), 'agendar');
});

test('endereço da gravação (catch-up do Xtream): duração em minutos e início no horário do servidor', () => {
  const meta = { kind: 'xtream', server: 'http://srv:80', user: 'u s', pass: 'p/1' };
  const prog = { inicio: 0, fim: 45 * 60000 + 10, inicioServidor: '2026-12-09 20:05:00' };
  assert.equal(T.urlDaGravacao(meta, '77', prog), 'http://srv:80/timeshift/u%20s/p%2F1/46/2026-12-09:20-05/77.m3u8');
  assert.equal(T.urlDaGravacao({ kind: 'm3u' }, '77', prog), '');
});

test('endereço da gravação sem o horário do servidor usa o horário do aparelho', () => {
  const ini = new Date(2026, 11, 9, 7, 3).getTime();
  const url = T.urlDaGravacao({ kind: 'xtream', server: 'http://s', user: 'u', pass: 'p' }, '1', { inicio: ini, fim: ini + 30 * 60000 });
  assert.equal(url, 'http://s/timeshift/u/p/30/2026-12-09:07-03/1.m3u8');
});

test('horário do programa no formato 20:05', () => {
  assert.equal(T.hora(new Date(2026, 0, 1, 8, 5).getTime()), '08:05');
});

/* ---------- #99 lembretes (agenda) ---------- */
test('agendar: grava o lembrete uma vez só e não agenda o que já começou', () => {
  const p = { titulo: 'Final', inicio: 9000, fim: 12000 };
  let agenda = T.agendar([], { id: '7', n: 'Esporte Max' }, p, 5000);
  assert.equal(agenda.length, 1);
  assert.deepEqual(agenda[0], { chave: '7@9000', canal: '7', nomeCanal: 'Esporte Max', titulo: 'Final', inicio: 9000, avisado: false });
  agenda = T.agendar(agenda, { id: '7', n: 'Esporte Max' }, p, 5000);
  assert.equal(agenda.length, 1);
  assert.equal(T.agendar([], { id: '7', n: 'X' }, { titulo: 'Já foi', inicio: 4000, fim: 6000 }, 5000).length, 0);
});

test('escolher de novo um programa agendado tira o lembrete', () => {
  const p = { titulo: 'Final', inicio: 9000, fim: 12000 }, c = { id: '7', n: 'X' };
  const agenda = T.agendar([], c, p, 5000);
  assert.equal(T.chaveDoLembrete(c, p), '7@9000');
  assert.deepEqual(T.desagendar(agenda, '7@9000'), []);
});

test('lembretes que chegaram na hora (e ainda não avisados); avisado sai da fila; velhos (> 6 h) somem', () => {
  const agenda = [
    { chave: 'a', inicio: 1000, avisado: false },
    { chave: 'b', inicio: 9000, avisado: false },
    { chave: 'c', inicio: 1000, avisado: true },
    { chave: 'd', inicio: -7 * 3600000, avisado: false }
  ];
  assert.deepEqual(T.lembretesNaHora(agenda, 5000).map((x) => x.chave), ['a']);
  const depois = T.marcarAvisado(agenda, 'a', 5000);
  assert.deepEqual(depois.map((x) => x.chave), ['a', 'b', 'c']);
  assert.equal(depois[0].avisado, true);
});

/* ---------- #101/#102 qualidade automática ---------- */
const VARS = [{ id: '4', qualidade: '4K', nivel: 4 }, { id: '3', qualidade: 'FHD', nivel: 3 }, { id: '2', qualidade: 'HD', nivel: 2 }, { id: '1', qualidade: 'SD', nivel: 1 }];

test('qualidade inicial: a melhor que a internet medida aguenta; sem medida, a melhor', () => {
  assert.equal(T.qualidadeInicial(VARS, 0).id, '4');
  assert.equal(T.qualidadeInicial(VARS, 30000).id, '4');
  assert.equal(T.qualidadeInicial(VARS, 9000).id, '3');
  assert.equal(T.qualidadeInicial(VARS, 4000).id, '2');
  assert.equal(T.qualidadeInicial(VARS, 500).id, '1'); // nada aguenta: fica com a mais leve
  assert.equal(T.qualidadeInicial([{ id: 'x', nivel: 0 }], 500).id, 'x');
});

test('descer qualidade: próxima abaixo; na última, não há para onde descer', () => {
  assert.equal(T.qualidadeAbaixo(VARS, '4').id, '3');
  assert.equal(T.qualidadeAbaixo(VARS, '1'), null);
  assert.equal(T.qualidadeAbaixo(VARS, 'nao-existe'), null);
});

test('travou demais: 3 travadas em 30 s pedem para descer; travadas antigas não contam', () => {
  assert.equal(T.travouDemais([1000, 2000], 5000), false);
  assert.equal(T.travouDemais([1000, 2000, 3000], 5000), true);
  assert.equal(T.travouDemais([1000, 2000, 40000], 45000), false);
});

test('rótulo do botão Qualidade', () => {
  assert.equal(T.rotuloQualidade(true, VARS[1]), 'Automática · FHD');
  assert.equal(T.rotuloQualidade(false, VARS[2]), 'HD');
  assert.equal(T.rotuloQualidade(true, { qualidade: '' }), 'Automática');
});

/* ---------- #102 recuperar sozinho antes de mostrar erro ---------- */
test('recuperar o HLS: erro no meio tenta de novo até 2 vezes; canal que nem abriu avisa logo', () => {
  assert.equal(T.recuperacaoHls('networkError', 'fragLoadError', 0), 'rede');
  assert.equal(T.recuperacaoHls('mediaError', 'bufferStalledError', 1), 'midia');
  assert.equal(T.recuperacaoHls('networkError', 'fragLoadError', 2), null);
  assert.equal(T.recuperacaoHls('networkError', 'manifestLoadError', 0), null);
  assert.equal(T.recuperacaoHls('otherError', 'x', 0), null);
});

test('travada longa: uma única parada de 8 s já conta como travamento (#141)', () => {
  assert.equal(T.TRAVADA_LONGA_MS, 8000);
});

// ---- Programação por dia (#173) ----
test('abas de data: rótulo "dd/mm/aa Dia da semana", só dias com programa, até 7 dias para trás e sempre hoje', () => {
  const T = require('../../app/js/tvaovivo.js');
  const agora = new Date(2026, 11, 12, 12, 0).getTime(); // sábado
  const dia = (d, h) => new Date(2026, 11, d, h, 0).getTime();
  const lista = [
    { inicio: dia(2, 10), fim: dia(2, 11), titulo: 'velho demais' },
    { inicio: dia(10, 20), fim: dia(10, 21), titulo: 'quinta' },
    { inicio: dia(12, 11), fim: dia(12, 13), titulo: 'agora' },
    { inicio: dia(13, 9), fim: dia(13, 10), titulo: 'amanhã' }
  ];
  const dias = T.diasDaProgramacao(lista, agora);
  assert.deepEqual(dias.map((d) => d.rotulo), ['10/12/26 Quinta', '12/12/26 Sábado', '13/12/26 Domingo']);
  assert.equal(dias.filter((d) => d.hoje).length, 1);
  assert.equal(T.programasDoDia(lista, T.chaveDoDia(agora)).map((p) => p.titulo).join(), 'agora');
  assert.equal(T.rotuloDoDia(agora), '12/12/26 Sábado');
});

// ---- Controle de data com setas (#346) ----
test('#346 controle de data: "Hoje 29/12/2026", Ontem/Amanhã com a data e o dia da semana nos outros dias', () => {
  const T = require('../../app/js/tvaovivo.js');
  const agora = new Date(2026, 11, 29, 12, 0).getTime(); // terça
  assert.equal(T.rotuloDoControle('2026-12-29', agora), 'Hoje 29/12/2026');
  assert.equal(T.rotuloDoControle('2026-12-28', agora), 'Ontem 28/12/2026');
  assert.equal(T.rotuloDoControle('2026-12-30', agora), 'Amanhã 30/12/2026');
  assert.equal(T.rotuloDoControle('2026-12-25', agora), 'Sexta 25/12/2026');
});

test('#346 botões laterais do controle de data: Ontem/Hoje/Amanhã ou só dd/mm', () => {
  const T = require('../../app/js/tvaovivo.js');
  const agora = new Date(2026, 11, 29, 12, 0).getTime();
  assert.equal(T.rotuloLateral('2026-12-28', agora), 'Ontem');
  assert.equal(T.rotuloLateral('2026-12-29', agora), 'Hoje');
  assert.equal(T.rotuloLateral('2026-12-30', agora), 'Amanhã');
  assert.equal(T.rotuloLateral('2026-12-27', agora), '27/12');
  assert.equal(T.rotuloLateral('2027-01-02', agora), '02/01');
});

test('#346 dia vizinho: anda de um em um pelos dias da programação e para nas pontas', () => {
  const T = require('../../app/js/tvaovivo.js');
  const dias = [{ chave: '2026-12-28' }, { chave: '2026-12-29' }, { chave: '2026-12-30' }];
  assert.equal(T.diaVizinho(dias, '2026-12-29', 1), '2026-12-30');
  assert.equal(T.diaVizinho(dias, '2026-12-29', -1), '2026-12-28');
  assert.equal(T.diaVizinho(dias, '2026-12-30', 1), '2026-12-30');
  assert.equal(T.diaVizinho(dias, '2026-12-28', -1), '2026-12-28');
  assert.equal(T.diaVizinho(dias, 'xx', 1), 'xx');
});

test('linha do canal: "12:00 às 13:00 - Nome do programa"', () => {
  const T = require('../../app/js/tvaovivo.js');
  const i = new Date(2026, 11, 12, 12, 0).getTime();
  assert.equal(T.linhaDoPrograma({ inicio: i, fim: i + 3600000, titulo: 'Jornal' }), '12:00 às 13:00 - Jornal');
});

// ---- #190 conferência com nomes reais de provedor: variações que ainda separavam o mesmo canal ----
test('#190 letras pequenas em cima (ᴴᴰ, ᶠᴴᴰ, ˢᴰ) também são qualidade, e o canal agrupa', () => {
  assert.deepEqual(T.qualidadeDoNome('Canal ᴴᴰ'), { base: 'Canal', qualidade: 'HD', nivel: 2 });
  assert.deepEqual(T.qualidadeDoNome('Canal ᶠᴴᴰ'), { base: 'Canal', qualidade: 'FHD', nivel: 3 });
  assert.deepEqual(T.qualidadeDoNome('Canal ˢᴰ'), { base: 'Canal', qualidade: 'SD', nivel: 1 });
});

test('#190 etiqueta de codec (H.265, HEVC) não cria um canal à parte', () => {
  const g = T.agruparCanais([
    { id: '1', n: 'Canal Esporte HD', c: 'a' }, { id: '2', n: 'Canal Esporte FHD H265', c: 'a' }, { id: '3', n: 'Canal Esporte HEVC SD', c: 'a' }
  ]);
  assert.equal(g.canais.length, 1);
  assert.equal(g.canais[0].n, 'Canal Esporte');
  assert.deepEqual(g.canais[0].variantes.map((v) => v.qualidade), ['FHD', 'HD', 'SD']);
});

test('#190 separador solto no meio não sobra no nome: "Canal | HD | BR" → "Canal | BR"', () => {
  assert.equal(T.qualidadeDoNome('Canal | HD | BR').base, 'Canal | BR');
});

test('#190 Canal HD, Canal FHD [BR] e Canal [BR] SD: o prefixo e o sufixo do país ficam iguais e viram um canal só com 2 versões', () => {
  const g = T.agruparCanais([{ id: '1', n: 'Canal HD [BR]' }, { id: '2', n: 'Canal FHD [BR]' }, { id: '3', n: 'Outro Canal HD' }]);
  assert.equal(g.canais.length, 2);
  assert.equal(g.canais[0].variantes.length, 2);
  assert.equal(g.canais[0].n, 'Canal [BR]');
});

test('Dado muitos canais, quando pede uma amostra, então devolve só a quantidade pedida, espalhada do começo ao fim', () => {
  const TV = require('../../app/js/tvaovivo.js');
  const canais = Array.from({ length: 100 }, (_, i) => ({ id: String(i + 1), n: 'C' + i }));
  const a = TV.amostraDeCanais(canais, 20);
  assert.equal(a.length, 20);
  assert.equal(a[0].id, '1');
  assert.ok(Number(a[19].id) > 90);
  assert.equal(TV.amostraDeCanais(canais.slice(0, 5), 20).length, 5);
});

// ---- Guardado do programa de agora (#348) ----
test('#348 programa de agora guardado vale até acabar; canal sem programa vale 30 min; futuro/estranho não vale', () => {
  const T = require('../../app/js/tvaovivo.js');
  const t = 1000000000000, min = 60000;
  const prog = { titulo: 'Jornal', inicio: t - 10 * min, fim: t + 20 * min };
  assert.equal(T.agoraGuardadoVale({ p: prog, em: t - 5 * min }, t), true);
  assert.equal(T.agoraGuardadoVale({ p: prog, em: t - 5 * min }, t + 21 * min), false); // o programa acabou
  assert.equal(T.agoraGuardadoVale({ p: null, em: t - 29 * min }, t), true);
  assert.equal(T.agoraGuardadoVale({ p: null, em: t - 31 * min }, t), false);
  assert.equal(T.agoraGuardadoVale({ p: prog, em: t + 5 * min }, t), false); // relógio mudou: não confia
  assert.equal(T.agoraGuardadoVale(null, t), false);
});

test('#348 podar o guardado: tira o vencido e mantém só os mais novos até o limite', () => {
  const T = require('../../app/js/tvaovivo.js');
  const t = 1000000000000, min = 60000, p = (fim) => ({ titulo: 'x', inicio: t - min, fim });
  const g = { a: { p: p(t + min), em: t - 3 * min }, b: { p: p(t + min), em: t - 1 * min }, c: { p: p(t - 1), em: t - 2 * min }, d: { p: p(t + min), em: t - 2 * min } };
  assert.deepEqual(Object.keys(T.podarGuardado(g, t, 10)).sort(), ['a', 'b', 'd']);
  assert.deepEqual(Object.keys(T.podarGuardado(g, t, 2)).sort(), ['b', 'd']);
});

// ---- Programas que já passaram: quem grava e por quantos dias (#393, #394) ----
test('#393 selo e frase: canal que grava mostra os dias; canal que não grava avisa', () => {
  assert.equal(T.seloDeGravacao({ arq: 7 }), '⏪ 7d');
  assert.equal(T.seloDeGravacao({ arq: 0 }), '');
  assert.equal(T.seloDeGravacao({}), '');
  assert.equal(T.fraseDeGravacao({ arq: 7 }), 'Você pode assistir programas dos últimos 7 dias.');
  assert.equal(T.fraseDeGravacao({ arq: 1 }), 'Você pode assistir programas dos últimos 1 dia.');
  assert.equal(T.fraseDeGravacao({ arq: 0 }), 'Este canal não guarda programas que já passaram.');
});

test('#394 programa passado: dentro do limite toca; mais antigo que o limite avisa; canal sem gravação avisa', () => {
  const dia = 86400000, ag = 100 * dia;
  const ontem = { inicio: ag - dia, fim: ag - dia + 1800000 };
  const cincoDias = { inicio: ag - 5 * dia, fim: ag - 5 * dia + 1800000 };
  assert.equal(T.acaoDoPrograma(ontem, ag, true, 3), 'gravado');
  assert.equal(T.acaoDoPrograma(cincoDias, ag, true, 3), 'fora-do-limite');
  assert.equal(T.acaoDoPrograma(cincoDias, ag, false, 0), 'sem-gravacao');
  assert.equal(T.acaoDoPrograma(Object.assign({ gravado: true }, cincoDias), ag, true, 3), 'gravado'); // o provedor diz que tem
  assert.equal(T.etiquetaDoPrograma(ontem, ag, false, { arq: 3 }), '▶ Assistir gravado');
  assert.equal(T.etiquetaDoPrograma(cincoDias, ag, false, { arq: 3 }), 'Fora do limite (3 dias)');
  assert.equal(T.etiquetaDoPrograma(ontem, ag, false, { arq: 0 }), 'Sem gravação');
  assert.equal(T.etiquetaDoPrograma({ inicio: ag + 1000, fim: ag + 2000 }, ag, true, { arq: 0 }), '⏰ Lembrete marcado');
});

test('#394 canais agrupados: grava pela melhor versão que realmente guarda e vale o maior prazo', () => {
  const g = T.agruparCanais([
    canal(1, 'Globo FHD', 5, { arq: 0 }), canal(2, 'Globo HD', 5, { arq: 7 }), canal(3, 'Globo SD', 5, { arq: 3 })
  ]).canais[0];
  assert.equal(g.id, '1');
  assert.equal(g.arq, 7);
  assert.equal(g.idGravacao, '2');
  const sem = T.agruparCanais([canal(1, 'SBT HD', 5), canal(2, 'SBT SD', 5)]).canais[0];
  assert.equal(sem.arq, 0);
  assert.equal(sem.idGravacao, '1');
});
