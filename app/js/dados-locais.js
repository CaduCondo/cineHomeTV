/**
 * CineHomeTV — DADOS PESSOAIS SÓ NO APARELHO (issues #350, #351, #353; pedido do CaDu, 29/dez/2026).
 *
 * Por quê: o app roda em planos grátis (Firebase/Vercel). Tudo o que a pessoa salva ou muda (perfis, minha lista,
 * favoritos, notas, histórico, preferências) fica no navegador do aparelho, NUNCA no banco. O banco guarda só
 * login/usuários/plano, controle de telas, a lista publicada pelo administrador e estatísticas.
 * Custo: não sincroniza entre aparelhos e some se limpar o navegador — por isso existe o backup em arquivo (aqui).
 *
 * Módulo puro (sem navegador): recebe o "armazenamento" (getItem/setItem/removeItem/key/length) de fora, para testar em Node.
 * Chaves do app no armazenamento: "cl." + nome. Dados da PESSOA: "cl.u.<usuário>.*" (perfis, preferências) e
 * "cl.p.<idDoPerfil>.*" (favoritos, histórico, notas, agenda...). Sessão, token, bloqueio do aparelho e catálogo NÃO entram no backup.
 * Regra em linguagem simples: docs/REGRAS_DE_NEGOCIO.md, seção "Dados pessoais só no aparelho".
 */
(function (root) {
  'use strict';
  var FORMATO = 'cinehometv-backup', VERSAO = 1;
  var MAX_BYTES = 5 * 1024 * 1024; // um backup real tem poucos KB; acima disso é arquivo errado

  /** Todas as chaves do armazenamento. */
  function chaves(st) { var r = []; for (var i = 0; i < st.length; i++) r.push(st.key(i)); return r; }

  /** Ids dos perfis do usuário (guardados em "cl.u.<usuário>.profiles"). */
  function idsDePerfis(st, usuario) {
    try { var l = JSON.parse(st.getItem('cl.u.' + usuario + '.profiles') || '[]'); return Array.isArray(l) ? l.map(function (p) { return p && p.id; }).filter(Boolean) : []; } catch (e) { return []; }
  }

  /** As chaves que pertencem à pessoa (e só a ela). */
  function chavesDaPessoa(st, usuario) {
    var ids = idsDePerfis(st, usuario), pu = 'cl.u.' + usuario + '.';
    return chaves(st).filter(function (k) {
      if (k.indexOf(pu) === 0) return true;
      return ids.some(function (id) { return k.indexOf('cl.p.' + id + '.') === 0; });
    });
  }

  /** Monta o conteúdo do arquivo de backup (objeto; quem chama transforma em texto). */
  function exportar(st, usuario, agora) {
    var dados = {};
    chavesDaPessoa(st, usuario).forEach(function (k) { dados[k] = st.getItem(k); });
    return { formato: FORMATO, versao: VERSAO, usuario: String(usuario), geradoEm: agora || Date.now(), dados: dados };
  }

  /** Confere o texto lido do arquivo. Devolve { ok, backup } ou { ok:false, erro } (mensagem clara para a tela). */
  function validar(texto) {
    var erro = function (m) { return { ok: false, erro: m }; };
    if (typeof texto !== 'string' || !texto.trim()) return erro('O arquivo está vazio.');
    if (texto.length > MAX_BYTES) return erro('O arquivo é grande demais para ser um backup do CineHomeTV.');
    var b; try { b = JSON.parse(texto); } catch (e) { return erro('Este arquivo não é um backup do CineHomeTV.'); }
    if (!b || b.formato !== FORMATO || !b.dados || typeof b.dados !== 'object' || typeof b.usuario !== 'string') return erro('Este arquivo não é um backup do CineHomeTV.');
    if (b.versao > VERSAO) return erro('Este backup é de uma versão mais nova do app. Atualize o app e tente de novo.');
    return { ok: true, backup: b };
  }

  /**
   * Restaura o backup para o usuário ATUAL (pode ser outro aparelho/usuário: o prefixo "cl.u.<usuário antigo>." vira o do atual).
   * Só aceita chaves de dados pessoais (u.<antigo>.* e p.<id>.*): nada de token, sessão ou bloqueio vindo de arquivo.
   * Troca (não mistura): apaga o que a pessoa tinha antes e grava o que veio. Devolve { ok, chaves }.
   */
  function importar(st, usuarioAtual, texto) {
    var v = validar(texto); if (!v.ok) return v;
    var b = v.backup, pAntigo = 'cl.u.' + b.usuario + '.', pNovo = 'cl.u.' + usuarioAtual + '.';
    var ids = {};
    try { (JSON.parse(b.dados[pAntigo + 'profiles'] || '[]') || []).forEach(function (p) { if (p && /^[a-z0-9]{1,16}$/i.test(String(p.id))) ids[p.id] = true; }); } catch (e) { return { ok: false, erro: 'Este arquivo não é um backup do CineHomeTV.' }; }
    var novos = {};
    Object.keys(b.dados).forEach(function (k) {
      if (typeof b.dados[k] !== 'string') return;
      if (k.indexOf(pAntigo) === 0) novos[pNovo + k.slice(pAntigo.length)] = b.dados[k];
      else { var m = /^cl\.p\.([a-z0-9]+)\./i.exec(k); if (m && ids[m[1]]) novos[k] = b.dados[k]; }
    });
    chavesDaPessoa(st, usuarioAtual).forEach(function (k) { st.removeItem(k); });
    Object.keys(novos).forEach(function (k) { st.setItem(k, novos[k]); });
    return { ok: true, chaves: Object.keys(novos).length };
  }

  /** Nome do arquivo: cinehometv-backup-AAAA-MM-DD.json (.json não é bloqueado pelo Chrome como arquivo perigoso). */
  function nomeDoArquivo(agora) { return 'cinehometv-backup-' + new Date(agora || Date.now()).toISOString().slice(0, 10) + '.json'; }

  var API = { exportar: exportar, importar: importar, validar: validar, chavesDaPessoa: chavesDaPessoa, nomeDoArquivo: nomeDoArquivo, FORMATO: FORMATO };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLDadosLocais = API;
})(typeof window !== 'undefined' ? window : globalThis);
