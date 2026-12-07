/**
 * Erro de regra de negócio das funções do servidor, com código estável (o app traduz para português)
 * e o status HTTP da resposta. Compartilhado por criarUsuario e feedback (reuso, um lugar só).
 */
class ErroDeNegocio extends Error {
  constructor(codigo, status, mensagem) { super(mensagem || codigo); this.codigo = codigo; this.status = status || 400; }
}
module.exports = { ErroDeNegocio };
