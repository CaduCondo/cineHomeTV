// Dados pessoais só no aparelho (#350, #353): backup em arquivo e a garantia de que nada pessoal vai para o banco.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const D = require('../../app/js/dados-locais.js');

/** localStorage de mentira */
function armazenamento(ini) {
  const m = Object.assign({}, ini);
  return { m, get length() { return Object.keys(m).length; }, key: (i) => Object.keys(m)[i] || null, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } };
}
const CHEIO = () => armazenamento({
  'cl.u.5511.profiles': JSON.stringify([{ id: 'ab12', name: 'Cadu' }]),
  'cl.u.5511.pref.autoupdate': 'true',
  'cl.p.ab12.fav': JSON.stringify(['movie:1']),
  'cl.p.ab12.notas': JSON.stringify({ 'movie:1': 9 }),
  'cl.p.zzzz.fav': '["de outra pessoa"]',
  'cl.fb.token': '{"idToken":"segredo"}',
  'cl.bloqueio': '{"hash":"x"}',
  'cl.u.9999.profiles': '[{"id":"outro"}]'
});

test('Dado dados pessoais, quando exporto, então vão só perfis/preferências/favoritos/notas do usuário (nunca token, bloqueio ou de outra pessoa)', () => {
  const b = D.exportar(CHEIO(), '5511', 1000);
  assert.deepEqual(Object.keys(b.dados).sort(), ['cl.p.ab12.fav', 'cl.p.ab12.notas', 'cl.u.5511.pref.autoupdate', 'cl.u.5511.profiles']);
  assert.equal(b.formato, 'cinehometv-backup');
});

test('Dado um backup, quando limpo o aparelho e importo, então tudo volta igual', () => {
  const texto = JSON.stringify(D.exportar(CHEIO(), '5511'));
  const novo = armazenamento({});
  const r = D.importar(novo, '5511', texto);
  assert.equal(r.ok, true); assert.equal(r.chaves, 4);
  assert.equal(novo.getItem('cl.p.ab12.notas'), JSON.stringify({ 'movie:1': 9 }));
});

test('Dado um backup de outro usuário, quando importo, então os dados passam para o usuário atual e o que ele tinha é trocado', () => {
  const texto = JSON.stringify(D.exportar(CHEIO(), '5511'));
  const st = armazenamento({ 'cl.u.5522.profiles': '[{"id":"velho"}]', 'cl.p.velho.fav': '["x"]', 'cl.fb.token': 'fica' });
  assert.equal(D.importar(st, '5522', texto).ok, true);
  assert.equal(JSON.parse(st.getItem('cl.u.5522.profiles'))[0].id, 'ab12');
  assert.equal(st.getItem('cl.p.velho.fav'), null);
  assert.equal(st.getItem('cl.fb.token'), 'fica');
});

test('Dado arquivo ruim, quando importo, então aparece mensagem clara e nada muda', () => {
  const st = CHEIO(), antes = JSON.stringify(st.m);
  for (const ruim of ['', 'texto qualquer', '{"a":1}', JSON.stringify({ formato: 'cinehometv-backup', versao: 99, usuario: 'x', dados: {} })]) {
    const r = D.importar(st, '5511', ruim);
    assert.equal(r.ok, false); assert.ok(r.erro.length > 10);
  }
  assert.equal(JSON.stringify(st.m), antes);
});

test('Dado um backup malicioso, quando importo, então chaves de token/sessão/bloqueio são ignoradas', () => {
  const b = { formato: 'cinehometv-backup', versao: 1, usuario: '5511', dados: { 'cl.u.5511.profiles': '[{"id":"ab12"}]', 'cl.fb.token': 'roubado', 'cl.bloqueio': 'x', 'cl.p.outro.fav': 'x' } };
  const st = armazenamento({});
  D.importar(st, '5511', JSON.stringify(b));
  assert.deepEqual(Object.keys(st.m), ['cl.u.5511.profiles']);
});

test('Nome do arquivo é .json (o Chrome não bloqueia como "arquivo perigoso")', () => {
  assert.equal(D.nomeDoArquivo(Date.parse('2026-12-30T10:00:00Z')), 'cinehometv-backup-2026-12-30.json');
});

test('#353: nenhum dado pessoal vai para o banco — o app não escreve perfis/favoritos/notas no Firestore e as regras não liberam isso', () => {
  const raiz = path.join(__dirname, '..', '..');
  const regras = fs.readFileSync(path.join(raiz, 'firestore.rules'), 'utf8').replace(/\/\/.*$/gm, '');
  assert.ok(!/match \/perfis/.test(regras), 'firestore.rules não pode liberar perfis');
  for (const f of ['app/js/auth-firebase.js', 'app/js/app.js', 'app/js/player.js']) {
    const codigo = fs.readFileSync(path.join(raiz, f), 'utf8');
    assert.ok(!/documents\/usuarios\/[^'"]*(perfis|favoritos|historico|notas)/.test(codigo), f + ' não pode gravar dado pessoal no banco');
  }
});
