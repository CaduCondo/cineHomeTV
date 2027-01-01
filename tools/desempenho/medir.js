#!/usr/bin/env node
/* Medição de desempenho e carga (issues #313, #325, #326, #327; pedido do CaDu, 01/jan/2027).
   Uso:  node tools/desempenho/medir.js --base http://localhost:8080 --saida results/desempenho [--anteriores arquivo.json]
   O que faz, em português simples:
     1. "Abre" cada tela principal como o navegador abriria (página + arquivos que ela puxa) e mede o tempo e o peso.
     2. Repete com 1, 10, 25 e 100 usuários ao mesmo tempo (o último é o ESTRESSE) e mede o tempo e os erros.
     3. Compara com os limites e com as rodadas anteriores (app/js/desempenho.js) e grava desempenho.json.
   SEGURANÇA: só roda contra a própria máquina (localhost). Teste de carga NUNCA vai para a produção nem para o
   site publicado: recusa qualquer outro endereço. Código de saída: 0 = bom, atenção ou piora (o relatório destaca),
   1 = algo objetivamente ruim (passou do limite fixo ou deu erro), 2 = uso errado. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const D = require('../../app/js/desempenho.js');

const TELAS = [
  { id: 'entrar', nome: 'Entrar', url: '/app/entrar.html' },
  { id: 'home', nome: 'Home', url: '/app/home.html' },
  { id: 'filmes', nome: 'Filmes', url: '/app/filmes.html' },
  { id: 'tv', nome: 'TV ao Vivo', url: '/app/tv.html' },
  { id: 'detalhe', nome: 'Filme/Série', url: '/app/detalhe.html' },
  { id: 'player', nome: 'Player', url: '/app/player.html' }
];
const USUARIOS = [1, 10, 25, 100]; // 100 = estresse
const REPETICOES = 20;             // vezes que cada tela é aberta na medição de tempo

function argumentos(argv) {
  const a = { base: 'http://localhost:8080', saida: 'results/desempenho', anteriores: '' };
  for (let i = 2; i < argv.length; i += 2) {
    const k = argv[i].replace(/^--/, '');
    if (!(k in a) || argv[i + 1] === undefined) { console.error('Uso: medir.js --base URL --saida PASTA [--anteriores ARQUIVO]'); process.exit(2); }
    a[k] = argv[i + 1];
  }
  return a;
}

/** Só a própria máquina: teste de carga em produção derruba o serviço do usuário real. */
function conferirEndereco(base) {
  const host = new URL(base).hostname;
  if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) {
    console.error(`Recusado: o teste de carga só roda na própria máquina (localhost), nunca em "${host}".`);
    process.exit(2);
  }
}

/** Arquivos que a página puxa (scripts e estilos locais), como o navegador faria. */
function dependencias(html, urlDaPagina) {
  const achados = [];
  const re = /<(?:script[^>]+src|link[^>]+href)=["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(html))) {
    if (/^(https?:)?\/\//.test(m[1]) || m[1].startsWith('data:')) continue; // fontes e CDN de fora não contam
    achados.push(new URL(m[1], 'http://x' + urlDaPagina).pathname);
  }
  return [...new Set(achados)];
}

// Peso comprimido de cada arquivo, calculado UMA vez: comprimir a cada abertura gastava o processador da própria
// medição e deixava os tempos falsos (a Vercel comprime uma vez e guarda no cache; aqui fazemos igual).
const pesoGzip = new Map();
function kbComprimidos(url, corpo) {
  if (!pesoGzip.has(url)) pesoGzip.set(url, zlib.gzipSync(corpo).length);
  return pesoGzip.get(url);
}

/** Abre uma tela inteira: a página primeiro, depois os arquivos dela ao mesmo tempo. Devolve { ms, bytes, erros }. */
async function abrirTela(base, url) {
  const ini = performance.now();
  let bytes = 0, erros = 0;
  const buscar = async (u) => {
    try {
      const r = await fetch(base + u);
      const corpo = Buffer.from(await r.arrayBuffer());
      if (!r.ok) erros++;
      bytes += kbComprimidos(u, corpo); // peso comprimido: é o que trafega na Vercel
      return corpo.toString('utf8');
    } catch (e) { erros++; return ''; }
  };
  const html = await buscar(url);
  // O navegador abre no máximo 6 conexões ao mesmo tempo com o mesmo site: fazemos igual (mais que isso seria irreal).
  const fila = dependencias(html, url);
  await Promise.all(Array.from({ length: 6 }, async () => { while (fila.length) await buscar(fila.shift()); }));
  return { ms: performance.now() - ini, bytes, erros };
}

async function medirTelas(base) {
  const saida = [];
  for (const t of TELAS) {
    await abrirTela(base, t.url); // aquecimento: a primeira abertura não vale
    const tempos = [];
    let kb = 0, erros = 0;
    for (let i = 0; i < REPETICOES; i++) {
      const r = await abrirTela(base, t.url);
      tempos.push(r.ms); kb = r.bytes / 1024; erros += r.erros;
    }
    tempos.sort((x, y) => x - y);
    saida.push({ id: t.id, nome: t.nome, p50: Math.round(D.percentil(tempos, 0.5)), p95: Math.round(D.percentil(tempos, 0.95)), kb: Math.round(kb), erros });
  }
  return saida;
}

/** N usuários ao mesmo tempo, cada um abrindo 5 telas em sequência. */
async function medirCarga(base, n) {
  const tempos = [];
  let erros = 0;
  const ini = performance.now();
  await Promise.all(Array.from({ length: n }, async (_, u) => {
    for (let i = 0; i < 5; i++) {
      const r = await abrirTela(base, TELAS[(u + i) % TELAS.length].url);
      tempos.push(r.ms); erros += r.erros;
    }
  }));
  const seg = (performance.now() - ini) / 1000;
  tempos.sort((x, y) => x - y);
  return { usuarios: n, p50: Math.round(D.percentil(tempos, 0.5)), p95: Math.round(D.percentil(tempos, 0.95)), erros, telasPorSegundo: Math.round(tempos.length / seg) };
}

async function principal() {
  const a = argumentos(process.argv);
  conferirEndereco(a.base);
  const base = a.base.replace(/\/$/, '');
  try { await fetch(base + '/app/entrar.html'); } catch (e) { console.error(`Não consegui falar com ${base}. Suba o servidor antes (python servidor.py).`); process.exit(2); }
  const telas = await medirTelas(base);
  const carga = [];
  for (const n of USUARIOS) carga.push(await medirCarga(base, n));
  // erros da medição de tempo entram como erros do nível de 1 usuário
  carga[0].erros += telas.reduce((s, t) => s + t.erros, 0);

  let anteriores = [];
  if (a.anteriores && fs.existsSync(a.anteriores)) {
    try { anteriores = JSON.parse(fs.readFileSync(a.anteriores, 'utf8')); } catch (e) { console.error('Aviso: histórico de desempenho ilegível, comparo só com os limites.'); }
  }
  const medidas = { telas, carga };
  const avaliacao = D.avaliar(medidas, anteriores);
  const resultado = Object.assign({ versao: 1, data: new Date().toISOString(), base: 'localhost', status: avaliacao.status, resumo: avaliacao.resumo, itens: avaliacao.itens }, medidas);
  fs.mkdirSync(a.saida, { recursive: true });
  fs.writeFileSync(path.join(a.saida, 'desempenho.json'), JSON.stringify(resultado, null, 1));
  console.log(`Desempenho: ${D.TEXTO[resultado.status]} — ${resultado.resumo}`);
  resultado.itens.filter((i) => i.status !== 'bom').forEach((i) => console.log(`  [${D.TEXTO[i.status]}] ${i.nome}: ${Math.round(i.valor)} ${i.unidade}. ${i.motivo}`));
  // Reprova o CI só por algo objetivo: passou do limite fixo ou deu erro. Piora relativa (máquina do CI oscila) só avisa no relatório.
  const reprovou = resultado.itens.some((i) => i.status === 'ruim' && (i.unidade === 'erros' || i.valor > i.limite));
  process.exit(reprovou ? 1 : 0);
}

if (require.main === module) principal().catch((e) => { console.error('Medição falhou:', e); process.exit(2); });
module.exports = { dependencias, conferirEndereco };
