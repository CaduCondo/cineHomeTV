/**
 * CineHomeTV — LOGIN DE VERDADE PELO FIREBASE (issues #17 e #19).
 *
 * Mesmos métodos do serviço de teste (js/auth.js), para as telas não mudarem:
 * entrar, sessao, sair, batimento, planoAtual, periodos, contratar, criarUsuario, pedirRecuperacao.
 *
 * Por que falar com o Firebase pelos endereços REST (fetch) e não pelo pacote do Firebase:
 *  - o app não tem "build"; o pacote do Firebase tem mais de 1 MB e pesaria em TV fraca;
 *  - com fetch dá para testar tudo com um Firebase falso (tests/unit/auth-firebase.test.js)
 *    e com o emulador (tests/api/login-firebase.test.js).
 *
 * Segurança (docs/SEGURANCA.md):
 *  - a senha vai só para o Firebase (HTTPS); nada de senha guardada no aparelho;
 *  - usuário inexistente, senha errada ou conta sem cadastro: SEMPRE a mesma resposta;
 *  - bloqueio por tentativas no aparelho (reusa CLRules.BloqueioTentativas) + o bloqueio do próprio Firebase;
 *  - o papel (admin/cliente) e o plano vêm do banco, protegidos pelas regras (firestore.rules);
 *  - criar usuário e contratar plano são feitos SÓ pelo servidor (funções da Vercel).
 */
(function (root) {
  'use strict';

  var R = root.CLRules || (typeof require === 'function' ? require('./rules.js') : null);
  /** O usuário numérico vira um e-mail interno só para o Firebase (igual a lib/criarUsuario.js). */
  var DOMINIO = '@cinehometv.app';
  var CHAVE_SESSAO = 'cl.sessao';
  var CHAVE_TOKEN = 'cl.fb.token';
  var CHAVE_BLOQUEIO = 'cl.fb.bloqueio';
  /** Renova o token um minuto antes de vencer (evita chamada recusada no meio do caminho). */
  var FOLGA_TOKEN_MS = 60000;

  /** Endereços oficiais do Google. Nos testes com emulador trocamos por http://127.0.0.1:... */
  var URLS_PADRAO = {
    auth: 'https://identitytoolkit.googleapis.com',
    token: 'https://securetoken.googleapis.com',
    firestore: 'https://firestore.googleapis.com'
  };

  /* ---------- leitura dos documentos do Firestore (formato REST) ---------- */

  /** Converte um valor do Firestore REST ({stringValue:..}, {timestampValue:..}) para JS. Datas viram milissegundos. */
  function valor(v) {
    if (!v) return undefined;
    if ('stringValue' in v) return v.stringValue;
    if ('integerValue' in v) return Number(v.integerValue);
    if ('doubleValue' in v) return v.doubleValue;
    if ('booleanValue' in v) return v.booleanValue;
    if ('nullValue' in v) return null;
    if ('timestampValue' in v) return Date.parse(v.timestampValue);
    return undefined;
  }
  function campos(doc) {
    var f = (doc && doc.fields) || {}, o = {};
    Object.keys(f).forEach(function (k) { o[k] = valor(f[k]); });
    return o;
  }
  /** uid dentro do token de login (JWT: o meio é um JSON em base64url com `user_id`). '' se não der para ler. */
  function uidDoToken(idToken) {
    try {
      var meio = String(idToken || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      while (meio.length % 4) meio += '=';
      var json = typeof atob === 'function' ? atob(meio) : Buffer.from(meio, 'base64').toString('binary');
      var d = JSON.parse(json);
      return d.user_id || d.sub || '';
    } catch (e) { return ''; }
  }
  /** Períodos guardados (milissegundos) -> com Date, que é o que js/rules.js espera. */
  function periodosComoDatas(lista) {
    return (lista || []).map(function (p) {
      return { plano: p.plano, telas: p.telas, inicio: new Date(p.inicio), fim: p.fim === null || p.fim === undefined ? null : new Date(p.fim) };
    });
  }

  /**
   * opcoes: { storage, config: {apiKey, projectId}, fetch?, relogio?, apiBase?, urls? }
   *  - apiBase: onde estão as funções do servidor (vazio = mesmo endereço do site).
   *  - urls: só para os testes com emulador.
   */
  function ServicoAuthFirebase(opcoes) {
    this.storage = opcoes.storage;
    this.config = opcoes.config;
    this.fetch = opcoes.fetch || (root.fetch ? root.fetch.bind(root) : null);
    this.agora = opcoes.relogio || function () { return Date.now(); };
    this.apiBase = opcoes.apiBase || '';
    this.urls = Object.assign({}, URLS_PADRAO, opcoes.urls || {});
    this.modo = 'firebase';
    this.MSG_RECUPERACAO = 'Se houver um cadastro com e-mail, enviamos um código. Ele vale 1 minuto.';
  }

  /* ---------- armazenamento local (só sessão e token; nunca a senha) ---------- */

  ServicoAuthFirebase.prototype._ler = function (chave) {
    var v = this.storage.getItem(chave);
    return v ? JSON.parse(v) : null;
  };
  ServicoAuthFirebase.prototype._gravar = function (chave, v) { this.storage.setItem(chave, JSON.stringify(v)); };

  ServicoAuthFirebase.prototype._bloqueio = function () {
    var o = this._ler(CHAVE_BLOQUEIO);
    return o ? R.BloqueioTentativas.restaurar(o) : new R.BloqueioTentativas();
  };

  /* ---------- chamadas ao Firebase ---------- */

  /** POST JSON e devolve { ok, status, corpo }. Se a rede cair, a promessa é rejeitada (a tela mostra "sem rede"). */
  ServicoAuthFirebase.prototype._post = function (url, corpo, cabecalhos) {
    var h = Object.assign({ 'Content-Type': 'application/json' }, cabecalhos || {});
    return this.fetch(url, { method: 'POST', headers: h, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) })
      .then(function (r) { return r.json().then(function (c) { return { ok: r.ok, status: r.status, corpo: c }; }, function () { return { ok: false, status: r.status, corpo: null }; }); });
  };

  /** Lê um documento (ou uma coleção) do Firestore com o token de quem está logado. As regras decidem se pode. */
  ServicoAuthFirebase.prototype._lerDoc = function (caminho, idToken) {
    var url = this.urls.firestore + '/v1/projects/' + this.config.projectId + '/databases/(default)/documents/' + caminho;
    return this.fetch(url, { method: 'GET', headers: { Authorization: 'Bearer ' + idToken } })
      .then(function (r) { return r.ok ? r.json() : null; });
  };

  /** Token válido de quem está logado (renova se venceu). null se não há login ou a renovação falhou. */
  ServicoAuthFirebase.prototype._token = function () {
    var t = this._ler(CHAVE_TOKEN), self = this;
    if (!t) return Promise.resolve(null);
    if (t.expiraEm - FOLGA_TOKEN_MS > this.agora()) return Promise.resolve(t.idToken);
    var url = this.urls.token + '/v1/token?key=' + encodeURIComponent(this.config.apiKey);
    return this.fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(t.refreshToken) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (c) {
        if (!c || !c.id_token) return null;
        self._gravar(CHAVE_TOKEN, { idToken: c.id_token, refreshToken: c.refresh_token, expiraEm: self.agora() + Number(c.expires_in) * 1000 });
        return c.id_token;
      });
  };

  /* ---------- login ---------- */

  /**
   * Tenta entrar. Resultados iguais aos do serviço de teste:
   * { ok:true, papel } ou { ok:false, codigo } com codigo em credenciais | bloqueado | plano_vencido.
   * O limite de telas ao mesmo tempo depende de o servidor registrar o aparelho (issue #20).
   */
  ServicoAuthFirebase.prototype.entrar = function (usuario, senha, aparelhoId) {
    var self = this, agora = this.agora();
    usuario = String(usuario || '');
    var bloq = this._bloqueio(), chaves = ['u:' + usuario, 'd:' + aparelhoId];
    var salvarBloqueio = function () { self._gravar(CHAVE_BLOQUEIO, bloq.salvar()); };
    var falhou = function (codigo) {
      chaves.forEach(function (k) { bloq.registrarFalha(k, agora); });
      salvarBloqueio();
      return { ok: false, codigo: codigo };
    };

    if (chaves.some(function (k) { return bloq.estado(k, agora).bloqueado; })) return Promise.resolve({ ok: false, codigo: 'bloqueado' });

    var url = this.urls.auth + '/v1/accounts:signInWithPassword?key=' + encodeURIComponent(this.config.apiKey);
    return this._post(url, { email: usuario + DOMINIO, password: String(senha || ''), returnSecureToken: true }).then(function (r) {
      if (!r.ok) {
        var msg = (r.corpo && r.corpo.error && r.corpo.error.message) || '';
        // O Firebase também bloqueia sozinho depois de muitas tentativas: mesma mensagem de bloqueio.
        if (msg.indexOf('TOO_MANY_ATTEMPTS') === 0) return { ok: false, codigo: 'bloqueado' };
        // Qualquer outro erro (usuário não existe, senha errada, conta desativada): mensagem ÚNICA.
        return falhou('credenciais');
      }
      return self._abrirSessao(r.corpo, usuario, aparelhoId, function () {
        chaves.forEach(function (k) { bloq.registrarSucesso(k); });
        salvarBloqueio();
      }).then(function (res) { return res.codigo === 'credenciais' ? falhou('credenciais') : res; });
    });
  };

  /**
   * Parte comum de entrar com senha e entrar com código: lê a conta e os planos no banco, confere plano vencido,
   * guarda token e sessão e avisa o servidor (telas ao mesmo tempo). `aoAutenticar` roda depois de achar a conta
   * (aqui o login por senha zera as tentativas erradas). Resultado: { ok:true, papel } | { ok:false, codigo }.
   */
  ServicoAuthFirebase.prototype._abrirSessao = function (tk, usuario, aparelhoId, aoAutenticar) {
    var self = this, agora = this.agora(), uid = tk.localId || uidDoToken(tk.idToken); // entrar com código não devolve localId: o uid vem dentro do token
    return Promise.all([self._lerDoc('usuarios/' + uid, tk.idToken), self._lerDoc('usuarios/' + uid + '/periodos', tk.idToken)]).then(function (docs) {
      // Conta sem cadastro no banco: não deveria existir; trata como credencial inválida (não revela nada).
      if (!docs[0]) return { ok: false, codigo: 'credenciais' };
      if (aoAutenticar) aoAutenticar();

      var u = campos(docs[0]);
      var periodos = ((docs[1] && docs[1].documents) || []).map(campos);
      // Sem plano (nunca teve ou venceu) ENTRA como tipo "sem_plano": vê só o conteúdo grátis e ainda consegue renovar (issue #359).
      // Quem fecha a lista importada é o servidor e a regra do banco; a tela só mostra o que o tipo pode ver.

      self._gravar(CHAVE_TOKEN, { idToken: tk.idToken, refreshToken: tk.refreshToken, expiraEm: agora + Number(tk.expiresIn) * 1000 });
      self._gravar(CHAVE_SESSAO, { usuario: usuario, uid: uid, papel: u.papel, aparelhoId: aparelhoId, entrouEm: agora, periodos: periodos });
      self._queda = null;
      // Telas ao mesmo tempo: o servidor registra este aparelho e derruba o mais antigo se passou do limite.
      // Se o servidor não responder (ex.: computador local, sem funções da Vercel) o login segue sem o controle.
      return self._avisarSessao('entrar', aparelhoId, tk.idToken).then(function () {
        return { ok: true, papel: u.papel, tipo: R.tipoDoUsuario(u.papel, periodosComoDatas(periodos), new Date(agora)) };
      });
    });
  };

  /** 'admin' | 'com_plano' | 'sem_plano' (ou null sem login). Calculado na hora: plano que venceu no meio da sessão vira sem_plano. */
  ServicoAuthFirebase.prototype.tipo = function () {
    var s = this.sessao();
    return s ? R.tipoDoUsuario(s.papel, periodosComoDatas(s.periodos || []), new Date(this.agora())) : null;
  };

  /**
   * Cadastro feito pelo próprio usuário (WhatsApp = login), em 2 passos com confirmação do E-MAIL (não do número).
   * 1) pedirCodigoCadastro: o servidor manda um código de 6 números para o e-mail.
   * 2) cadastrar (com o código): o servidor cria a conta SEM plano e o app já entra.
   * Resultados: { ok:true, ... } | { ok:false, codigo, erro, campo? }.
   */
  ServicoAuthFirebase.prototype._cadastroPost = function (corpo) {
    return this._post(this.apiBase + '/api/sessao', corpo).then(function (r) {
      if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel', erro: 'Não foi possível cadastrar agora. Tente de novo em instantes.' };
      if (!r.ok || !r.corpo.ok) return { ok: false, codigo: r.corpo.codigo || 'erro_interno', erro: r.corpo.erro || 'Não foi possível cadastrar agora.', campo: r.corpo.campo };
      return r.corpo;
    }).catch(function () { return { ok: false, codigo: 'sem_rede', erro: R.MENSAGENS.semRede }; });
  };
  ServicoAuthFirebase.prototype.pedirCodigoCadastro = function (dados) {
    var d = dados || {}, v = R.validarCadastro(d);
    if (!v.ok) return Promise.resolve({ ok: false, codigo: 'dados_invalidos', erro: v.erro, campo: v.campo });
    return this._cadastroPost({ acao: 'cadastro-pedir', usuario: d.usuario, email: d.email });
  };
  ServicoAuthFirebase.prototype.cadastrar = function (dados, aparelhoId) {
    var self = this, d = dados || {}, v = R.validarCadastro(d);
    if (!v.ok) return Promise.resolve({ ok: false, codigo: 'dados_invalidos', erro: v.erro, campo: v.campo });
    return this._cadastroPost({ acao: 'cadastrar', usuario: d.usuario, senha: d.senha, confirmar: d.confirmar, email: d.email, codigo: d.codigo }).then(function (r) {
      if (!r.ok) return r;
      return self.entrar(d.usuario, d.senha, aparelhoId); // conta criada: entra com o mesmo usuário e senha
    });
  };

  /** Sessão atual ({usuario, uid, papel, aparelhoId, periodos}) ou null. Síncrono: as telas usam no carregamento. */
  ServicoAuthFirebase.prototype.sessao = function () { return this._ler(CHAVE_SESSAO); };

  /** Sai: libera a vaga no servidor (se ele responder) e apaga sessão e token do aparelho. */
  ServicoAuthFirebase.prototype.sair = function () {
    var self = this, sessao = this.sessao();
    var liberar = sessao ? this._token().then(function (t) { return t ? self._avisarSessao('sair', sessao.aparelhoId, t) : null; }).catch(function () { return null; }) : Promise.resolve();
    return liberar.then(function () {
      self.storage.removeItem(CHAVE_SESSAO);
      self.storage.removeItem(CHAVE_TOKEN);
    });
  };

  /* ---------- telas ao mesmo tempo (função /api/sessao) ---------- */

  /** Marca o token guardado como vencido para o próximo uso renovar (relógio do aparelho atrasado, TV que dormiu). */
  ServicoAuthFirebase.prototype._expirarToken = function () {
    var t = this._ler(CHAVE_TOKEN);
    if (t) { t.expiraEm = 0; this._gravar(CHAVE_TOKEN, t); }
  };

  /**
   * Fala com /api/sessao. Resposta { ok, codigo } ou null quando o servidor não responde (sem rede, sem funções).
   * Nunca rejeita: quem chama decide o que fazer com null (login segue; batimento tenta de novo).
   */
  ServicoAuthFirebase.prototype._avisarSessao = function (acao, aparelhoId, idToken) {
    var self = this;
    return this._post(this.apiBase + '/api/sessao', { acao: acao, aparelhoId: aparelhoId }, { Authorization: 'Bearer ' + idToken })
      .then(function (r) {
        if (r.status === 401 && r.corpo && r.corpo.codigo === 'token_expirado') { self._expirarToken(); return null; } // token vencido: renova no próximo batimento, não desloga
        if (r.status === 401) return { ok: false, codigo: 'nao_autorizado' };
        return r.corpo && typeof r.corpo.ok === 'boolean' ? r.corpo : null;
      })
      .catch(function () { return null; });
  };

  /**
   * Batimento: o app chama a cada ~30 s. Devolve na hora o que já se sabe; o servidor é consultado em segundo plano.
   * Se outro aparelho entrou e tomou a tela, o servidor responde "derrubado" e o PRÓXIMO batimento devolve false
   * (o app então mostra o aviso). Servidor fora do ar: continua true (não derruba ninguém por falha de rede).
   */
  ServicoAuthFirebase.prototype.batimento = function () {
    var s = this.sessao(), self = this;
    if (!s || this._queda) return false;
    // Sem plano não ocupa tela nem tem limite a vigiar: não pinga o servidor (poupa o banco grátis quando há muitos cadastros).
    if (this.tipo() === 'sem_plano') return true;
    if (!this._pingando) {
      this._pingando = true;
      this._token().then(function (idToken) {
        if (!idToken) return null;
        return self._avisarSessao('batimento', s.aparelhoId, idToken);
      }).then(function (r) {
        if (r && r.codigo === 'derrubado') self._queda = 'derrubado';
        else if (r && r.codigo === 'nao_autorizado') self._queda = 'invalida'; // conta bloqueada ou sessão vencida: sai sem o aviso
      }).catch(function () { /* sem rede: tenta de novo no próximo batimento */ })
        .then(function () { self._pingando = false; });
    }
    return true;
  };
  /** Por que o batimento falhou: 'derrubado' (outro aparelho tomou a tela: mostra o aviso), 'invalida' (conta bloqueada) ou null. */
  ServicoAuthFirebase.prototype.motivoDaQueda = function () { return this._queda || null; };
  ServicoAuthFirebase.prototype.derrubarAparelho = function () { /* feito pelo servidor (lib/aparelhos.js) */ };

  /* ---------- planos (lidos no login) ---------- */

  ServicoAuthFirebase.prototype.periodos = function () {
    var s = this.sessao();
    return s ? periodosComoDatas(s.periodos) : [];
  };
  ServicoAuthFirebase.prototype.planoAtual = function () {
    return this.sessao() ? R.planoAtivo(this.periodos(), new Date(this.agora())) : null;
  };

  /** Contratar plano grava dinheiro/plano: só o servidor, depois da baixa do Pix (issues #29 e #59). */
  ServicoAuthFirebase.prototype.contratar = function () {
    return Promise.resolve({ ok: false, codigo: 'pelo_servidor' });
  };

  /* ---------- administrador: criar usuário (função /api/criar-usuario) ---------- */

  /**
   * dados: { modo:'auto'|'manual', usuario?, plano, telas }
   * Resultado: { ok:true, usuario, senha, periodo } ou { ok:false, codigo, erro? }
   * Quem confere se é administrador é o SERVIDOR (o token prova quem está pedindo).
   */
  ServicoAuthFirebase.prototype.criarUsuario = function (dados) {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado' };
      var corpo = { modo: dados.modo, plano: dados.plano, telas: dados.telas };
      if (dados.modo === 'manual') corpo.usuario = dados.usuario;
      return self._post(self.apiBase + '/api/criar-usuario', corpo, { Authorization: 'Bearer ' + idToken }).then(function (r) {
        if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel', erro: 'O servidor de criar usuário não respondeu. Ele funciona no site publicado (Vercel).' };
        if (!r.ok || !r.corpo.ok) return { ok: false, codigo: r.corpo.codigo || 'erro_interno', erro: r.corpo.erro };
        var p = r.corpo.periodo;
        return { ok: true, usuario: r.corpo.usuario, senha: r.corpo.senha, periodo: { plano: p.plano, telas: p.telas, inicio: new Date(p.inicio), fim: p.fim ? new Date(p.fim) : null } };
      });
    }).catch(function () {
      return { ok: false, codigo: 'sem_rede', erro: R.MENSAGENS.semRede };
    });
  };

  /* ---------- painel do administrador (issue #95): função /api/admin ---------- */

  /** Chama /api/admin com o token de quem está logado. O SERVIDOR confere se é administrador. */
  ServicoAuthFirebase.prototype._admin = function (corpo) {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado' };
      return self._post(self.apiBase + '/api/admin', corpo, { Authorization: 'Bearer ' + idToken }).then(function (r) {
        if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel', erro: 'O painel funciona no site publicado (Vercel).' };
        if (!r.ok || !r.corpo.ok) return { ok: false, codigo: r.corpo.codigo || 'erro_interno', erro: r.corpo.erro };
        return r.corpo;
      });
    }).catch(function () {
      return { ok: false, codigo: 'sem_rede', erro: R.MENSAGENS.semRede };
    });
  };
  /** Conteúdo grátis cadastrado pelo administrador (aparece para todos): o servidor valida licença e prova. */
  ServicoAuthFirebase.prototype.gratisSalvar = function (item) { return this._admin({ acao: 'gratis-salvar', item: item }); };
  ServicoAuthFirebase.prototype.gratisApagar = function (id) { return this._admin({ acao: 'gratis-apagar', id: id }); };
  /** Qualquer conta logada (com ou sem plano) lê. { ok, itens } */
  ServicoAuthFirebase.prototype.gratisListar = function () {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._token().then(function (t) {
      if (!t) return { ok: false, codigo: 'nao_autorizado' };
      return self._post(self.apiBase + '/api/sessao', { acao: 'gratis-listar' }, { Authorization: 'Bearer ' + t }).then(function (r) {
        return r.corpo && r.corpo.ok ? r.corpo : { ok: false, codigo: (r.corpo && r.corpo.codigo) || 'erro_interno' };
      });
    }).catch(function () { return { ok: false, codigo: 'sem_rede' }; });
  };
  /** { ok, usuarios, relatorio } */
  ServicoAuthFirebase.prototype.adminListar = function () { return this._admin({ acao: 'listar' }); };
  /** Bloqueia (true) ou libera (false). { ok, uid, bloqueado } */
  /** Pagamentos (02/jan/2027): { ok, resumo, pagamentos } | baixa { uid, plano, telas, valor, forma, pagoEm? } | estorno. */
  ServicoAuthFirebase.prototype.adminFinanceiro = function () { return this._admin({ acao: 'financeiro' }); };
  ServicoAuthFirebase.prototype.adminBaixa = function (dados) {
    return this._admin({ acao: 'baixa', uid: dados.uid, plano: dados.plano, telas: dados.telas, valor: dados.valor, forma: dados.forma, pagoEm: dados.pagoEm });
  };
  ServicoAuthFirebase.prototype.adminEstornar = function (pagamentoId) { return this._admin({ acao: 'estornar', pagamentoId: pagamentoId }); };

  ServicoAuthFirebase.prototype.adminDescartarPedido = function (uid) { return this._admin({ acao: 'descartar-pedido', uid: uid }); };

  /* ---------- pedido de plano do próprio usuário (função /api/sessao) ---------- */
  ServicoAuthFirebase.prototype._pedidoPlano = function (corpo) {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado' };
      return self._post(self.apiBase + '/api/sessao', corpo, { Authorization: 'Bearer ' + idToken }).then(function (r) {
        if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel', erro: 'Não foi possível falar com o servidor agora. Tente de novo.' };
        if (!r.ok || !r.corpo.ok) return { ok: false, codigo: r.corpo.codigo || 'erro_interno', erro: r.corpo.erro };
        return r.corpo;
      });
    }).catch(function () { return { ok: false, codigo: 'sem_rede', erro: R.MENSAGENS.semRede }; });
  };
  /** O usuário pede um plano (fica PENDENTE até o administrador dar a baixa). { ok, pedido:{plano,telas,centavos} } */
  ServicoAuthFirebase.prototype.pedirPlano = function (dados) { return this._pedidoPlano({ acao: 'pedir-plano', plano: (dados || {}).plano, telas: (dados || {}).telas }); };
  ServicoAuthFirebase.prototype.meuPedido = function () { return this._pedidoPlano({ acao: 'meu-pedido' }); };
  ServicoAuthFirebase.prototype.cancelarPedido = function () { return this._pedidoPlano({ acao: 'cancelar-pedido' }); };

  ServicoAuthFirebase.prototype.adminBloqueio = function (uid, bloquear) {
    return this._admin({ acao: bloquear ? 'bloquear' : 'liberar', uid: uid });
  };

  /**
   * Importar a lista no SERVIDOR e publicar para todos (função /api/importar). Uma etapa por chamada
   * (a função da Vercel tem tempo limite). Resultado { ok, ... } ou { ok:false, codigo, erro } com erro em português.
   */
  ServicoAuthFirebase.prototype.adminImportar = function (corpo) {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado', erro: 'Entre de novo para importar.' });
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado', erro: 'Entre de novo para importar.' };
      return self._post(self.apiBase + '/api/importar', corpo, { Authorization: 'Bearer ' + idToken }).then(function (r) {
        if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel', erro: r.status === 504 || r.status === 408 ? 'O servidor demorou demais nesta etapa. Tente de novo.' : 'A importação pelo servidor só funciona no site publicado (Vercel).' };
        if (!r.ok || !r.corpo.ok) {
          var c = r.corpo.codigo || 'erro_interno';
          return { ok: false, codigo: c, erro: r.corpo.erro || (c === 'nao_autorizado' ? 'Só o administrador importa a lista.' : c === 'sessao_invalida' ? 'Sua sessão expirou. Saia e entre de novo.' : 'Não foi possível importar. Tente de novo.') };
        }
        return r.corpo;
      });
    }).catch(function () { return { ok: false, codigo: 'sem_rede', erro: R.MENSAGENS.semRede }; });
  };

  /* ---------- Programação pelo servidor (EPG): função /api/epg ---------- */
  /** Programação de um canal pelo servidor da Vercel (o site https não alcança provedor http). Erro = Promise rejeitada. */
  ServicoAuthFirebase.prototype.epg = function (acao, id, limite) {
    var self = this;
    return this._token().then(function (t) {
      if (!t) throw new Error('sem login');
      return self.fetch(self.apiBase + '/api/epg?acao=' + acao + '&id=' + encodeURIComponent(id) + (limite ? '&limite=' + limite : ''), { headers: { Authorization: 'Bearer ' + t } });
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  };

  /* ---------- Conteúdos em Alta (issue #126): função /api/em-alta ---------- */
  /**
   * Avisa o servidor que o canal foi aberto. Sem rede/servidor: segue em silêncio (é só estatística).
   * #352 (plano grátis do banco): as aberturas ficam numa fila NO APARELHO e vão em lote, no máximo a cada EM_ALTA_LOTE_MS.
   * A primeira abertura da sessão vai na hora (o ranking não fica parado); as seguintes juntam e vão na próxima janela.
   */
  var EM_ALTA_LOTE_MS = 10 * 60 * 1000;
  ServicoAuthFirebase.prototype.emAltaRegistrar = function (nome) {
    var self = this;
    if (!this.sessao()) return Promise.resolve(false);
    var fila = this._emAltaFila || (this._emAltaFila = {});
    fila[nome] = (fila[nome] || 0) + 1;
    var agora = this.agora();
    if (this._emAltaEnviadoEm && agora - this._emAltaEnviadoEm < EM_ALTA_LOTE_MS) return Promise.resolve(false);
    this._emAltaEnviadoEm = agora;
    this._emAltaFila = {};
    return this._token().then(function (t) {
      if (!t) return false;
      return Promise.all(Object.keys(fila).map(function (n) { return self._post(self.apiBase + '/api/em-alta', { nome: n, n: fila[n] }, { Authorization: 'Bearer ' + t }); })).then(function () { return true; });
    }).catch(function () { return false; });
  };
  /** Os 10 canais mais abertos agora: lista de nomes, ou null quando o servidor não responde (a categoria mostra o aviso). */
  ServicoAuthFirebase.prototype.emAltaTop = function () {
    var self = this;
    if (!this.sessao()) return Promise.resolve(null);
    return this._token().then(function (t) {
      if (!t) return null;
      return self.fetch(self.apiBase + '/api/em-alta', { headers: { Authorization: 'Bearer ' + t } }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { return j && j.canais ? j.canais.map(function (c) { return c.nome; }) : null; });
    }).catch(function () { return null; });
  };

  /* ---------- dados do TMDB (issues #160/#168): função /api/titulo, com cache no banco ---------- */
  /** { tipo: 'filme'|'serie', titulo, ano } → dados do TMDB, ou null (sem servidor/sem dados: a tela segue sem eles). */
  ServicoAuthFirebase.prototype.tmdbTitulo = function (tipo, titulo, ano) {
    var self = this;
    if (!this.sessao()) return Promise.resolve(null);
    return this._token().then(function (t) {
      if (!t) return null;
      var q = new URLSearchParams({ tipo: tipo, titulo: titulo }); if (ano) q.set('ano', String(ano));
      return self.fetch(self.apiBase + '/api/titulo?' + q, { headers: { Authorization: 'Bearer ' + t } }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { return j && j.dados ? j.dados : null; });
    }).catch(function () { return null; });
  };

  /** País e idioma de vários títulos de uma vez (preenche o filtro País): { tipo, itens:[{id,titulo,ano}] } → { id: ficha } ou null. */
  ServicoAuthFirebase.prototype.tmdbPaises = function (tipo, itens) {
    var self = this;
    if (!this.sessao()) return Promise.resolve(null);
    return this._token().then(function (t) {
      if (!t) return null;
      return self.fetch(self.apiBase + '/api/paises', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: tipo, itens: itens }) })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.fichas ? j.fichas : null; });
    }).catch(function () { return null; });
  };

  /* ---------- legendas da internet (issue #392): função /api/legendas; a chave do OpenSubtitles fica só no servidor ---------- */
  /** acao 'buscar' ou 'baixar' + parâmetros → { ok, legendas | vtt } ou { ok:false, codigo }. Nunca rejeita: falha de rede vira 'indisponivel'. */
  ServicoAuthFirebase.prototype.legendas = function (params) {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._token().then(function (t) {
      if (!t) return { ok: false, codigo: 'nao_autorizado' };
      return self.fetch(self.apiBase + '/api/legendas?' + new URLSearchParams(params), { headers: { Authorization: 'Bearer ' + t } })
        .then(function (r) { return r.json(); });
    }).catch(function () { return { ok: false, codigo: 'indisponivel' }; });
  };

  /** Página do ator: nome → { foto, nascimento, local, bio, filmografia[{titulo, ano, papel, nota, data}] } do TMDB, ou null. */
  ServicoAuthFirebase.prototype.tmdbAtor = function (nome) {
    var self = this;
    if (!this.sessao()) return Promise.resolve(null);
    return this._token().then(function (t) {
      if (!t) return null;
      return self.fetch(self.apiBase + '/api/ator?' + new URLSearchParams({ nome: nome }), { headers: { Authorization: 'Bearer ' + t } })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.dados ? j.dados : null; });
    }).catch(function () { return null; });
  };

  /** Tudo sobre um jogo de futebol (#368): { dados } ou { semDados, motivo, detalhe } (o servidor guarda a chave da API-Football). */
  ServicoAuthFirebase.prototype.jogo = function (casa, fora, inicio) {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ semDados: true, motivo: 'indisponivel' });
    return this._token().then(function (t) {
      if (!t) return { semDados: true, motivo: 'indisponivel' };
      return self.fetch(self.apiBase + '/api/jogo?' + new URLSearchParams({ casa: casa, fora: fora, inicio: String(inicio) }), { headers: { Authorization: 'Bearer ' + t } })
        .then(function (r) { return r.ok ? r.json() : { semDados: true, motivo: 'indisponivel' }; });
    }).catch(function () { return { semDados: true, motivo: 'indisponivel' }; });
  };

  /* ---------- Indicações da Semana (issue #126): documento catalogo/indicacoes (todos leem, só o administrador grava) ---------- */
  ServicoAuthFirebase.prototype.indicacoesLer = function () {
    var self = this;
    if (!this.sessao()) return Promise.resolve(null);
    return this._token().then(function (t) {
      if (!t) return null;
      return self._lerDoc('catalogo/indicacoes', t).then(function (d) { return d && d.fields && d.fields.nomes ? JSON.parse(valor(d.fields.nomes) || '[]') : []; });
    }).catch(function () { return null; });
  };
  ServicoAuthFirebase.prototype.indicacoesGravar = function (nomes) {
    var self = this;
    return this._token().then(function (t) {
      if (!t) return { ok: false, codigo: 'nao_autorizado' };
      return self._escreverCatalogo('PATCH', 'indicacoes', { nomes: { stringValue: JSON.stringify(nomes) } }, t).then(function () { return { ok: true }; });
    }).catch(function (e) { return { ok: false, codigo: (e && e.codigo) || 'sem_rede', erro: e && e.codigo ? undefined : R.MENSAGENS.semRede }; });
  };

  /* ---------- lista publicada para todos (issue #97): coleção catalogo/ do Firestore ---------- */
  // Regras (firestore.rules): todo logado lê; só o administrador grava e apaga. O banco é quem barra o cliente.

  ServicoAuthFirebase.prototype._urlCatalogo = function (id) {
    return this.urls.firestore + '/v1/projects/' + this.config.projectId + '/databases/(default)/documents/catalogo/' + id;
  };
  /** Grava (PATCH) ou apaga (DELETE) um documento de catalogo/. Recusado pelo banco -> erro com codigo. */
  ServicoAuthFirebase.prototype._escreverCatalogo = function (metodo, id, campos, idToken) {
    var corpo = campos ? JSON.stringify({ fields: campos }) : undefined;
    return this.fetch(this._urlCatalogo(id), { method: metodo, headers: { Authorization: 'Bearer ' + idToken, 'Content-Type': 'application/json' }, body: corpo })
      .then(function (r) {
        if (r.ok || (metodo === 'DELETE' && r.status === 404)) return true;
        var e = new Error('catalogo ' + r.status); e.codigo = r.status === 403 || r.status === 401 ? 'nao_autorizado' : 'erro_interno'; throw e;
      });
  };

  /**
   * Publica a lista: grava os pedaços novos, DEPOIS troca o catalogo/atual (quem baixar no meio pega a versão antiga
   * inteira, nunca metade), e por fim apaga os pedaços da versão anterior. Resultado: { ok, versao } ou { ok:false, codigo }.
   */
  ServicoAuthFirebase.prototype.publicarLista = function (meta, pedacos) {
    var self = this, versao = String(this.agora());
    var ids = pedacos.map(function (_, i) { return 'p-' + versao + '-' + i; });
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado' };
      return self._lerDoc('catalogo/atual', idToken).then(function (antigo) {
        var idsAntigos = antigo ? JSON.parse(valor(antigo.fields.pedacos) || '[]') : [];
        // Um pedaço por vez: cada um tem até ~700 KB e a TV/celular pode ter internet fraca.
        var cadeia = Promise.resolve();
        ids.forEach(function (id, i) { cadeia = cadeia.then(function () { return self._escreverCatalogo('PATCH', id, { json: { stringValue: pedacos[i] } }, idToken); }); });
        return cadeia.then(function () {
          return self._escreverCatalogo('PATCH', 'atual', { versao: { stringValue: versao }, meta: { stringValue: JSON.stringify(meta) }, pedacos: { stringValue: JSON.stringify(ids) } }, idToken);
        }).then(function () {
          return Promise.all(idsAntigos.map(function (id) { return self._escreverCatalogo('DELETE', id, null, idToken); }));
        }).then(function () { return { ok: true, versao: versao }; });
      });
    }).catch(function (e) {
      return { ok: false, codigo: (e && e.codigo) || 'sem_rede', erro: e && e.codigo ? undefined : R.MENSAGENS.semRede };
    });
  };

  /** Versão publicada: { ok, versao, meta, pedacos } ou { ok, versao:null } quando não há. */
  ServicoAuthFirebase.prototype.versaoPublicada = function () {
    var self = this;
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado' };
      return self._lerDoc('catalogo/atual', idToken).then(function (d) {
        if (!d) return { ok: true, versao: null };
        var c = campos(d);
        return { ok: true, versao: c.versao, meta: JSON.parse(c.meta || '{}'), pedacos: JSON.parse(c.pedacos || '[]') };
      });
    });
  };

  /** Texto JSON de um pedaço. Sem o pedaço (apagado no meio da troca): erro, quem chamou tenta de novo depois. */
  ServicoAuthFirebase.prototype.baixarPedaco = function (id) {
    var self = this;
    return this._token().then(function (idToken) { return self._lerDoc('catalogo/' + id, idToken); }).then(function (d) {
      if (!d) throw new Error('A lista publicada está incompleta. Tente de novo em alguns minutos.');
      return campos(d).json;
    });
  };

  /* ---------- esqueci minha senha ---------- */

  /* ---------- esqueci minha senha (issues #439-#441): função /api/recuperar ---------- */

  /**
   * Pede o código por e-mail. `identificador` = usuário (13 números) ou e-mail. A resposta é SEMPRE a mesma
   * (não revela se existe cadastro). { ok:true, mensagem, validadeSegundos, reenviarEmSegundos } ou { ok:false, erro }.
   */
  ServicoAuthFirebase.prototype.pedirRecuperacao = function (identificador) {
    var padrao = { ok: true, mensagem: this.MSG_RECUPERACAO, validadeSegundos: R.CODIGO.VALIDADE_S, reenviarEmSegundos: R.CODIGO.REENVIO_S };
    return this._post(this.apiBase + '/api/recuperar', { acao: 'pedir', identificador: String(identificador || '') }).then(function (r) {
      if (!r.corpo || !r.ok) return { ok: false, erro: 'Não foi possível enviar agora. Tente de novo em instantes.' };
      return Object.assign({}, padrao, r.corpo.mensagem ? { mensagem: r.corpo.mensagem } : {});
    }).catch(function () { return { ok: false, erro: R.MENSAGENS.semRede }; });
  };

  /**
   * Confere o código e, estando certo, já entra (como o login normal: plano, telas, sessão).
   * { ok:true, papel } | { ok:false, codigo:'codigo_invalido'|'plano_vencido'|'sem_rede'|'servidor_indisponivel' }.
   */
  ServicoAuthFirebase.prototype.confirmarRecuperacao = function (identificador, codigo, aparelhoId) {
    var self = this;
    return this._post(this.apiBase + '/api/recuperar', { acao: 'confirmar', identificador: String(identificador || ''), codigo: String(codigo || '') }).then(function (r) {
      if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel' };
      if (!r.ok || !r.corpo.ok) return { ok: false, codigo: r.corpo.codigo === 'codigo_invalido' ? 'codigo_invalido' : 'servidor_indisponivel' };
      var url = self.urls.auth + '/v1/accounts:signInWithCustomToken?key=' + encodeURIComponent(self.config.apiKey);
      return self._post(url, { token: r.corpo.customToken, returnSecureToken: true }).then(function (t) {
        if (!t.ok) return { ok: false, codigo: 'codigo_invalido' };
        return self._abrirSessao(t.corpo, r.corpo.usuario, aparelhoId, null).then(function (res) {
          return res.codigo === 'credenciais' ? { ok: false, codigo: 'codigo_invalido' } : res;
        });
      });
    }).catch(function () { return { ok: false, codigo: 'sem_rede' }; });
  };

  /** E-mail cadastrado na própria conta (ou ''), lido do banco com o token de quem está logado. */
  ServicoAuthFirebase.prototype.meuEmail = function () {
    var self = this, sessao = this.sessao();
    if (!sessao) return Promise.resolve('');
    return this._token().then(function (t) {
      if (!t) return '';
      return self._lerDoc('usuarios/' + sessao.uid, t).then(function (d) { return d ? (campos(d).email || '') : ''; });
    }).catch(function () { return ''; });
  };

  /** Cadastra ou troca o e-mail da própria conta. { ok:true, email } | { ok:false, codigo, erro }. */
  ServicoAuthFirebase.prototype.salvarEmail = function (email) {
    var self = this;
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado' };
      return self._post(self.apiBase + '/api/recuperar', { acao: 'salvar-email', email: String(email || '') }, { Authorization: 'Bearer ' + idToken }).then(function (r) {
        if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel', erro: 'O servidor não respondeu. Ele funciona no site publicado (Vercel).' };
        return r.corpo;
      });
    }).catch(function () { return { ok: false, codigo: 'sem_rede', erro: R.MENSAGENS.semRede }; });
  };

  /**
   * Troca a senha da própria conta (depois do código do "Esqueci minha senha"). Vale a mesma regra da senha do login.
   * { ok:true } | { ok:false, codigo:'senha_fraca'|'nao_autorizado'|'login_recente'|'sem_rede'|'servidor_indisponivel', erro }.
   * O Firebase troca os tokens ao mudar a senha: guardamos os novos para o aparelho continuar logado.
   */
  ServicoAuthFirebase.prototype.trocarSenha = function (nova) {
    var self = this, v = R.validarSenha(nova);
    if (!v.ok) return Promise.resolve({ ok: false, codigo: 'senha_fraca', erro: v.erro, faltando: v.faltando });
    if (!this.sessao()) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._token().then(function (idToken) {
      if (!idToken) return { ok: false, codigo: 'nao_autorizado' };
      var url = self.urls.auth + '/v1/accounts:update?key=' + encodeURIComponent(self.config.apiKey);
      return self._post(url, { idToken: idToken, password: String(nova), returnSecureToken: true }).then(function (r) {
        if (!r.corpo) return { ok: false, codigo: 'servidor_indisponivel', erro: 'O servidor não respondeu. Tente de novo.' };
        if (!r.ok || !r.corpo.idToken) return { ok: false, codigo: 'servidor_indisponivel', erro: 'Não foi possível trocar a senha agora. Você pode tentar de novo em Perfil.' };
        self._gravar(CHAVE_TOKEN, { idToken: r.corpo.idToken, refreshToken: r.corpo.refreshToken, expiraEm: self.agora() + Number(r.corpo.expiresIn) * 1000 });
        return { ok: true };
      });
    }).catch(function () { return { ok: false, codigo: 'sem_rede', erro: R.MENSAGENS.semRede }; });
  };

  var API = { ServicoAuthFirebase: ServicoAuthFirebase, DOMINIO: DOMINIO };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLAuthFirebase = API;
})(typeof window !== 'undefined' ? window : globalThis);
