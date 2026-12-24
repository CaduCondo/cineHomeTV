// Testes (escritos ANTES do código — TDD) das regras da tela da série (issue #106).
// Ver docs/REGRAS_DE_NEGOCIO.md, seção "Tela da série".
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../../app/js/regras-serie.js');

// ---------- código TXXEXX ----------
test('código do episódio é TXXEXX com dois dígitos', () => {
  assert.equal(S.codigoDoEpisodio(1, 1), 'T01E01');
  assert.equal(S.codigoDoEpisodio('2', '9'), 'T02E09');
  assert.equal(S.codigoDoEpisodio(12, 24), 'T12E24');
});

test('código com episódio acima de 99 não corta o número', () => {
  assert.equal(S.codigoDoEpisodio(1, 105), 'T01E105');
});

test('código sem número válido fica vazio (a tela não mostra código errado)', () => {
  assert.equal(S.codigoDoEpisodio(1, 0), '');
  assert.equal(S.codigoDoEpisodio('', 3), '');
  assert.equal(S.codigoDoEpisodio(1, 'abc'), '');
});

// ---------- abas das temporadas ----------
test('abas em ordem numérica com rótulo longo (TV) e curto (celular)', () => {
  const t = { '10': [{}], '2': [{}, {}], '1': [{}, {}, {}] };
  assert.deepEqual(S.abasDasTemporadas(t), [
    { chave: '1', rotulo: 'Temporada 1', curto: '1', episodios: 3 },
    { chave: '2', rotulo: 'Temporada 2', curto: '2', episodios: 2 },
    { chave: '10', rotulo: 'Temporada 10', curto: '10', episodios: 1 }
  ]);
});

test('temporada vinda como "01" do provedor vira "Temporada 1"', () => {
  assert.equal(S.abasDasTemporadas({ '01': [] })[0].rotulo, 'Temporada 1');
});

test('sem temporadas não há abas', () => {
  assert.deepEqual(S.abasDasTemporadas(null), []);
  assert.deepEqual(S.abasDasTemporadas({}), []);
});

// ---------- nota do episódio ----------
test('nota do episódio aceita número ou texto na escala 0 a 10', () => {
  assert.equal(S.notaDoEpisodio({ rating: '7.8' }), 7.8);
  assert.equal(S.notaDoEpisodio({ rating: 8.25 }), 8.25);
  assert.equal(S.notaDoEpisodio({ rating: '6,5' }), 6.5);
});

test('nota zero, vazia ou fora da escala não aparece', () => {
  assert.equal(S.notaDoEpisodio({ rating: '0' }), null);
  assert.equal(S.notaDoEpisodio({ rating: '' }), null);
  assert.equal(S.notaDoEpisodio({ rating: '42' }), null);
  assert.equal(S.notaDoEpisodio({}), null);
  assert.equal(S.notaDoEpisodio(null), null);
});

// ---------- elenco ----------
test('elenco em texto vira lista de atores sem foto nem personagem', () => {
  assert.deepEqual(S.elencoDaSerie('Diego Rocha, Elisa Prado ,'), [
    { name: 'Diego Rocha', character: '', img: '' },
    { name: 'Elisa Prado', character: '', img: '' }
  ]);
});

test('elenco em lista mantém foto e personagem e tira repetidos', () => {
  const e = S.elencoDaSerie([
    { name: 'Marcos Albuquerque', character: 'Henrique', img: 'a.jpg' },
    { name: 'Marcos Albuquerque', character: 'Henrique', img: 'a.jpg' },
    { name: '' }
  ]);
  assert.deepEqual(e, [{ name: 'Marcos Albuquerque', character: 'Henrique', img: 'a.jpg' }]);
});

test('elenco mostra no máximo 16 atores', () => {
  const nomes = Array.from({ length: 30 }, (_, i) => 'Ator ' + i).join(', ');
  assert.equal(S.elencoDaSerie(nomes).length, 16);
});


// ---- TMDB completa a ficha (#160): o provedor manda primeiro ----
test('completarComTmdb: provedor primeiro, TMDB só preenche o que faltou e acrescenta país e personagem', () => {
  const S = require('../../app/js/regras-serie.js');
  const tmdb = { sinopse: 'do TMDB', generos: ['Drama'], nota: 8.12, pais: ['Brasil'], elenco: [{ nome: 'Ana Souza', papel: 'Dona Ana', foto: 'f.jpg' }, { nome: 'Zé', papel: 'Zé', foto: '' }] };
  const base = { plot: 'do provedor', genres: ['Ação'], rating: 7.4, cast: S.elencoDaSerie('Ana Souza, Bruno Lima') };
  const r = S.completarComTmdb(base, tmdb);
  assert.equal(r.plot, 'do provedor'); assert.deepEqual(r.genres, ['Ação']); assert.equal(r.rating, 7.4);
  assert.deepEqual(r.pais, ['Brasil']);
  assert.equal(r.cast[0].character, 'Dona Ana'); assert.equal(r.cast[0].img, 'f.jpg'); assert.equal(r.cast[1].name, 'Bruno Lima');
  const vazio = S.completarComTmdb({ plot: '', genres: [], rating: null, cast: [] }, tmdb);
  assert.equal(vazio.plot, 'do TMDB'); assert.deepEqual(vazio.genres, ['Drama']); assert.equal(vazio.rating, 8.12);
  assert.deepEqual(vazio.cast.map((c) => c.name), ['Ana Souza', 'Zé']);
});

test('completarComTmdb: sem TMDB ou sem dados nada muda', () => {
  const S = require('../../app/js/regras-serie.js');
  const base = { plot: 'p', genres: ['a'], rating: 5, cast: [] };
  for (const t of [null, { semDados: true }]) assert.deepEqual(S.completarComTmdb(base, t), { plot: 'p', genres: ['a'], rating: 5, cast: [], pais: [] });
});
