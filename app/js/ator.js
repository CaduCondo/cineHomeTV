/*
 * CineHomeTV — fotos e informações dos atores (pedido do Cadu, 14/dez/2026).
 *
 * O provedor da lista (Xtream) manda só o NOME dos atores: sem foto, sem papel, sem biografia.
 * Para a foto do elenco e a página do ator usamos o Wikidata/Wikipédia (abertos, sem chave e sem cadastro).
 * Vai para lá só o nome do ator: nada da lista, do usuário ou do aparelho.
 *
 * Classe `BuscaDeAtores` (uma só instância em window.CLAtor):
 *  - fotosDoElenco(nomes) → Promise<{ nome: urlDaFoto }>   (detalhe: fotos do bloco Elenco)
 *  - pessoa(nome)         → Promise<{ id, nome, foto, descricao, nascimento, bio, link } | null>  (ator.html)
 *  - filmografia(id)      → Promise<[{ titulo, ano }]>    (ator.html: "Filmes que <nome> participou:")
 * O que dá para decidir sem rede (qual resultado é a pessoa certa, endereço da foto, casar títulos) está
 * no módulo puro js/regras-detalhe.js, testado no Node.
 * Tudo fica guardado no aparelho por 30 dias (cl.atores), para não perguntar de novo a cada tela.
 * Erros: quem chama decide a mensagem; a falha aqui nunca derruba a tela (sem foto = inicial do nome).
 */
(function () {
  'use strict';
  var D = window.CLDetalhe;
  var WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&';
  var SPARQL = 'https://query.wikidata.org/sparql?format=json&query=';
  var VALIDADE = 30 * 86400000;

  function pedirJson(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('Wikidata respondeu ' + r.status);
      return r.json();
    });
  }
  /** Valor de uma propriedade do Wikidata (P18 = foto, P569 = nascimento). */
  function valor(ent, prop) {
    var c = ent && ent.claims && ent.claims[prop] && ent.claims[prop][0];
    var v = c && c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value;
    return v && typeof v === 'object' && v.time ? v.time : v || '';
  }

  class BuscaDeAtores {
    constructor() { this.memoria = {}; }

    /** Cache do aparelho: { nome: { id, foto, descricao, em } }. */
    lerCache() { return window.CL ? CL.get('atores', {}) : {}; }
    guardar(nome, dados) {
      var c = this.lerCache(); c[nome] = Object.assign({ em: Date.now() }, dados);
      var k = Object.keys(c);
      if (k.length > 400) { k.sort(function (a, b) { return c[a].em - c[b].em; }); k.slice(0, k.length - 400).forEach(function (x) { delete c[x]; }); }
      if (window.CL) CL.set('atores', c);
    }
    doCache(nome) { var x = this.lerCache()[nome]; return x && Date.now() - x.em < VALIDADE ? x : null; }

    /** Id do Wikidata da pessoa com esse nome que é do cinema/TV (ou null). */
    idDe(nome) {
      var url = WD + 'action=wbsearchentities&type=item&limit=7&language=en&uselang=pt&search=' + encodeURIComponent(nome);
      return pedirJson(url).then(function (d) { var p = D.escolherPessoa(d.search || [], nome); return p ? p.id : null; });
    }

    /** Fotos (e ids) de vários atores de uma vez: busca cada nome e depois pega as fotos numa pergunta só. */
    fotosDoElenco(nomes) {
      var self = this, fotos = {}, faltam = [];
      (nomes || []).forEach(function (n) { var c = self.doCache(n); if (c) fotos[n] = c.foto || ''; else faltam.push(n); });
      if (!faltam.length) return Promise.resolve(fotos);
      return Promise.all(faltam.map(function (n) { return self.idDe(n).catch(function () { return null; }); })).then(function (ids) {
        var achados = ids.filter(Boolean);
        var pedido = achados.length ? pedirJson(WD + 'action=wbgetentities&props=claims|descriptions&languages=pt|en&ids=' + achados.join('|')) : Promise.resolve({ entities: {} });
        return pedido.then(function (d) {
          faltam.forEach(function (n, i) {
            var ent = ids[i] && d.entities ? d.entities[ids[i]] : null;
            var foto = D.urlDaFoto(valor(ent, 'P18'), 240);
            fotos[n] = foto;
            self.guardar(n, { id: ids[i] || '', foto: foto });
          });
          return fotos;
        });
      });
    }

    /** Dados da página do ator. null = ninguém do cinema com esse nome. */
    pessoa(nome) {
      var self = this;
      return this.idDe(nome).then(function (id) {
        if (!id) return null;
        return pedirJson(WD + 'action=wbgetentities&props=claims|descriptions|sitelinks&languages=pt|en&ids=' + id).then(function (d) {
          var ent0 = d.entities[id] || {};
          // local de nascimento (P19) e nacionalidade (P27): só vêm como ids, os nomes vêm numa 2ª pergunta (falhou? segue sem)
          var ids = [idDe(ent0, 'P19'), idDe(ent0, 'P27')].filter(Boolean);
          var nomes = ids.length ? pedirJson(WD + 'action=wbgetentities&props=labels&languages=pt|en&ids=' + ids.join('|')).catch(function () { return { entities: {} }; }) : Promise.resolve({ entities: {} });
          return nomes.then(function (n) { return montar(d, n); });
        });
        function idDe(ent, prop) {
          var c = ent.claims && ent.claims[prop] && ent.claims[prop][0];
          var v = c && c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value;
          return v && v.id || '';
        }
        function rotulo(n, ent, prop) {
          var e = n.entities && n.entities[idDe(ent, prop)];
          return e && e.labels ? (e.labels.pt || e.labels.en || {}).value || '' : '';
        }
        function montar(d, n) {
          var ent = d.entities[id] || {};
          var desc = (ent.descriptions && (ent.descriptions.pt || ent.descriptions.en) || {}).value || '';
          var links = ent.sitelinks || {}, wiki = links.ptwiki ? { l: 'pt', t: links.ptwiki.title } : links.enwiki ? { l: 'en', t: links.enwiki.title } : null;
          var nasc = String(valor(ent, 'P569') || '').replace(/^\+/, '').slice(0, 10);
          var out = { id: id, nome: nome, foto: D.urlDaFoto(valor(ent, 'P18'), 400), descricao: desc, nascimento: D.dataBR(nasc), local: rotulo(n, ent, 'P19'), nacionalidade: rotulo(n, ent, 'P27'), bio: '', link: '' };
          self.guardar(nome, { id: id, foto: D.urlDaFoto(valor(ent, 'P18'), 240) });
          if (!wiki) return out;
          out.link = 'https://' + wiki.l + '.wikipedia.org/wiki/' + encodeURIComponent(wiki.t.replace(/ /g, '_'));
          // resumo da Wikipédia (o primeiro parágrafo); sem resumo a página continua com foto e filmes
          return pedirJson('https://' + wiki.l + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(wiki.t.replace(/ /g, '_')))
            .then(function (s) { out.bio = s.extract || ''; return out; })
            .catch(function () { return out; });
        }
      });
    }

    /** Filmes e séries em que a pessoa está no elenco (P161), com o ano. */
    filmografia(id) {
      var q = 'SELECT ?obra ?nome (MIN(YEAR(?data)) AS ?ano) WHERE { ?obra wdt:P161 wd:' + id + ' . ' +
        'OPTIONAL { ?obra wdt:P577 ?data } ?obra rdfs:label ?nome . FILTER(LANG(?nome) IN ("pt", "pt-br", "en")) } GROUP BY ?obra ?nome LIMIT 600';
      return pedirJson(SPARQL + encodeURIComponent(q)).then(function (d) {
        return ((d.results && d.results.bindings) || []).map(function (b) {
          return { titulo: b.nome.value, ano: b.ano ? Number(b.ano.value) : null };
        });
      });
    }
  }

  window.CLAtor = new BuscaDeAtores();
})();
