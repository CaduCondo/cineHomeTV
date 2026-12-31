/** Conteúdos em Alta (#126): contagem por hora, ranking dos 10 mais abertos nas últimas 3 horas. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../lib/emAlta.js');

function bancoFalso() {
  const m = {};
  return { m, somar: async (id, d, n) => { m[id] = Object.assign({ n: 0 }, m[id], d, { n: ((m[id] || {}).n || 0) + (n || 1) }); }, listarDesde: async (h) => Object.values(m).filter((x) => x.hora >= h) };
}
const H = 3600000;

test('chave do canal ignora acento, símbolos e qualidade: "Globo HD" e "GLOBO sd" são o mesmo', () => {
  assert.equal(E.chaveDoCanal('Globo HD'), E.chaveDoCanal('GLOBO sd'));
  assert.equal(E.chaveDoCanal('Cinemá 4K'), 'cinema');
});

test('Dado canais abertos por vários usuários, quando peço o top, então vêm os mais abertos primeiro e no máximo 10', async () => {
  const db = bancoFalso(), t0 = 100 * H;
  for (let i = 0; i < 12; i++) for (let k = 0; k <= i; k++) await E.registrar({ db, nome: 'Canal ' + i, agora: t0 });
  const top = await E.top10({ db, agora: t0 });
  assert.equal(top.length, 10);
  assert.equal(top[0].nome, 'Canal 11');
  assert.equal(top[0].n, 12);
});

test('Dado aberturas antigas (mais de 3 horas), então não contam; nome vazio não registra', async () => {
  const db = bancoFalso(), t0 = 100 * H;
  await E.registrar({ db, nome: 'Velho', agora: t0 - 5 * H });
  await E.registrar({ db, nome: 'Novo', agora: t0 });
  assert.deepEqual((await E.top10({ db, agora: t0 })).map((x) => x.nome), ['Novo']);
  assert.equal(await E.registrar({ db, nome: '  ', agora: t0 }), false);
});

test('#352: um envio pode somar várias aberturas de uma vez (lote), com teto, e conta como uma gravação só', async () => {
  const db = bancoFalso(), t0 = 100 * H;
  await E.registrar({ db, nome: 'Globo', agora: t0, n: 7 });
  await E.registrar({ db, nome: 'Globo', agora: t0, n: 9999 });
  await E.registrar({ db, nome: 'Globo', agora: t0, n: 'abc' });
  assert.equal((await E.top10({ db, agora: t0 }))[0].n, 7 + E.MAX_LOTE + 1);
});
