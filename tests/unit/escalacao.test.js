// Testes (BDD, escritos junto do código) da escalação no campo (#368): sem internet e sem banco, tudo falso.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../lib/esportes.js');
const R = require('../../app/js/esportes.js');

const AGORA = new Date('2026-12-31T15:00:00Z').getTime();
const INICIO = AGORA + 3600000;
const jogoApi = { fixture: { id: 99, timestamp: INICIO / 1000, status: { short: 'NS' } }, teams: { home: { id: 1, name: 'Flamengo' }, away: { id: 2, name: 'Palmeiras' } }, goals: { home: null, away: null } };
const time = (id, nome, ini) => ({ team: { id, name: nome, logo: 'l' }, formation: '4-3-3', coach: { name: 'Téc ' + nome },
  startXI: [[1, 1, 'G'], [2, 1, 'D'], [2, 2, 'D'], [3, 1, 'M'], [3, 2, 'M'], [4, 1, 'F']].map(([l, c, pos], i) => ({ player: { id: ini + i, name: 'Jog ' + (ini + i), number: i + 1, pos, grid: l + ':' + c } })),
  substitutes: [{ player: { id: ini + 50, name: 'Reserva', number: 12, pos: 'M', grid: null } }] });
const linhas = { response: [time(1, 'Flamengo', 100), time(2, 'Palmeiras', 200)], errors: [] };

function fetchFalso(contagem, { jogos = [jogoApi], lineups = linhas, erros = [] } = {}) {
  return async (url) => {
    contagem.push(url);
    if (url.includes('/fixtures/lineups')) return { ok: true, json: async () => lineups };
    return { ok: true, json: async () => ({ response: jogos, errors: erros }) };
  };
}
const bancoFalso = () => { const m = {}; return { m, ler: async (k) => m[k] || null, gravar: async (k, v) => { m[k] = v; } }; };

test('Dado nomes de times, Quando comparo, Então apelidos batem e times parecidos de outro estado não', () => {
  assert.equal(E.mesmoTime('Flamengo', 'CR Flamengo'), true);
  assert.equal(E.mesmoTime('Atlético-MG', 'Atletico MG'), true);
  assert.equal(E.mesmoTime('Atlético-MG', 'Atlético-GO'), false);
  assert.equal(E.mesmoTime('Palmeiras', 'Flamengo'), false);
});

test('Dado um jogo com escalação publicada, Quando peço, Então vêm os dois times com foto e posição; sem chave não chama a API', async () => {
  const c = [], db = bancoFalso();
  const r = await E.obterEscalacao({ db, fetch: fetchFalso(c), chave: 'k', casa: 'Flamengo', fora: 'Palmeiras', inicio: INICIO, agora: AGORA });
  assert.equal(r.dados.casa.titulares.length, 6);
  assert.equal(r.dados.casa.titulares[0].foto, 'https://media.api-sports.io/football/players/100.png');
  assert.deepEqual([r.dados.casa.titulares[0].linha, r.dados.casa.titulares[0].coluna], [1, 1]);
  assert.equal(r.dados.fora.nome, 'Palmeiras');
  assert.equal(c.length, 2); // 1 pedido dos jogos do dia + 1 da escalação
  const sem = await E.obterEscalacao({ db, fetch: fetchFalso(c), chave: '', casa: 'a', fora: 'b', inicio: INICIO, agora: AGORA });
  assert.deepEqual(sem, { semDados: true, motivo: 'sem_chave' });
});

test('Dado o mesmo jogo pedido de novo, Então vem do cache sem gastar pedido da API (plano grátis tem 100 por dia)', async () => {
  const c = [], db = bancoFalso(), f = fetchFalso(c);
  const base = { db, fetch: f, chave: 'k', casa: 'Flamengo', fora: 'Palmeiras', inicio: INICIO };
  await E.obterEscalacao(Object.assign({ agora: AGORA }, base));
  await E.obterEscalacao(Object.assign({ agora: AGORA + 60000 }, base));
  assert.equal(c.length, 2);
});

test('Dado escalação que ainda não saiu, Então diz "nao_saiu"; jogo que não acho = "nao_achei"; dois candidatos = "nao_achei"', async () => {
  const c = [];
  const a = await E.obterEscalacao({ db: bancoFalso(), fetch: fetchFalso(c, { lineups: { response: [], errors: [] } }), chave: 'k', casa: 'Flamengo', fora: 'Palmeiras', inicio: INICIO, agora: AGORA });
  assert.equal(a.motivo, 'nao_saiu');
  const b = await E.obterEscalacao({ db: bancoFalso(), fetch: fetchFalso(c), chave: 'k', casa: 'Santos', fora: 'Vasco', inicio: INICIO, agora: AGORA });
  assert.equal(b.motivo, 'nao_achei');
  const dois = await E.obterEscalacao({ db: bancoFalso(), fetch: fetchFalso(c, { jogos: [jogoApi, Object.assign({}, jogoApi, { fixture: { id: 100, timestamp: INICIO / 1000, status: { short: 'NS' } } })] }), chave: 'k', casa: 'Flamengo', fora: 'Palmeiras', inicio: INICIO, agora: AGORA });
  assert.equal(dois.motivo, 'nao_achei');
});

test('Dado erro da API (plano sem acesso, limite, queda), Então vira semDados com o motivo, nunca erro', async () => {
  const mot = async (erros) => (await E.obterEscalacao({ db: bancoFalso(), fetch: fetchFalso([], { erros }), chave: 'k', casa: 'a', fora: 'b', inicio: INICIO, agora: AGORA })).motivo;
  assert.equal(await mot({ plan: 'Free plans do not have access to this season' }), 'plano');
  assert.equal(await mot({ requests: 'You have reached the request limit for the day' }), 'limite');
  const caiu = await E.obterEscalacao({ db: bancoFalso(), fetch: async () => { throw new Error('rede'); }, chave: 'k', casa: 'a', fora: 'b', inicio: INICIO, agora: AGORA });
  assert.deepEqual(caiu, { semDados: true, motivo: 'indisponivel' });
});

test('Dado a escalação, Quando calculo as posições, Então a casa fica à esquerda, o goleiro atrás e o time de fora espelhado à direita', () => {
  const d = E.normalizarEscalacao(linhas, jogoApi);
  const casa = R.posicoesNoCampo(d.casa, 'casa'), fora = R.posicoesNoCampo(d.fora, 'fora');
  const gol = casa.find((p) => p.pos === 'G'), ata = casa.find((p) => p.pos === 'F');
  assert.ok(gol.x < ata.x && ata.x < 50, 'goleiro atrás do ataque, tudo na metade da casa');
  assert.equal(gol.y, 50);
  const golFora = fora.find((p) => p.pos === 'G');
  assert.ok(golFora.x > 50 && golFora.x === 100 - R.posicoesNoCampo(d.fora, 'casa').find((p) => p.pos === 'G').x);
  const zagueiros = casa.filter((p) => p.pos === 'D');
  assert.ok(zagueiros[0].y < zagueiros[1].y);
  assert.match(R.textoSemEscalacao('nao_saiu'), /1 hora antes/);
});
