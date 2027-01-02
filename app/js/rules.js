/**
 * CineHomeTV — REGRAS DE NEGÓCIO (módulo puro, sem navegador e sem banco).
 *
 * Aqui ficam planos, telas simultâneas, empilhamento de planos, geração de
 * usuário/senha, bloqueio por tentativas, mensagens e texto do WhatsApp.
 * As telas e o servidor só CHAMAM estas funções: assim a regra existe em um
 * lugar só e é testada no Node (tests/unit/rules.test.js).
 *
 * Documentação em linguagem simples: docs/REGRAS_DE_NEGOCIO.md
 */
(function (root) {
  'use strict';

  /* =====================================================================
   * PLANOS
   * ===================================================================== */

  /** Os 8 planos. `soAdmin`: só o administrador pode escolher. */
  var PLANOS = {
    gratis: { nome: 'Grátis', permanente: true, soAdmin: true },
    degustacao: { nome: 'Degustação', horas: 2, soAdmin: true, telasFixas: 1 },
    mensal: { nome: 'Mensal', meses: 1 },
    trimestral: { nome: 'Trimestral', meses: 3 },
    semestral: { nome: 'Semestral', meses: 6 },
    anual: { nome: 'Anual', meses: 12 },
    '2anos': { nome: '2 Anos', meses: 24 }
  };

  var TELAS_MIN = 1;
  var TELAS_MAX = 5;

  /** Planos que o papel informado pode ver/escolher (cliente não vê Grátis nem Degustação). */
  function planosDisponiveis(papel) {
    return Object.keys(PLANOS)
      .filter(function (id) { return papel === 'admin' || !PLANOS[id].soAdmin; })
      .map(function (id) { return Object.assign({ id: id }, PLANOS[id]); });
  }

  /* =====================================================================
   * DATAS
   * ===================================================================== */

  /** Soma meses de calendário (UTC). 31/jan + 1 mês = 28/fev (respeita o fim do mês). */
  function adicionarMeses(data, meses) {
    var d = new Date(data.getTime());
    var dia = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + meses);
    var ultimo = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(dia, ultimo));
    return d;
  }

  /* =====================================================================
   * PERÍODOS (assinaturas que se empilham)
   * Um período é { plano, telas, inicio: Date, fim: Date|null }  (fim null = para sempre)
   * ===================================================================== */

  function validarTelas(telas) {
    if (!Number.isInteger(telas) || telas < TELAS_MIN || telas > TELAS_MAX) {
      throw new Error('Número de telas inválido: use de ' + TELAS_MIN + ' a ' + TELAS_MAX + ' telas.');
    }
  }


  /**
   * FIM DO PLANO = o dia inteiro do vencimento (pedido do CaDu, 02/jan/2027): "1 dia antes funciona, no dia funciona,
   * um dia depois não". O plano que vence no dia D vale até 23:59 de Brasília; só a partir da 00:00 de D+1 acaba.
   * Brasília = UTC-3 fixo. É idempotente: um fim que já é 00:00 de Brasília fica como está (é o "fim exclusivo").
   * Degustação (plano de horas) não arredonda: dura exatamente as horas contratadas.
   */
  var BRASILIA_MS = 3 * 3600 * 1000, DIA_EM_MS = 86400000;
  function fimDoPeriodo(p) {
    if (!p || p.fim === null || p.fim === undefined) return null;
    var pl = PLANOS[p.plano];
    if (pl && pl.horas) return p.fim;
    var t = p.fim.getTime(), local = t - BRASILIA_MS;
    if (local % DIA_EM_MS === 0) return p.fim;
    return new Date((Math.floor(local / DIA_EM_MS) + 1) * DIA_EM_MS + BRASILIA_MS);
  }

  /**
   * Cria o período de um plano novo.
   * Regra: se já existe plano ativo, o novo COMEÇA QUANDO O ATUAL TERMINA
   * (ex.: faltam 2 meses e contrata 1 ano => fica com 1 ano e 2 meses).
   * Degustação e Grátis não empilham e são só do administrador (quem chama decide).
   */
  function novoPeriodo(periodos, planoId, telas, agora) {
    var plano = PLANOS[planoId];
    if (!plano) throw new Error('Plano desconhecido: ' + planoId);

    if (plano.permanente) {
      validarTelas(telas);
      return { plano: planoId, telas: telas, inicio: agora, fim: null };
    }
    if (plano.horas) {
      return { plano: planoId, telas: plano.telasFixas, inicio: agora, fim: new Date(agora.getTime() + plano.horas * 3600 * 1000) };
    }

    validarTelas(telas);
    // início = fim do último plano ainda não vencido; senão, agora
    var inicio = agora;
    (periodos || []).forEach(function (p) {
      var f = fimDoPeriodo(p); // o novo plano começa quando o anterior termina de verdade (fim do dia do vencimento)
      if (f && f.getTime() > inicio.getTime()) inicio = f;
    });
    return { plano: planoId, telas: telas, inicio: inicio, fim: adicionarMeses(inicio, plano.meses) };
  }

  /** Período que vale neste instante (ou null se não há plano ativo). */
  function planoAtivo(periodos, agora) {
    var t = agora.getTime();
    var achado = null;
    (periodos || []).forEach(function (p) {
      if (p.inicio.getTime() <= t && (p.fim === null || t < fimDoPeriodo(p).getTime())) achado = p;
    });
    return achado;
  }

  /**
   * Quantas telas (aparelhos online ao mesmo tempo) o usuário pode usar agora.
   * Administrador: sem limite. Sem plano ativo: 0 (plano vencido).
   * As telas do plano NOVO só valem quando ele começa.
   */
  function telasPermitidas(periodos, papel, agora) {
    if (papel === 'admin') return Infinity;
    var p = planoAtivo(periodos, agora);
    return p ? p.telas : 0;
  }

  /* =====================================================================
   * CREDENCIAIS
   * ===================================================================== */

  /** Número aleatório em [0,1) criptograficamente seguro (usado por padrão). */
  function rngSeguro() {
    var c = root.crypto || (typeof require === 'function' ? require('node:crypto').webcrypto : null);
    var a = new Uint32Array(1);
    c.getRandomValues(a);
    return a[0] / 4294967296;
  }

  /* ---------------------------------------------------------------------
   * USUÁRIO = NÚMERO DE CELULAR (issue #308, pedido do Cadu em 28/dez/2026)
   * Sempre 13 números: 55 (Brasil) + DDD (2) + número (9). Ex.: 5511982069969.
   * Não há mais usuário sorteado: quem cria a conta informa o celular do cliente.
   * --------------------------------------------------------------------- */
  var TAM_USUARIO = 13;
  var MSG_USUARIO = 'O usuário precisa ter 13 números (55 + DDD + celular), por exemplo 5511982069969.';

  /** Usuário válido: exatamente 13 números. */
  function validarUsuario(usuario) {
    if (/^\d{13}$/.test(String(usuario == null ? '' : usuario))) return { ok: true };
    return { ok: false, erro: MSG_USUARIO };
  }
  /** Mantido com o nome antigo para as telas e o servidor que já o chamam. */
  function validarUsuarioManual(usuario) { return validarUsuario(usuario); }

  /** Telefone colado (do WhatsApp/contatos): fica só com números e corta em 13. Sem o 55, o app coloca na frente. */
  function limparTelefone(texto) {
    var n = String(texto || '').replace(/\D/g, '');
    if (n.length === 10 || n.length === 11) n = '55' + n; // DDD + número, sem o 55
    return n.slice(0, TAM_USUARIO);
  }

  /* ---------------------------------------------------------------------
   * SENHA DE LOGIN (issue #310): 6 a 10 caracteres, com pelo menos 1 letra
   * maiúscula, 1 minúscula, 1 número e 1 caractere especial.
   * --------------------------------------------------------------------- */
  var SENHA_MIN = 6, SENHA_MAX = 10;
  var MSG_SENHA = 'A senha precisa ter de 6 a 10 caracteres, com 1 letra maiúscula, 1 minúscula, 1 número e 1 caractere especial (ex.: @, #, !).';

  /** Devolve { ok } ou { ok:false, erro, faltando:[...] } — "faltando" ajuda a tela a dizer o que falta. */
  function validarSenha(senha) {
    var t = String(senha == null ? '' : senha), faltando = [];
    if (t.length < SENHA_MIN || t.length > SENHA_MAX) faltando.push('tamanho');
    if (!/[A-ZÀ-Ý]/.test(t)) faltando.push('maiuscula');
    if (!/[a-zß-ÿ]/.test(t)) faltando.push('minuscula');
    if (!/\d/.test(t)) faltando.push('numero');
    if (!/[^A-Za-z0-9À-ÿ]/.test(t)) faltando.push('especial');
    return faltando.length ? { ok: false, erro: MSG_SENHA, faltando: faltando } : { ok: true };
  }

  /** Senha sorteada pelo sistema (ex.: "Kd7@qW2x"): sempre cumpre a regra acima. */
  function gerarSenha(rng) {
    var sorteio = rng || rngSeguro;
    var MAI = 'ABCDEFGHJKLMNPQRSTUVWXYZ', MIN = 'abcdefghijkmnopqrstuvwxyz', NUM = '23456789', ESP = '@#$%&*!?';
    var todos = MAI + MIN + NUM + ESP;
    var pega = function (conj) { return conj.charAt(Math.floor(sorteio() * conj.length)); };
    var c = [pega(MAI), pega(MIN), pega(NUM), pega(ESP)];
    while (c.length < 8) c.push(pega(todos));
    // embaralha (Fisher-Yates) para o tipo de cada caractere não ter posição fixa
    for (var i = c.length - 1; i > 0; i--) { var j = Math.floor(sorteio() * (i + 1)); var t = c[i]; c[i] = c[j]; c[j] = t; }
    return c.join('');
  }

  /* ---------------------------------------------------------------------
   * ESQUECI MINHA SENHA (issues #439, #440, #441, pedido do Cadu em 31/dez/2026)
   * A pessoa digita o usuário (13 números) OU o e-mail; recebe por e-mail um código de 6 números
   * que vale 1 minuto; com o código certo o app já entra.
   * --------------------------------------------------------------------- */
  var CODIGO = { TAMANHO: 6, VALIDADE_S: 60, REENVIO_S: 20, MAX_TENTATIVAS: 5, MAX_ENVIOS_HORA: 5 };

  /** E-mail em forma simples: algo@dominio.ext (sem espaços). Não prova que existe; só filtra erro de digitação. */
  function validarEmail(texto) {
    var t = String(texto == null ? '' : texto).trim();
    return t.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t);
  }

  /** O que a pessoa digitou na recuperação: { tipo:'usuario'|'email', valor } ou { tipo:null }. E-mail vai em minúsculas. */
  function identificarRecuperacao(texto) {
    var t = String(texto == null ? '' : texto).trim();
    if (validarUsuario(t).ok) return { tipo: 'usuario', valor: t };
    if (validarEmail(t)) return { tipo: 'email', valor: t.toLowerCase() };
    return { tipo: null, valor: t };
  }

  /** Caracteres que o campo "usuário ou e-mail" deixa digitar (letra, número, @ . _ + -); só números: no máximo 13. */
  function limparIdentificador(texto) {
    var t = String(texto == null ? '' : texto).replace(/[^A-Za-z0-9@._+\-]/g, '').slice(0, 254);
    return /^\d+$/.test(t) ? t.slice(0, TAM_USUARIO) : t;
  }

  /** Código de 6 números sorteado com a mesma fonte segura da senha. */
  function gerarCodigo(rng) {
    var sorteio = rng || rngSeguro;
    return String(Math.floor(sorteio() * 1000000)).padStart(CODIGO.TAMANHO, '0');
  }

  /* =====================================================================
   * TELAS ONLINE AO MESMO TEMPO
   * ===================================================================== */

  /** Sem sinal por mais que isso => o aparelho deixa de contar como online. */
  var JANELA_ONLINE_MS = 300000; // 5 min (#352: o aparelho avisa a cada 2 min; menos gravações no banco grátis)

  /**
   * Decide se o aparelho pode entrar.
   * @param {Array} online lista de { id, ultimoSinal(ms) } do usuário
   * @param {string} aparelhoId código do aparelho que quer entrar
   * @param {number} limite telas permitidas (Infinity = admin; 0 = plano vencido)
   * @param {number} agora instante em ms
   */
  function podeEntrar(online, aparelhoId, limite, agora) {
    if (limite === Infinity) return { ok: true };
    if (limite <= 0) return { ok: false, motivo: 'plano_vencido' };
    var ativos = (online || []).filter(function (a) { return agora - a.ultimoSinal <= JANELA_ONLINE_MS; });
    var ja = ativos.some(function (a) { return a.id === aparelhoId; });
    if (ja || ativos.length < limite) return { ok: true };
    return { ok: false, motivo: 'limite_telas', telas: limite };
  }

  /**
   * Entrada de um aparelho quando o plano tem limite de telas: o NOVO sempre entra e o MAIS ANTIGO sai
   * (decisão do Cadu, 09/dez/2026: "se um estiver logado e o outro entrar, deslogar o que estava logado").
   * Só conta como ocupando vaga quem está online (sinal nos últimos 5 min) e não foi derrubado, fora o próprio aparelho.
   * @param {Array} aparelhos lista de { id, entrouEm(ms), ultimoSinal(ms), derrubado? } da conta
   * @returns {{ok:boolean, derrubar:string[], motivo?:string}} ids a derrubar (do mais antigo para o mais novo)
   */
  function decidirEntrada(aparelhos, aparelhoId, limite, agora) {
    if (limite === Infinity) return { ok: true, derrubar: [] };
    if (limite <= 0) return { ok: false, motivo: 'plano_vencido', derrubar: [] };
    var ativos = (aparelhos || []).filter(function (a) {
      return a.id !== aparelhoId && !a.derrubado && agora - a.ultimoSinal <= JANELA_ONLINE_MS;
    }).sort(function (x, y) { return (x.entrouEm || 0) - (y.entrouEm || 0); });
    var sobra = ativos.length + 1 - limite; // +1 = o aparelho que está entrando
    return { ok: true, derrubar: sobra > 0 ? ativos.slice(0, sobra).map(function (a) { return a.id; }) : [] };
  }

  /* =====================================================================
   * BLOQUEIO POR TENTATIVAS (contra força bruta)
   * 5 falhas => bloqueia 5 min; cada nova rodada dobra (até 60 min). Sucesso zera.
   * ===================================================================== */
  function BloqueioTentativas(opcoes) {
    opcoes = opcoes || {};
    this.max = opcoes.max || 5;
    this.baseMs = opcoes.baseMs || 5 * 60000;
    this.tetoMs = opcoes.tetoMs || 60 * 60000;
    this.mapa = {};
  }

  BloqueioTentativas.prototype._get = function (chave) {
    return this.mapa[chave] || (this.mapa[chave] = { falhas: 0, rodadas: 0, ate: 0 });
  };

  /** Anota uma falha. Falhas durante um bloqueio não somam. */
  BloqueioTentativas.prototype.registrarFalha = function (chave, agora) {
    var s = this._get(chave);
    if (s.ate > agora) return;
    s.falhas += 1;
    if (s.falhas >= this.max) {
      s.rodadas += 1;
      s.falhas = 0;
      s.ate = agora + Math.min(this.baseMs * Math.pow(2, s.rodadas - 1), this.tetoMs);
    }
  };

  BloqueioTentativas.prototype.registrarSucesso = function (chave) {
    delete this.mapa[chave];
  };

  /** { bloqueado, restanteMs } */
  BloqueioTentativas.prototype.estado = function (chave, agora) {
    var s = this.mapa[chave];
    if (!s || s.ate <= agora) return { bloqueado: false, restanteMs: 0 };
    return { bloqueado: true, restanteMs: s.ate - agora };
  };

  /** Estado simples para guardar (localStorage/banco). */
  BloqueioTentativas.prototype.salvar = function () {
    return { max: this.max, baseMs: this.baseMs, tetoMs: this.tetoMs, mapa: this.mapa };
  };

  BloqueioTentativas.restaurar = function (obj) {
    var b = new BloqueioTentativas({ max: obj.max, baseMs: obj.baseMs, tetoMs: obj.tetoMs });
    b.mapa = obj.mapa || {};
    return b;
  };

  /* =====================================================================
   * MENSAGENS
   * Erro de usuário e erro de senha SEMPRE têm a mesma mensagem: nunca
   * revelar qual dos dois errou (segurança — docs/SEGURANCA.md).
   * ===================================================================== */
  var MENSAGENS = {
    credenciais: 'Usuário ou senha incorretos.',
    bloqueio: 'Muitas tentativas. Tente novamente em alguns minutos.',
    planoVencido: 'Seu plano venceu. Escolha um plano para continuar.',
    semRede: 'Não consegui conectar. Verifique a internet e tente de novo.',
    // Aviso de aparelho derrubado: texto exato pedido pelo Cadu (09/dez/2026). Não mexer sem ele pedir.
    derrubado: 'Foi detectado que um sangue suga acessou o sistema e por isso fomos obrigados a te deslogar.',
    derrubadoAcao: 'Faça o login novamente e derrube ele !!!!!',
    canalExemplo: 'Este é um canal de exemplo e não tem transmissão.',
    apagarLista: 'Apagar a lista deste aparelho? Perfis e favoritos continuam salvos.',
    generico: 'Algo deu errado. Tente de novo.'
  };

  /**
   * O navegador deixa o site buscar/tocar este endereço? Site https NÃO pode usar endereço http (conteúdo misto) e o
   * provedor costuma bloquear o site por CORS. Só passa onde há proxy (localhost/servidor.py) ou no app instalado
   * (chamadas pelo lado nativo). Devolve true quando vai ser BLOQUEADO — para a tela explicar o motivo certo em vez de
   * "a conexão falhou" (pedido do Cadu, 30/dez/2026).
   */
  function bloqueadoPeloNavegador(protocoloDaPagina, endereco, temProxy, noApp) {
    if (temProxy || noApp) return false;
    return /^https:/i.test(String(protocoloDaPagina || '')) && /^http:\/\//i.test(String(endereco || '').trim());
  }

  /**
   * Servidor do provedor a usar para tocar o vídeo. Site https só toca endereço https: se o provedor tem um endereço
   * https entre os reservas da lista, usa ele (o vídeo vai direto do provedor, sem passar pela nossa nuvem). Fora do
   * site https, com proxy ou no app, vale sempre o servidor principal.
   */
  function servidorDoVideo(meta, protocoloDaPagina, temProxy, noApp) {
    var principal = (meta && meta.server) || '';
    if (!bloqueadoPeloNavegador(protocoloDaPagina, principal, temProxy, noApp)) return principal;
    var https = ((meta && meta.servers) || []).filter(function (x) { return /^https:\/\//i.test(String(x || '')); })[0];
    return https ? String(https).replace(/\/+$/, '') : principal;
  }

  function mensagemDeErro(codigo, dados) {
    switch (codigo) {
      case 'credenciais':
      case 'usuario_inexistente':
      case 'senha_errada':
        return MENSAGENS.credenciais;
      case 'bloqueado':
        return MENSAGENS.bloqueio;
      case 'plano_vencido':
        return MENSAGENS.planoVencido;
      case 'sem_rede':
        return MENSAGENS.semRede;
      case 'formato_nao_suportado':
        return 'Este vídeo está em um formato que o aparelho não toca (por exemplo .mkv ou .avi). Tente outro título.';
      case 'formato_4k':
        return 'Este vídeo é 4K/HDR, um formato que este aparelho não consegue tocar. Tente a versão comum do mesmo título.';
      case 'acesso_recusado':
        return 'O provedor da lista recusou este vídeo agora. A assinatura pode ter vencido ou outra tela já está usando a conexão. Feche o vídeo nos outros aparelhos e tente de novo.';
      case 'video_nao_encontrado':
        return 'Este vídeo não está mais disponível no provedor. Escolha outro título.';
      case 'bloqueado_pelo_navegador':
        return 'O navegador bloqueia este canal: o site é seguro (https) e o provedor da lista usa endereço http, que o navegador não deixa tocar. Abra pelo app (Android, Android TV, Firestick) ou pelo localhost (iniciar.bat), onde isso funciona.';
      case 'rede_falhou':
        return 'A conexão com o servidor falhou. Verifique a internet e tente de novo.';
      case 'canal_fora_do_ar':
        return 'Este canal está fora do ar no momento. Tente outro canal.';
      case 'lista_vencida': {
        // O provedor não avisa por erro: ele troca o canal por um vídeo de "Your service has expired".
        var quando = dados && dados.exp ? ' em ' + dataHoraBR(new Date(dados.exp * 1000)) : '';
        return 'A assinatura da lista do provedor venceu' + quando + '. Por isso o provedor mostra o aviso de "serviço expirado" no lugar do vídeo. ' +
          (dados && dados.admin ? 'Toque em Atualizar lista e cole os dados novos do provedor.' : 'Peça para quem administra o app atualizar a lista.');
      }
      case 'login_recusado':
        return 'O provedor não aceita mais o usuário e a senha da lista (a assinatura pode ter vencido). ' +
          (dados && dados.admin ? 'Toque em Atualizar lista e cole os dados novos do provedor.' : 'Peça para quem administra o app atualizar a lista.');
      case 'decodificacao':
        return 'Não foi possível reproduzir este vídeo (arquivo com problema). Tente de novo ou escolha outro.';
      case 'limite_telas':
        return 'Seu plano permite ' + ((dados && dados.telas) || 1) + ' tela(s) ao mesmo tempo e já estão em uso.';
      default:
        return MENSAGENS.generico;
    }
  }

  /* =====================================================================
   * WHATSAPP (boas-vindas ao criar usuário)
   * ===================================================================== */

  function dataBR(d) {
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear();
  }

  /**
   * A assinatura da lista (do PROVEDOR, não do CineHomeTV) venceu? Quando vence, o provedor não devolve erro:
   * manda um vídeo de aviso ("Your service has expired!") que toca como se fosse o canal, ou um arquivo que o
   * navegador não reconhece. Por isso o player avisa em português antes de a pessoa achar que o app quebrou.
   * `meta.exp` é a data que o provedor informou na importação (segundos). Sem data: não adivinha.
   */
  function avisoListaVencida(meta, agora) {
    if (!meta || meta.kind !== 'xtream' || !(meta.exp > 0) || meta.exp * 1000 > agora) return '';
    return 'A assinatura da sua lista venceu em ' + dataBR(new Date(meta.exp * 1000)) + '. Fale com o seu provedor para renovar; se já renovou, importe a lista de novo.';
  }

  /* Data e hora no horário do aparelho (usado no plano Degustação, que dura só 2 horas). */
  function dataHoraBR(d) {
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' às ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function textoBoasVindas(d) {
    var linhas = ['Bem Vindo(a) a ' + d.app + ' !'];
    if (d.plano === 'degustacao') {
      linhas.push(
        'Você terá 2 horas para testar nosso sistema.',
        'Caso goste e queira fechar um dos nossos planos, clique no botão Perfil na Home e em seguida em Plano.',
        'Você verá todos os planos disponíveis, então é só escolher e clicar nele.',
        'Será gerado um pix e após a confirmação do pagamento seu plano estará valendo automaticamente.'
      );
    } else if (d.plano === 'gratis') {
      linhas.push('Seu acesso é gratuito.');
    } else {
      var nome = (PLANOS[d.plano] || {}).nome || d.plano;
      linhas.push('Seu plano: Plano ' + nome + ', ' + d.telas + ' tela(s) ao mesmo tempo' + (d.ate ? ', válido até ' + dataBR(d.ate) : '') + '.');
      linhas.push('Para renovar ou trocar de plano, clique no botão Perfil na Home e em seguida em Plano.');
    }
    linhas.push(
      'Muito obrigado por escolher nosso App !!',
      'Abaixo estão seus dados para acessar nossa plataforma de qualquer lugar.',
      'Usuário: ' + d.usuario,
      'Senha: ' + d.senha
    );
    return linhas.join('\n');
  }

  /** Link do WhatsApp: o usuário já é o celular com 55 (13 números). */
  function linkWhatsApp(usuario, texto) {
    var t = encodeURIComponent(texto);
    return /^\d{13}$/.test(usuario) ? 'https://wa.me/' + usuario + '?text=' + t : 'https://wa.me/?text=' + t;
  }

  /* =====================================================================
   * PLAYER
   * ===================================================================== */

  /**
   * Transforma um erro do player em um código de mensagem.
   * html5: erro do <video> (codigo 1..4). hls: erro do hls.js (hlsTipo + status HTTP).
   */
  function classificarErroDeMidia(e) {
    if (e.tipo === 'html5') {
      return { 1: 'abortado', 2: 'rede_falhou', 3: 'decodificacao', 4: 'formato_nao_suportado' }[e.codigo] || 'generico';
    }
    if (e.tipo === 'hls') {
      if (e.hlsTipo === 'networkError') return e.status === 404 || e.status === 403 ? 'canal_fora_do_ar' : 'rede_falhou';
      if (e.hlsTipo === 'mediaError') return 'decodificacao';
    }
    return 'generico';
  }

  /* ---------- Vídeo que não toca (issue #94) ---------- */

  /**
   * Quando o navegador diz "formato não suportado" (código 4), ele diz o mesmo para um 403 do provedor
   * (conta vencida ou a única conexão em uso). O player testa o endereço pelo servidor local (sonda) e
   * esta regra traduz a resposta no motivo de verdade. nome = título, para reconhecer 4K/HDR.
   */
  function classificarSonda(sonda) {
    var st = sonda ? Number(sonda.status) || 0 : 200;
    if (st === 404 || st === 410) return 'video_nao_encontrado';
    if (st >= 400 && st < 500) return 'acesso_recusado';
    if (st === 0 || st >= 500) return 'rede_falhou';
    return sonda && ehAltaQualidade(sonda.nome) ? 'formato_4k' : 'formato_nao_suportado';
  }

  /* ---------- Lista do provedor vencida (pedido do Cadu, 13/dez/2026) ---------- */

  /**
   * Com a assinatura vencida, o painel Xtream NÃO dá erro no canal: ele entrega no lugar um vídeo curto
   * (≈10 s) escrito "Your service has expired". Canal ao vivo de verdade não tem fim (duração infinita),
   * então canal com duração curta e finita é suspeito. Só desconfia: quem confirma é o painel (situacaoDaConta).
   */
  var MAX_AVISO_SEG = 60;
  function pareceAvisoDoProvedor(tipo, duracaoSeg) {
    var d = Number(duracaoSeg);
    return tipo === 'live' && isFinite(d) && d > 0 && d <= MAX_AVISO_SEG;
  }

  /**
   * Traduz a resposta do painel (CL.testarXtream: { status: 'Ativa'|'Vencida', exp em segundos } ou { erro })
   * na situação da conta: vencida | ativa | login_recusado | desconhecida (sem resposta: não acusa nada).
   */
  function situacaoDaConta(r, agoraMs) {
    if (!r) return 'desconhecida';
    if (r.erro) return r.erro === 'credenciais' ? 'login_recusado' : 'desconhecida';
    if (r.status === 'Vencida') return 'vencida';
    if (r.exp && r.exp * 1000 <= agoraMs) return 'vencida';
    return 'ativa';
  }

  /* Marcas de qualidade que os provedores põem no nome (4K, HDR, HEVC...). Palavra inteira: "4 Kamaradas" não conta. */
  var MARCA_ALTA = /(^|[^a-z0-9])(4k|uhd|2160p|hdr10?|hevc|h\.?265|x265)([^a-z0-9]|$)/i;
  function ehAltaQualidade(nome) { return MARCA_ALTA.test(String(nome || '')); }

  /** Nome "puro" do título, sem aspas, ano, marcas de qualidade ou de legenda: serve para achar o mesmo filme em outra versão. */
  function nomeBase(nome) {
    return String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/["'“”‘’]/g, ' ')
      .replace(/[\[(][^\])]*[\])]/g, ' ') // [HDR], [L], (2024)...
      .replace(/(^|\s)(4k|uhd|2160p|1080p|720p|fhd|hd|sd|hdr10?|hevc|h\.?265|x265|dublado|legendado|dub|leg)(?=\s|$)/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  /**
   * Outras versões do mesmo título na lista (ex.: o 4K não toca → oferecer a versão comum).
   * Ordem: versão comum, depois legendada, depois as de alta qualidade.
   */
  function outrasVersoes(lista, item) {
    if (!Array.isArray(lista) || !item) return [];
    var base = nomeBase(item.n);
    if (!base) return [];
    function peso(x) { return ehAltaQualidade(x.n) ? 2 : /\[l\]|legendado|\bleg\b/i.test(x.n) ? 1 : 0; }
    return lista.filter(function (x) { return x.id !== item.id && nomeBase(x.n) === base; })
      .map(function (x, i) { return { x: x, p: peso(x), i: i }; })
      .sort(function (a, b) { return a.p - b.p || a.i - b.i; })
      .map(function (o) { return o.x; });
  }

  /** Canal anterior (-1) ou próximo (+1) na lista; dá a volta nas pontas; null se não achar. */
  function canalVizinho(lista, idAtual, direcao) {
    var i = (lista || []).findIndex(function (c) { return c.id === idAtual; });
    if (i < 0) return null;
    return lista[(i + direcao + lista.length) % lista.length];
  }

  /* ---------- Trailer (issue #65) ---------- */

  /**
   * Código do vídeo do YouTube (11 letras/números/-/_) a partir do que a lista traz: o código puro
   * ou um link do YouTube (watch?v=, youtu.be/, embed/). Qualquer outra coisa → '' (sem botão).
   * Só aceita o formato exato: o código vai para o endereço do vídeo, então nada estranho passa.
   */
  function idDoTrailer(valor) {
    var v = String(valor == null ? '' : valor).trim();
    var ID = /^[A-Za-z0-9_-]{11}$/;
    if (ID.test(v)) return v;
    var m = v.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#].*)?$/);
    return m ? m[1] : '';
  }

  /* ---------- Próximo episódio (issue #62) ---------- */

  var CONTAGEM_PROXIMO_S = 30; // padrão; o tempo vai poder ser mudado em Ajustes (issue #54)

  /** Chaves das temporadas em ordem NUMÉRICA ("2" antes de "10"). */
  function ordemDasTemporadas(temporadas) {
    return Object.keys(temporadas || {}).sort(function (a, b) { return Number(a) - Number(b); });
  }

  /** Episódios de uma temporada em ordem de número (lista do atalho Episódios do player, issue #63). */
  function episodiosDaTemporada(temporadas, s) {
    return ((temporadas || {})[String(s)] || []).slice().sort(function (a, b) { return (a.num || 0) - (b.num || 0); });
  }

  /** Recarregar (issue #63): filme/episódio volta do mesmo ponto; canal ao vivo reabre no ao vivo. */
  function posicaoAoRecarregar(tipo, pos) {
    if (tipo === 'live' || !(pos > 0)) return 0;
    return pos;
  }

  /**
   * Episódio seguinte ao `eid` da temporada `s`: o próximo da mesma temporada ou, no último,
   * o primeiro da temporada seguinte. Último episódio da série (ou dados faltando) → null.
   * temporadas: { "1": [{ id, num, ... }], "2": [...] } (como vem de CL.fetchInfo).
   * Devolve { temporada, ep }.
   */
  function proximoEpisodio(temporadas, s, eid) {
    var chaves = ordemDasTemporadas(temporadas);
    var t = chaves.indexOf(String(s));
    if (t < 0) return null;
    var eps = episodiosDaTemporada(temporadas, chaves[t]);
    var i = eps.findIndex(function (e) { return String(e.id) === String(eid); });
    if (i < 0) return null;
    if (i + 1 < eps.length) return { temporada: chaves[t], ep: eps[i + 1] };
    for (var k = t + 1; k < chaves.length; k++) {
      var seguinte = episodiosDaTemporada(temporadas, chaves[k]);
      if (seguinte.length) return { temporada: chaves[k], ep: seguinte[0] };
    }
    return null;
  }

  /**
   * Segundos mostrados na contagem para o próximo episódio, ou null quando ela não deve aparecer.
   * Aparece quando falta `segundos` (padrão 30) ou menos. Em episódio muito curto, a janela é no
   * máximo um terço da duração, para a contagem não aparecer logo no começo.
   */
  function segundosDaContagem(pos, dur, segundos) {
    if (!(dur > 0)) return null;
    var janela = Math.min(segundos, Math.floor(dur / 3));
    var falta = Math.max(0, dur - pos);
    if (falta > janela) return null;
    return Math.ceil(falta);
  }

  /* ---------- Teclado na tela (issue #64) ----------
     Para escrever com o controle remoto. Letras em ordem alfabética (mais fácil de achar com as setas
     do que o QWERTY), 6 por linha. As teclas especiais (Espaço, Apagar, Limpar, modos) são palavras. */
  var TECLADO = {
    abc: [['a', 'b', 'c', 'd', 'e', 'f'], ['g', 'h', 'i', 'j', 'k', 'l'], ['m', 'n', 'o', 'p', 'q', 'r'], ['s', 't', 'u', 'v', 'w', 'x'], ['y', 'z', 'ç', '-', "'", '.']],
    num: [['1', '2', '3', '4', '5', '6'], ['7', '8', '9', '0', '@', '#'], ['&', '!', '?', ',', ':', '/'], ['(', ')', '+', '_', '"', '*']],
    digitos: [['1', '2', '3', '4', '5'], ['6', '7', '8', '9', '0']], // só números (tela Entrar na TV)
    acentos: [['á', 'à', 'â', 'ã', 'é', 'ê'], ['í', 'ó', 'ô', 'õ', 'ú', 'ü'], ['ç', 'ñ', '-', "'", '.', ',']]
  };

  /** Texto depois de apertar `tecla`: letra/símbolo entra no fim; espaco, apagar e limpar fazem o que dizem. */
  function aplicarTecla(texto, tecla, maiusculas) {
    var t = String(texto || '');
    if (tecla === 'espaco') return t + ' ';
    if (tecla === 'apagar') return Array.from(t).slice(0, -1).join(''); // Array.from: não corta acento ao meio
    if (tecla === 'limpar') return '';
    return t + (maiusculas ? String(tecla).toLocaleUpperCase('pt-BR') : String(tecla));
  }

  // Quando o teclado aparece: só em aparelho de TV (CLAssistir.ehTv, issue #119), não mais pelo tamanho da tela.

  /** Posição (s) para retomar um vídeo: só se passou de 2 s e não está nos últimos 10 s. */
  function posicaoParaRetomar(h) {
    if (!h || !h.dur || h.pos <= 2 || h.pos >= h.dur - 10) return 0;
    return h.pos;
  }

  /* =====================================================================
   * RESPONSIVIDADE (TV de vários tamanhos, tablet, celular)
   * ===================================================================== */

  /**
   * Qual "regime" de layout usar:
   *  - tv: tela grande (>= 1000 px de largura e >= 300 de altura): desenho de 1280 px ampliado para a tela;
   *  - tablet: de 600 a 999 px (ou celular deitado): layout fluido com mais colunas;
   *  - phone: abaixo de 600 px: layout fluido de uma/duas colunas.
   */
  function regimeDeTela(largura, altura) {
    if (largura >= 1000 && altura >= 300) return 'tv'; // 300: com o DevTools aberto a janela fica baixa e não pode virar "tablet" (#378)
    return largura >= 600 ? 'tablet' : 'phone';
  }

  /**
   * Nome de perfil válido? Não pode ser vazio nem igual ao de outro perfil da conta (pedido do Cadu, 09/dez/2026).
   * A comparação ignora maiúsculas, acentos e espaços nas pontas ("  ana " = "Ána").
   * @param {Array} perfis perfis da conta ({id, name})
   * @param {string} [idAtual] ao editar, o id do próprio perfil (ele pode manter o nome)
   * @returns {{ok:true, nome:string}|{ok:false, erro:string}}
   */
  function chaveDoNome(n) { return String(n || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function validarNomeDePerfil(nome, perfis, idAtual) {
    var limpo = String(nome || '').trim();
    if (!limpo) return { ok: false, erro: 'Digite um nome para o perfil.' };
    var repetido = (perfis || []).some(function (p) { return p.id !== idAtual && chaveDoNome(p.name) === chaveDoNome(limpo); });
    if (repetido) return { ok: false, erro: 'Já existe um perfil com esse nome. Escolha outro.' };
    return { ok: true, nome: limpo };
  }


  /* ---------- Cor e fotinho (avatar) do perfil ---------- */
  /* Cores do perfil. Os 4 primeiros ids já existiam (perfis antigos continuam valendo); as classes cl-av-<id> estão em css/bundle.css. */
  var CORES_DE_PERFIL = [
    { id: 'brand', nome: 'Azul' }, { id: 'accent', nome: 'Amarelo' }, { id: 'danger', nome: 'Vermelho' }, { id: 'muted', nome: 'Cinza' },
    { id: 'verde', nome: 'Verde' }, { id: 'roxo', nome: 'Roxo' }, { id: 'rosa', nome: 'Rosa' }, { id: 'laranja', nome: 'Laranja' },
    { id: 'turquesa', nome: 'Turquesa' }, { id: 'marrom', nome: 'Marrom' }
  ];
  /* Fotinhos: bichos, comidas e figuras engraçadas. O que fica guardado no perfil é o id (estável); o emoji é só o desenho. */
  var AVATARES = [
    ['gato', '🐱', 'Gato'], ['cachorro', '🐶', 'Cachorro'], ['raposa', '🦊', 'Raposa'], ['panda', '🐼', 'Panda'], ['macaco', '🐵', 'Macaco'],
    ['leao', '🦁', 'Leão'], ['sapo', '🐸', 'Sapo'], ['pinguim', '🐧', 'Pinguim'], ['pato', '🦆', 'Pato'], ['galinha', '🐔', 'Galinha'],
    ['porquinho', '🐷', 'Porquinho'], ['preguica', '🦥', 'Preguiça'], ['tartaruga', '🐢', 'Tartaruga'], ['papagaio', '🦜', 'Papagaio'], ['polvo', '🐙', 'Polvo'],
    ['unicornio', '🦄', 'Unicórnio'], ['dinossauro', '🦖', 'Dinossauro'], ['coruja', '🦉', 'Coruja'], ['vaca', '🐮', 'Vaca'], ['hamster', '🐹', 'Hamster'],
    ['robo', '🤖', 'Robô'], ['alien', '👽', 'Alienígena'], ['fantasma', '👻', 'Fantasma'], ['palhaco', '🤡', 'Palhaço'], ['ninja', '🥷', 'Ninja'],
    ['mago', '🧙', 'Mago'], ['vampiro', '🧛', 'Vampiro'], ['zumbi', '🧟', 'Zumbi'], ['heroi', '🦸', 'Super-herói'], ['pirata', '🏴‍☠️', 'Pirata'],
    ['oculos', '😎', 'Descolado'], ['maluco', '🤪', 'Maluquinho'], ['disfarce', '🥸', 'Disfarçado'], ['risada', '😂', 'Gargalhada'], ['sono', '😴', 'Dorminhoco'],
    ['pizza', '🍕', 'Pizza'], ['hamburguer', '🍔', 'Hambúrguer'], ['taco', '🌮', 'Taco'], ['rosquinha', '🍩', 'Rosquinha'], ['abacate', '🥑', 'Abacate'],
    ['pipoca', '🍿', 'Pipoca'], ['sorvete', '🍦', 'Sorvete'], ['foguete', '🚀', 'Foguete'], ['videogame', '🎮', 'Videogame'], ['claquete', '🎬', 'Claquete'],
    ['abobora', '🎃', 'Abóbora'], ['coco', '💩', 'Cocozinho'], ['diamante', '💎', 'Diamante'], ['coroa', '👑', 'Coroa']
  ].map(function (a) { return { id: a[0], emoji: a[1], nome: a[2] }; });

  /** Emoji do avatar guardado no perfil; sem avatar (perfis antigos) ou id desconhecido volta '' e a tela mostra a inicial do nome. */
  function emojiDoAvatar(id) {
    var a = AVATARES.filter(function (x) { return x.id === id; })[0];
    return a ? a.emoji : '';
  }
  /** Garante cor e avatar válidos antes de salvar (nunca grava lixo vindo da tela). `n` = quantos perfis já existem, para sugerir a combinação inicial. */
  function escolhaDoPerfil(cor, avatar, n) {
    var cores = CORES_DE_PERFIL.map(function (c) { return c.id; });
    var i = Math.max(0, n || 0);
    return {
      color: cores.indexOf(cor) >= 0 ? cor : cores[i % cores.length],
      avatar: AVATARES.some(function (a) { return a.id === avatar; }) ? avatar : AVATARES[(i * 7) % AVATARES.length].id
    };
  }

  /** Quanto ampliar o desenho de 1280 px na TV (1 = tamanho original; teto 3x para 4K). */
  function fatorDeZoom(largura) {
    return Math.min(largura / 1280, 3);
  }

  /**
   * Itens por página de um carrossel. `perPage` pode ser um número (valor da TV, reduzido
   * automaticamente nos outros regimes) ou { tv, tablet, phone }.
   */
  function itensPorPagina(perPage, regime) {
    if (typeof perPage === 'object' && perPage) return perPage[regime] != null ? perPage[regime] : perPage.tv;
    if (regime === 'tablet') return Math.max(2, Math.round(perPage * 0.65));
    if (regime === 'phone') return Math.max(1, Math.round(perPage * 0.4));
    return perPage;
  }

  /* =====================================================================
   * VERSÃO DO SISTEMA e MINHAS INFORMAÇÕES
   * ===================================================================== */

  /** Compara versões "1.2.3": -1 (a menor), 0 (iguais), 1 (a maior). */
  function compararVersoes(a, b) {
    var x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      var d = (x[i] || 0) - (y[i] || 0);
      if (d) return d < 0 ? -1 : 1;
    }
    return 0;
  }

  /**
   * Resumo para a tela "Minhas informações": data de ativação (primeiro plano),
   * expiração (fim do último plano; Grátis não vence), plano atual e próximos planos.
   */
  function resumoDoUsuario(periodos, papel, agora) {
    var lista = (periodos || []).slice().sort(function (a, b) { return a.inicio - b.inicio; });
    var semVencimento = lista.some(function (p) { return p.fim === null; });
    var expiracao = null;
    if (!semVencimento) lista.forEach(function (p) { if (!expiracao || p.fim > expiracao) expiracao = p.fim; });
    return {
      papel: papel,
      ativacao: lista.length ? lista[0].inicio : null,
      expiracao: expiracao,
      semVencimento: semVencimento,
      planoAtual: planoAtivo(lista, agora),
      proximos: lista.filter(function (p) { return p.inicio.getTime() > agora.getTime(); })
    };
  }

  /* =====================================================================
   * PAINEL DO ADMINISTRADOR (issue #95)
   * Regras puras: o servidor (lib/adminUsuarios.js) e o modo de teste (js/auth.js) usam as mesmas,
   * então a tela mostra a mesma situação e os mesmos totais em qualquer ambiente.
   * ===================================================================== */
  var DIA_MS = 86400000;
  var SITUACOES = { admin: 'Administrador', ativo: 'Ativo', vencido: 'Vencido', bloqueado: 'Bloqueado' };

  /** Data em que o acesso termina somando os planos empilhados (null = não vence, ex.: Grátis). */
  function fimDoAcesso(periodos) {
    var fim = 0;
    for (var i = 0; i < (periodos || []).length; i++) {
      if (periodos[i].fim === null) return null;
      var f = fimDoPeriodo(periodos[i]).getTime();
      if (f > fim) fim = f;
    }
    return fim ? new Date(fim) : null;
  }

  /**
   * Situação de um usuário para o painel. u = { papel, bloqueado?, periodos (com Date) }.
   * Ordem de importância: bloqueado > administrador > plano ativo > vencido.
   * Devolve { codigo, texto, venceEmDias } (venceEmDias null quando não vence ou já venceu).
   */
  function situacaoDoUsuario(u, agora) {
    var codigo, vence = null;
    if (u.bloqueado) codigo = 'bloqueado';
    else if (u.papel === 'admin') codigo = 'admin';
    else if (planoAtivo(u.periodos, agora)) {
      codigo = 'ativo';
      var fim = fimDoAcesso(u.periodos);
      if (fim) vence = Math.ceil((fim.getTime() - agora.getTime()) / DIA_MS);
    } else codigo = 'vencido';
    return { codigo: codigo, texto: SITUACOES[codigo], venceEmDias: vence };
  }

  /**
   * Totais da tela Relatórios. Cada item: { papel, bloqueado?, periodos, criadoEm (ms), ultimoAcesso (ms|null) }.
   * "Vencendo em 7 dias" só conta quem está ativo; "acessaram" conta todo mundo (inclusive o administrador).
   */
  function relatorioDeUsuarios(lista, agora) {
    var t = agora.getTime(), r = { total: 0, clientes: 0, ativos: 0, vencidos: 0, bloqueados: 0, vencendo7: 0, criadosNoMes: 0, acessaram24h: 0, acessaram7: 0, nuncaAcessaram: 0 };
    (lista || []).forEach(function (u) {
      var s = situacaoDoUsuario(u, agora);
      r.total++;
      if (u.papel !== 'admin') r.clientes++;
      if (s.codigo === 'ativo') r.ativos++;
      if (s.codigo === 'vencido') r.vencidos++;
      if (s.codigo === 'bloqueado') r.bloqueados++;
      if (s.codigo === 'ativo' && s.venceEmDias !== null && s.venceEmDias <= 7) r.vencendo7++;
      var c = u.criadoEm ? new Date(u.criadoEm) : null;
      if (c && c.getFullYear() === agora.getFullYear() && c.getMonth() === agora.getMonth()) r.criadosNoMes++;
      if (!u.ultimoAcesso) r.nuncaAcessaram++;
      else {
        if (t - u.ultimoAcesso <= DIA_MS) r.acessaram24h++;   // "usuários ativos agora" do painel (#455)
        if (t - u.ultimoAcesso <= 7 * DIA_MS) r.acessaram7++;
      }
    });
    return r;
  }

  /** Bloquear/liberar: nunca um administrador (nem o próprio), para o dono não se trancar fora do sistema. */
  function podeAlterarBloqueio(admin, alvo) {
    if (!alvo) return { ok: false, codigo: 'usuario_inexistente' };
    if (alvo.papel === 'admin' || alvo.uid === admin.uid) return { ok: false, codigo: 'nao_bloqueia_admin' };
    return { ok: true };
  }

  /** Busca da lista de usuários: parte do número + situação ('todos' = qualquer uma). */
  function filtrarUsuarios(lista, busca, situacao) {
    var b = String(busca || '').replace(/\D/g, '');
    return (lista || []).filter(function (u) {
      return (!b || String(u.usuario).indexOf(b) >= 0) && (!situacao || situacao === 'todos' || u.situacao === situacao);
    });
  }

  /* =====================================================================
   * VENCIMENTO DA LISTA DO PROVEDOR (issue #112)
   * ===================================================================== */

  /**
   * Aviso para o administrador quando a lista do provedor está vencendo.
   * expSeg: vencimento em SEGUNDOS (é como o painel Xtream manda, exp_date); agoraMs: relógio em ms.
   * Devolve null (sem aviso) ou { nivel, texto }:
   *  - vencida: já passou; - urgente: menos de 24 h; - atencao: até 3 dias. Mais longe que isso não incomoda.
   */
  function avisoDeVencimento(expSeg, agoraMs) {
    if (!expSeg) return null;
    var faltaMs = expSeg * 1000 - agoraMs;
    var HORA = 3600000, DIA = 24 * HORA;
    function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
    if (faltaMs <= 0) return { nivel: 'vencida', texto: 'A lista do provedor venceu em ' + dataHoraBR(new Date(expSeg * 1000)) + '. Atualize com os dados novos do provedor.' };
    if (faltaMs < HORA) return { nivel: 'urgente', texto: 'A lista do provedor vence em ' + plural(Math.max(1, Math.floor(faltaMs / 60000)), 'minuto', 'minutos') + '.' };
    if (faltaMs < DIA) return { nivel: 'urgente', texto: 'A lista do provedor vence em ' + plural(Math.floor(faltaMs / HORA), 'hora', 'horas') + '.' };
    if (faltaMs <= 3 * DIA) return { nivel: 'atencao', texto: 'A lista do provedor vence em ' + plural(Math.floor(faltaMs / DIA), 'dia', 'dias') + '.' };
    return null;
  }

  /* =====================================================================
   * BOTÃO VOLTAR (seta no topo esquerdo de todas as telas)
   * ===================================================================== */

  /** Telas de partida: não têm para onde voltar, então não mostram a seta. */
  var SEM_VOLTAR = ['home.html', 'entrar.html', 'index.html'];
  /** Telas que só servem de porta de entrada: nunca voltamos PARA elas (ex.: voltar dos Perfis não reabre o login). */
  var PORTAS = ['entrar.html', 'index.html'];
  /** Tela "mãe" de cada tela, igual ao desenho de fluxo (docs/fluxo). Usada quando não há tela anterior do app. */
  var TELA_MAE = {
    'filmes.html': 'home.html', 'series.html': 'home.html', 'tv.html': 'home.html', 'favoritos.html': 'home.html',
    'perfil.html': 'home.html', 'perfis.html': 'home.html', 'player.html': 'home.html', 'trailer.html': 'home.html',
    'configuracoes.html': 'perfil.html', 'plano.html': 'perfil.html', 'criar-usuario.html': 'perfil.html',
    'versao.html': 'configuracoes.html', 
    'embreve.html': 'configuracoes.html', 'recuperar.html': 'entrar.html', 'cadastro.html': 'entrar.html', 'lista.html': 'perfil.html',
    'ator.html': 'home.html',
    'exibir-categorias.html': 'configuracoes.html', 'apresentacao-dados.html': 'configuracoes.html'
  };

  /**
   * O botão Início (topo direito) aparece nesta tela? Pedido do Cadu (14/dez/2026): em TODAS as telas.
   * Exceções: a própria Home e as telas de antes de entrar (não há "Início" para onde ir), e sem perfil escolhido.
   */
  var SEM_INICIO = ['', 'home.html', 'entrar.html', 'index.html', 'recuperar.html', 'cadastro.html'];
  function mostraInicio(pagina, ctx) {
    return SEM_INICIO.indexOf(pagina || '') < 0 && !!(ctx && ctx.temPerfil);
  }

  /**
   * Para onde a seta Voltar (e a tecla Voltar do controle) leva.
   * `ctx.anterior`: tela do app de onde o usuário veio ('' se abriu direto); `ctx.temPerfil`, `ctx.temLista`;
   * `ctx.tipo`: 'movie' ou 'series' (só no detalhe).
   * Devolve { acao: 'historico' } (volta pelo histórico, que guarda filtro e rolagem da tela anterior),
   * { acao: 'ir', url } (abre a tela mãe) ou null (sem seta: não há para onde voltar).
   */
  function destinoDoVoltar(pagina, ctx) {
    ctx = ctx || {};
    if (!pagina || SEM_VOLTAR.indexOf(pagina) >= 0) return null;
    // Perfis logo após entrar (sem perfil) e Importar lista sem lista: o app ainda não tem "dentro" para voltar
    var semDestino = (pagina === 'perfis.html' && !ctx.temPerfil) || (pagina === 'lista.html' && !ctx.temLista);
    var anterior = ctx.anterior || '';
    if (anterior && PORTAS.indexOf(anterior) < 0) return { acao: 'historico' };
    if (semDestino) return null;
    if (pagina === 'detalhe.html') return { acao: 'ir', url: ctx.tipo === 'series' ? 'series.html' : 'filmes.html' };
    return { acao: 'ir', url: TELA_MAE[pagina] || 'home.html' };
  }


  /* =====================================================================
   * BARRA PADRÃO DO TOPO (issues #171 e #172, pedido do Cadu em 16/dez/2026)
   * ===================================================================== */

  /** Título centralizado da barra, por tela (telas que não estão aqui ficam sem título no centro). */
  var TITULO_DA_TELA = {
    'home.html': 'Início', 'tv.html': 'TV ao Vivo', 'filmes.html': 'Filmes', 'series.html': 'Séries', 'kids.html': 'Kids', 'esportes.html': 'Esportes', 'favoritos.html': 'Favoritos',
    'perfil.html': 'Perfil', 'perfis.html': 'Perfis', 'configuracoes.html': 'Configurações', 'versao.html': 'Versão do sistema',
    'plano.html': 'Plano', 'lista.html': 'Importar lista',
    'criar-usuario.html': 'Criar usuário', 'admin.html': 'Painel do administrador', 'categorias.html': 'Categorias da lista',
    'senha-bloqueio.html': 'Senha de Bloqueio', 'preferencia.html': 'Preferência', 'exibir-categorias.html': 'Categorias', 'apresentacao-dados.html': 'Apresentação de dados', 'embreve.html': 'Em breve', 'ator.html': 'Ator', 'detalhe.html': ''
  };
  /** Botões de seção da barra, na ordem do pedido do Cadu: Início, TV ao Vivo, Filmes, Séries. */
  var SECOES_DA_BARRA = [
    { id: 'tv', rotulo: 'TV ao Vivo', url: 'tv.html', icone: 'live' },
    { id: 'filmes', rotulo: 'Filmes', url: 'filmes.html', icone: 'film' },
    { id: 'series', rotulo: 'Séries', url: 'series.html', icone: 'series' }
  ];

  /**
   * Quais botões a barra do topo mostra nesta tela, em ordem (Voltar, Início, TV ao Vivo, Filmes, Séries).
   * Regra do Cadu: nunca repetir botão que leva ao mesmo lugar que o Voltar. A tela em que o usuário está (Home, TV, Filmes, Séries)
   * continua na barra com `atual: true` (destaque padrão, #182); na Home o Início é `grande` e ocupa o lugar do Voltar (#183).
   * `ctx`: { temPerfil, temLista, anterior, tipo } (os mesmos de destinoDoVoltar).
   * Devolve [{ id, rotulo, url? }]; o Voltar não tem url (quem decide é CL.voltar).
   */
  function botoesDaBarra(pagina, ctx) {
    ctx = ctx || {};
    var lista = [], volta = destinoDoVoltar(pagina, ctx);
    var vaiParaInicio = !!volta && volta.acao === 'ir' && volta.url === 'home.html';
    var temAtalhos = !!ctx.temPerfil && !!ctx.temLista;
    if (volta) lista.push({ id: 'voltar', rotulo: 'Voltar' });
    // Home (#183): não há Voltar; o Início fica GRANDE no lugar dele, já com o destaque de "página atual" (#182)
    if (pagina === 'home.html' && ctx.temPerfil) lista.push({ id: 'inicio', rotulo: 'Início', url: 'home.html', atual: true, grande: true });
    // Nas outras telas o Início some quando o Voltar já leva para ele
    else if (mostraInicio(pagina, ctx) && !vaiParaInicio) lista.push({ id: 'inicio', rotulo: 'Início', url: 'home.html' });
    // Tela do filme/série (#205): a barra continua e marca Filmes ou Séries como a seção atual, mesmo que o Voltar leve para ela
    var secaoAtual = pagina === 'detalhe.html' ? (ctx.tipo === 'series' ? 'series.html' : 'filmes.html') : pagina;
    if (temAtalhos) {
      SECOES_DA_BARRA.forEach(function (sec) {
        if (sec.url !== secaoAtual && volta && volta.acao === 'ir' && volta.url === sec.url) return; // o Voltar já leva para ela
        // A seção em que o usuário está continua na barra, só que destacada (#182): sempre o mesmo "estado atual"
        lista.push({ id: sec.id, rotulo: sec.rotulo, url: sec.url, icone: sec.icone, atual: sec.url === secaoAtual });
      });
    }
    return lista;
  }
  /** A barra aparece? Não em Entrar/abertura/player/trailer; sem perfil só quando há para onde voltar (ex.: Esqueci minha senha). */
  function mostraBarra(pagina, ctx) {
    ctx = ctx || {};
    if (['', 'entrar.html', 'index.html', 'player.html', 'trailer.html'].indexOf(pagina || '') >= 0) return false;
    return !!ctx.temPerfil || !!destinoDoVoltar(pagina, ctx);
  }
  /** Itens do menu do Perfil (Perfil, Configurações, Sair), sem o que leva à tela em que já está. */
  function itensDoMenuPerfil(pagina) {
    return [
      { id: 'perfil', rotulo: 'Perfil', url: 'perfil.html', icone: 'user' },                       // pessoa (#179)
      { id: 'configuracoes', rotulo: 'Configurações', url: 'configuracoes.html', icone: 'settings' }, // engrenagem
      { id: 'sair', rotulo: 'Sair', icone: 'logout' }                                              // porta com seta saindo
    ].filter(function (i) { return !i.url || i.url !== pagina; });
  }

  /* =====================================================================
   * MENU LATERAL (issues #241 a #246, pedido do Cadu em 27/dez/2026)
   * ===================================================================== */

  /**
   * Telas SEM a coluna lateral (pedido do Cadu, 27/dez/2026: TODAS as telas têm o menu lateral, menos estas):
   * a Home (tem os mesmos ícones na barra de cima), as telas de antes de entrar, o player e o trailer (tela cheia).
   */
  var SEM_MENU_LATERAL = ['', 'entrar.html', 'index.html', 'recuperar.html', 'cadastro.html', 'perfis.html', 'player.html', 'trailer.html'];
  /** Itens da coluna, de cima para baixo. `ativoEm` = telas em que o ícone fica azul (habilitado). `arte` = nome do arquivo em assets/menu. */
  var ITENS_DO_MENU_LATERAL = [
    { id: 'inicio', rotulo: 'Início', url: 'home.html', arte: 'home', ativoEm: ['home.html'] },
    { id: 'tv', rotulo: 'TV ao Vivo', url: 'tv.html', arte: null, icone: 'live', ativoEm: ['tv.html'] },
    { id: 'filmes', rotulo: 'Filmes', url: 'filmes.html', arte: 'filmes', ativoEm: ['filmes.html'] },
    { id: 'series', rotulo: 'Séries', url: 'series.html', arte: 'series', ativoEm: ['series.html'] },
    { id: 'kids', rotulo: 'Kids', url: 'kids.html', arte: null, icone: 'kids', colorido: true, ativoEm: ['kids.html'] }, // área infantil: botão colorido (30/dez/2026)
    { id: 'esportes', rotulo: 'Esportes', url: 'esportes.html', arte: null, icone: 'sports', ativoEm: ['esportes.html'] }, // jogos do dia (31/dez/2026, #367)
    { id: 'perfil', rotulo: 'Perfil', url: 'perfil.html', arte: 'perfil', ativoEm: ['perfil.html'] },
    { id: 'configuracoes', rotulo: 'Configurações', url: 'configuracoes.html', arte: 'config', ativoEm: ['configuracoes.html'] },
    { id: 'sair', rotulo: 'Sair', arte: 'sair' }
  ];
  /** O menu lateral aparece nesta tela? (só com perfil escolhido; fora disso vale a barra do topo) */
  function mostraMenuLateral(pagina, ctx) {
    return SEM_MENU_LATERAL.indexOf(pagina || '') < 0 && !!(ctx && ctx.temPerfil);
  }
  /**
   * Itens da coluna para a tela atual: só o da seção em que o usuário está vem com `atual: true` (os outros ficam apagados).
   * Na tela do filme/série (detalhe.html) a seção atual é Filmes ou Séries, conforme `ctx.tipo` (#254).
   * A barra de cima da Home usa a mesma lista (com o Início azul).
   */
  function itensDoMenuLateral(pagina, ctx) {
    var secao = pagina === 'detalhe.html' ? ((ctx && ctx.tipo === 'series') ? 'series.html' : 'filmes.html') : pagina;
    return ITENS_DO_MENU_LATERAL.map(function (i) {
      return { id: i.id, rotulo: i.rotulo, url: i.url, arte: i.arte, icone: i.icone, colorido: !!i.colorido, atual: !!i.ativoEm && i.ativoEm.indexOf(secao) >= 0 };
    });
  }
  /** A Home já não tem barra de cima: usa a mesma coluna lateral das outras telas (pedido do Cadu, 31/dez/2026). */
  function mostraBarraDaHome() { return false; }
  /** Só a Home carrega com a coluna ABERTA; ela fecha no primeiro clique e depois abre ao apontar/focar. */
  function menuComecaAberto(pagina) { return pagina === 'home.html'; }
  /**
   * Destaques do banner grande da Home: intercala filmes e séries recentes (só os que têm pôster), no máximo `max`.
   * recent: { movie: [...], series: [...] } como vem da lista importada.
   */
  function destaquesDaHome(recent, max) {
    var f = ((recent && recent.movie) || []).filter(function (x) { return x && x.p; });
    var s = ((recent && recent.series) || []).filter(function (x) { return x && x.p; });
    var out = [], i = 0;
    while (out.length < (max || 6) && (i < f.length || i < s.length)) {
      if (i < f.length && out.length < (max || 6)) out.push({ tipo: 'movie', item: f[i] });
      if (i < s.length && out.length < (max || 6)) out.push({ tipo: 'series', item: s[i] });
      i++;
    }
    return out;
  }

  /** Nome da tela (ex.: 'detalhe.html') a partir de um endereço; '' se for de outro site ou vazio. */
  function paginaDoEndereco(endereco, origem) {
    if (!endereco || endereco.indexOf(origem + '/') !== 0) return '';
    var caminho = endereco.slice(origem.length).split(/[?#]/)[0];
    return caminho.split('/').pop() || 'index.html';
  }


  /* =====================================================================
   * TIPOS DE USUÁRIO (issue #359) e CADASTRO feito pelo próprio usuário
   * admin      = o administrador (vê tudo e configura a lista)
   * com_plano  = cliente com plano ativo
   * sem_plano  = cliente que só se cadastrou OU cujo plano venceu (decisão do CaDu, 30/dez/2026)
   * O sem_plano entra e navega, mas só vê o conteúdo GRÁTIS e licenciado (app/js/regras-gratis.js).
   * A lista que o ADMINISTRADOR importa é só da conta dele; quem tem plano paga o uso do app e cadastra a PRÓPRIA lista (02/jan/2027).
   * ===================================================================== */

  /** 'admin' | 'com_plano' | 'sem_plano'. `periodos` com datas (Date), como em planoAtivo. */
  function tipoDoUsuario(papel, periodos, agora) {
    if (papel === 'admin') return 'admin';
    return planoAtivo(periodos || [], agora) ? 'com_plano' : 'sem_plano';
  }
  /**
   * A lista que o ADMINISTRADOR importa é só da conta dele (decisão do CaDu, 02/jan/2027): nem quem tem plano a vê.
   * Lista branca de propósito: tipo desconhecido NÃO vê.
   */
  function veListaImportada(tipo) { return tipo === 'admin'; }
  /** Admin e quem tem plano cadastram, trocam e apagam a PRÓPRIA lista (o plano paga o uso do app). Sem plano: só o grátis. */
  function podeConfigurarLista(tipo) { return tipo === 'admin' || tipo === 'com_plano'; }
  /** Painel, Criar usuário e "guardar a lista na nuvem": só o administrador. */
  function podeAdministrar(tipo) { return tipo === 'admin'; }
  /**
   * A lista guardada neste aparelho pertence a quem a salvou. No login, a de OUTRA conta é apagada (endereço e senha do
   * provedor não podem passar de uma conta para outra no mesmo aparelho). Lista sem dono (de antes desta regra, quando a do
   * administrador era entregue a todos) é apagada para todos, menos para o administrador, que fica com a dele.
   */
  function listaDoAparelhoEhDeOutro(c) {
    if (!c.temLista) return false;
    if (!c.dono) return c.papel !== 'admin';
    return c.dono !== c.usuario;
  }

  /**
   * Linha colorida fixa no topo de quem está SEM plano (pedido do CaDu, 02/jan/2027). O "aqui" é o link para a tela de planos.
   * Plano que venceu → pede para atualizar; quem nunca teve plano (só se cadastrou) → pede para escolher. Com plano e o administrador: sem linha.
   * Devolve null (sem linha) ou { tipo: 'vencido'|'nunca', antes, link, depois } — a tela monta o texto com o link no meio.
   */
  function avisoDoPlano(papel, periodos, agora) {
    if (papel === 'admin' || planoAtivo(periodos || [], agora)) return null;
    var jaTeve = (periodos || []).length > 0;
    return {
      tipo: jaTeve ? 'vencido' : 'nunca',
      antes: 'Não deixe de ter acesso a todo o conteúdo, ' + (jaTeve ? 'atualize seu plano' : 'escolha seu plano') + ' agora clicando ',
      link: 'aqui',
      depois: '.'
    };
  }

  /**
   * Cadastro feito pelo próprio usuário. O WhatsApp é obrigatório porque é o usuário (login); o e-mail também (recebe o código que confirma o cadastro).
   * Devolve { ok:true } ou { ok:false, campo:'usuario'|'senha'|'confirmar'|'email', erro } (1 erro por vez, o primeiro da tela).
   */
  function validarCadastro(d) {
    d = d || {};
    var u = validarUsuario(d.usuario);
    if (!u.ok) return { ok: false, campo: 'usuario', erro: 'Informe o seu WhatsApp com DDD. ' + u.erro };
    var s = validarSenha(d.senha);
    if (!s.ok) return { ok: false, campo: 'senha', erro: s.erro };
    if (d.senha !== d.confirmar) return { ok: false, campo: 'confirmar', erro: 'As senhas não são iguais.' };
    if (!d.email || !validarEmail(d.email)) return { ok: false, campo: 'email', erro: 'Informe um e-mail válido: enviamos um código para confirmar o cadastro.' };
    return { ok: true };
  }

  var API = {
    tipoDoUsuario: tipoDoUsuario, veListaImportada: veListaImportada, podeConfigurarLista: podeConfigurarLista, podeAdministrar: podeAdministrar, listaDoAparelhoEhDeOutro: listaDoAparelhoEhDeOutro, validarCadastro: validarCadastro, // tipos de usuário e cadastro (#359)
    mostraMenuLateral: mostraMenuLateral, itensDoMenuLateral: itensDoMenuLateral, mostraBarraDaHome: mostraBarraDaHome, menuComecaAberto: menuComecaAberto, destaquesDaHome: destaquesDaHome, // menu lateral de ícones (#241-#246)
    avisoDeVencimento: avisoDeVencimento, // vencimento da lista do provedor (issue #112)
    compararVersoes: compararVersoes, resumoDoUsuario: resumoDoUsuario,
    situacaoDoUsuario: situacaoDoUsuario, relatorioDeUsuarios: relatorioDeUsuarios, podeAlterarBloqueio: podeAlterarBloqueio, // painel admin (#95)
    filtrarUsuarios: filtrarUsuarios, fimDoAcesso: fimDoAcesso, fimDoPeriodo: fimDoPeriodo, avisoDoPlano: avisoDoPlano, SITUACOES: SITUACOES,
    regimeDeTela: regimeDeTela, fatorDeZoom: fatorDeZoom, itensPorPagina: itensPorPagina,
    classificarErroDeMidia: classificarErroDeMidia, classificarSonda: classificarSonda, pareceAvisoDoProvedor: pareceAvisoDoProvedor, situacaoDaConta: situacaoDaConta, ehAltaQualidade: ehAltaQualidade, nomeBase: nomeBase, outrasVersoes: outrasVersoes, canalVizinho: canalVizinho, posicaoParaRetomar: posicaoParaRetomar,
    CONTAGEM_PROXIMO_S: CONTAGEM_PROXIMO_S, proximoEpisodio: proximoEpisodio,
    ordemDasTemporadas: ordemDasTemporadas, episodiosDaTemporada: episodiosDaTemporada, posicaoAoRecarregar: posicaoAoRecarregar, segundosDaContagem: segundosDaContagem,
    idDoTrailer: idDoTrailer, // trailer (issue #65)
    destinoDoVoltar: destinoDoVoltar, paginaDoEndereco: paginaDoEndereco, // seta Voltar no topo
    mostraInicio: mostraInicio, // botão Início no topo
    botoesDaBarra: botoesDaBarra, mostraBarra: mostraBarra, itensDoMenuPerfil: itensDoMenuPerfil, TITULO_DA_TELA: TITULO_DA_TELA, // barra padrão (#171, #172)
    TECLADO: TECLADO, aplicarTecla: aplicarTecla, // teclado na tela (issue #64)
    validarNomeDePerfil: validarNomeDePerfil, CORES_DE_PERFIL: CORES_DE_PERFIL, AVATARES: AVATARES, emojiDoAvatar: emojiDoAvatar, escolhaDoPerfil: escolhaDoPerfil, decidirEntrada: decidirEntrada,
    PLANOS: PLANOS, TELAS_MIN: TELAS_MIN, TELAS_MAX: TELAS_MAX, JANELA_ONLINE_MS: JANELA_ONLINE_MS, MENSAGENS: MENSAGENS,
    planosDisponiveis: planosDisponiveis, adicionarMeses: adicionarMeses, novoPeriodo: novoPeriodo, planoAtivo: planoAtivo,
    telasPermitidas: telasPermitidas, CODIGO: CODIGO, validarEmail: validarEmail, identificarRecuperacao: identificarRecuperacao, limparIdentificador: limparIdentificador, gerarCodigo: gerarCodigo, gerarSenha: gerarSenha, validarUsuario: validarUsuario, validarSenha: validarSenha, TAM_USUARIO: TAM_USUARIO, SENHA_MIN: SENHA_MIN, SENHA_MAX: SENHA_MAX, MSG_SENHA: MSG_SENHA, MSG_USUARIO: MSG_USUARIO,
    validarUsuarioManual: validarUsuarioManual, limparTelefone: limparTelefone, podeEntrar: podeEntrar, BloqueioTentativas: BloqueioTentativas,
    mensagemDeErro: mensagemDeErro, bloqueadoPeloNavegador: bloqueadoPeloNavegador, servidorDoVideo: servidorDoVideo, textoBoasVindas: textoBoasVindas, linkWhatsApp: linkWhatsApp, dataBR: dataBR, dataHoraBR: dataHoraBR, avisoListaVencida: avisoListaVencida
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLRules = API;
})(typeof window !== 'undefined' ? window : globalThis);
