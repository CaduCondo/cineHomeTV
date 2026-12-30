/*
 * CineHomeTV — outras fontes para sinopse, elenco, episódios e biografia (pedido do Cadu, 30/dez/2026).
 *
 * Ordem de confiança em toda tela: 1) o provedor da lista, 2) o TMDB (servidor, com login), 3) ESTAS fontes abertas,
 * que funcionam sem chave, sem cadastro e sem login (por isso também na demonstração):
 *   - Wikipédia em português, depois em inglês (sinopse de filme/série e biografia de pessoa);
 *   - TVmaze (séries: sinopse, ELENCO COM PERSONAGEM e sinopse de cada EPISÓDIO, numa chamada só);
 *   - Wikidata (elenco de filmes, quando a Wikipédia não resolve).
 * Só o NOME do título/da pessoa vai para esses serviços: nada da lista, do usuário ou do aparelho.
 *
 * Plano grátis: tudo fica guardado no aparelho (cl.fontes) — 30 dias quando achou, 3 dias quando não achou — e nada é
 * gravado em banco. Cada tela pede só o que falta, e duas telas pedindo a mesma coisa compartilham a mesma chamada.
 * Falhou? A tela segue como estava (sem a informação), o motivo fica no console: nunca derruba a tela.
 * As decisões sem rede estão em js/regras-fontes.js (CLFontesRegras).
 */
(function () {
  'use strict';
  var R = window.CLFontesRegras;
  var ACHOU = 30 * 86400000, NAO_ACHOU = 3 * 86400000, MAX_GUARDADOS = 300;
  var TVMAZE = 'https://api.tvmaze.com/';
  var WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&';

  function pedirJson(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
      if (r.status === 404) return null; // "não achei" não é erro
      if (!r.ok) throw new Error(url.split('/')[2] + ' respondeu ' + r.status);
      return r.json();
    });
  }

  class FontesAbertas {
    constructor() { this.emAndamento = {}; }

    /* ---------- cache do aparelho ---------- */
    lerCache() { return window.CL ? CL.get('fontes', {}) : {}; }
    doCache(chave) {
      var x = this.lerCache()[chave];
      if (!x) return undefined; // undefined = nunca perguntei; null = perguntei e não existe
      return Date.now() - x.em < (x.d ? ACHOU : NAO_ACHOU) ? { dados: x.d || null } : undefined;
    }
    guardar(chave, dados) {
      if (!window.CL) return;
      var c = this.lerCache(); c[chave] = { em: Date.now(), d: dados || null };
      var k = Object.keys(c);
      if (k.length > MAX_GUARDADOS) { k.sort(function (a, b) { return c[a].em - c[b].em; }); k.slice(0, k.length - MAX_GUARDADOS).forEach(function (x) { delete c[x]; }); }
      CL.set('fontes', c); // sem espaço no aparelho? o CL.set ignora e a busca só se repete depois
    }
    /** Cache primeiro; senão faz a busca UMA vez (mesmo pedido simultâneo reaproveita) e guarda. */
    lembrar(chave, buscar) {
      var self = this, c = this.doCache(chave);
      if (c) return Promise.resolve(c.dados);
      if (this.emAndamento[chave]) return this.emAndamento[chave];
      var p = buscar().then(function (d) { self.guardar(chave, d); delete self.emAndamento[chave]; return d; },
        function (e) { delete self.emAndamento[chave]; throw e; }); // falha de rede NÃO vira "não existe": não guarda
      this.emAndamento[chave] = p;
      return p;
    }

    /* ---------- Wikipédia ---------- */
    /** Resumo da página da Wikipédia (`idioma`) que bate com `titulo`; `ehDoTipo` confere o começo do texto. null = não achou. */
    wikipedia(idioma, consulta, titulo, ehDoTipo) {
      var url = 'https://' + idioma + '.wikipedia.org/w/api.php?format=json&origin=*&action=query&generator=search&gsrlimit=4&gsrsearch=' +
        encodeURIComponent(consulta) + '&prop=extracts&exintro=1&explaintext=1&exsentences=8&exlimit=4';
      return pedirJson(url).then(function (d) {
        var paginas = d && d.query && d.query.pages ? Object.keys(d.query.pages).map(function (k) { return d.query.pages[k]; }) : [];
        paginas.sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
        var p = paginas.filter(function (x) { return R.tituloBate(String(x.title || '').replace(/\s*\([^)]*\)\s*$/, ''), titulo) && ehDoTipo(x.extract); })[0];
        return p ? { texto: R.resumir(p.extract, 900), fonte: 'Wikipédia', link: 'https://' + idioma + '.wikipedia.org/wiki/' + encodeURIComponent(String(p.title).replace(/ /g, '_')) } : null;
      });
    }

    /* ---------- TVmaze (só séries) ---------- */
    /** Série inteira numa chamada: sinopse, elenco com personagem e sinopse dos episódios. Guardada enxuta no aparelho. */
    tvmaze(titulo, ano) {
      var self = this;
      return this.lembrar('tvmaze|' + R.normalizar(titulo) + '|' + (ano || ''), function () {
        return pedirJson(TVMAZE + 'singlesearch/shows?embed[]=cast&embed[]=episodes&q=' + encodeURIComponent(titulo)).then(function (s) {
          if (!s || !R.tituloBate(s.name, titulo) || !R.anoCombina(String(s.premiered || '').slice(0, 4), ano)) return null;
          var eps = {};
          ((s._embedded || {}).episodes || []).forEach(function (e) { var t = R.resumir(R.semHtml(e.summary), 400); if (t) eps[e.season + ':' + e.number] = t; });
          return {
            sinopse: R.resumir(R.semHtml(s.summary), 900),
            elenco: ((s._embedded || {}).cast || []).slice(0, 20).map(function (c) { return { name: c.person.name, character: (c.character || {}).name || '', img: (c.person.image || {}).medium || '' }; }),
            eps: eps
          };
        });
      });
    }

    /* ---------- Wikidata (elenco de filmes) ---------- */
    elencoDoFilme(titulo, ano) {
      var self = this;
      return this.lembrar('elencoWd|' + R.normalizar(titulo) + '|' + (ano || ''), function () {
        return pedirJson(WD + 'action=wbsearchentities&type=item&limit=6&language=pt&uselang=pt&search=' + encodeURIComponent(titulo)).then(function (d) {
          var obra = ((d && d.search) || []).filter(function (x) { return R.tituloBate(x.label, titulo) && R.pareceObra(x.description || ''); })[0];
          if (!obra) return null;
          return pedirJson(WD + 'action=wbgetentities&props=claims&ids=' + obra.id).then(function (e) {
            var cl = (((e || {}).entities || {})[obra.id] || {}).claims || {};
            var ids = (cl.P161 || []).map(function (c) { return c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value && c.mainsnak.datavalue.value.id; }).filter(Boolean).slice(0, 15);
            if (!ids.length) return null;
            return pedirJson(WD + 'action=wbgetentities&props=labels&languages=pt|en&ids=' + ids.join('|')).then(function (n) {
              var nomes = ids.map(function (i) { var l = (((n || {}).entities || {})[i] || {}).labels || {}; return (l.pt || l.en || {}).value || ''; }).filter(Boolean);
              return nomes.length ? { elenco: nomes.map(function (x) { return { name: x, character: '', img: '' }; }) } : null;
            });
          });
        });
      });
    }

    /* ---------- o que as telas pedem ---------- */
    /** Sinopse de filme ou série → { texto, fonte } ou null. Tenta, nesta ordem: Wikipédia pt, TVmaze (série), Wikipédia en. */
    sinopse(tipo, nome) {
      var self = this, q = R.tituloParaBusca(nome), serie = tipo === 'serie' || tipo === 'series';
      if (!q.titulo) return Promise.resolve(null);
      var passos = [
        function () { return self.lembrar('sinopse|pt|' + tipo + '|' + R.normalizar(q.titulo), function () { return self.wikipedia('pt', q.titulo + (serie ? ' série' : ' filme'), q.titulo, R.pareceObra); }); },
        function () { return serie ? self.tvmaze(q.titulo, q.ano).then(function (t) { return t && t.sinopse ? { texto: t.sinopse, fonte: 'TVmaze' } : null; }) : Promise.resolve(null); },
        function () { return self.lembrar('sinopse|en|' + tipo + '|' + R.normalizar(q.titulo), function () { return self.wikipedia('en', q.titulo + (serie ? ' TV series' : ' film'), q.titulo, R.pareceObra); }); }
      ];
      return this.cascata(passos);
    }

    /** Elenco [{ name, character, img }] de uma série (TVmaze, com personagem) ou de um filme (Wikidata). [] = nada. */
    elenco(tipo, nome) {
      var q = R.tituloParaBusca(nome), serie = tipo === 'serie' || tipo === 'series';
      if (!q.titulo) return Promise.resolve([]);
      var busca = serie ? this.tvmaze(q.titulo, q.ano) : this.elencoDoFilme(q.titulo, q.ano);
      return busca.then(function (r) { return (r && r.elenco) || []; });
    }

    /** Sinopses dos episódios de uma série: { "temporada:número": texto }. {} = nada. */
    episodios(nome) {
      var q = R.tituloParaBusca(nome);
      if (!q.titulo) return Promise.resolve({});
      return this.tvmaze(q.titulo, q.ano).then(function (t) { return (t && t.eps) || {}; });
    }

    /** História (biografia) de uma pessoa → { texto, fonte, link } ou null. Wikipédia pt, depois en. */
    biografia(nome) {
      var self = this, n = String(nome || '').trim();
      if (!n) return Promise.resolve(null);
      return this.cascata(['pt', 'en'].map(function (idioma) {
        return function () { return self.lembrar('bio|' + idioma + '|' + R.normalizar(n), function () { return self.wikipedia(idioma, n, n, R.parecePessoa); }); };
      }));
    }

    /** Roda as fontes em ordem e para na primeira que trouxe algo. Uma fonte que falha não impede a próxima; se NENHUMA
     *  respondeu e alguma falhou, o erro sobe (a tela avisa no console) em vez de fingir que "não existe". */
    cascata(passos) {
      var falha = null;
      return passos.reduce(function (anterior, passo) {
        return anterior.then(function (achou) {
          if (achou) return achou;
          return passo().catch(function (e) { falha = e; console.warn('Fonte de sinopse: ' + e.message); return null; });
        });
      }, Promise.resolve(null)).then(function (r) { if (!r && falha) throw falha; return r; });
    }
  }

  window.CLFontes = new FontesAbertas();
})();
