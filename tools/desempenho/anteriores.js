#!/usr/bin/env node
/* Junta as medidas de desempenho das rodadas guardadas na branch historico-ci (uma lista, da mais antiga à mais nova)
   para o medir.js comparar. Uso: node tools/desempenho/anteriores.js <pasta do histórico> <DEV|PROD> <arquivo de saída> */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

function juntar(pasta, ambiente) {
  const dir = path.join(pasta, ambiente);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
    try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).desempenho; } catch (e) { return null; }
  }).filter((d) => d && Array.isArray(d.telas));
}

if (require.main === module) {
  const [pasta, ambiente, saida] = process.argv.slice(2);
  if (!pasta || !ambiente || !saida) { console.error('Uso: anteriores.js <pasta> <DEV|PROD> <saida.json>'); process.exit(2); }
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, JSON.stringify(juntar(pasta, ambiente)));
}
module.exports = { juntar };
