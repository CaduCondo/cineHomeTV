/**
 * GET /api/saude  (função da Vercel) — diagnóstico do ambiente (issue #304).
 * Sem login: devolve só o nome do projeto da chave e "sim/não" das variáveis; nunca o valor de nenhuma.
 * O painel do administrador compara com o projeto que o site usa e avisa se forem diferentes.
 */
const { diagnosticar } = require('../lib/diagnostico');

module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ codigo: 'metodo_invalido' });
  return res.status(200).json(Object.assign({ ok: true }, diagnosticar(process.env)));
};
