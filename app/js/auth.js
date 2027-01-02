/**
 * CineHomeTV — SERVIÇO DE LOGIN E USUÁRIOS.
 *
 * HOJE usa dados de TESTE guardados no navegador (para o Cadu navegar e para os
 * testes rodarem sem banco). DEPOIS troca para o Supabase (issue #22) sem mudar
 * as telas: elas só chamam os métodos desta classe.
 *
 * Princípios de segurança já valendo aqui (docs/SEGURANCA.md):
 *  - senha só como hash (nunca texto);
 *  - erro de usuário e de senha dão a MESMA resposta;
 *  - bloqueio por tentativas (também para usuário que não existe);
 *  - quem pode criar usuário é conferido NO SERVIÇO (o "servidor"), não na tela;
 *  - limite de telas online ao mesmo tempo e batimento do aparelho.
 *
 * Regras de negócio em js/rules.js e docs/REGRAS_DE_NEGOCIO.md.
 */
(function (root) {
  'use strict';

  var R = root.CLRules || (typeof require === 'function' ? require('./rules.js') : null);
  var DIA = 86400000;
  var CHAVE_DB = 'cl.mock.db';
  var CHAVE_SESSAO = 'cl.sessao';
  var CHAVE_BLOQUEIO = 'cl.mock.bloqueio';

  /**
   * Contas de TESTE (só existem neste modo de teste; NÃO são as contas reais).
   * A senha do administrador de verdade nunca entra no código.
   */
  var CONTAS_DE_TESTE = {
    admin: { usuario: '5511982069969', senha: 'Teste@123', papel: 'admin', descricao: 'Administrador de teste (plano Grátis, sem limite de telas)' },
    cliente: { usuario: '5511911111111', senha: 'Teste@222', email: 'cliente@teste.com', papel: 'cliente', descricao: 'Cliente de teste (plano Mensal, 2 telas)' },
    vencido: { usuario: '5511933333333', senha: 'Teste@444', papel: 'cliente', descricao: 'Cliente de teste com plano vencido' },
    pagante4: { usuario: '5511977777777', senha: 'Teste@888', papel: 'cliente', descricao: 'Pagante de teste: Trimestral com 4 telas, e um plano Mensal de 2 telas na fila' },
    lotado: { usuario: '5511955555555', senha: 'Teste@666', papel: 'cliente', descricao: 'Cliente de teste (1 tela) com a tela em uso por outro aparelho' }
  };

  /** Hash SHA-256 com sal (no navegador e no Node). Em contexto sem SubtleCrypto cai num hash simples (só no modo de teste). */
  function hash(texto) {
    var c = root.crypto || (typeof require === 'function' ? require('node:crypto').webcrypto : null);
    if (c && c.subtle) {
      return c.subtle.digest('SHA-256', new TextEncoder().encode(texto)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      });
    }
    var h = 5381;
    for (var i = 0; i < texto.length; i++) h = ((h << 5) + h + texto.charCodeAt(i)) >>> 0;
    return Promise.resolve('x' + h.toString(16));
  }

  function ServicoAuth(opcoes) {
    this.storage = opcoes.storage;
    this.agora = opcoes.relogio || function () { return Date.now(); };
    this.modo = 'teste';
    this.MSG_RECUPERACAO = 'Se houver um cadastro com e-mail, enviamos um código. Ele vale 1 minuto.';
  }

  /* ---------- armazenamento (troca para o Supabase depois) ---------- */

  ServicoAuth.prototype._ler = function (chave, padrao) {
    var v = this.storage.getItem(chave);
    return v ? JSON.parse(v) : padrao;
  };
  ServicoAuth.prototype._gravar = function (chave, valor) {
    this.storage.setItem(chave, JSON.stringify(valor));
  };

  /** Banco de teste: cria as contas de teste na primeira vez. */
  ServicoAuth.prototype._db = function () {
    var db = this._ler(CHAVE_DB, null);
    if (db) return Promise.resolve(db);
    var self = this, agora = this.agora();
    db = { usuarios: {}, aparelhos: {} };
    var criar = function (c, periodo) {
      var sal = 's' + c.usuario;
      return hash(sal + ':' + c.senha).then(function (h) {
        db.usuarios[c.usuario] = { usuario: c.usuario, papel: c.papel, sal: sal, senhaHash: h, email: c.email || null, periodos: [periodo] };
      });
    };
    return Promise.all([
      criar(CONTAS_DE_TESTE.admin, { plano: 'gratis', telas: 1, inicio: agora - DIA, fim: null }),
      criar(CONTAS_DE_TESTE.cliente, { plano: 'mensal', telas: 2, inicio: agora - 5 * DIA, fim: agora + 25 * DIA }),
      criar(CONTAS_DE_TESTE.vencido, { plano: 'mensal', telas: 1, inicio: agora - 40 * DIA, fim: agora - DIA }),
      criar(CONTAS_DE_TESTE.lotado, { plano: 'mensal', telas: 1, inicio: agora - 5 * DIA, fim: agora + 25 * DIA }),
      criar(CONTAS_DE_TESTE.pagante4, { plano: 'trimestral', telas: 4, inicio: agora - 20 * DIA, fim: agora + 3 * DIA })
    ]).then(function () {
      // plano seguinte do pagante de 4 telas: Mensal de 2 telas, começa quando o atual termina (empilha)
      db.usuarios[CONTAS_DE_TESTE.pagante4.usuario].periodos.push({ plano: 'mensal', telas: 2, inicio: agora + 3 * DIA, fim: agora + 33 * DIA });
      // aparelho "fixo": simula outro aparelho sempre online na conta lotada
      db.aparelhos[CONTAS_DE_TESTE.lotado.usuario] = [{ id: 'outro-aparelho', ultimoSinal: agora, fixo: true }];
      self._gravar(CHAVE_DB, db);
      return db;
    });
  };
  ServicoAuth.prototype._salvarDb = function (db) { this._gravar(CHAVE_DB, db); };

  /** Períodos do usuário como objetos com Date (o que o módulo de regras espera). */
  function periodosComoDatas(u) {
    return (u.periodos || []).map(function (p) {
      return { plano: p.plano, telas: p.telas, inicio: new Date(p.inicio), fim: p.fim === null ? null : new Date(p.fim) };
    });
  }
  function periodoParaGravar(p) {
    return { plano: p.plano, telas: p.telas, inicio: p.inicio.getTime(), fim: p.fim === null ? null : p.fim.getTime() };
  }

  ServicoAuth.prototype._bloqueio = function () {
    var o = this._ler(CHAVE_BLOQUEIO, null);
    return o ? R.BloqueioTentativas.restaurar(o) : new R.BloqueioTentativas();
  };

  /* ---------- login ---------- */

  /**
   * Tenta entrar. Resultados: { ok:true } ou { ok:false, codigo } com codigo em
   * credenciais | bloqueado | plano_vencido | limite_telas (+ telas).
   * Use R.mensagemDeErro(codigo) para o texto.
   */
  ServicoAuth.prototype.entrar = function (usuario, senha, aparelhoId) {
    var self = this, agora = this.agora();
    usuario = String(usuario || '');
    var bloq = this._bloqueio();
    var chaves = ['u:' + usuario, 'd:' + aparelhoId];
    var salvarBloqueio = function () { self._gravar(CHAVE_BLOQUEIO, bloq.salvar()); };

    if (chaves.some(function (k) { return bloq.estado(k, agora).bloqueado; })) {
      return Promise.resolve({ ok: false, codigo: 'bloqueado' });
    }
    return this._db().then(function (db) {
      var u = db.usuarios[usuario];
      // calcula o hash mesmo quando o usuário não existe (tempo parecido, não vaza se existe)
      return hash((u ? u.sal : 'sx') + ':' + String(senha || '')).then(function (h) {
        // Bloqueado pelo administrador (#95) cai na MESMA resposta de senha errada: não revela o bloqueio.
        if (!u || h !== u.senhaHash || u.bloqueado) {
          chaves.forEach(function (k) { bloq.registrarFalha(k, agora); });
          salvarBloqueio();
          return { ok: false, codigo: 'credenciais' };
        }
        chaves.forEach(function (k) { bloq.registrarSucesso(k); });
        salvarBloqueio();

        return self._abrirSessao(db, u, usuario, aparelhoId, agora);
      });
    });
  };

  /** Parte comum de entrar com senha e com código: confere plano e telas, registra o aparelho e guarda a sessão. */
  ServicoAuth.prototype._abrirSessao = function (db, u, usuario, aparelhoId, agora) {
    var self = this;
    var periodos = periodosComoDatas(u);
    var limite = R.telasPermitidas(periodos, u.papel, new Date(agora));
    var lista = (db.aparelhos[usuario] || []).map(function (a) { return { id: a.id, entrouEm: a.entrouEm || 0, derrubado: !!a.derrubado, ultimoSinal: a.fixo ? agora : a.ultimoSinal }; });
    // O NOVO aparelho sempre entra; se passar do limite de telas, o mais antigo é derrubado (e vê o aviso no próximo batimento).
    // Sem plano (limite 0) ENTRA como tipo "sem_plano" e não ocupa tela (issue #359); os demais seguem a regra das telas.
    var d = limite <= 0 ? { ok: true, derrubar: [], semPlano: true } : R.decidirEntrada(lista, aparelhoId, limite, agora);
    if (!d.ok) return { ok: false, codigo: 'plano_vencido' };

    var aps = (db.aparelhos[usuario] || []).filter(function (a) { return a.id !== aparelhoId; });
    aps.forEach(function (a) { if (d.derrubar.indexOf(a.id) >= 0) a.derrubado = true; });
    if (!d.semPlano) aps.push({ id: aparelhoId, entrouEm: agora, ultimoSinal: agora });
    db.aparelhos[usuario] = aps;
    u.ultimoAcesso = agora; // relatório "acessaram nos últimos 7 dias" (#95)
    self._salvarDb(db);
    self._gravar(CHAVE_SESSAO, { usuario: usuario, papel: u.papel, aparelhoId: aparelhoId, entrouEm: agora, periodos: u.periodos || [] });
    return { ok: true, papel: u.papel, tipo: R.tipoDoUsuario(u.papel, periodos, new Date(agora)) };
  };

  /** 'admin' | 'com_plano' | 'sem_plano' (ou null sem login). */
  ServicoAuth.prototype.tipo = function () {
    var s = this.sessao();
    if (!s) return null;
    return R.tipoDoUsuario(s.papel, periodosComoDatas({ periodos: s.periodos }), new Date(this.agora()));
  };

  /** Sessão atual ({usuario, papel, aparelhoId}) ou null. */
  ServicoAuth.prototype.sessao = function () { return this._ler(CHAVE_SESSAO, null); };

  /** Sai e libera a tela do aparelho. */
  ServicoAuth.prototype.sair = function () {
    var s = this.sessao(), self = this;
    this.storage.removeItem(CHAVE_SESSAO);
    return this._db().then(function (db) {
      if (s && db.aparelhos[s.usuario]) {
        db.aparelhos[s.usuario] = db.aparelhos[s.usuario].filter(function (a) { return a.id !== s.aparelhoId; });
        self._salvarDb(db);
      }
    });
  };

  /**
   * Batimento: o app chama a cada ~30 s para dizer "estou aberto".
   * Devolve false se o aparelho foi derrubado (aí o app deve sair).
   */
  ServicoAuth.prototype.batimento = function () {
    var s = this.sessao();
    if (!s) return false;
    if (this.tipo() === 'sem_plano') return true; // sem plano não ocupa tela (igual ao login de verdade)
    var db = this._ler(CHAVE_DB, null);
    if (!db) return false;
    var aps = db.aparelhos[s.usuario] || [], achou = false, derrubado = false;
    for (var i = 0; i < aps.length; i++) {
      if (aps[i].id !== s.aparelhoId) continue;
      achou = true; derrubado = !!aps[i].derrubado;
      if (!derrubado) aps[i].ultimoSinal = this.agora();
    }
    this._queda = achou && derrubado ? 'derrubado' : null;
    if (!achou || derrubado) return false;
    this._salvarDb(db);
    return true;
  };

  /** Por que o batimento falhou: 'derrubado' (outro aparelho entrou e tomou a tela: mostra o aviso) ou null. */
  ServicoAuth.prototype.motivoDaQueda = function () { return this._queda || null; };

  /** (Administrador/teste) tira um aparelho de online. */
  ServicoAuth.prototype.derrubarAparelho = function (usuario, aparelhoId) {
    var db = this._ler(CHAVE_DB, null);
    if (!db) return;
    db.aparelhos[usuario] = (db.aparelhos[usuario] || []).filter(function (a) { return a.id !== aparelhoId; });
    this._salvarDb(db);
  };

  /* ---------- planos ---------- */

  /** Período ativo do usuário logado (com Date) ou null. */
  ServicoAuth.prototype.planoAtual = function () {
    var s = this.sessao(), db = this._ler(CHAVE_DB, null);
    if (!s || !db || !db.usuarios[s.usuario]) return null;
    return R.planoAtivo(periodosComoDatas(db.usuarios[s.usuario]), new Date(this.agora()));
  };

  /** Todos os períodos (atual e futuros) do usuário logado. */
  ServicoAuth.prototype.periodos = function () {
    var s = this.sessao(), db = this._ler(CHAVE_DB, null);
    if (!s || !db || !db.usuarios[s.usuario]) return [];
    return periodosComoDatas(db.usuarios[s.usuario]);
  };

  /** Contrata um plano para o usuário logado (empilha). Cliente não escolhe Grátis nem Degustação. */
  ServicoAuth.prototype.contratar = function (dados) {
    var s = this.sessao(), self = this;
    if (!s) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._db().then(function (db) {
      var u = db.usuarios[s.usuario];
      var plano = R.PLANOS[dados.plano];
      if (!u || !plano) return { ok: false, codigo: 'plano_nao_permitido' };
      if (plano.soAdmin && u.papel !== 'admin') return { ok: false, codigo: 'plano_nao_permitido' };
      var p;
      try { p = R.novoPeriodo(periodosComoDatas(u), dados.plano, dados.telas, new Date(self.agora())); } catch (e) { return { ok: false, codigo: 'telas_invalidas' }; }
      u.periodos.push(periodoParaGravar(p));
      self._salvarDb(db);
      return { ok: true, periodo: p };
    });
  };

  /* ---------- administrador: criar usuário ---------- */

  /**
   * Cria usuário. SÓ administrador (conferido aqui, não na tela).
   * dados: { usuario (celular, 13 números), plano, telas }
   * Resultado: { ok:true, usuario, senha, periodo } ou { ok:false, codigo }
   */
  ServicoAuth.prototype.criarUsuario = function (dados) {
    var s = this.sessao(), self = this;
    if (!s) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._db().then(function (db) {
      var adm = db.usuarios[s.usuario];
      if (!adm || adm.papel !== 'admin') return { ok: false, codigo: 'nao_autorizado' };
      if (!R.PLANOS[dados.plano]) return { ok: false, codigo: 'plano_invalido' };

      // O usuário é sempre o celular com 13 números; não há mais usuário sorteado.
      var v = R.validarUsuario(dados.usuario);
      if (!v.ok) return { ok: false, codigo: 'usuario_invalido', erro: v.erro };
      if (db.usuarios[dados.usuario]) return { ok: false, codigo: 'usuario_existente' };
      var usuario = dados.usuario;
      var periodo;
      try { periodo = R.novoPeriodo([], dados.plano, dados.telas, new Date(self.agora())); } catch (e) { return { ok: false, codigo: 'telas_invalidas' }; }

      var senha = R.gerarSenha(), sal = 's' + usuario + Math.floor(Math.random() * 1e6);
      return hash(sal + ':' + senha).then(function (h) {
        db.usuarios[usuario] = { usuario: usuario, papel: 'cliente', sal: sal, senhaHash: h, email: null, periodos: [periodoParaGravar(periodo)], criadoPor: s.usuario };
        self._salvarDb(db);
        return { ok: true, usuario: usuario, senha: senha, periodo: periodo };
      });
    });
  };

  /**
   * Cadastro feito pelo próprio usuário (modo de teste, no navegador; o código é sempre 123456). Mesmas regras do servidor (lib/cadastro.js):
   * conta de cliente SEM plano; depois entra com o mesmo usuário e senha. Resultado igual ao do login de verdade.
   */
  ServicoAuth.prototype.pedirCodigoCadastro = function (dados) {
    var d = dados || {}, v = R.validarCadastro(d);
    if (!v.ok) return Promise.resolve({ ok: false, codigo: 'dados_invalidos', erro: v.erro, campo: v.campo });
    return this._db().then(function (db) {
      if (db.usuarios[d.usuario]) return { ok: false, codigo: 'usuario_existente', erro: 'Esse WhatsApp já tem cadastro. Use Entrar ou Esqueci minha senha.', campo: 'usuario' };
      var email = String(d.email).trim().toLowerCase();
      if (Object.keys(db.usuarios).some(function (k) { return db.usuarios[k].email === email; })) return { ok: false, codigo: 'email_em_uso', erro: 'Esse e-mail já está cadastrado em outra conta.', campo: 'email' };
      return { ok: true, validadeSegundos: 600, reenviarEmSegundos: 20 }; // modo de teste: o código é sempre 123456 (nada é enviado)
    });
  };
  ServicoAuth.prototype.cadastrar = function (dados, aparelhoId) {
    var self = this, d = dados || {};
    var v = R.validarCadastro(d);
    if (!v.ok) return Promise.resolve({ ok: false, codigo: 'dados_invalidos', erro: v.erro, campo: v.campo });
    if (String(d.codigo || '') !== '123456') return Promise.resolve({ ok: false, codigo: 'codigo_invalido', erro: 'Código inválido ou vencido. Confira os números ou peça outro código.', campo: 'codigo' });
    return this.pedirCodigoCadastro(d).then(function (p) {
      if (!p.ok) return p;
      return self._db().then(function (db) {
        var sal = 's' + d.usuario + Math.floor(Math.random() * 1e6);
        return hash(sal + ':' + d.senha).then(function (h) {
          db.usuarios[d.usuario] = { usuario: d.usuario, papel: 'cliente', sal: sal, senhaHash: h, email: String(d.email).trim().toLowerCase(), emailConfirmado: true, periodos: [], criadoPor: 'cadastro' };
          self._salvarDb(db);
          return self.entrar(d.usuario, d.senha, aparelhoId);
        });
      });
    });
  };

  /* ---------- painel do administrador (issue #95) ---------- */

  /** Confere no "banco" de teste se quem está logado é administrador (nunca confia só na tela). */
  ServicoAuth.prototype._admin = function (db) {
    var s = this.sessao(), adm = s && db.usuarios[s.usuario];
    return adm && adm.papel === 'admin' ? adm : null;
  };

  /** Mesmo formato do servidor (lib/adminUsuarios.js): { ok, usuarios, relatorio }. No teste, uid = usuário. */
  ServicoAuth.prototype.adminListar = function () {
    var self = this, agora = new Date(this.agora());
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      var bases = [];
      var usuarios = Object.keys(db.usuarios).sort().map(function (k) {
        var u = db.usuarios[k], periodos = periodosComoDatas(u);
        var base = { papel: u.papel, bloqueado: !!u.bloqueado, periodos: periodos, criadoEm: periodos.length ? periodos[0].inicio.getTime() : null, ultimoAcesso: u.ultimoAcesso || null };
        bases.push(base);
        var st = R.situacaoDoUsuario(base, agora), ativo = R.planoAtivo(periodos, agora), fim = R.fimDoAcesso(periodos);
        return { uid: k, usuario: k, papel: u.papel, situacao: st.codigo, situacaoTexto: st.texto, plano: ativo ? ativo.plano : null, telas: ativo ? ativo.telas : null,
          venceEm: fim ? fim.getTime() : null, venceEmDias: st.venceEmDias, criadoEm: base.criadoEm, ultimoAcesso: base.ultimoAcesso };
      });
      return { ok: true, usuarios: usuarios, relatorio: R.relatorioDeUsuarios(bases, agora) };
    });
  };

  /** Bloqueia (true) ou libera (false). Bloquear também derruba os aparelhos conectados da conta. */
  ServicoAuth.prototype.adminBloqueio = function (uid, bloquear) {
    var self = this;
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      var alvo = db.usuarios[uid];
      var v = R.podeAlterarBloqueio({ uid: self.sessao().usuario }, alvo ? { uid: uid, papel: alvo.papel } : null);
      if (!v.ok) return { ok: false, codigo: v.codigo };
      alvo.bloqueado = !!bloquear;
      if (bloquear) db.aparelhos[uid] = [];
      self._salvarDb(db);
      return { ok: true, uid: uid, bloqueado: !!bloquear };
    });
  };

  /* ---------- administrador: pagamentos e baixa manual (02/jan/2027), modo de teste ---------- */
  // Mesmas respostas do servidor (lib/pagamentos.js). Os pagamentos ficam em db.pagamentos (localStorage do teste).
  // A conta (validar, empilhar plano, somar receita) é do módulo js/regras-financeiro.js: a mesma do servidor.

  ServicoAuth.prototype.adminFinanceiro = function () {
    var self = this, F = root.CLFinanceiro || (typeof require === 'function' ? require('./regras-financeiro.js') : null);
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      return self.adminListar().then(function (l) {
        var pags = (db.pagamentos || []).slice().sort(function (a, b) { return b.pagoEm - a.pagoEm; });
        var pedidos = Object.keys(db.pedidos || {}).map(function (k) { return db.pedidos[k]; }).filter(function (p) { return p.estado === 'pendente'; })
          .map(function (p) { return { uid: p.uid, usuario: p.usuario, plano: p.plano, telas: p.telas, centavos: F.precoDoPlano(p.plano, p.telas), criadoEm: p.criadoEm }; })
          .sort(function (a, b) { return a.criadoEm - b.criadoEm; });
        return { ok: true, resumo: F.resumoFinanceiro(pags, l.usuarios, new Date(self.agora())), pagamentos: pags.slice(0, 50), pedidos: pedidos };
      });
    });
  };

  ServicoAuth.prototype.adminBaixa = function (dados) {
    var self = this, F = root.CLFinanceiro || (typeof require === 'function' ? require('./regras-financeiro.js') : null);
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      var alvo = db.usuarios[dados && dados.uid];
      if (!alvo) return { ok: false, codigo: 'usuario_inexistente', erro: 'Usuário não encontrado.' };
      var agora = new Date(self.agora());
      var v = F.validarBaixa(Object.assign({}, dados, { usuarioPapel: alvo.papel }), agora);
      if (!v.ok) return { ok: false, codigo: v.codigo, erro: v.erro };
      var periodo = R.novoPeriodo(periodosComoDatas(alvo), v.dados.plano, v.dados.telas, agora);
      var id = 'pg' + agora.getTime() + '-' + ((db.pagamentos || []).length + 1);
      var g = periodoParaGravar(periodo); g.id = 'pg-' + id;
      alvo.periodos.push(g);
      db.pagamentos = db.pagamentos || [];
      db.pagamentos.push({ id: id, uid: dados.uid, usuario: alvo.usuario, plano: v.dados.plano, telas: v.dados.telas, centavos: v.dados.centavos, forma: v.dados.forma, pagoEm: v.dados.pagoEm, periodoId: g.id, estornado: false });
      if (db.pedidos) delete db.pedidos[dados.uid]; // a baixa atende o pedido do usuário (se havia)
      self._salvarDb(db);
      return { ok: true, pagamentoId: id, usuario: alvo.usuario, periodo: { plano: periodo.plano, telas: periodo.telas, inicio: periodo.inicio.getTime(), fim: periodo.fim ? periodo.fim.getTime() : null } };
    });
  };

  ServicoAuth.prototype.adminEstornar = function (pagamentoId) {
    var self = this, F = root.CLFinanceiro || (typeof require === 'function' ? require('./regras-financeiro.js') : null);
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      var pag = (db.pagamentos || []).filter(function (p) { return p.id === pagamentoId; })[0];
      if (!pag) return { ok: false, codigo: 'pagamento_inexistente', erro: 'Pagamento não encontrado.' };
      var alvo = db.usuarios[pag.uid];
      var v = F.podeEstornar(pag, (alvo.periodos || []).map(function (p) { return { id: p.id, inicio: p.inicio, fim: p.fim }; }));
      if (!v.ok) return { ok: false, codigo: v.codigo, erro: { ja_estornado: 'Este pagamento já foi estornado.', estorno_so_da_ultima: 'Só dá para estornar a última baixa do usuário (existe plano empilhado depois dela).', periodo_inexistente: 'O período deste pagamento não existe mais.' }[v.codigo] };
      alvo.periodos = alvo.periodos.filter(function (p) { return p.id !== pag.periodoId; });
      pag.estornado = true;
      self._salvarDb(db);
      return { ok: true, pagamentoId: pagamentoId };
    });
  };

  /* ---------- pedido de plano do próprio usuário (02/jan/2027), modo de teste ---------- */
  // Mesmas respostas do servidor (lib/pedidosPlano.js): o pedido só fica PENDENTE; quem dá o plano é a baixa do administrador.

  ServicoAuth.prototype.pedirPlano = function (dados) {
    var s = this.sessao(), self = this, F = root.CLFinanceiro || (typeof require === 'function' ? require('./regras-financeiro.js') : null);
    if (!s) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._db().then(function (db) {
      var u = db.usuarios[s.usuario];
      if (!u) return { ok: false, codigo: 'nao_autorizado' };
      if (u.papel === 'admin') return { ok: false, codigo: 'admin', erro: 'O administrador não precisa pedir plano.' };
      var v = F.validarPedido(dados || {});
      if (!v.ok) return { ok: false, codigo: v.codigo, erro: v.erro };
      db.pedidos = db.pedidos || {};
      db.pedidos[s.usuario] = { uid: s.usuario, usuario: s.usuario, plano: v.dados.plano, telas: v.dados.telas, centavos: v.dados.centavos, estado: 'pendente', criadoEm: self.agora() };
      self._salvarDb(db);
      return { ok: true, pedido: { plano: v.dados.plano, telas: v.dados.telas, centavos: v.dados.centavos } };
    });
  };
  ServicoAuth.prototype.meuPedido = function () {
    var s = this.sessao();
    if (!s) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._db().then(function (db) {
      var p = db.pedidos && db.pedidos[s.usuario];
      return { ok: true, pedido: p && p.estado === 'pendente' ? { plano: p.plano, telas: p.telas, centavos: p.centavos } : null };
    });
  };
  ServicoAuth.prototype.cancelarPedido = function () {
    var s = this.sessao(), self = this;
    if (!s) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._db().then(function (db) { if (db.pedidos) delete db.pedidos[s.usuario]; self._salvarDb(db); return { ok: true }; });
  };
  ServicoAuth.prototype.adminDescartarPedido = function (uid) {
    var self = this;
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      if (db.pedidos) delete db.pedidos[uid];
      self._salvarDb(db);
      return { ok: true, uid: uid };
    });
  };

  /* ---------- lista publicada para todos (issue #97), modo de teste ---------- */
  // Simula a coleção catalogo/ do banco no próprio navegador: o que o administrador publica, o cliente do mesmo
  // navegador recebe. Mesmos métodos e respostas do login de verdade (js/auth-firebase.js).
  var CHAVE_PUBLICADA = 'cl.mock.publicada', PREFIXO_PEDACO = 'cl.mock.pedaco.';

  ServicoAuth.prototype.publicarLista = function (meta, pedacos) {
    var self = this;
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      var versao = String(self.agora()), antigo = self._ler(CHAVE_PUBLICADA, null);
      var ids = pedacos.map(function (p, i) { var id = 'p-' + versao + '-' + i; self.storage.setItem(PREFIXO_PEDACO + id, p); return id; });
      self._gravar(CHAVE_PUBLICADA, { versao: versao, meta: meta, pedacos: ids });
      if (antigo) antigo.pedacos.forEach(function (id) { self.storage.removeItem(PREFIXO_PEDACO + id); });
      return { ok: true, versao: versao };
    });
  };
  ServicoAuth.prototype.versaoPublicada = function () {
    // Espelha a regra do banco: só o administrador lê catalogo/* (tem o endereço e o login do provedor).
    var sess = this.sessao();
    if (!sess || sess.papel !== 'admin') return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    var p = this._ler(CHAVE_PUBLICADA, null);
    return Promise.resolve(p ? { ok: true, versao: p.versao, meta: p.meta, pedacos: p.pedacos } : { ok: true, versao: null });
  };
  ServicoAuth.prototype.baixarPedaco = function (id) {
    var t = this.storage.getItem(PREFIXO_PEDACO + id);
    return t === null ? Promise.reject(new Error('A lista publicada está incompleta. Tente de novo em alguns minutos.')) : Promise.resolve(t);
  };

  /* ---------- dados do TMDB, modo de teste: o teste põe respostas prontas em cl.mock.tmdb (nome → dados) ---------- */
  ServicoAuth.prototype.tmdbTitulo = function (tipo, titulo) {
    var d = this.sessao() ? (this._ler('cl.mock.tmdb', {}) || {})[titulo] : null;
    return Promise.resolve(d || null);
  };

  /** País em lote, modo de teste: o teste põe as fichas prontas em cl.mock.tmdbPaises (título → ficha). */
  ServicoAuth.prototype.tmdbPaises = function (tipo, itens) {
    var m = this.sessao() ? (this._ler('cl.mock.tmdbPaises', null)) : null, out = {};
    if (!m) return Promise.resolve(null);
    itens.forEach(function (it) { out[it.id] = m[it.titulo] || { pais: [], idioma: '', semFicha: true }; });
    return Promise.resolve(out);
  };

  /** Legendas da internet, modo de teste: o teste põe a resposta pronta em cl.mock.legendas ({ buscar: {...}, baixar: {...} }). */
  ServicoAuth.prototype.legendas = function (params) {
    var m = this.sessao() ? (this._ler('cl.mock.legendas', {}) || {})[params.acao] : null;
    return Promise.resolve(m || { ok: false, codigo: 'indisponivel' });
  };

  /** Tudo sobre um jogo de futebol (#368), modo de teste: o teste põe a resposta pronta em cl.mock.jogo ("casa|fora" → resposta). */
  ServicoAuth.prototype.jogo = function (casa, fora) {
    var r = this.sessao() ? (this._ler('cl.mock.jogo', {}) || {})[casa + '|' + fora] : null;
    return Promise.resolve(r || { semDados: true, motivo: 'sem_chave' });
  };

  /** Página do ator, modo de teste: o teste põe a ficha pronta em cl.mock.tmdbAtor (nome → ficha). */
  ServicoAuth.prototype.tmdbAtor = function (nome) {
    var d = this.sessao() ? (this._ler('cl.mock.tmdbAtor', {}) || {})[nome] : null;
    return Promise.resolve(d || null);
  };

  /* ---------- Indicações da Semana (issue #126), modo de teste: o administrador escolhe, todos leem ---------- */
  var CHAVE_INDICACOES = 'cl.mock.indicacoes';
  ServicoAuth.prototype.indicacoesLer = function () {
    return Promise.resolve(this.sessao() ? this._ler(CHAVE_INDICACOES, []) : null);
  };
  ServicoAuth.prototype.indicacoesGravar = function (nomes) {
    var self = this;
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      self._gravar(CHAVE_INDICACOES, nomes);
      return { ok: true };
    });
  };

  /* ---------- Conteúdo grátis cadastrado pelo administrador, modo de teste (espelha lib/gratisAdmin.js) ---------- */
  var CHAVE_GRATIS = 'cl.mock.gratis';
  function validadorGratis() { return (typeof window !== 'undefined' && window.CLGratis) || (typeof require === 'function' ? require('./regras-gratis.js') : null); }
  ServicoAuth.prototype.gratisListar = function () {
    return Promise.resolve(this.sessao() ? { ok: true, itens: this._ler(CHAVE_GRATIS, []) } : { ok: false, codigo: 'nao_autorizado' });
  };
  ServicoAuth.prototype.gratisSalvar = function (item) {
    var self = this;
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      var G = validadorGratis(), id = item.id && /^g-/.test(item.id) ? item.id : 'g-' + self.agora().toString(36);
      var novo = Object.assign({}, item, { id: id }), erros = G ? G.validarFonte(novo) : ['validador indisponível'];
      if (['movie', 'series', 'live'].indexOf(novo.tipo) < 0) erros.push('escolha Filme, Série ou Canal');
      if (erros.length) return { ok: false, codigo: 'item_invalido', erro: 'Não foi possível guardar: ' + erros.join('; ') + '.' };
      var itens = self._ler(CHAVE_GRATIS, []).filter(function (i) { return i.id !== id; });
      itens.push(novo); self._gravar(CHAVE_GRATIS, itens);
      return { ok: true, id: id };
    });
  };
  ServicoAuth.prototype.gratisApagar = function (id) {
    var self = this;
    return this._db().then(function (db) {
      if (!self._admin(db)) return { ok: false, codigo: 'nao_autorizado' };
      self._gravar(CHAVE_GRATIS, self._ler(CHAVE_GRATIS, []).filter(function (i) { return i.id !== id; }));
      return { ok: true, id: id };
    });
  };

  /* ---------- esqueci minha senha ---------- */

  /** Sempre a mesma resposta, exista ou não o usuário (não revela cadastros). */
  /**
   * Esqueci minha senha (modo de teste, sem e-mail de verdade): a resposta é sempre a mesma; o código do teste é
   * sempre 123456 e vale 1 minuto depois do pedido. No site publicado quem faz isto é o servidor (auth-firebase.js).
   */
  ServicoAuth.prototype.pedirRecuperacao = function (identificador) {
    var self = this, ident = R.identificarRecuperacao(identificador);
    var resposta = { ok: true, mensagem: this.MSG_RECUPERACAO, validadeSegundos: R.CODIGO.VALIDADE_S, reenviarEmSegundos: R.CODIGO.REENVIO_S };
    return this._db().then(function (db) {
      var usuario = self._acharUsuario(db, ident);
      if (usuario && db.usuarios[usuario].email) { db.pedidos = db.pedidos || {}; db.pedidos[usuario] = { expira: self.agora() + R.CODIGO.VALIDADE_S * 1000, tentativas: 0 }; self._salvarDb(db); }
      return resposta;
    });
  };
  ServicoAuth.prototype._acharUsuario = function (db, ident) {
    if (ident.tipo === 'usuario') return db.usuarios[ident.valor] ? ident.valor : null;
    if (ident.tipo === 'email') return Object.keys(db.usuarios).filter(function (k) { return db.usuarios[k].email === ident.valor; })[0] || null;
    return null;
  };
  ServicoAuth.prototype.confirmarRecuperacao = function (identificador, codigo, aparelhoId) {
    var self = this, ident = R.identificarRecuperacao(identificador), agora = this.agora();
    return this._db().then(function (db) {
      var usuario = self._acharUsuario(db, ident), u = usuario && db.usuarios[usuario], p = usuario && (db.pedidos || {})[usuario];
      var invalido = { ok: false, codigo: 'codigo_invalido' };
      if (!u || !p || u.bloqueado || agora > p.expira || p.tentativas >= R.CODIGO.MAX_TENTATIVAS) return invalido;
      if (String(codigo) !== '123456') { p.tentativas++; self._salvarDb(db); return invalido; }
      delete db.pedidos[usuario];
      return self._abrirSessao(db, u, usuario, aparelhoId, agora);
    });
  };
  /** Troca a senha da própria conta (modo de teste). Mesma regra da senha do login. */
  ServicoAuth.prototype.trocarSenha = function (nova) {
    var s = this.sessao(), self = this, v = R.validarSenha(nova);
    if (!v.ok) return Promise.resolve({ ok: false, codigo: 'senha_fraca', erro: v.erro, faltando: v.faltando });
    if (!s) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    return this._db().then(function (db) {
      var u = db.usuarios[s.usuario];
      return hash(u.sal + ':' + String(nova)).then(function (h) { u.senhaHash = h; self._salvarDb(db); return { ok: true }; });
    });
  };
  /** E-mail da própria conta (para a recuperação). */
  ServicoAuth.prototype.meuEmail = function () {
    var s = this.sessao();
    return this._db().then(function (db) { return s && db.usuarios[s.usuario] && db.usuarios[s.usuario].email || ''; });
  };
  ServicoAuth.prototype.salvarEmail = function (email) {
    var s = this.sessao(), self = this, e = String(email || '').trim().toLowerCase();
    if (!s) return Promise.resolve({ ok: false, codigo: 'nao_autorizado' });
    if (!R.validarEmail(e)) return Promise.resolve({ ok: false, codigo: 'email_invalido', erro: 'Digite um e-mail válido, como nome@exemplo.com.' });
    return this._db().then(function (db) {
      var outro = Object.keys(db.usuarios).some(function (k) { return k !== s.usuario && db.usuarios[k].email === e; });
      if (outro) return { ok: false, codigo: 'email_em_uso', erro: 'Esse e-mail já está cadastrado em outra conta.' };
      db.usuarios[s.usuario].email = e; self._salvarDb(db);
      return { ok: true, email: e };
    });
  };


  var API = { ServicoAuth: ServicoAuth, CONTAS_DE_TESTE: CONTAS_DE_TESTE };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLAuth = API;
})(typeof window !== 'undefined' ? window : globalThis);
