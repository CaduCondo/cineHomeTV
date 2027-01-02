// Testes (escritos ANTES do código — TDD) das regras de negócio: ver docs/REGRAS_DE_NEGOCIO.md
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/rules.js');

const D = (s) => new Date(s + 'T12:00:00Z'); // data fixa para os testes

// ---------- planos ----------
test('existem os 7 planos com a duração certa', () => {
  const ids = Object.keys(R.PLANOS);
  assert.deepEqual(ids, ['gratis', 'degustacao', 'mensal', 'trimestral', 'semestral', 'anual', '2anos']);
  assert.equal(R.PLANOS.mensal.meses, 1);
  assert.equal(R.PLANOS.trimestral.meses, 3);
  assert.equal(R.PLANOS.semestral.meses, 6);
  assert.equal(R.PLANOS.anual.meses, 12);
  assert.equal(R.PLANOS['2anos'].meses, 24);
  assert.equal(R.PLANOS['3anos'], undefined); // plano de 3 anos foi retirado
  assert.equal(R.PLANOS.degustacao.horas, 2);
  assert.equal(R.PLANOS.gratis.permanente, true);
});

test('usuário comum não vê Grátis nem Degustação; administrador vê todos', () => {
  assert.deepEqual(R.planosDisponiveis('cliente').map((p) => p.id), ['mensal', 'trimestral', 'semestral', 'anual', '2anos']);
  assert.equal(R.planosDisponiveis('admin').length, 7);
});

// ---------- datas ----------
test('adicionarMeses respeita o fim do mês', () => {
  assert.equal(R.adicionarMeses(D('2026-01-31'), 1).toISOString().slice(0, 10), '2026-02-28');
  assert.equal(R.adicionarMeses(D('2026-11-27'), 12).toISOString().slice(0, 10), '2027-11-27');
});

// ---------- períodos e empilhamento ----------
test('sem plano ativo, o novo plano começa agora', () => {
  const p = R.novoPeriodo([], 'mensal', 2, D('2026-11-27'));
  assert.equal(p.inicio.toISOString().slice(0, 10), '2026-11-27');
  assert.equal(p.fim.toISOString().slice(0, 10), '2026-12-27');
  assert.equal(p.telas, 2);
});

test('faltam 2 meses e contrata 1 ano: começa no fim do atual e dura 1 ano (total 1 ano e 2 meses)', () => {
  const atual = [{ plano: 'mensal', telas: 3, inicio: D('2026-10-27'), fim: D('2027-01-27') }];
  const p = R.novoPeriodo(atual, 'anual', 1, D('2026-11-27'));
  // o atual vale o dia 27/01 inteiro; o novo começa à 00:00 de Brasília de 28/01 (issue #472)
  assert.equal(p.inicio.toISOString().slice(0, 10), '2027-01-28');
  assert.equal(p.fim.toISOString().slice(0, 10), '2028-01-28');
});

test('plano vencido não empilha: o novo começa agora', () => {
  const velho = [{ plano: 'mensal', telas: 1, inicio: D('2026-01-01'), fim: D('2026-02-01') }];
  assert.equal(R.novoPeriodo(velho, 'mensal', 1, D('2026-11-27')).inicio.toISOString().slice(0, 10), '2026-11-27');
});

test('as telas do plano novo só valem quando ele começa', () => {
  const atual = { plano: 'mensal', telas: 3, inicio: D('2026-11-01'), fim: D('2027-01-27') };
  const novo = R.novoPeriodo([atual], 'anual', 1, D('2026-11-27'));
  const lista = [atual, novo];
  assert.equal(R.telasPermitidas(lista, 'cliente', D('2026-12-01')), 3);
  assert.equal(R.telasPermitidas(lista, 'cliente', D('2027-02-01')), 1);
});

test('administrador não tem limite de telas', () => {
  assert.equal(R.telasPermitidas([], 'admin', D('2026-11-27')), Infinity);
});

test('sem plano ativo, o usuário comum tem 0 telas (plano vencido)', () => {
  assert.equal(R.telasPermitidas([], 'cliente', D('2026-11-27')), 0);
  assert.equal(R.planoAtivo([], D('2026-11-27')), null);
});

test('degustação dura 2 horas, tem 1 tela e ignora as telas pedidas', () => {
  const agora = new Date('2026-11-27T10:00:00Z');
  const p = R.novoPeriodo([], 'degustacao', 5, agora);
  assert.equal(p.telas, 1);
  assert.equal(p.fim.toISOString(), '2026-11-27T12:00:00.000Z');
});

test('grátis é para sempre', () => {
  const p = R.novoPeriodo([], 'gratis', 3, D('2026-11-27'));
  assert.equal(p.fim, null);
  assert.equal(R.planoAtivo([p], D('2099-01-01')).plano, 'gratis');
});

test('telas inválidas (0 ou 6) são recusadas', () => {
  assert.throws(() => R.novoPeriodo([], 'mensal', 0, D('2026-11-27')), /telas/i);
  assert.throws(() => R.novoPeriodo([], 'mensal', 6, D('2026-11-27')), /telas/i);
});

// ---------- credenciais ----------
test('senha sorteada pelo sistema sempre cumpre a regra da senha (6 a 10, maiúscula, minúscula, número, especial)', () => {
  for (let i = 0; i < 500; i++) {
    const x = R.gerarSenha();
    assert.equal(R.validarSenha(x).ok, true, 'senha gerada inválida: ' + x);
  }
});

test('usuário é o celular: exatamente 13 números (55 + DDD + número)', () => {
  assert.equal(R.validarUsuario('5511982069969').ok, true);
  assert.equal(R.validarUsuario('551198206996').ok, false);   // 12
  assert.equal(R.validarUsuario('55119820699690').ok, false); // 14
  assert.equal(R.validarUsuario('55119820699a9').ok, false);
  assert.equal(R.validarUsuario('11982069969').ok, false);    // sem o 55 (11 números): não vale mais
  assert.equal(R.validarUsuario('010101').ok, false);         // o usuário antigo do administrador não vale mais
  assert.equal(R.validarUsuario('').ok, false);
  assert.equal(R.validarUsuario(null).ok, false);
  assert.match(R.validarUsuario('123').erro, /13 números/);
  assert.equal(R.validarUsuarioManual('5511982069969').ok, true); // nome antigo continua funcionando
});

test('regra da senha: cada exigência é conferida sozinha', () => {
  assert.equal(R.validarSenha('Abc@12').ok, true);        // 6 = mínimo
  assert.equal(R.validarSenha('Abcdef@123').ok, true);    // 10 = máximo
  assert.deepEqual(R.validarSenha('Ab@12').faltando, ['tamanho']);           // 5
  assert.deepEqual(R.validarSenha('Abcdef@1234').faltando, ['tamanho']);     // 11
  assert.deepEqual(R.validarSenha('abc@123').faltando, ['maiuscula']);
  assert.deepEqual(R.validarSenha('ABC@123').faltando, ['minuscula']);
  assert.deepEqual(R.validarSenha('Abc@abc').faltando, ['numero']);
  assert.deepEqual(R.validarSenha('Abc1234').faltando, ['especial']);
  assert.deepEqual(R.validarSenha('123456').faltando.sort(), ['especial', 'maiuscula', 'minuscula']); // a senha antiga de 6 números não vale
  assert.equal(R.validarSenha('').ok, false);
  assert.equal(R.validarSenha(undefined).ok, false);
  assert.equal(R.validarSenha('Abc @12').ok, true);       // espaço conta como caractere especial
  assert.match(R.validarSenha('x').erro, /6 a 10 caracteres/);
});

// ---------- telas online ----------
test('aparelho novo entra se há vaga; sem vaga é recusado', () => {
  const agora = 1_000_000;
  const online = [{ id: 'a', ultimoSinal: agora - 10_000 }];
  assert.equal(R.podeEntrar(online, 'b', 1, agora).ok, false);
  assert.equal(R.podeEntrar(online, 'b', 2, agora).ok, true);
});

test('o mesmo aparelho pode voltar a entrar mesmo com o limite cheio', () => {
  const agora = 1_000_000;
  assert.equal(R.podeEntrar([{ id: 'a', ultimoSinal: agora - 10_000 }], 'a', 1, agora).ok, true);
});

test('aparelho sem sinal há mais de 5 minutos deixa de contar como online', () => {
  const agora = 1_000_000;
  const online = [{ id: 'a', ultimoSinal: agora - 301_000 }];
  assert.equal(R.podeEntrar(online, 'b', 1, agora).ok, true);
});

test('administrador entra sempre; limite 0 (plano vencido) nunca', () => {
  const agora = 1;
  assert.equal(R.podeEntrar([{ id: 'a', ultimoSinal: agora }, { id: 'b', ultimoSinal: agora }], 'c', Infinity, agora).ok, true);
  assert.equal(R.podeEntrar([], 'a', 0, agora).ok, false);
});

// ---------- bloqueio por tentativas ----------
test('bloqueia depois de 5 falhas e libera depois do tempo', () => {
  const b = new R.BloqueioTentativas();
  const t0 = 1_000_000;
  for (let i = 0; i < 4; i++) b.registrarFalha('u1', t0);
  assert.equal(b.estado('u1', t0).bloqueado, false);
  b.registrarFalha('u1', t0);
  assert.equal(b.estado('u1', t0 + 1000).bloqueado, true);
  assert.equal(b.estado('u1', t0 + 5 * 60_000 + 1).bloqueado, false);
});

test('o bloqueio cresce a cada nova rodada de falhas e o sucesso zera', () => {
  const b = new R.BloqueioTentativas();
  let t = 1_000_000;
  for (let i = 0; i < 5; i++) b.registrarFalha('u', t);
  t += 5 * 60_000 + 1;
  for (let i = 0; i < 5; i++) b.registrarFalha('u', t);
  assert.ok(b.estado('u', t + 1).restanteMs > 5 * 60_000);
  b.registrarSucesso('u');
  assert.equal(b.estado('u', t + 1).bloqueado, false);
});

test('o estado do bloqueio pode ser salvo e restaurado', () => {
  const b = new R.BloqueioTentativas();
  for (let i = 0; i < 5; i++) b.registrarFalha('u', 1000);
  const b2 = R.BloqueioTentativas.restaurar(JSON.parse(JSON.stringify(b.salvar())));
  assert.equal(b2.estado('u', 2000).bloqueado, true);
});

// ---------- mensagens ----------
test('qualquer erro de login mostra a mesma mensagem (não revela qual errou)', () => {
  const m = R.MENSAGENS;
  assert.equal(R.mensagemDeErro('usuario_inexistente'), m.credenciais);
  assert.equal(R.mensagemDeErro('senha_errada'), m.credenciais);
  assert.equal(m.credenciais, 'Usuário ou senha incorretos.');
});

test('as demais mensagens são claras', () => {
  assert.match(R.mensagemDeErro('bloqueado'), /Muitas tentativas/);
  assert.match(R.mensagemDeErro('plano_vencido'), /plano venceu/i);
  assert.match(R.mensagemDeErro('sem_rede'), /conectar/i);
  assert.match(R.mensagemDeErro('limite_telas', { telas: 2 }), /2 tela\(s\)/);
  assert.equal(R.mensagemDeErro('qualquer_coisa_nova'), R.MENSAGENS.generico);
});

// ---------- WhatsApp ----------
test('mensagem de degustação fala das 2 horas e inclui usuário e senha', () => {
  const t = R.textoBoasVindas({ app: 'CineHomeTV', plano: 'degustacao', usuario: '5511982069969', senha: 'Ab@12345' });
  assert.match(t, /Bem Vindo\(a\) a CineHomeTV/);
  assert.match(t, /2 horas/);
  assert.match(t, /Usuário: 5511982069969/);
  assert.match(t, /Senha: Ab@12345/);
});

test('mensagem de plano pago informa plano, telas e validade', () => {
  const t = R.textoBoasVindas({ app: 'CineHomeTV', plano: 'anual', telas: 2, ate: D('2027-11-27'), usuario: '5511999998888', senha: 'Ab@12345' });
  assert.match(t, /Plano Anual/);
  assert.match(t, /2 tela/);
  assert.match(t, /27\/11\/2027/);
});

test('link do WhatsApp usa o próprio usuário (celular com 55, 13 números)', () => {
  assert.match(R.linkWhatsApp('5511999998888', 'oi'), /^https:\/\/wa\.me\/5511999998888\?text=oi$/);
  assert.match(R.linkWhatsApp('123456', 'olá mundo'), /^https:\/\/wa\.me\/\?text=ol%C3%A1%20mundo$/);
});

// ---------- player: classificar erros e trocar de canal (issue #2) ----------
test('erro do vídeo HTML5: formato, rede e decodificação', () => {
  assert.equal(R.classificarErroDeMidia({ tipo: 'html5', codigo: 4 }), 'formato_nao_suportado');
  assert.equal(R.classificarErroDeMidia({ tipo: 'html5', codigo: 2 }), 'rede_falhou');
  assert.equal(R.classificarErroDeMidia({ tipo: 'html5', codigo: 3 }), 'decodificacao');
  assert.equal(R.classificarErroDeMidia({ tipo: 'html5', codigo: 1 }), 'abortado');
});

test('erro de canal HLS: playlist que não existe é canal fora do ar; falha de rede é rede', () => {
  assert.equal(R.classificarErroDeMidia({ tipo: 'hls', hlsTipo: 'networkError', status: 404 }), 'canal_fora_do_ar');
  assert.equal(R.classificarErroDeMidia({ tipo: 'hls', hlsTipo: 'networkError', status: 403 }), 'canal_fora_do_ar');
  assert.equal(R.classificarErroDeMidia({ tipo: 'hls', hlsTipo: 'networkError', status: 0 }), 'rede_falhou');
  assert.equal(R.classificarErroDeMidia({ tipo: 'hls', hlsTipo: 'mediaError' }), 'decodificacao');
  assert.equal(R.classificarErroDeMidia({ tipo: 'hls', hlsTipo: 'otherError' }), 'generico');
});

test('mensagens do player são claras e dizem o que fazer', () => {
  assert.match(R.mensagemDeErro('formato_nao_suportado'), /formato/i);
  assert.match(R.mensagemDeErro('rede_falhou'), /conexão|internet/i);
  assert.match(R.mensagemDeErro('canal_fora_do_ar'), /fora do ar/i);
  assert.match(R.mensagemDeErro('decodificacao'), /reproduzir/i);
});

test('próximo/anterior canal dá a volta nas pontas e ignora id desconhecido', () => {
  const lista = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.equal(R.canalVizinho(lista, 'a', 1).id, 'b');
  assert.equal(R.canalVizinho(lista, 'c', 1).id, 'a');
  assert.equal(R.canalVizinho(lista, 'a', -1).id, 'c');
  assert.equal(R.canalVizinho(lista, 'zzz', 1), null);
  assert.equal(R.canalVizinho([], 'a', 1), null);
});

test('só retoma o vídeo se já passou de 2 segundos e não está nos últimos 10', () => {
  assert.equal(R.posicaoParaRetomar({ pos: 1, dur: 100 }), 0);
  assert.equal(R.posicaoParaRetomar({ pos: 50, dur: 100 }), 50);
  assert.equal(R.posicaoParaRetomar({ pos: 95, dur: 100 }), 0);
  assert.equal(R.posicaoParaRetomar(null), 0);
});

// ---------- responsividade (issue #43) ----------
test('regime de tela: TV/computador, tablet e celular', () => {
  assert.equal(R.regimeDeTela(1280, 720), 'tv');
  assert.equal(R.regimeDeTela(1920, 1080), 'tv');
  assert.equal(R.regimeDeTela(3840, 2160), 'tv');
  assert.equal(R.regimeDeTela(1024, 768), 'tv');
  assert.equal(R.regimeDeTela(1400, 490), 'tv');      // janela baixa (DevTools aberto) continua TV (#378)
  assert.equal(R.regimeDeTela(960, 540), 'tablet');   // TV Full HD com tela "dobrada" (960 px de CSS)
  assert.equal(R.regimeDeTela(768, 1024), 'tablet');
  assert.equal(R.regimeDeTela(844, 390), 'tablet');   // celular deitado
  assert.equal(R.regimeDeTela(600, 900), 'tablet');
  assert.equal(R.regimeDeTela(599, 900), 'phone');
  assert.equal(R.regimeDeTela(390, 844), 'phone');
  assert.equal(R.regimeDeTela(360, 740), 'phone');
});

test('fator de ampliação da TV: 1280 px = 1x, 4K = 3x, com teto', () => {
  assert.equal(R.fatorDeZoom(1280), 1);
  assert.equal(R.fatorDeZoom(1920), 1.5);
  assert.equal(R.fatorDeZoom(3840), 3);
  assert.equal(R.fatorDeZoom(7680), 3);
});

test('itens por página do carrossel mudam com o regime', () => {
  assert.equal(R.itensPorPagina(6, 'tv'), 6);
  assert.equal(R.itensPorPagina(6, 'tablet'), 4);
  assert.equal(R.itensPorPagina(6, 'phone'), 2);
  assert.equal(R.itensPorPagina(4, 'phone'), 2);
  assert.equal(R.itensPorPagina(1, 'phone'), 1);
  assert.equal(R.itensPorPagina({ tv: 5, tablet: 3, phone: 1 }, 'phone'), 1);
  assert.equal(R.itensPorPagina({ tv: 5, tablet: 3 }, 'phone'), 5);
});

// ---------- versão do sistema e minhas informações (issue #61) ----------
test('comparar versões: 0.5.0 < 0.10.0 e 1.0.0 > 0.9.9', () => {
  assert.equal(R.compararVersoes('0.4.0', '0.5.0'), -1);
  assert.equal(R.compararVersoes('0.5.0', '0.5.0'), 0);
  assert.equal(R.compararVersoes('0.10.0', '0.9.0'), 1);
  assert.equal(R.compararVersoes('1.0.0', '0.9.9'), 1);
  assert.equal(R.compararVersoes('1.2', '1.2.0'), 0);
});

test('resumo do usuário: ativação, expiração, plano atual e próximos planos', () => {
  const p1 = { plano: 'mensal', telas: 3, inicio: D('2026-11-01'), fim: D('2026-12-01') };
  const p2 = R.novoPeriodo([p1], 'anual', 1, D('2026-11-20'));
  const r = R.resumoDoUsuario([p2, p1], 'cliente', D('2026-11-20'));
  assert.equal(r.ativacao.toISOString().slice(0, 10), '2026-11-01');
  assert.equal(r.expiracao.toISOString().slice(0, 10), '2027-12-02'); // o segundo plano começa no fim do dia do vencimento do primeiro (#472)
  assert.equal(r.planoAtual.plano, 'mensal');
  assert.equal(r.proximos.length, 1);
  assert.equal(r.proximos[0].plano, 'anual');
  assert.equal(r.semVencimento, false);
});

test('resumo do usuário: Grátis não tem vencimento; sem plano não tem datas', () => {
  const g = R.resumoDoUsuario([{ plano: 'gratis', telas: 1, inicio: D('2026-11-01'), fim: null }], 'admin', D('2026-11-27'));
  assert.equal(g.semVencimento, true);
  assert.equal(g.expiracao, null);
  const v = R.resumoDoUsuario([], 'cliente', D('2026-11-27'));
  assert.equal(v.planoAtual, null);
  assert.equal(v.ativacao, null);
});

test('limparTelefone: aceita telefone colado com máscara, +55 e espaços e devolve 13 números', () => {
  assert.equal(R.limparTelefone('(11) 99999-8888'), '5511999998888'); // sem o 55: o app coloca
  assert.equal(R.limparTelefone('+55 11 99999-8888'), '5511999998888');
  assert.equal(R.limparTelefone('abc'), '');
  assert.equal(R.limparTelefone('55119999988889999'), '5511999998888'); // corta no 13º número
});

test('dataHoraBR: mostra data e hora (Degustação dura 2 horas)', () => {
  assert.match(R.dataHoraBR(new Date(2026, 10, 29, 9, 5)), /^29\/11\/2026 às 09:05$/);
});

/* ---------- Detalhe: Assistir trailer (issue #65) — escritos ANTES do código ---------- */
test('trailer: aceita o código do YouTube ou um link do YouTube', () => {
  assert.equal(R.idDoTrailer('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(R.idDoTrailer(' https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10 '), 'dQw4w9WgXcQ');
  assert.equal(R.idDoTrailer('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(R.idDoTrailer('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
});

test('trailer: sem trailer (vazio, lixo ou outro site) → sem botão', () => {
  assert.equal(R.idDoTrailer(''), '');
  assert.equal(R.idDoTrailer(null), '');
  assert.equal(R.idDoTrailer('abc'), '');
  assert.equal(R.idDoTrailer('https://exemplo.com/watch?v=dQw4w9WgXcQ'), '');
  assert.equal(R.idDoTrailer('"><script>'), '');
});

/* ---------- Player: Próximo episódio e contagem automática (issue #62) — escritos ANTES do código ---------- */
const temporadas = { '2': [{ id: 'b1', num: 1 }, { id: 'b2', num: 2 }], '1': [{ id: 'a2', num: 2 }, { id: 'a1', num: 1 }], '10': [{ id: 'z1', num: 1 }] };

test('próximo episódio: o seguinte da mesma temporada (mesmo se a lista vier fora de ordem)', () => {
  const p = R.proximoEpisodio(temporadas, '1', 'a1');
  assert.equal(p.temporada, '1');
  assert.equal(p.ep.id, 'a2');
});

test('próximo episódio: no último da temporada passa para a próxima (2 vem antes de 10)', () => {
  assert.deepEqual([R.proximoEpisodio(temporadas, '1', 'a2').ep.id, R.proximoEpisodio(temporadas, '2', 'b2').ep.id], ['b1', 'z1']);
});

test('próximo episódio: no último episódio da série não há próximo', () => {
  assert.equal(R.proximoEpisodio(temporadas, '10', 'z1'), null);
  assert.equal(R.proximoEpisodio(temporadas, '1', 'nao-existe'), null);
  assert.equal(R.proximoEpisodio(null, '1', 'a1'), null);
});

test('contagem: padrão de 30 s', () => {
  assert.equal(R.CONTAGEM_PROXIMO_S, 30);
});

test('contagem: aparece só quando faltam 30 s ou menos, com os segundos que faltam', () => {
  assert.equal(R.segundosDaContagem(100, 1200, 30), null);
  assert.equal(R.segundosDaContagem(1169, 1200, 30), null);
  assert.equal(R.segundosDaContagem(1170, 1200, 30), 30);
  assert.equal(R.segundosDaContagem(1189.2, 1200, 30), 11);
  assert.equal(R.segundosDaContagem(1200, 1200, 30), 0);
});

test('contagem: episódio curto usa no máximo um terço da duração (não aparece logo no começo)', () => {
  assert.equal(R.segundosDaContagem(5, 30, 30), null);
  assert.equal(R.segundosDaContagem(21, 30, 30), 9);
});

test('contagem: sem duração (ainda carregando) não aparece', () => {
  assert.equal(R.segundosDaContagem(0, 0, 30), null);
  assert.equal(R.segundosDaContagem(10, NaN, 30), null);
});

/* ---------- Teclado na tela (issue #64) — escritos ANTES do código ---------- */
test('teclado: três modos (letras, números/símbolos, acentos) com letras de a a z e ç', () => {
  const letras = R.TECLADO.abc.flat();
  'abcdefghijklmnopqrstuvwxyzç'.split('').forEach((l) => assert.ok(letras.includes(l), 'falta ' + l));
  const num = R.TECLADO.num.flat();
  '0123456789'.split('').forEach((n) => assert.ok(num.includes(n), 'falta ' + n));
  const ac = R.TECLADO.acentos.flat();
  ['á', 'à', 'â', 'ã', 'é', 'ê', 'í', 'ó', 'ô', 'õ', 'ú', 'ç'].forEach((a) => assert.ok(ac.includes(a), 'falta ' + a));
});

test('teclado: digitar "ação" letra por letra (com acento e cedilha)', () => {
  let t = '';
  ['a', 'ç', 'ã', 'o'].forEach((k) => { t = R.aplicarTecla(t, k, false); });
  assert.equal(t, 'ação');
});

test('teclado: maiúsculas, Espaço, Apagar e Limpar', () => {
  assert.equal(R.aplicarTecla('', 'a', true), 'A');
  assert.equal(R.aplicarTecla('', 'ç', true), 'Ç');
  assert.equal(R.aplicarTecla('casa', 'espaco', false), 'casa ');
  assert.equal(R.aplicarTecla('ação', 'apagar', false), 'açã');
  assert.equal(R.aplicarTecla('', 'apagar', false), '');
  assert.equal(R.aplicarTecla('ação', 'limpar', false), '');
});

/* ---------- Telas ao mesmo tempo: o NOVO entra e o MAIS ANTIGO é derrubado ---------- */
const agoraT = 1000000;
const ap = (id, entrouEm, extra) => Object.assign({ id, entrouEm, ultimoSinal: agoraT - 1000 }, extra || {});

test('telas: plano de 1 tela com um aparelho online, o novo entra e o antigo é derrubado', () => {
  const d = R.decidirEntrada([ap('a', 100)], 'b', 1, agoraT);
  assert.deepEqual(d, { ok: true, derrubar: ['a'] });
});

test('telas: com vaga sobrando ninguém é derrubado', () => {
  assert.deepEqual(R.decidirEntrada([ap('a', 100)], 'b', 2, agoraT), { ok: true, derrubar: [] });
  assert.deepEqual(R.decidirEntrada([], 'a', 1, agoraT), { ok: true, derrubar: [] });
});

test('telas: derruba sempre o que entrou primeiro (e só o necessário)', () => {
  const d = R.decidirEntrada([ap('novo', 300), ap('velho', 100), ap('meio', 200)], 'x', 3, agoraT);
  assert.deepEqual(d, { ok: true, derrubar: ['velho'] });
});

test('telas: o mesmo aparelho entrando de novo não conta duas vezes nem se derruba', () => {
  assert.deepEqual(R.decidirEntrada([ap('a', 100)], 'a', 1, agoraT), { ok: true, derrubar: [] });
  // aparelho que tinha sido derrubado e volta: entra de novo, sem derrubar ninguém sozinho
  assert.deepEqual(R.decidirEntrada([ap('a', 100, { derrubado: true })], 'a', 1, agoraT), { ok: true, derrubar: [] });
});

test('telas: aparelho sem sinal há mais de 5 minutos ou já derrubado não ocupa vaga', () => {
  const parado = ap('p', 100, { ultimoSinal: agoraT - R.JANELA_ONLINE_MS - 1 });
  assert.deepEqual(R.decidirEntrada([parado, ap('d', 50, { derrubado: true })], 'b', 1, agoraT), { ok: true, derrubar: [] });
});

test('telas: administrador não tem limite e plano vencido não entra', () => {
  assert.deepEqual(R.decidirEntrada([ap('a', 1), ap('b', 2)], 'c', Infinity, agoraT), { ok: true, derrubar: [] });
  assert.deepEqual(R.decidirEntrada([], 'a', 0, agoraT), { ok: false, motivo: 'plano_vencido', derrubar: [] });
});

test('telas: a mensagem de aparelho derrubado é a combinada com o Cadu, palavra por palavra', () => {
  assert.equal(R.MENSAGENS.derrubado, 'Foi detectado que um sangue suga acessou o sistema e por isso fomos obrigados a te deslogar.');
  assert.equal(R.MENSAGENS.derrubadoAcao, 'Faça o login novamente e derrube ele !!!!!');
});
// Quando o teclado aparece (só na TV) agora é CLAssistir.ehTv, testado em regras-assistir.test.js (issue #119).

/* ---------- Player: atalho Episódios e Recarregar (issue #63) — escritos ANTES do código ---------- */
test('episódios: temporadas em ordem numérica e episódios em ordem de número', () => {
  assert.deepEqual(R.ordemDasTemporadas(temporadas), ['1', '2', '10']);
  assert.deepEqual(R.episodiosDaTemporada(temporadas, '1').map((e) => e.id), ['a1', 'a2']);
  assert.deepEqual(R.episodiosDaTemporada(temporadas, '99'), []);
  assert.deepEqual(R.episodiosDaTemporada(null, '1'), []);
});

test('recarregar: filme/episódio volta do mesmo ponto; ao vivo reabre ao vivo (sem posição)', () => {
  assert.equal(R.posicaoAoRecarregar('series', 750.4), 750.4);
  assert.equal(R.posicaoAoRecarregar('movie', 0), 0);
  assert.equal(R.posicaoAoRecarregar('live', 300), 0);
  assert.equal(R.posicaoAoRecarregar('movie', NaN), 0);
});

/* ---------- Perfis: nome único (pedido do Cadu, 09/dez/2026) ---------- */
const perfisEx = [{ id: 'p1', name: 'CaDu', color: 'brand' }, { id: 'p2', name: 'Ana', color: 'accent' }];

test('perfil: nome vazio é recusado', () => {
  assert.deepEqual(R.validarNomeDePerfil('', perfisEx), { ok: false, erro: 'Digite um nome para o perfil.' });
  assert.equal(R.validarNomeDePerfil('   ', perfisEx).ok, false);
});

test('perfil: nome igual a outro existente é recusado, sem diferenciar maiúsculas, acentos nem espaços nas pontas', () => {
  const erro = { ok: false, erro: 'Já existe um perfil com esse nome. Escolha outro.' };
  assert.deepEqual(R.validarNomeDePerfil('Ana', perfisEx), erro);
  assert.deepEqual(R.validarNomeDePerfil('  ana ', perfisEx), erro);
  assert.deepEqual(R.validarNomeDePerfil('cadu', perfisEx), erro);
  assert.deepEqual(R.validarNomeDePerfil('Ána', perfisEx), erro);
});

test('perfil: ao editar, o próprio nome pode ficar (só muda a cor) mas não pode virar o de outro', () => {
  assert.deepEqual(R.validarNomeDePerfil('Ana', perfisEx, 'p2'), { ok: true, nome: 'Ana' });
  assert.deepEqual(R.validarNomeDePerfil('ANA', perfisEx, 'p2'), { ok: true, nome: 'ANA' }, 'trocar maiúsculas do próprio nome vale');
  assert.equal(R.validarNomeDePerfil('CaDu', perfisEx, 'p2').ok, false);
});

test('perfil: nome novo diferente é aceito e volta sem espaços nas pontas', () => {
  assert.deepEqual(R.validarNomeDePerfil('  Pai ', perfisEx), { ok: true, nome: 'Pai' });
});

/* ---------- Cor e fotinho (avatar) do perfil ---------- */

test('perfil: há pelo menos 40 fotinhos, sem repetir id nem desenho, e 10 cores (as 4 antigas continuam)', () => {
  assert.ok(R.AVATARES.length >= 40);
  assert.equal(new Set(R.AVATARES.map((a) => a.id)).size, R.AVATARES.length);
  assert.equal(new Set(R.AVATARES.map((a) => a.emoji)).size, R.AVATARES.length);
  assert.equal(R.CORES_DE_PERFIL.length, 10);
  for (const antiga of ['brand', 'accent', 'danger', 'muted']) assert.ok(R.CORES_DE_PERFIL.some((c) => c.id === antiga));
});

test('perfil: emojiDoAvatar devolve o desenho; perfil antigo (sem avatar) ou id inventado volta vazio', () => {
  assert.equal(R.emojiDoAvatar('robo'), '🤖');
  assert.equal(R.emojiDoAvatar(undefined), '');
  assert.equal(R.emojiDoAvatar('nao-existe'), '');
});

test('perfil: escolhaDoPerfil mantém cor e avatar válidos e troca lixo por uma sugestão válida', () => {
  assert.deepEqual(R.escolhaDoPerfil('roxo', 'pizza', 0), { color: 'roxo', avatar: 'pizza' });
  const sug = R.escolhaDoPerfil('<script>', 'xx', 2);
  assert.ok(R.CORES_DE_PERFIL.some((c) => c.id === sug.color));
  assert.ok(R.AVATARES.some((a) => a.id === sug.avatar));
  assert.notDeepEqual(R.escolhaDoPerfil(null, null, 0), R.escolhaDoPerfil(null, null, 1), 'perfis seguidos começam com sugestões diferentes');
});

/* ---------- Vídeo que não toca: descobrir o motivo e oferecer outra versão (issue #94) ---------- */

test('Dado o teste do endereço do vídeo, classificarSonda separa acesso recusado, vídeo sumido, rede e formato', () => {
  assert.equal(R.classificarSonda({ status: 401 }), 'acesso_recusado');
  assert.equal(R.classificarSonda({ status: 403 }), 'acesso_recusado');
  assert.equal(R.classificarSonda({ status: 429 }), 'acesso_recusado');
  assert.equal(R.classificarSonda({ status: 404 }), 'video_nao_encontrado');
  assert.equal(R.classificarSonda({ status: 410 }), 'video_nao_encontrado');
  assert.equal(R.classificarSonda({ status: 502 }), 'rede_falhou');
  assert.equal(R.classificarSonda({ status: 0 }), 'rede_falhou');
  assert.equal(R.classificarSonda({ status: 206 }), 'formato_nao_suportado');
  assert.equal(R.classificarSonda({ status: 200, nome: '"O Morro dos Ventos Uivantes" 4K [HDR]' }), 'formato_4k');
  assert.equal(R.classificarSonda(null), 'formato_nao_suportado');
});

test('Dado um título 4K/HDR, ehAltaQualidade reconhece as marcas comuns do provedor', () => {
  assert.equal(R.ehAltaQualidade('Filme 4K [HDR]'), true);
  assert.equal(R.ehAltaQualidade('Filme (UHD)'), true);
  assert.equal(R.ehAltaQualidade('Filme HEVC'), true);
  assert.equal(R.ehAltaQualidade('Filme H265'), true);
  assert.equal(R.ehAltaQualidade('Os 4 Kamaradas'), false);
  assert.equal(R.ehAltaQualidade('Filme Comum'), false);
});

test('Dado um filme 4K que não toca, outrasVersoes acha o mesmo título em outra qualidade, a comum primeiro', () => {
  const lista = [
    { id: '1', n: '"O Morro dos Ventos Uivantes" 4K [HDR]' },
    { id: '2', n: 'O Morro dos Ventos Uivantes [L]' },
    { id: '3', n: 'O Morro dos Ventos Uivantes' },
    { id: '4', n: 'O Morro dos Ventos Uivantes 4K' },
    { id: '5', n: 'Outro Filme' }
  ];
  assert.deepEqual(R.outrasVersoes(lista, lista[0]).map((x) => x.id), ['3', '2', '4']);
  assert.deepEqual(R.outrasVersoes(lista, lista[4]), []);
  assert.deepEqual(R.outrasVersoes(null, lista[0]), []);
});

test('Dado o motivo da falha, mensagemDeErro explica em linguagem simples', () => {
  assert.match(R.mensagemDeErro('acesso_recusado'), /recusou/);
  assert.match(R.mensagemDeErro('video_nao_encontrado'), /não está mais disponível/);
  assert.match(R.mensagemDeErro('formato_4k'), /4K/);
});

// ---------- issue #112: aviso de vencimento da lista do provedor ----------
test('avisoDeVencimento: sem data não avisa; longe do fim não avisa', () => {
  const agora = Date.UTC(2026, 11, 13, 3, 0);
  assert.equal(R.avisoDeVencimento(0, agora), null);
  assert.equal(R.avisoDeVencimento(agora / 1000 + 10 * 86400, agora), null);
});

test('avisoDeVencimento: vencida, horas e dias', () => {
  const agora = Date.UTC(2026, 11, 13, 3, 0);
  const s = agora / 1000;
  const vencida = R.avisoDeVencimento(s - 60, agora);
  assert.equal(vencida.nivel, 'vencida');
  assert.match(vencida.texto, /^A lista do provedor venceu/);
  const horas = R.avisoDeVencimento(s + 3 * 3600 + 120, agora);
  assert.equal(horas.nivel, 'urgente');
  assert.match(horas.texto, /vence em 3 horas/);
  const minutos = R.avisoDeVencimento(s + 40 * 60, agora);
  assert.match(minutos.texto, /vence em 40 minutos/);
  const umaHora = R.avisoDeVencimento(s + 3600 + 30, agora);
  assert.match(umaHora.texto, /vence em 1 hora[^s]/);
  const dias = R.avisoDeVencimento(s + 2 * 86400 + 60, agora);
  assert.equal(dias.nivel, 'atencao');
  assert.match(dias.texto, /vence em 2 dias/);
});

// ---------- lista do provedor vencida no meio do vídeo (issue do Cadu, 13/dez/2026) ----------
test('Dado um canal ao vivo que virou um vídeo curto, pareceAvisoDoProvedor desconfia do aviso de "serviço expirado"', () => {
  assert.equal(R.pareceAvisoDoProvedor('live', 10), true);    // o "Your service has expired" tem 10 s
  assert.equal(R.pareceAvisoDoProvedor('live', 60), true);
  assert.equal(R.pareceAvisoDoProvedor('live', 61), false);   // vídeo longo: não é o aviso
  assert.equal(R.pareceAvisoDoProvedor('live', Infinity), false); // ao vivo de verdade não tem fim
  assert.equal(R.pareceAvisoDoProvedor('live', NaN), false);
  assert.equal(R.pareceAvisoDoProvedor('live', 0), false);
  assert.equal(R.pareceAvisoDoProvedor('movie', 10), false);  // filme curto pode ser só um curta
});

test('Dado o que o painel diz da conta, situacaoDaConta separa vencida, ativa, login recusado e desconhecida', () => {
  const agora = Date.UTC(2026, 11, 13, 12, 0, 0);
  const s = agora / 1000;
  assert.equal(R.situacaoDaConta({ status: 'Vencida', exp: s + 3600 }, agora), 'vencida');
  assert.equal(R.situacaoDaConta({ status: 'Ativa', exp: s - 60 }, agora), 'vencida'); // data já passou
  assert.equal(R.situacaoDaConta({ status: 'Ativa', exp: s + 3600 }, agora), 'ativa');
  assert.equal(R.situacaoDaConta({ status: 'Ativa', exp: 0 }, agora), 'ativa');       // sem data = não vence
  assert.equal(R.situacaoDaConta({ erro: 'credenciais' }, agora), 'login_recusado');
  assert.equal(R.situacaoDaConta({ erro: 'rede' }, agora), 'desconhecida');
  assert.equal(R.situacaoDaConta(null, agora), 'desconhecida');
});

test('Dada a lista vencida, a mensagem diz a data e o que fazer (admin atualiza; os outros pedem ao admin)', () => {
  const exp = new Date(2026, 11, 13, 6, 4).getTime() / 1000;
  const admin = R.mensagemDeErro('lista_vencida', { exp: exp, admin: true });
  assert.match(admin, /lista do provedor venceu em 13\/12\/2026 às 06:04/);
  assert.match(admin, /Atualizar lista/);
  const cliente = R.mensagemDeErro('lista_vencida', { exp: exp, admin: false });
  assert.match(cliente, /administra o app/);
  assert.doesNotMatch(R.mensagemDeErro('lista_vencida', {}), /undefined/);
  assert.match(R.mensagemDeErro('login_recusado', { admin: true }), /não aceita mais o usuário e a senha/);
});

/* ---------- lista do provedor vencida (09–13/dez: "Your service has expired!" tocava como se fosse o canal) ---------- */
test('lista vencida: avisa com a data quando o provedor diz que venceu; lista em dia ou sem data não avisa', () => {
  const R = require('../../app/js/rules.js');
  const agora = Date.UTC(2026, 11, 13) ;
  const venceu = R.avisoListaVencida({ kind: 'xtream', exp: Math.floor(Date.UTC(2026, 11, 8) / 1000) }, agora);
  assert.match(venceu, /venceu em 08\/12\/2026/);
  assert.match(venceu, /provedor/);
  assert.equal(R.avisoListaVencida({ kind: 'xtream', exp: Math.floor(Date.UTC(2027, 0, 1) / 1000) }, agora), '');
  assert.equal(R.avisoListaVencida({ kind: 'xtream', exp: 0 }, agora), ''); // sem data: não adivinha
  assert.equal(R.avisoListaVencida({ kind: 'm3u' }, agora), '');
  assert.equal(R.avisoListaVencida(null, agora), '');
});

// ---- Canal que não abre no site (30/dez/2026) ----
test('bloqueadoPeloNavegador: site https com provedor http é bloqueado, a não ser com proxy ou no app', () => {
  const R = require('../../app/js/rules.js');
  assert.equal(R.bloqueadoPeloNavegador('https:', 'http://provedor.exemplo:8080/live/u/p/1.m3u8', false, false), true);
  assert.equal(R.bloqueadoPeloNavegador('https:', 'https://provedor.exemplo/live/1.m3u8', false, false), false);
  assert.equal(R.bloqueadoPeloNavegador('http:', 'http://provedor.exemplo/live/1.m3u8', false, false), false); // localhost
  assert.equal(R.bloqueadoPeloNavegador('https:', 'http://provedor.exemplo/x', true, false), false);          // com proxy
  assert.equal(R.bloqueadoPeloNavegador('https:', 'http://provedor.exemplo/x', false, true), false);          // no app instalado
  assert.match(R.mensagemDeErro('bloqueado_pelo_navegador'), /navegador bloqueia/);
});

test('servidorDoVideo: no site https usa o endereço https do provedor, se existir; senão o principal', () => {
  const R = require('../../app/js/rules.js');
  const meta = { server: 'http://prov.exemplo:8080', servers: ['http://prov.exemplo:8080', 'https://seguro.exemplo/'] };
  assert.equal(R.servidorDoVideo(meta, 'https:', false, false), 'https://seguro.exemplo');
  assert.equal(R.servidorDoVideo(meta, 'http:', false, false), 'http://prov.exemplo:8080');   // localhost
  assert.equal(R.servidorDoVideo(meta, 'https:', false, true), 'http://prov.exemplo:8080');   // app instalado
  assert.equal(R.servidorDoVideo({ server: 'http://so.http', servers: ['http://so.http'] }, 'https:', false, false), 'http://so.http');
});

// ---------- Esqueci minha senha (issues #439-#441) ----------
test('recuperação: reconhece usuário (13 números) e e-mail; o resto não', () => {
  assert.deepEqual(R.identificarRecuperacao(' 5511982069969 '), { tipo: 'usuario', valor: '5511982069969' });
  assert.deepEqual(R.identificarRecuperacao('Cadu@Exemplo.com'), { tipo: 'email', valor: 'cadu@exemplo.com' });
  for (const x of ['11982069969', 'abc', 'a@b', '', null]) assert.equal(R.identificarRecuperacao(x).tipo, null, String(x));
});

test('recuperação: o campo deixa digitar os 13 números e e-mail, e corta o resto', () => {
  assert.equal(R.limparIdentificador('5511982069969'), '5511982069969');
  assert.equal(R.limparIdentificador('55119820699691234'), '5511982069969');
  assert.equal(R.limparIdentificador('ca du@ex emplo.com!'), 'cadu@exemplo.com');
});

test('recuperação: código tem 6 números (com zero na frente) e vale 1 minuto', () => {
  assert.equal(R.gerarCodigo(() => 0.000042), '000042');
  for (let i = 0; i < 100; i++) assert.match(R.gerarCodigo(), /^\d{6}$/);
  assert.equal(R.CODIGO.VALIDADE_S, 60);
});

test('e-mail: aceita nome@dominio.ext e recusa o resto', () => {
  assert.equal(R.validarEmail('a@b.co'), true);
  for (const x of ['a@b', '@b.com', 'a b@c.com', 'a@b.c', '']) assert.equal(R.validarEmail(x), false, x);
});
