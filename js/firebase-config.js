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
  function ambienteDoHost(host) {
    return host === 'caducondo.github.io' ? 'prod' : 'dev';
  }
  var api = { CONFIG: CONFIG, ambienteDoHost: ambienteDoHost, atual: function (host) { return CONFIG[ambienteDoHost(host)]; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CLFirebaseConfig = api;
})(typeof window !== 'undefined' ? window : this);
