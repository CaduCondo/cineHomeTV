// Testes (escritos ANTES do código — TDD) de áudio e legenda na tela do filme/série (pedido do CaDu, 31/dez/2026).
// Regra de ouro: só mostrar o que é real. O provedor NÃO informa os idiomas de cada título (get_vod_info vem com
// subtitles vazio e sem áudio), então a tela só usa: a etiqueta da lista (Dublado/Legendado), o idioma original
// do TMDB e as faixas que o player já enxergou ao abrir o vídeo.
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../../app/js/regras-idiomas.js');

test('versão pela etiqueta no nome do título', () => {
  assert.equal(I.versaoDaLista('Class Crush Crisis [L]', []), 'legendado');
  assert.equal(I.versaoDaLista('Filme X (Legendado)', []), 'legendado');
  assert.equal(I.versaoDaLista('Filme X [DUB]', []), 'dublado');
  assert.equal(I.versaoDaLista('Filme X Dublado', []), 'dublado');
  assert.equal(I.versaoDaLista('Filme X Dual Áudio', []), 'dual');
});
test('versão pela categoria quando o nome não diz', () => {
  assert.equal(I.versaoDaLista('Filme X', ['Filmes I Legendados']), 'legendado');
  assert.equal(I.versaoDaLista('Série Y', ['Séries | Animes Leg']), 'legendado');
  assert.equal(I.versaoDaLista('Série Y', ['Séries | Doramas Dub']), 'dublado');
  assert.equal(I.versaoDaLista('Filme X', ['Filmes I Dublagem Não Oficial']), 'dublado');
});
test('nome tem prioridade e palavras parecidas não enganam', () => {
  assert.equal(I.versaoDaLista('Filme [L]', ['Filmes I Dublagem Não Oficial']), 'legendado');
  assert.equal(I.versaoDaLista('Segurança Nacional (2026)', ['Filmes | Nacional']), null);
  assert.equal(I.versaoDaLista('Dublin Murders', []), null);
  assert.equal(I.versaoDaLista('Legend', []), null);
});
test('idiomas das faixas: só os reconhecidos, sem repetir', () => {
  const faixas = [{ nome: 'Portuguese', idioma: 'por' }, { nome: '2, AUDIO, aac', idioma: '' }, { nome: 'English', idioma: 'en' }, { nome: 'Inglês', idioma: 'eng' }];
  assert.deepEqual(I.idiomasDasFaixas(faixas), ['Português', 'Inglês']);
  assert.deepEqual(I.idiomasDasFaixas([]), []);
});
test('idioma original pelo código do TMDB', () => {
  assert.equal(I.idiomaOriginal('en'), 'Inglês');
  assert.equal(I.idiomaOriginal('ja'), 'Japonês');
  assert.equal(I.idiomaOriginal(''), '');
});
test('linhas: faixas confirmadas ao assistir vêm primeiro e são rotuladas assim', () => {
  const r = I.linhasDeIdioma({ versao: 'legendado', original: 'en', vistas: { audio: ['Português', 'Inglês'], legenda: ['Português', 'Espanhol'] } });
  assert.deepEqual(r.linhas.map(l => [l.rotulo, l.valor, l.origem]), [
    ['Áudio', 'Português, Inglês', 'confirmado'], ['Legenda', 'Português, Espanhol', 'confirmado']]);
  assert.equal(r.aviso, '');
});
test('linhas: dublado pela lista', () => {
  const r = I.linhasDeIdioma({ versao: 'dublado', original: 'en', vistas: null });
  assert.deepEqual(r.linhas.map(l => [l.rotulo, l.valor, l.origem]), [['Áudio', 'Português (dublado)', 'lista'], ['Idioma original', 'Inglês', 'tmdb']]);
  assert.match(r.aviso, /abrir o vídeo/);
});
test('linhas: legendado pela lista não inventa o idioma da legenda', () => {
  const r = I.linhasDeIdioma({ versao: 'legendado', original: 'ja', vistas: null });
  assert.deepEqual(r.linhas.map(l => [l.rotulo, l.valor, l.origem]), [['Áudio', 'Japonês (original)', 'tmdb'], ['Legenda', 'Legendado (idioma não informado pela lista)', 'lista']]);
});
test('linhas: sem nenhuma informação, não mostra idioma nenhum', () => {
  const r = I.linhasDeIdioma({ versao: null, original: '', vistas: null });
  assert.deepEqual(r.linhas, []);
  assert.match(r.aviso, /abrir o vídeo/);
});
test('linhas: só áudio visto, sem legenda: diz que não achou legenda', () => {
  const r = I.linhasDeIdioma({ versao: null, original: 'en', vistas: { audio: ['Inglês'], legenda: [] } });
  assert.deepEqual(r.linhas.map(l => [l.rotulo, l.valor]), [['Áudio', 'Inglês'], ['Legenda', 'Nenhuma detectada ao abrir o vídeo']]);
});
