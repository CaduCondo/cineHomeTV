/**
 * CineHomeTV — REPRODUTOR (player).
 *
 * Classe `Reprodutor`: toca filme, episódio, canal ao vivo (HLS) e gravação de
 * programa que já passou; mostra mensagens claras por tipo de erro com
 * "Tentar de novo"; retoma de onde parou.
 * Ao vivo (issues #98–#102): Voltar abre as colunas de canais por cima do vídeo;
 * ↓ mostra a barra de ícones (Programação, Favorito, Filmes, Séries, Buscar,
 * Legendas, Áudio, Qualidade); ← → (ou Canal +/−) trocam de canal; o canal
 * agrupado começa na melhor qualidade que a internet aguenta e desce sozinho.
 * As decisões (qual erro é qual, quando retomar, qual o próximo canal) vêm de
 * js/rules.js, testadas no Node. Aqui só ficam as ligações com a tela.
 */
(function () {
  'use strict';
  var R = window.CLRules, T = window.CLTvAoVivo;

  /** Lê os parâmetros da URL; se vier só `key`, busca no histórico do perfil. */
  function lerParametros() {
    var q = new URLSearchParams(location.search);
    if (q.get('key') && !q.get('u')) {
      var e = CL.history().filter(function (x) { return x.key === q.get('key'); })[0];
      if (e) q = new URLSearchParams({ u: e.u || '', title: e.title, p: e.p || '', t: e.t, id: e.id, key: e.key, resume: q.get('resume') || '', s: e.ep ? e.ep.s : '', n: e.ep ? e.ep.n : '', eid: e.ep ? e.ep.eid : '' });
    }
    return q;
  }

  class Reprodutor {
    constructor(el) {
      this.v = el.video; this.ov = el.overlay; this.st = el.status;
      this.q = lerParametros();
      this.url = this.q.get('u'); this.titulo = this.q.get('title') || '';
      this.tipo = this.q.get('t') || 'movie'; this.key = this.q.get('key');
      this.ultimoSalvo = 0; this.lista = [];
      this.canal = null; this.versao = null; this.travadas = []; this.carregouEm = 0; // ao vivo (#101/#102)
      // Configurações › Qualidade da imagem (#119): só a Automática desce sozinha quando trava
      this.auto = window.CLAssistir.desceSozinha(CL.qualidadePreferida());
      // Filme com outras versões na lista (4K, HD...): vem do detalhe em `vs` (issue #119)
      this.versoesFilme = [];
      try { this.versoesFilme = this.tipo === 'movie' && this.q.get('vs') ? JSON.parse(this.q.get('vs')) : []; } catch (e) { console.warn('Versões do filme ilegíveis', e); }
      // Versões do mesmo título (dublado/legendado, 4K...) vêm do detalhe em `ia`: a pessoa troca em Configurações
      this.variantes = [];
      try { this.variantes = this.tipo !== 'live' && this.q.get('ia') ? JSON.parse(this.q.get('ia')) : []; } catch (e) { console.warn('Versões do título ilegíveis', e); }
      var idAtual = String(this.q.get('id'));
      this.variante = this.variantes.filter(function (i) { return String(i.id) === idAtual; })[0] || this.variantes[0] || null;
      // filme com versões do mesmo idioma em qualidades diferentes (4K, FHD...): usa a Qualidade da imagem e desce se travar (#119)
      if (this.tipo === 'movie' && this.variante) this.versoesFilme = this._versoesDoIdioma(this.variante.idioma);
      var self = this;
      this.fonte = new FonteDeVideo(this.v, function (info) { self._erro(info); });
    }

    iniciar() {
      var self = this;
      document.getElementById('ttl').textContent = this.titulo;
      document.title = this.titulo + ' · CineHomeTV';
      document.getElementById('back').onclick = function () { self.voltar(); };
      this.fadeEls = [this.ov];
      // Filme e série (#104): topo e rodapé novos (Reportar, Reiniciar, Configurações, proporção, velocidade).
      // TV ao Vivo continua com a barra de ícones própria (#100).
      if (this.tipo !== 'live') { this.controles = new ControlesDoPlayer(this); this.controles.montar(); }
      if (this.tipo === 'series') this._prepararProximo();
      this.v.addEventListener('loadedmetadata', function () { self._retomar(); self._desconfiarDoAviso(); });
      // idiomas de áudio e legenda que o vídeo tem de verdade: a tela do título passa a mostrá-los (31/dez/2026)
      this.v.addEventListener('loadedmetadata', function () { self._guardarFaixas(); });
      this.fonte.aoVerFaixas = function () { self._guardarFaixas(); };
      this.v.addEventListener('timeupdate', function () { var n = Date.now(); if (n - self.ultimoSalvo > 5000) { self.ultimoSalvo = n; self._salvar(); self._guardarBanda(); self._registrarParaSuporte(); } self._contagem(); });
      this.v.addEventListener('waiting', function () { self.nTravadas = (self.nTravadas || 0) + 1; self._travou(); self._vigiarTravadaLonga(); });
      // voltou a andar: a travada longa acabou (issue #141)
      ['playing', 'timeupdate', 'seeked', 'pause'].forEach(function (ev) { self.v.addEventListener(ev, function () { clearTimeout(self.timerTravada); }); });
      this.v.addEventListener('ended', function () { if (self.proximo && !self.cancelado) self.irParaProximo(); });
      this.v.addEventListener('pause', function () { self._salvar(); });
      window.addEventListener('pagehide', function () { self._salvar(); });
      if (this.tipo === 'live') { var z = window.CLConfigRegras.cssDoZoom(CL.get('player.zoomAoVivo', 100)); if (z) { this.v.style.transform = z; document.body.style.overflow = 'hidden'; } } // zoom do ao vivo (#412)
      this._teclas(); this._despertar();
      // ao vivo: Recarregar fica na barra de cima; filme/série: dentro de Reportar > Travando ou carregando
      if (this.url && this.tipo === 'live') this._botao('recarregar', '↻ Recarregar', function () { self.recarregar(); });
      if (!this.url) return this._mostrar('Este título é só demonstração e não tem vídeo. Os da categoria "Cinema livre" e os canais de teste tocam de verdade.', false);
      if (this.tipo === 'live') return this._iniciarAoVivo();
      // Configurações › "Filmes e séries começam": dublado ou legendado, quando o título tem as duas versões (#372)
      var inicial = this._escolherVarianteInicial();
      if (inicial && this.tipo === 'movie') {
        this.url = CL.streamUrl('movie', { id: inicial.id, e: inicial.e }) || this.url; this.variante = inicial;
        this.versoesFilme = this._versoesDoIdioma(inicial.idioma);
      }
      var iniciar = this.versoesFilme.length > 1 ? function () { self._tocarVersao(self._versaoInicial(self.versoesFilme)); } : function () { self._carregar(); };
      if (inicial && this.tipo !== 'movie') { var padrao = iniciar; iniciar = function () { padrao(); self.trocarVariante(inicial); }; }
      CL.ready.then(function () { return self._conferirAntes(); }).then(function (ok) { if (ok) iniciar(); });
    }

    /* ---------- Lista do provedor vencida (pedido do Cadu, 13/dez/2026) ----------
       Vencida a assinatura, o provedor não dá erro: troca o canal por um vídeo de 10 s "Your service has
       expired" (em inglês, sem dizer o que fazer). O player confere com o painel e explica em português. */

    /** Antes de tocar: se a data de vencimento guardada já passou, confirma com o painel (pode ter sido renovada). */
    _conferirAntes() {
      var m = CL.meta();
      if (!m || m.kind !== 'xtream' || R.situacaoDaConta({ status: m.status, exp: m.exp }, Date.now()) !== 'vencida') return Promise.resolve(true);
      return this._conferirLista(true).then(function (vencida) { return !vencida; });
    }

    /** Canal que virou vídeo curto (duração finita): suspeita do aviso de vencimento; o painel confirma. */
    _desconfiarDoAviso() {
      if (R.pareceAvisoDoProvedor(this.tipo, this.v.duration)) this._conferirLista();
    }

    /**
     * Pergunta ao painel se a lista venceu. Se venceu (ou o login não vale mais): para o vídeo e mostra o
     * motivo com o caminho para resolver. Devolve true quando mostrou o aviso. Conta ativa: não mexe em nada.
     * usarDataGuardada: se o painel não responde, vale a data de vencimento guardada na importação (faixa de aviso).
     */
    _conferirLista(usarDataGuardada) {
      var self = this;
      if (this.conferindo) return this.conferindo; // evita perguntar duas vezes ao mesmo tempo
      this.conferindo = CL.situacaoDaLista().then(function (r) {
        self.conferindo = null;
        if (r.situacao === 'desconhecida' && usarDataGuardada) self._avisarListaVencida(); // sem resposta do painel: avisa pela data guardada, mas deixa tentar tocar
        if (r.situacao !== 'vencida' && r.situacao !== 'login_recusado') return false;
        self.fonte.parar();
        self._mostrarListaVencida(r.situacao === 'vencida' ? 'lista_vencida' : 'login_recusado', r.exp);
        return true;
      });
      return this.conferindo;
    }

    /** Guarda, para a tela do filme/série, os idiomas de áudio e legenda que o vídeo trouxe. Canal ao vivo não entra. */
    _guardarFaixas() {
      var I = window.CLIdiomas, id = this.q.get('id');
      if (!I || !id || this.tipo === 'live') return;
      CL.guardarFaixasVistas(this.tipo, id, { audio: I.idiomasDasFaixas(this.fonte.faixasDeAudio()), legenda: I.idiomasDasFaixas(this.fonte.faixasDeLegenda()) });
    }

    _mostrarListaVencida(codigo, exp) {
      var admin = CL.isAdmin(), self = this;
      this._mostrar(R.mensagemDeErro(codigo, { exp: exp, admin: admin }), !admin);
      if (!admin) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cl-btn'; b.id = 'atualizar-lista'; b.style.marginTop = '12px';
      b.textContent = 'Atualizar lista';
      b.onclick = function () { self._salvar(); location.href = 'lista.html?trocar=1'; };
      this.st.appendChild(b); b.focus();
    }

    /** Lista vencida no provedor: o canal "toca" um vídeo de aviso em inglês e o filme dá erro de formato. Explica em português. */
    _avisarListaVencida() {
      var texto = R.avisoListaVencida(CL.meta(), Date.now());
      if (!texto) return false;
      var a = document.createElement('div');
      a.className = 'aviso-vencida'; a.setAttribute('role', 'alert'); a.textContent = texto;
      document.body.appendChild(a);
      return true;
    }

    /* ======================= AO VIVO (#98–#102) ======================= */

    /**
     * Acha o canal agrupado (com as versões SD/HD/FHD/4K), escolhe a qualidade e começa a tocar.
     * Se o canal não estiver mais na lista, toca o endereço que veio na URL.
     */
    _iniciarAoVivo() {
      var self = this;
      this._montarBarra();
      CL.ready.then(function () { return self._conferirAntes(); }).then(function (ok) {
        if (!ok) return null; // lista vencida: o aviso já está na tela, não toca o vídeo de aviso do provedor
        return CL.canaisAoVivo();
      }).then(function (g) {
        if (!g) return;
        var idGrupo = g.grupoDe[self.q.get('id')] || self.q.get('id');
        self.canal = g.canais.filter(function (c) { return c.id === idGrupo; })[0] || null;
        // Canal +/−: o conteúdo adulto só entra na troca quando o canal atual já é adulto (issue #116)
        self._listaParaTrocar(g.canais.filter(function (c) { return !c.adulto || (self.canal && self.canal.adulto); }));
        self._carregarProgramas();
        if (self.canal && self.canal.variantes) return self._tocarVersao(self._versaoInicial(self.canal.variantes));
        self._carregar();
      }).catch(function (e) { console.error(e); self._carregar(); });
    }

    /** Toca uma versão (qualidade) do canal. Mesmo canal: não mexe no histórico. */
    _tocarVersao(v) {
      this.versao = v;
      // a versão que está tocando também é a "atual" do idioma/qualidade (Configurações do player)
      if (this.variantes && this.variantes.length) this.variante = this.variantes.filter(function (x) { return String(x.id) === String(v.id); })[0] || this.variante;
      var u = this.tipo === 'live' ? CL.streamUrl('live', v) : CL.streamUrl('movie', { id: v.id, e: v.e });
      if (u) this.url = u;
      this.travadas = [];
      this._carregar();
      this._atualizarBarra();
    }

    /** Canais da categoria em que a pessoa estava (ou da do canal), para trocar com ← → e Canal +/−. */
    _listaParaTrocar(canais) {
      var c = this.canal;
      if (!c) { this.lista = []; return; }
      // grupo de onde o canal foi escolhido (issue #119); sem ele, a última categoria aberta
      var o = CL.origemDoCanal(), cat = String(o && o.canal === c.id && o.cat ? o.cat : CL.get('cat.live', ''));
      if (cat === 'fav' || cat === 'cont') { // Favoritos / Assistidos recentemente: ← → andam dentro deles
        var ids = cat === 'fav' ? CL.favs().map(function (k) { return k.indexOf('live:') === 0 ? k.slice(5) : null; }) : CL.history().filter(function (e) { return e.t === 'live'; }).map(function (e) { return e.id; });
        var deles = canais.filter(function (x) { return (x.variantes || [x]).some(function (v) { return ids.indexOf(v.id) >= 0; }) || ids.indexOf(x.id) >= 0; });
        if (deles.some(function (x) { return x.id === c.id; })) { this.lista = deles; return this._dicaDeTroca(); }
      }
      var id = cat.indexOf('c:') === 0 && (c.cs || [c.c]).indexOf(cat.slice(2)) >= 0 ? cat.slice(2) : c.c;
      this.lista = canais.filter(function (x) { return (x.cs || [x.c]).indexOf(id) >= 0; });
      this._dicaDeTroca();
    }

    _dicaDeTroca() {
      if (this.lista.length > 1) document.getElementById('dica').textContent = '← → trocam de canal · ↓ opções · Voltar: canais';
    }

    /** Troca de canal sem sair do player (colunas de canais, ← →, lembrete). */
    trocarCanal(canal) {
      if (!canal) return;
      this.canal = canal; this.auto = window.CLAssistir.desceSozinha(CL.qualidadePreferida()); this.programas = [];
      this.titulo = canal.n;
      this.key = 'live:' + canal.id;
      this.q = new URLSearchParams({ u: CL.streamUrl('live', canal), title: canal.n, p: canal.p || '', t: 'live', id: canal.id, key: this.key });
      history.replaceState(null, '', 'player.html?' + this.q);
      document.getElementById('ttl').textContent = canal.n;
      document.title = canal.n + ' · CineHomeTV';
      CL.set('tv.ultimoCanal', canal.id);
      // Conteúdos em Alta (#126): conta a abertura para todos os usuários (adulto nunca; sem servidor, em silêncio)
      if (!canal.adulto && CL.auth && CL.auth.emAltaRegistrar) CL.auth.emAltaRegistrar(canal.n);
      this._tocarVersao(canal.variantes ? this._versaoInicial(canal.variantes) : canal);
      this._carregarProgramas();
      this._salvar();
    }

    /** Nome do vídeo como o provedor escreve (com 4K, [L]...): o nome mostrado é limpo, mas só este diz a versão que está tocando. */
    _nomeDoVideo() { return (this.variante && this.variante.nome) || this.q.get('on') || this.titulo; }

    /** Opções de idioma (Dublado/Legendado) do título, ou null quando só existe um. A versão mostrada é a mais parecida com a atual. */
    idiomasDisponiveis() {
      var vs = this.variantes || [], atual = this.variante, vistos = {}, out = [];
      vs.forEach(function (v) { if (!vistos[v.idioma]) { vistos[v.idioma] = true; out.push(v); } });
      return out.length > 1 && atual ? out.map(function (v) { return Object.assign({ ativo: v.idioma === atual.idioma }, v); }) : null;
    }

    /** Versões do filme no idioma pedido, no formato da troca de qualidade (nivel: 4 = 4K ... 0 = o nome não diz). Menos de duas: []. */
    _versoesDoIdioma(idioma) {
      var NIVEL = { 3: 4, 2: 3, 1: 2, 0: 0 };
      var vs = (this.variantes || []).filter(function (v) { return v.idioma === idioma; })
        .map(function (v) { return { id: v.id, e: v.e, qualidade: v.qualidade, nivel: NIVEL[v.peso] || 0 }; });
      return vs.length > 1 ? vs.sort(function (a, b) { return b.nivel - a.nivel; }) : [];
    }

    /** Escolhe, no idioma pedido, a versão com a mesma qualidade da atual (ou a mais leve). */
    _varianteDoIdioma(idioma) {
      var atual = this.variante, doIdioma = (this.variantes || []).filter(function (v) { return v.idioma === idioma; });
      return doIdioma.filter(function (v) { return atual && v.qualidade === atual.qualidade; })[0] || doIdioma.slice().sort(function (a, b) { return a.peso - b.peso; })[0] || null;
    }

    trocarIdioma(op) { return this.trocarVariante(this._varianteDoIdioma(op.idioma)); }

    /** Idioma que a pessoa prefere (Configurações): dublado ou legendado. Sem etiqueta conta como dublado. */
    _idiomaPreferido() { return CL.prefGet('idiomaInicial', 'dublado'); }

    /** Ao abrir: se o título tem a versão do idioma preferido e não é a que veio, começa por ela. */
    _escolherVarianteInicial() {
      if (!this.variante || this.variantes.length < 2) return null;
      var quer = this._idiomaPreferido(), eh = function (v) { return quer === 'legendado' ? v.idioma === 'legendado' : v.idioma !== 'legendado'; };
      if (eh(this.variante)) return null;
      return this._varianteDoIdioma(this.variantes.filter(eh)[0] ? this.variantes.filter(eh)[0].idioma : '');
    }

    /**
     * Troca de versão sem sair do vídeo, continuando do mesmo ponto (idioma ou qualidade). O progresso e o histórico seguem
     * no título (mesma chave). Filme: outro código de vídeo. Série: o MESMO episódio (temporada e número) da outra versão da série.
     */
    trocarVariante(v) {
      var self = this;
      if (!v || (this.variante && String(v.id) === String(this.variante.id))) return Promise.resolve();
      var posicao = R.posicaoAoRecarregar(this.tipo, this.v.currentTime);
      var aplicar = function (url) {
        if (!url) { self._aviso('Não achei essa versão do vídeo.'); return; }
        self.url = url; self.variante = v; self.versao = null;
        if (self.tipo === 'movie') { self.versoesFilme = self._versoesDoIdioma(v.idioma); self.versao = self.versoesFilme.filter(function (x) { return String(x.id) === String(v.id); })[0] || null; }
        self.posRecarregar = posicao; self._carregar();
        self._aviso('Versão: ' + v.rotulo + (v.qualidade ? ' · ' + v.qualidade : '') + '.');
      };
      if (this.tipo === 'movie') { aplicar(CL.streamUrl('movie', { id: v.id, e: v.e })); return Promise.resolve(); }
      return CL.loadKind('series').then(function (todas) {
        var outra = todas.filter(function (x) { return String(x.id) === String(v.id); })[0];
        if (!outra) return aplicar('');
        return (outra.eps ? Promise.resolve(outra.eps) : CL.fetchInfo('series', outra).then(function (i) { return i && i.eps; })).then(function (eps) {
          var ep = eps ? R.episodiosDaTemporada(eps, self.q.get('s')).filter(function (e) { return String(e.num) === String(self.q.get('n')); })[0] : null;
          aplicar(ep ? CL.streamUrl('series', outra, ep) : '');
        });
      }).catch(function (e) { console.warn('Troca de versão falhou:', e); self._aviso('Não consegui trocar a versão agora.'); });
    }

    /** Versões que dá para trocar: as do canal agrupado (ao vivo) ou as do filme (#119). Uma só ou nenhuma: null. */
    _variantes() {
      var vs = this.tipo === 'live' ? (this.canal && this.canal.variantes) : this.versoesFilme;
      return vs && vs.length > 1 ? vs : null;
    }

    /** Configurações do player › Faixas de vídeo de um filme com várias versões. null = Automática. Continua do mesmo ponto. */
    trocarVersaoDoFilme(v) {
      this.auto = !v;
      var alvo = v || T.qualidadeInicial(this.versoesFilme, Number(CL.get('bandaKbps', 0)));
      if (this.versao && alvo.id === this.versao.id) return;
      this.posRecarregar = R.posicaoAoRecarregar(this.tipo, this.v.currentTime);
      this._tocarVersao(alvo);
    }

    /** Versão que começa a tocar: a de Configurações › Qualidade da imagem (Automática = a melhor que a internet aguenta). #119 */
    _versaoInicial(variantes) { return window.CLAssistir.escolherVersao(variantes, CL.qualidadePreferida(), Number(CL.get('bandaKbps', 0))); }

    /** Sobre e suporte (#414): guarda nome, tipo, resolução e travamentos do que está passando (sem o endereço do vídeo). */
    _registrarParaSuporte() {
      CL.registrarVideo({ nome: this.titulo, tipo: this.tipo, resolucao: this.v.videoWidth ? this.v.videoWidth + 'x' + this.v.videoHeight : '', travamentos: this.nTravadas || 0 });
    }

    /** Guarda a velocidade da internet medida, para o próximo canal já começar na qualidade certa. */
    _guardarBanda() {
      var b = this.fonte.bandaKbps();
      if (b > 0) CL.set('bandaKbps', b);
    }

    /** Vídeo parou para carregar. Muitas vezes seguidas na qualidade automática: desce uma qualidade. */
    _travou() {
      if (!this.auto || !this._variantes()) return;
      var agora = Date.now();
      if (agora - this.carregouEm < 5000) return; // o começo sempre carrega um pouco: não conta
      this.travadas.push(agora);
      if (T.travouDemais(this.travadas, agora)) this._descerQualidade('a internet não está aguentando');
    }

    /** Uma travada só, mas longa (8 s sem andar), também conta como "a internet não aguenta" (issue #141). */
    _vigiarTravadaLonga() {
      var self = this;
      clearTimeout(this.timerTravada);
      if (!this.auto || !this._variantes() || this.v.seeking) return;
      this.timerTravada = setTimeout(function () {
        if (self.v.paused || self.v.seeking || self.v.readyState >= 3) return;
        self._descerQualidade('a imagem ficou parada carregando');
      }, T.TRAVADA_LONGA_MS);
    }

    /** Qualidade automática: vai para a próxima abaixo. Devolve false se já está na mais leve. */
    _descerQualidade(motivo) {
      var vs = this._variantes(), abaixo = vs && this.versao ? T.qualidadeAbaixo(vs, this.versao.id) : null;
      if (!abaixo) return false;
      if (this.tipo !== 'live') this.posRecarregar = R.posicaoAoRecarregar(this.tipo, this.v.currentTime); // filme: continua do mesmo ponto
      console.warn('Qualidade: ' + (this.versao.qualidade || 'padrão') + ' → ' + (abaixo.qualidade || 'padrão') + ' (' + motivo + ')');
      this._tocarVersao(abaixo);
      this._aviso('Qualidade ajustada para ' + (abaixo.qualidade || 'padrão') + ' (' + motivo + ').');
      return true;
    }

    /** Aviso rápido no canto (some sozinho). */
    _aviso(texto) {
      var a = document.getElementById('aviso-player');
      if (!a) { a = document.createElement('div'); a.id = 'aviso-player'; a.className = 'aviso-player'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
      a.textContent = texto; a.hidden = false;
      clearTimeout(this._tAviso);
      this._tAviso = setTimeout(function () { a.hidden = true; }, 4000);
    }

    /* ----- Colunas de canais por cima do vídeo (Voltar) e Programação (#98/#99) ----- */
    abrirCanais(opcoes) {
      var self = this;
      opcoes = opcoes || {};
      this.fecharCanais(); this.fecharMenu();
      var el = document.createElement('div');
      el.id = 'colunas';
      document.body.appendChild(el);
      document.body.classList.add('com-colunas'); // esconde a barra de cima e a de ícones enquanto as colunas estão abertas
      this.painelTV = {
        el: el, soProgramacao: !!opcoes.programacao,
        desmontar: CLColunasTV.montar(el, {
          modo: 'player', canalAtual: this.canal ? this.canal.id : this.q.get('id'),
          programacaoDe: opcoes.programacao ? (this.canal || { id: this.q.get('id'), n: this.titulo }) : null,
          focarBusca: !!opcoes.busca,
          aoTrocar: function (c) { self.trocarCanal(c); },
          aoFechar: function () { self.fecharCanais(); }
        })
      };
    }
    fecharCanais() {
      if (!this.painelTV) return;
      this.painelTV.desmontar(); this.painelTV.el.remove(); this.painelTV = null;
      document.body.classList.remove('com-colunas');
      this.v.focus();
    }

    /* ----- Barra de ícones (#100) ----- */
    _itensDaBarra() {
      var fav = !!this.canal && T.idsDoGrupo(CL.favs().filter(function (k) { return k.indexOf('live:') === 0; }).map(function (k) { return k.slice(5); }), this._grupoDe()).indexOf(this.canal.id) >= 0;
      var itens = [
        // A cor embaixo de cada botão é a tecla colorida do controle remoto (imagem do Cadu): amarela, vermelha, verde, azul
        { id: 'categorias', icone: 'list', rotulo: 'Canais' }, // #428: abre a coluna de categorias e canais
        { id: 'programacao', icone: 'guide', rotulo: 'Programação' },
        { id: 'favorito', icone: 'heart', rotulo: 'Favorito', ativo: fav, cor: '#fbbf24', corNome: 'amarela' },
        { id: 'filmes', icone: 'film', rotulo: 'Filmes', cor: '#ef4444', corNome: 'vermelha' },
        { id: 'series', icone: 'series', rotulo: 'Séries', cor: '#22c55e', corNome: 'verde' },
        { id: 'buscar', icone: 'search', rotulo: 'Buscar', cor: '#38bdf8', corNome: 'azul' },
        { id: 'legendas', icone: 'cc', rotulo: 'Faixa de legenda' },
        { id: 'audio', icone: 'speaker', rotulo: 'Faixa de áudio' },
        { id: 'diagnostico', icone: 'settings', rotulo: 'Diagnóstico' } // #415
      ];
      if (this.canal && this.canal.variantes && this.canal.variantes.length > 1) itens.push({ id: 'qualidade', icone: 'quality', rotulo: T.rotuloQualidade(this.auto, this.versao) });
      return itens;
    }
    _grupoDe() {
      var m = {};
      if (this.canal) (this.canal.variantes || [this.canal]).forEach(function (v) { m[v.id] = this.canal.id; }, this);
      return m;
    }
    _montarBarra() {
      var self = this, el = document.createElement('div');
      el.className = 'barra-tv__lugar';
      this.ov.parentNode.insertBefore(el, this.ov.nextSibling);
      this.barraEl = el;
      this.redesenharBarra = CLColunasTV.montarBarra(el, this._propsDaBarra());
      // a resolução (1920x1080) aparece quando o vídeo informa o tamanho
      this.v.addEventListener('loadedmetadata', function () { self._atualizarBarra(); });
      this.v.addEventListener('resize', function () { self._atualizarBarra(); });
      setInterval(function () { self._carregarProgramas(); }, 60000); // programa de agora e barra de progresso andam sozinhos
    }
    _propsDaBarra() {
      var self = this, c = this.canal, ps = this.programas || [], agora = Date.now();
      var atual = T.programaDeAgora(ps, agora);
      var prox = ps.filter(function (p) { return p.inicio >= (atual ? atual.fim : agora); })[0] || null;
      return {
        itens: this._itensDaBarra(), aoEscolher: function (id) { self._acaoDaBarra(id); },
        info: { nome: this.titulo, logo: c ? c.p : this.q.get('p'), resolucao: this.v.videoWidth ? this.v.videoWidth + 'x' + this.v.videoHeight : '', agora: atual, proximo: prox }
      };
    }
    _atualizarBarra() {
      if (this.redesenharBarra) this.redesenharBarra(this._propsDaBarra());
    }
    /** Busca a programação do canal para mostrar "agora" e "próximo" na barra (erro de rede: a barra fica sem os programas). */
    _carregarProgramas() {
      var self = this, c = this.canal;
      if (!c) return;
      CL.programacao(c).then(function (l) { if (self.canal === c) { self.programas = l; self._atualizarBarra(); } }, function (e) { console.warn('Programação indisponível', e); });
    }
    /** Mostra a barra (OK ou ↓) e põe o foco no primeiro botão. */
    mostrarBarra() {
      this.ov.classList.remove('fade'); if (this.barraEl) this.barraEl.classList.remove('fade');
      var b = document.querySelector('.barra-tv .tvc__icone');
      if (b) b.focus();
    }
    _acaoDaBarra(id) {
      var self = this, f = this.fonte;
      if (id === 'categorias') return this.abrirCanais();
      if (id === 'programacao') return this.abrirCanais({ programacao: true });
      if (id === 'diagnostico') return this._diagnostico();
      if (id === 'buscar') return this.abrirCanais({ busca: true });
      if (id === 'filmes') { location.href = 'filmes.html'; return; }
      if (id === 'series') { location.href = 'series.html'; return; }
      if (id === 'favorito') {
        if (!this.canal) return;
        var chaves = (this.canal.variantes || [this.canal]).map(function (v) { return 'live:' + v.id; }).concat(['live:' + this.canal.id]);
        var era = this._itensDaBarra().filter(function (i) { return i.id === 'favorito'; })[0].ativo, fs = CL.favs().filter(function (k) { return chaves.indexOf(k) < 0; });
        if (!era) fs.push('live:' + this.canal.id);
        CL.setFavs(fs);
        this._aviso(era ? 'Tirado dos favoritos.' : 'Adicionado aos favoritos.');
        return this._atualizarBarra();
      }
      if (id === 'audio') {
        var a = f.faixasDeAudio();
        if (a.length < 2) return this._aviso('Este canal não tem outras faixas de áudio.');
        return this._menu('Áudio', a.map(function (t) { return { rotulo: t.nome, ativa: t.ativa, acao: function () { f.escolherAudio(t.i); } }; }));
      }
      if (id === 'legendas') {
        var l = f.faixasDeLegenda();
        if (!l.length) return this._aviso('Este canal não tem legendas.');
        var nenhuma = !l.some(function (t) { return t.ativa; });
        return this._menu('Legendas', [{ rotulo: 'Desligadas', ativa: nenhuma, acao: function () { f.escolherLegenda(-1); } }].concat(l.map(function (t) { return { rotulo: t.nome, ativa: t.ativa, acao: function () { f.escolherLegenda(t.i); } }; })));
      }
      if (id === 'qualidade') {
        var vs = this.canal.variantes;
        return this._menu('Qualidade', [{ rotulo: 'Automática (pela sua internet)', ativa: this.auto, acao: function () { self.auto = true; self._tocarVersao(T.qualidadeInicial(vs, Number(CL.get('bandaKbps', 0)))); } }] // escolha só para este canal; o padrão fica em Configurações
          .concat(vs.map(function (v) { return { rotulo: v.qualidade || 'Padrão', ativa: !self.auto && self.versao && self.versao.id === v.id, acao: function () { self.auto = false; self._tocarVersao(v); } }; })));
      }
    }

    /**
     * Menu pequeno acima da barra (Áudio, Legendas, Qualidade; e no filme/série Proporção e Velocidade). Esc fecha.
     * origem: o botão que abriu o menu (o foco volta para ele ao fechar).
     */
    _menu(titulo, opcoes, origem) {
      var self = this;
      this.fecharMenu();
      this.menuOrigem = origem || null;
      var m = document.createElement('div');
      m.className = 'menu-player'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', titulo);
      var t = document.createElement('div'); t.className = 'menu-player__titulo'; t.textContent = titulo; m.appendChild(t);
      var foco = null;
      opcoes.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tvc__opcao' + (o.ativa ? ' is-on' : ''); b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', o.ativa ? 'true' : 'false');
        b.textContent = o.rotulo;
        if (o.dica) { var d = document.createElement('small'); d.className = 'menu-player__dica'; d.textContent = o.dica; b.appendChild(d); }
        b.onclick = function () { o.acao(); self.fecharMenu(); self._atualizarBarra(); };
        if (o.ativa || !foco) foco = o.ativa ? b : foco || b;
        m.appendChild(b);
      });
      document.body.appendChild(m);
      this.menuEl = m;
      (foco || m.querySelector('button')).focus();
    }
    fecharMenu() {
      if (!this.menuEl) return;
      this.menuEl.remove(); this.menuEl = null;
      if (this.menuOrigem && document.body.contains(this.menuOrigem)) this.menuOrigem.focus();
      else if (this.menuOrigem && this.menuOrigem.id && document.getElementById(this.menuOrigem.id)) document.getElementById(this.menuOrigem.id).focus(); // o rodapé foi redesenhado
      this.menuOrigem = null;
    }

    /** Liga o vídeo à fonte (arquivo direto ou HLS, ver js/fonte-video.js). Usado também por "Tentar de novo". */
    _carregar() {
      this._limpar();
      this.carregouEm = Date.now();
      this.fonte.carregar(this.url);
    }

    _erro(info) {
      var codigo = R.classificarErroDeMidia(info), self = this;
      if (codigo === 'abortado') return;
      // ao vivo na qualidade automática: a versão que não abre (ex.: 4K fora do ar) cai para a próxima antes de avisar
      if (this.auto && this._variantes() && this._descerQualidade('a versão ' + ((this.versao && this.versao.qualidade) || '') + ' não abriu')) return;
      var verFormato = codigo === 'formato_nao_suportado' || codigo === 'decodificacao';
      // Resposta imediata. "Formato" quase sempre esconde outro motivo: espera a conferência para não dizer errado.
      if (verFormato) this._mostrarAviso('Conferindo por que o vídeo não abriu…'); else this._mostrar(R.mensagemDeErro(codigo === 'rede_falhou' && CL.bloqueadoPeloNavegador(this.url) ? 'bloqueado_pelo_navegador' : codigo), true);
      // Antes de culpar o vídeo, confere se a lista do provedor venceu: vencida, ele recusa ou troca o vídeo
      // por um aviso, e o navegador só diz "formato" ou "fora do ar" (pedido do Cadu, 13/dez/2026).
      this._conferirLista().then(function (vencida) {
        if (vencida || !verFormato) return;
        // O navegador diz "formato" também quando o provedor recusa (403). Descobre o motivo real (issue #94).
        return self._sondar().then(function (sonda) {
          var motivo = R.classificarSonda(Object.assign({ status: 200 }, sonda, { nome: self._nomeDoVideo() }));
          if (codigo === 'decodificacao' && /^formato/.test(motivo)) motivo = R.ehAltaQualidade(self._nomeDoVideo()) ? 'formato_4k' : 'decodificacao';
          self._mostrar(R.mensagemDeErro(motivo), true);
          if (/^formato|decodificacao/.test(motivo)) self._oferecerOutraVersao();
        });
      });
    }

    /** Pergunta ao servidor local o que o provedor responde para este vídeo. Sem servidor local (site): {}. */
    _sondar() {
      if (!CL.hasProxy || !/^https?:/i.test(this.url)) return Promise.resolve({});
      return fetch('/proxy?sonda=1&url=' + encodeURIComponent(this.url)).then(function (r) { return r.json(); })
        .catch(function (e) { console.warn('Sonda do vídeo falhou:', e); return {}; }); // sem sonda: fica a mensagem de formato
    }

    /** Filme que não toca: se a lista tem o mesmo título em outra versão (ex.: sem 4K), oferece um botão. */
    _oferecerOutraVersao() {
      if (this.tipo !== 'movie') return;
      var self = this, atual = { id: this.q.get('id'), n: this._nomeDoVideo() };
      CL.loadKind('movie').then(function (filmes) {
        var alt = R.outrasVersoes(filmes, atual)[0];
        if (!alt) return;
        var url = CL.urlDoPlayer('movie', alt);
        if (!url) return;
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'cl-btn'; b.id = 'outra-versao'; b.style.marginTop = '12px'; b.style.marginLeft = '12px';
        b.textContent = 'Assistir outra versão: ' + alt.n;
        b.onclick = function () { location.replace(url); };
        self.st.appendChild(b); b.focus();
      });
    }

    _mostrar(texto, comBotao) {
      // com erro o vídeo para de carregar: sem isso o círculo do navegador continua girando atrás da mensagem (#461)
      if (comBotao && this.fonte) this.fonte.parar();
      this.st.innerHTML = '';
      var caixa = document.createElement('div'); caixa.className = 'msg err'; caixa.setAttribute('role', 'alert'); caixa.textContent = texto;
      this.st.appendChild(caixa);
      if (comBotao) {
        var self = this, b = document.createElement('button');
        b.type = 'button'; b.className = 'cl-btn'; b.id = 'retry'; b.style.marginTop = '12px'; b.textContent = 'Tentar de novo';
        b.onclick = function () { self._carregar(); };
        this.st.appendChild(b); b.focus();
      }
    }
    /** Texto neutro (sem cara de erro e sem botão) enquanto o player confere algo. */
    _mostrarAviso(texto) {
      this.st.innerHTML = '';
      var caixa = document.createElement('div'); caixa.className = 'msg'; caixa.setAttribute('role', 'status'); caixa.textContent = texto;
      this.st.appendChild(caixa);
    }
    _limpar() { this.st.innerHTML = ''; }

    /** Retoma de onde parou (se o endereço pediu e a regra permitir). */
    _retomar() {
      if (this.posRecarregar > 0) { this.v.currentTime = this.posRecarregar; this.posRecarregar = 0; return; } // Recarregar: mesmo ponto
      if (!this.q.get('resume') || this.tipo === 'live') return;
      var h = CL.get('p.' + (CL.profile() || {}).id + '.hist', {})[this.key];
      var pos = R.posicaoParaRetomar(h);
      if (pos) this.v.currentTime = pos;
    }

    _salvar() {
      if (!this.key) return;
      var base = { key: this.key, t: this.tipo, id: this.q.get('id'), title: this.titulo, p: this.q.get('p'), u: this.url };
      // Canal Adulto não entra em "Assistidos recentemente" (pedido do Cadu, 15/dez/2026)
      if (this.tipo === 'live' && this.canal && this.canal.adulto) return;
      if (this.tipo === 'live') return CL.saveProgress(Object.assign(base, { id: this.canal ? this.canal.id : base.id, pos: 0, dur: 0 }));
      if (!(this.v.duration > 0)) return;
      CL.saveProgress(Object.assign(base, { pos: this.v.currentTime, dur: this.v.duration, ep: this.q.get('eid') ? { s: this.q.get('s'), n: this.q.get('n'), eid: this.q.get('eid') } : undefined }));
    }

    /** Ao vivo: canal anterior (-1) ou próximo (+1) da categoria, sem sair do player. */
    zapear(direcao) {
      var prox = R.canalVizinho(this.lista, this.canal ? this.canal.id : this.q.get('id'), direcao);
      if (prox) this.trocarCanal(prox);
    }

    /* ---------- Próximo episódio (issue #62) ----------
       Série: descobre o episódio seguinte (mesma temporada ou a próxima). Se existir, a barra ganha o
       botão "Próximo episódio" e, perto do fim, aparece a contagem com "Assistir agora" e "Cancelar".
       Último episódio da série ou filme: nada disso aparece. As regras ficam em js/rules.js. */
    _prepararProximo() {
      var self = this;
      this.proximo = null; this.cancelado = false; this.caixa = null; this.serie = null;
      this.segundos = Number(CL.prefGet('contagemProximo', R.CONTAGEM_PROXIMO_S)) || R.CONTAGEM_PROXIMO_S;
      CL.loadKind('series').then(function (todas) {
        var item = todas.filter(function (x) { return x.id === self.q.get('id'); })[0];
        if (!item) return null;
        if (item.eps) return { item: item, eps: item.eps };
        return CL.fetchInfo('series', item).then(function (info) { return { item: item, eps: info && info.eps }; });
      }).then(function (r) {
        if (!r || !r.eps) return;
        self.serie = r;
        var c = self.controles, atual = R.episodiosDaTemporada(r.eps, self.q.get('s')).filter(function (ep) { return String(ep.id) === String(self.q.get('eid')); })[0];
        if (atual && atual.title) c.mostrarNomeDoEpisodio(atual.title);
        // Atalho Episódios (issue #63), agora no rodapé (#104): trocar de episódio sem sair do vídeo
        c.temEpisodios = true;
        var p = R.proximoEpisodio(r.eps, self.q.get('s'), self.q.get('eid'));
        if (p && CL.urlDoPlayer('series', r.item, p.ep, p.temporada)) {
          self.proximo = { item: r.item, ep: p.ep, temporada: p.temporada };
          c.temProximo = true;
        }
        c.desenharBotoes();
        var b = document.getElementById('proximo');
        if (b && self.proximo) b.title = 'T' + p.temporada + ' E' + p.ep.num + (p.ep.title ? ' · ' + p.ep.title : '');
      }).catch(function (e) {
        // Sem os episódios não há "próximo" nem lista; o vídeo atual continua. Registrado para não sumir em silêncio.
        console.warn('Episódios indisponíveis:', e);
      });
    }

    /**
     * Diagnóstico (#415): mostra o que está acontecendo com o vídeo agora (resolução, buffer à frente, travamentos, internet).
     * Usa as mesmas medições da tela Sobre e suporte. Nunca mostra o endereço do vídeo.
     */
    _diagnostico() {
      var v = this.v, fim = v.buffered && v.buffered.length ? v.buffered.end(v.buffered.length - 1) : null;
      var linhas = window.CLConfigRegras.linhasDeDiagnostico({
        resolucao: v.videoWidth ? v.videoWidth + 'x' + v.videoHeight : '', bufferS: fim == null ? null : fim - v.currentTime,
        travamentos: this.nTravadas || 0, kbps: Number(CL.get('bandaKbps', 0)), formato: this.tipo === 'live' ? ((CL.meta() || {}).liveExt || '') : ''
      });
      this._menu('Diagnóstico', linhas.map(function (t) { return { rotulo: t, acao: function () {} }; }), document.querySelector('.barra-tv .tvc__icone'));
    }

    /** Cria um botão na barra de cima (antes de `antes`, ou antes da dica). Reaproveitado por todos os atalhos. */
    _botao(id, texto, acao, antes) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cl-btn'; b.id = id; b.textContent = texto;
      b.onclick = acao;
      this.ov.insertBefore(b, antes || document.getElementById('dica'));
      return b;
    }

    /* ---------- Recarregar e Episódios (issue #63) ---------- */

    /** Reabre o vídeo quando trava: filme/episódio do mesmo ponto; ao vivo, no ao vivo. */
    recarregar() {
      this.posRecarregar = R.posicaoAoRecarregar(this.tipo, this.v.currentTime);
      this._carregar();
    }

    /** Painel por cima do vídeo com os episódios da temporada `s` (o atual destacado). */
    abrirEpisodios(s) {
      var self = this, r = this.serie;
      this.fecharEpisodios();
      var painel = document.createElement('div');
      painel.className = 'episodios'; painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Episódios');
      var topo = document.createElement('div'); topo.className = 'episodios__topo';
      R.ordemDasTemporadas(r.eps).forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'cl-btn' + (t === String(s) ? ' cl-btn--primary' : ''); b.textContent = 'Temporada ' + (t.length < 2 ? '0' + t : t);
        b.onclick = function () { self.abrirEpisodios(t); };
        topo.appendChild(b);
      });
      var fechar = document.createElement('button');
      fechar.type = 'button'; fechar.className = 'cl-btn'; fechar.textContent = 'Fechar';
      fechar.onclick = function () { self.fecharEpisodios(); };
      topo.appendChild(fechar);
      painel.appendChild(topo);
      var lista = document.createElement('div'); lista.className = 'episodios__lista';
      var foco = null;
      R.episodiosDaTemporada(r.eps, s).forEach(function (ep) {
        var atual = String(ep.id) === String(self.q.get('eid'));
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'episodios__item' + (atual ? ' is-atual' : '');
        b.textContent = 'E' + ep.num + (ep.title ? ' · ' + ep.title : '') + (atual ? ' (assistindo)' : '');
        if (atual) { b.setAttribute('aria-current', 'true'); foco = b; }
        b.onclick = function () {
          if (atual) return self.fecharEpisodios();
          var u = CL.urlDoPlayer('series', r.item, ep, s);
          if (!u) return self._mostrar('Este episódio não tem vídeo.', false);
          self._salvar();
          location.replace(u);
        };
        lista.appendChild(b);
      });
      painel.appendChild(lista);
      document.body.appendChild(painel);
      this.painel = painel;
      (foco || lista.firstChild || fechar).focus();
    }

    fecharEpisodios() {
      if (this.painel) { this.painel.remove(); this.painel = null; var b = document.getElementById('episodios'); if (b) b.focus(); }
    }

    /** Setas ↑ ↓ andam pelos botões do painel de episódios; Esc fecha. */
    _teclasDoPainel(e) {
      if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.fecharEpisodios(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      var bs = [].slice.call(this.painel.querySelectorAll('button')), i = bs.indexOf(document.activeElement);
      var passo = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
      var alvo = bs[Math.max(0, Math.min(bs.length - 1, i + passo))];
      if (alvo) { alvo.focus(); alvo.scrollIntoView({ block: 'nearest' }); }
    }

    irParaProximo() {
      if (!this.proximo) return;
      this._salvar();
      location.replace(CL.urlDoPlayer('series', this.proximo.item, this.proximo.ep, this.proximo.temporada));
    }

    /** Mostra/atualiza/esconde a contagem a cada passo do vídeo. */
    _contagem() {
      if (!this.proximo) return;
      var n = this.cancelado ? null : R.segundosDaContagem(this.v.currentTime, this.v.duration, this.segundos);
      if (n == null) { this._fecharCaixa(); return; }
      if (!this.caixa) this._criarCaixa();
      this.caixa.querySelector('.contagem__texto').textContent = 'Próximo episódio em ' + n + ' s';
    }

    /**
     * Cartão do próximo episódio nos créditos (#62; formato novo pedido pelo Cadu em 12/dez/2026):
     * no canto de baixo à direita, um quadro do PRÓXIMO episódio (do tamanho da prévia da barra de tempo)
     * e, abaixo, o botão "Próximo episódio" (já em foco: OK começa na hora). Cancelar e a contagem continuam.
     * O quadro é um vídeo mudo e parado do próximo episódio; se não abrir, o cartão fica sem a imagem.
     */
    _criarCaixa() {
      var self = this, P = window.CLRegrasPlayer, c = document.createElement('div');
      c.className = 'contagem contagem--cartao'; c.setAttribute('role', 'status');
      c.innerHTML = '<button type="button" class="contagem__quadro" aria-label="Assistir o próximo episódio"><video muted playsinline preload="metadata"></video></button>' +
        '<div class="contagem__texto"></div><div class="contagem__titulo"></div><div class="btns"></div>';
      var codigo = P ? P.codigoDoEpisodio(this.proximo.temporada, this.proximo.ep.num) : 'T' + this.proximo.temporada + ' E' + this.proximo.ep.num;
      c.querySelector('.contagem__titulo').textContent = codigo + (this.proximo.ep.title ? ' · ' + this.proximo.ep.title : '');
      var agora = document.createElement('button'), cancelar = document.createElement('button');
      agora.type = cancelar.type = 'button';
      agora.id = 'proximo-agora'; agora.className = 'cl-btn cl-btn--primary contagem__proximo'; agora.textContent = 'Próximo episódio';
      cancelar.className = 'cl-btn'; cancelar.textContent = 'Cancelar';
      agora.onclick = function () { self.irParaProximo(); };
      c.querySelector('.contagem__quadro').onclick = agora.onclick;
      cancelar.onclick = function () { self.cancelado = true; self._contagem(); self.v.focus(); };
      c.querySelector('.btns').append(agora, cancelar);
      document.body.appendChild(c);
      this.caixa = c;
      this._quadroDoProximo(c.querySelector('video'));
      agora.focus(); // controle remoto: OK já começa o próximo; seta para o lado chega no Cancelar
    }

    /** Abre o próximo episódio num vídeo mudo e mostra uma cena do começo dele (regras-player: pontoDoQuadroDoProximo). */
    _quadroDoProximo(v) {
      var u = CL.streamUrl('series', this.proximo.item, this.proximo.ep), caixa = this.caixa, P = window.CLRegrasPlayer;
      if (!u || !window.FonteDeVideo) { caixa.classList.add('sem-quadro'); return; }
      this.fonteProximo = new FonteDeVideo(v, function (info) {
        console.warn('Quadro do próximo episódio indisponível:', info); // o botão continua funcionando
        caixa.classList.add('sem-quadro');
      });
      this.fonteProximo.carregar(u);
      v.pause();
      v.addEventListener('playing', function () { v.pause(); });
      v.addEventListener('loadedmetadata', function () { v.currentTime = P ? P.pontoDoQuadroDoProximo(v.duration) : 5; });
    }

    _fecharCaixa() {
      if (this.fonteProximo) { this.fonteProximo.parar(); this.fonteProximo = null; }
      if (this.caixa) { this.caixa.remove(); this.caixa = null; }
    }

    voltar() { history.length > 1 ? history.back() : (location.href = 'home.html'); }

    _teclas() {
      var self = this;
      document.addEventListener('keydown', function (e) {
        if (self.painel) return self._teclasDoPainel(e); // painel de episódios aberto: as teclas são dele
        var foco = document.activeElement, k = e.key;
        var noCampo = foco && /^(INPUT|TEXTAREA|SELECT)$/.test(foco.tagName);
        var voltar = k === 'Escape' || k === 'BrowserBack' || k === 'GoBack' || (k === 'Backspace' && !noCampo);
        // Reportar ou Configurações aberto (#104): Voltar fecha; as setas andam dentro do painel
        if (self.controles && self.controles.painel) {
          if (voltar) { e.preventDefault(); return self.controles.fecharPainel(); }
          return self.controles.painel.tecla(e);
        }
        // Menu de Áudio/Legendas/Qualidade aberto: setas andam nele, Voltar fecha
        if (self.menuEl) {
          if (voltar) { e.preventDefault(); var origem = self.menuOrigem; self.fecharMenu(); var b = origem ? null : document.querySelector('.barra-tv .tvc__icone'); if (b) b.focus(); return; }
          if (CL.moverFoco(k)) e.preventDefault();
          return;
        }
        // Colunas de canais abertas por cima do vídeo (#98)
        if (self.painelTV) {
          if (e.defaultPrevented) return; // a coluna já tratou (segurar OK, teclado na tela)
          if (voltar) { e.preventDefault(); return self.fecharCanais(); } // Esc/Voltar fecha só a camada e deixa o canal tocando (#438)
          if (noCampo && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
          if (CL.moverFoco(k)) e.preventDefault();
          return;
        }
        if (voltar) {
          e.preventDefault();
          return self.tipo === 'live' ? self.abrirCanais() : self.voltar(); // ao vivo: Voltar mostra a lista de canais
        }
        var naBarra = foco && foco.closest && foco.closest('.barra-tv, .overlay');
        // filme/série (#104): controles escondidos ou visíveis, ver ControlesDoPlayer.tecla
        if (self.controles && self.controles.tecla(e)) return;
        if (foco && foco.tagName === 'BUTTON' && (k === 'Enter' || k === ' ')) return;
        if (self.tipo === 'live') {
          if (k === 'ChannelUp' || k === 'PageUp') { e.preventDefault(); return self.zapear(-1); }
          if (k === 'ChannelDown' || k === 'PageDown') { e.preventDefault(); return self.zapear(1); }
          if (naBarra && /^Arrow/.test(k)) { if (CL.moverFoco(k)) e.preventDefault(); return; }
          if (k === 'ArrowDown') { e.preventDefault(); return self.mostrarBarra(); } // ↓ mostra a barra de ícones
          var porCor = { ColorF0Red: 'filmes', ColorF1Green: 'series', ColorF2Yellow: 'favorito', ColorF3Blue: 'buscar', Red: 'filmes', Green: 'series', Yellow: 'favorito', Blue: 'buscar' }[k];
          if (porCor) { e.preventDefault(); return self._acaoDaBarra(porCor); } // teclas coloridas do controle
          if (k === 'ArrowUp') { e.preventDefault(); document.getElementById('back').focus(); return; }            // ↑ vai para a barra de cima (Voltar, Recarregar)
          if (k === 'ArrowLeft') { e.preventDefault(); return self.zapear(-1); }
          if (k === 'ArrowRight') { e.preventDefault(); return self.zapear(1); }
        }
        if (self.tipo === 'live' && k === 'Enter') { e.preventDefault(); return self.mostrarBarra(); } // OK no canal ao vivo mostra as opções (não pausa)
        if (k === 'Enter' || k === ' ') { e.preventDefault(); self.v.paused ? self.v.play() : self.v.pause(); }
      });
    }

    /** Some o cabeçalho depois de 3 s sem mexer. */
    _despertar() {
      var self = this, tm;
      // a barra de ícones (#100) aparece e some junto com o cabeçalho; com o foco nela, não some
      function sumir() {
        var f = document.activeElement, naBarra = f && f.closest && f.closest('.barra-tv');
        var aberto = self.menuEl || (self.controles && self.controles.painel) || self.painel; // com menu/painel aberto, nada some
        if (!self.v.paused && !naBarra && !aberto) els().forEach(function (e) { e.classList.add('fade'); });
      }
      // o que some e volta junto: cabeçalho, barra de ícones (ao vivo) e rodapé (filme/série, #104)
      function els() { return (self.fadeEls || [self.ov]).concat(self.barraEl ? [self.barraEl] : []); }
      function acordar() { els().forEach(function (e) { e.classList.remove('fade'); }); clearTimeout(tm); tm = setTimeout(sumir, 4000); }
      ['mousemove', 'keydown', 'click', 'focusin'].forEach(function (e) { document.addEventListener(e, acordar); });
      acordar();
    }
  }

  window.Reprodutor = Reprodutor;
})();
