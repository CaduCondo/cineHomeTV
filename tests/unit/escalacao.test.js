// Testes (BDD, escritos junto do código) dos detalhes do jogo e da escalação no campo (#368): sem internet e sem banco, tudo falso.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../lib/esportes.js');
const R = require('../../app/js/esportes.js');

const AGORA = new Date('2026-12-31T15:00:00Z').getTime();
const INICIO = AGORA + 3600000;
const jogoDoDia = (id = 99, nomes = ['Flamengo', 'Palmeiras'], ts = INICIO / 1000, status = 'NS') => ({ fixture: { id, timestamp: ts, status: { short: status } }, teams: { home: { id: 1, name: nomes[0] }, away: { id: 2, name: nomes[1] } }, goals: { home: null, away: null } });
const time = (id, nome, ini) => ({ team: { id, name: nome, logo: 'l' }, formation: '4-3-3', coach: { name: 'Téc ' + nome },
  startXI: [[1, 1, 'G'], [2, 1, 'D'], [2, 2, 'D'], [3, 1, 'M'], [3, 2, 'M'], [4, 1, 'F']].map(([l, c, pos], i) => ({ player: { id: ini + i, name: 'Jog ' + (ini + i), number: i + 1, pos, grid: l + ':' + c } })),
  substitutes: [{ player: { id: ini + 50, name: 'Reserva', number: 12, pos: 'M', grid: null } }] });
const detalhe = (extra = {}) => ({ response: [Object.assign({
  fixture: { id: 99, referee: 'Árbitro X', venue: { name: 'Maracanã', city: 'Rio' }, status: { short: 'NS', long: 'Not Started', elapsed: 0 } },
  league: { name: 'Libertadores', country: 'World', logo: 'x', round: 'Final' },
  teams: { home: { id: 1, name: 'Flamengo', logo: 'a' }, away: { id: 2, name: 'Palmeiras', logo: 'b' } }, goals: { home: 1, away: 0 },
  events: [{ time: { elapsed: 12, extra: null }, team: { id: 1 }, player: { name: 'Gabigol' }, assist: { name: 'Arrascaeta' }, type: 'Goal', detail: 'Normal Goal' }],
  statistics: [{ team: { id: 1 }, statistics: [{ type: 'Ball Possession', value: '60%' }] }, { team: { id: 2 }, statistics: [{ type: 'Ball Possession', value: '40%' }] }],
  lineups: [time(1, 'Flamengo', 100), time(2, 'Palmeiras', 200)]
}, extra)], errors: [] });

function fetchFalso(contagem, { dia = [jogoDoDia()], det = detalhe(), erros = [] } = {}) {
  return async (url) => {
    contagem.push(url);
    if (url.includes('/fixtures?id=')) return { ok: true, json: async () => det };
    return { ok: true, json: async () => ({ response: dia, errors: erros }) };
  };
}
const bancoFalso = () => { const m = {}; return { m, ler: async (k) => m[k] || null, gravar: async (k, v) => { m[k] = v; } }; };
const base = (o) => Object.assign({ db: bancoFalso(), chave: 'k', casa: 'Flamengo', fora: 'Palmeiras', inicio: INICIO, agora: AGORA }, o);

test('Dado nomes de times, Quando comparo, Então apelidos batem e times parecidos de outro estado não', () => {
  assert.equal(E.mesmoTime('Flamengo', 'CR Flamengo'), true);
  assert.equal(E.mesmoTime('Atlético-MG', 'Atletico MG'), true);
  assert.equal(E.mesmoTime('Atlético-MG', 'Atlético-GO'), false);
  assert.equal(E.mesmoTime('Estudiantes', 'Estudiantes L.P.'), true);
  assert.equal(E.mesmoTime('Palmeiras', 'Flamengo'), false);
});

test('Dado um jogo, Quando peço, Então vêm campeonato, estádio, árbitro, lance, estatística e a escalação com foto e posição; sem chave não chama a API', async () => {
  const c = [];
  const r = await E.obterJogo(base({ fetch: fetchFalso(c) }));
  const d = r.dados;
  assert.deepEqual([d.liga.nome, d.liga.rodada, d.estadio, d.arbitro], ['Libertadores', 'Final', 'Maracanã', 'Árbitro X']);
  assert.deepEqual(d.placar, { casa: 1, fora: 0 });
  assert.deepEqual([d.eventos[0].minuto, d.eventos[0].lado, d.eventos[0].jogador], [12, 'casa', 'Gabigol']);
  assert.deepEqual(d.estatisticas, [{ nome: 'Posse de bola', casa: '60%', fora: '40%' }]);
  assert.equal(d.escalacao.casa.titulares.length, 6);
  assert.equal(d.escalacao.casa.titulares[0].foto, 'https://media.api-sports.io/football/players/100.png');
  assert.equal(c.length, 2); // 1 pedido dos jogos do dia + 1 do jogo
  assert.deepEqual(await E.obterJogo(base({ fetch: fetchFalso(c), chave: '' })), { semDados: true, motivo: 'sem_chave' });
});

test('Dado o mesmo jogo pedido de novo, Então vem do cache sem gastar pedido (plano grátis tem 100 por dia)', async () => {
  const c = [], b = base({ fetch: fetchFalso(c) });
  await E.obterJogo(b);
  await E.obterJogo(Object.assign({}, b, { agora: AGORA + 60000 }));
  assert.equal(c.length, 2);
  await E.obterJogo(Object.assign({}, b, { agora: AGORA + 11 * 60000 })); // jogo que não começou vale 10 min: pede só o jogo de novo
  assert.equal(c.length, 3);
});

test('Dado escalação ainda não publicada, Então vem o jogo com escalacao null (a tela explica), não erro', async () => {
  const r = await E.obterJogo(base({ fetch: fetchFalso([], { det: detalhe({ lineups: [] }) }) }));
  assert.equal(r.dados.escalacao, null);
  assert.equal(r.dados.liga.nome, 'Libertadores');
});

test('Dado o horário da TV deslocado, Então ainda acha o jogo se for o único confronto do dia; dois iguais = não achei', async () => {
  const deslocado = await E.obterJogo(base({ fetch: fetchFalso([]), inicio: INICIO + 5 * 3600000 }));
  assert.ok(deslocado.dados, 'mesmo confronto, só o horário difere');
  const nao = await E.obterJogo(base({ fetch: fetchFalso([]), casa: 'Santos', fora: 'Vasco' }));
  assert.equal(nao.motivo, 'nao_achei');
  assert.match(nao.detalhe, /1 jogos de futebol/);
  const dois = await E.obterJogo(base({ fetch: fetchFalso([], { dia: [jogoDoDia(99), jogoDoDia(100)] }) }));
  assert.equal(dois.motivo, 'nao_achei');
});

test('Dado erro da API (plano sem acesso, limite, queda), Então vira semDados com motivo e detalhe, nunca erro', async () => {
  const f = (erros) => E.obterJogo(base({ fetch: fetchFalso([], { erros }) }));
  const plano = await f({ plan: 'Free plans do not have access to this season' });
  assert.equal(plano.motivo, 'plano');
  assert.match(plano.detalhe, /Free plans/);
  assert.equal((await f({ requests: 'You have reached the request limit for the day' })).motivo, 'limite');
  const caiu = await E.obterJogo(base({ fetch: async () => { throw new Error('rede'); } }));
  assert.deepEqual([caiu.semDados, caiu.motivo], [true, 'indisponivel']);
});

test('Dado a escalação, Quando calculo as posições, Então a casa fica à esquerda, o goleiro atrás e o time de fora espelhado à direita', () => {
  const d = E.normalizarJogo(detalhe()).escalacao;
  const casa = R.posicoesNoCampo(d.casa, 'casa'), fora = R.posicoesNoCampo(d.fora, 'fora');
  const gol = casa.find((p) => p.pos === 'G'), ata = casa.find((p) => p.pos === 'F');
  assert.ok(gol.x < ata.x && ata.x < 50, 'goleiro atrás do ataque, tudo na metade da casa');
  assert.equal(gol.y, 50);
  const golFora = fora.find((p) => p.pos === 'G');
  assert.ok(golFora.x > 50 && golFora.x === 100 - R.posicoesNoCampo(d.fora, 'casa').find((p) => p.pos === 'G').x);
  assert.match(R.textoSemEscalacao('nao_saiu'), /1 hora antes/);
});

test('Dado títulos da TV com campeonato e fase misturados, Quando separo, Então saem os times, o campeonato e a fase', () => {
  assert.deepEqual(R.dividirTitulo('Campeonato Inglês : Ipswich Town x Chelsea'), { casa: 'Ipswich Town', fora: 'Chelsea', competicao: 'Campeonato Inglês', fase: '' });
  assert.deepEqual(R.dividirTitulo('Final: Palmeiras x Estudiantes - Copa Libertadores da América : Final: Palmeiras x Estudiantes'),
    { casa: 'Palmeiras', fora: 'Estudiantes', competicao: 'Copa Libertadores da América', fase: 'Final' });
  assert.deepEqual(R.dividirTitulo('Premier League : Campeonato Inglês : Ipswich Town x Chelsea').casa, 'Ipswich Town');
});

test('Dado jogo ao vivo e jogo que não começou, Então o cache guarda 2 min e 10 min; terminado 6 h', () => {
  const v = (curto) => E.validadeDoJogo({ status: { curto } });
  assert.equal(v('1H'), 2 * 60000); assert.equal(v('NS'), 10 * 60000); assert.equal(v('FT'), 6 * 3600000);
});
