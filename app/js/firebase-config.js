/**
 * Configuração pública do Firebase (login e banco).
 * Estes valores NÃO são segredo: identificam o projeto. Quem protege os dados são as regras
 * de segurança (firestore.rules) e o login. A chave de serviço (essa sim secreta) nunca fica aqui.
 * Ambiente: localhost e endereços de teste usam DEV; o endereço oficial usa PROD.
 */
(function (root) {
  var CONFIG = {
    dev: {
      apiKey: 'AIzaSyDCozUc87E6OJyF5875dkDAMg51q5TqpNI', authDomain: 'cinehometv-dev.firebaseapp.com', projectId: 'cinehometv-dev',
      storageBucket: 'cinehometv-dev.firebasestorage.app', messagingSenderId: '996328681817', appId: '1:996328681817:web:df5dec81301ded02609c48'
    },
    prod: {
      apiKey: 'AIzaSyAasufm3rZufh20qyIyE1SOFQD-SNSLfp0', authDomain: 'cinehometv-prod.firebaseapp.com', projectId: 'cinehometv-prod',
      storageBucket: 'cinehometv-prod.firebasestorage.app', messagingSenderId: '706561670324', appId: '1:706561670324:web:9462783f8d96c98052ebe1'
    }
  };
  /* Qual ambiente usar para um endereço (host). Só o site oficial usa PROD. */
  function ambienteDoHost(host, pedido) {
    // Só no computador local dá para escolher o ambiente (?ambiente=prod): é como o administrador importa a lista
    // no PC (onde o servidor local alcança o provedor) e publica para a PRODUÇÃO. No site publicado nada muda.
    if (/^(localhost|127\.0\.0\.1)$/.test(host) && (pedido === 'prod' || pedido === 'dev')) return pedido;
    return host === 'caducondo.github.io' ? 'prod' : 'dev';
  }
  /**
   * Qual login usar: 'firebase' (contas de verdade) ou 'teste' (contas de exemplo guardadas no navegador).
   * O modo de teste só existe no computador local (localhost), para os testes automáticos e para demonstração.
   * Por quê: no site publicado ninguém pode "pular" o login de verdade pedindo o modo de teste.
   */
  function modoLogin(host, pedido) {
    return /^(localhost|127\.0\.0\.1)$/.test(host) && pedido === 'teste' ? 'teste' : 'firebase';
  }
  var api = { CONFIG: CONFIG, ambienteDoHost: ambienteDoHost, modoLogin: modoLogin, atual: function (host, pedido) { return CONFIG[ambienteDoHost(host, pedido)]; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CLFirebaseConfig = api;
})(typeof window !== 'undefined' ? window : this);
