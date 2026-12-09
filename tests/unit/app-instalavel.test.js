/**
 * App instalável (issue #10): confere a configuração que faz o mesmo APK funcionar em celular,
 * Android TV e Fire TV/Firestick, e o projeto do iPhone. São regras que, se alguém apagar sem querer,
 * o app "abre" mas o vídeo não toca ou o app some do menu da TV — por isso viram teste.
 * Comando: npm run test:unit
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..', '..', 'mobile');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');
const config = JSON.parse(ler('capacitor.config.json'));
const manifesto = ler('android/app/src/main/AndroidManifest.xml');

test('Dado o app instalado, quando abre, então carrega o site publicado em https', () => {
  assert.match(config.server.url, /^https:\/\/[^/]+\/app\/$/);
});

test('Dado o app instalado, quando o site não abre, então mostra a tela Sem conexão que volta para o mesmo site', () => {
  assert.equal(config.server.errorPath, 'sem-conexao.html');
  const pagina = ler('www/sem-conexao.html');
  assert.ok(pagina.includes("var SITE = '" + config.server.url + "'"), 'o endereço da tela Sem conexão deve ser o mesmo do server.url');
  assert.match(pagina, /Tentar de novo/);
});

test('Dado um canal http, quando toca dentro do app Android, então não é barrado por conteúdo misto', () => {
  assert.equal(config.android.allowMixedContent, true);
  assert.equal(config.server.cleartext, true);
  assert.match(ler('android/app/src/main/res/xml/network_security_config.xml'), /cleartextTrafficPermitted="true"/);
});

test('Dado o provedor sem liberação de CORS, quando o app busca a lista, então a chamada sai pelo lado nativo', () => {
  assert.equal(config.plugins.CapacitorHttp.enabled, true);
});

test('Dado uma Android TV ou Firestick, quando instalo o APK, então o app aparece no menu de apps da TV', () => {
  assert.match(manifesto, /android\.intent\.category\.LEANBACK_LAUNCHER/);
  assert.match(manifesto, /android:banner="@drawable\/banner"/);
  assert.ok(fs.existsSync(path.join(raiz, 'android/app/src/main/res/drawable/banner.png')));
});

test('Dado uma TV sem tela de toque ou um celular, quando instalo, então nenhum dos dois é barrado', () => {
  assert.match(manifesto, /android\.hardware\.touchscreen" android:required="false"/);
  assert.match(manifesto, /android\.software\.leanback" android:required="false"/);
});

test('Dado um iPhone, quando toca canal http, então o iOS não bloqueia (ATS liberado para mídia)', () => {
  const plist = ler('ios/App/App/Info.plist');
  assert.match(plist, /<key>NSAllowsArbitraryLoadsForMedia<\/key>\s*<true\/>/);
  assert.match(plist, /<key>NSAllowsArbitraryLoads<\/key>\s*<true\/>/);
});

test('Dado o repositório, quando procuro chaves de assinatura, então nenhuma está guardada', () => {
  const gi = ler('.gitignore');
  for (const p of ['*.keystore', '*.jks', 'node_modules/']) assert.ok(gi.includes(p), 'faltou ' + p + ' no .gitignore');
});

test('Dado o botão Fechar do aviso de deslogado, quando o app está instalado, então o plugin App existe para sair de verdade', () => {
  const pacote = JSON.parse(ler('package.json'));
  assert.ok(pacote.dependencies['@capacitor/app'], 'sem @capacitor/app o botão Fechar não fecha o app no Android');
});
