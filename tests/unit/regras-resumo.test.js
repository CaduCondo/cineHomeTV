// Testes (escritos ANTES do código — TDD) do resumo do título na listagem (issue #399).
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../../app/js/regras-resumo.js');

test('o resumo abre logo depois da última capa da fileira do título destacado', () => {
  // 5 colunas, 12 títulos: o 7º (índice 6) está na 2ª fileira (índices 5..9) → resumo depois do índice 9
  assert.equal(R.depoisDoIndice(6, 5, 12), 9);
  assert.equal(R.depoisDoIndice(0, 5, 12), 4);
  assert.equal(R.depoisDoIndice(4, 5, 12), 4);
});

test('na última fileira (incompleta) o resumo abre depois da última capa que existe', () => {
  assert.equal(R.depoisDoIndice(11, 5, 12), 11);
  assert.equal(R.depoisDoIndice(10, 5, 12), 11);
});

test('colunas inválidas não quebram: tratado como 1 coluna', () => {
  assert.equal(R.depoisDoIndice(3, 0, 12), 3);
});

test('1º toque abre o resumo; 2º toque no mesmo título abre a página', () => {
  assert.equal(R.aoTocar('a', null), 'resumo');
  assert.equal(R.aoTocar('a', 'b'), 'resumo');
  assert.equal(R.aoTocar('a', 'a'), 'abrir');
  assert.equal(R.aoTocar('1', 1), 'abrir', 'id número ou texto é o mesmo título');
});

test('contar colunas a partir do estilo da grade', () => {
  assert.equal(R.colunasDoEstilo('200px 200px 200px 200px 200px'), 5);
  assert.equal(R.colunasDoEstilo('minmax(0, 1fr) minmax(0, 1fr)'), 2, 'minmax com espaço conta uma coluna só');
  assert.equal(R.colunasDoEstilo(''), 1);
});

test('linha de detalhes: só o que existe, nota X,XX, duração em horas e minutos', () => {
  const l = R.detalhes({ y: 2019, r: 7.5, dur: 135, cla: '14', pais: ['Brasil'] }, { generos: ['Drama', 'Ação'] });
  assert.deepEqual(l, ['2019', '7,50', '2h15', '14 anos', 'Brasil', 'Drama · Ação']);
  assert.deepEqual(R.detalhes({ n: 'x' }, {}), []);
  assert.equal(R.duracaoCurta(45), '45 min');
  assert.equal(R.duracaoCurta(120), '2h');
});

test('sinopse longa é cortada em palavra inteira com reticências', () => {
  const t = 'palavra '.repeat(100);
  const c = R.cortarSinopse(t, 50);
  assert.ok(c.length <= 51 && c.endsWith('…'));
  assert.equal(R.cortarSinopse('curta', 50), 'curta');
  assert.equal(R.cortarSinopse(null, 50), '');
});

test('pausa do foco: o resumo só abre quando a pessoa para de andar pelas setas', () => {
  assert.ok(R.ATRASO_FOCO_MS >= 250 && R.ATRASO_FOCO_MS <= 600);
});

test('ficha do resumo: o provedor vem primeiro e o TMDB só preenche o que faltou', () => {
  const f = R.fichaDoResumo({ plot: 'Do provedor', genre: 'Ação, Drama', cast: 'A, B, C, D, E, F, G' }, { sinopse: 'TMDB', generos: ['Comédia'], elenco: [{ nome: 'Z' }] });
  assert.deepEqual(f, { sinopse: 'Do provedor', generos: ['Ação', 'Drama'], elenco: ['A', 'B', 'C', 'D', 'E', 'F'] });
  const g = R.fichaDoResumo({}, { sinopse: 'TMDB', generos: ['Comédia'], elenco: [{ nome: 'Z' }] });
  assert.deepEqual(g, { sinopse: 'TMDB', generos: ['Comédia'], elenco: ['Z'] });
  assert.deepEqual(R.fichaDoResumo(null, null), { sinopse: '', generos: [], elenco: [] });
});
