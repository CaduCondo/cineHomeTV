/**
 * CineHomeTV — regras puras das novas telas de Configurações (issues #408, #413, #414).
 * Sem navegador: dá para testar no Node. As telas só chamam estas funções.
 *
 *  - validade(): situação do acesso, dias que faltam e a barra dos últimos 30 dias (#408);
 *  - chavesDoHistorico(): o que "Limpar histórico" apaga — e o que NUNCA apaga (#413);
 *  - textoDeSuporte(): o texto que o usuário copia para mandar ao suporte, sem link nem senha (#414).
 */
(function (root) {
  'use strict';
  var DIA_MS = 86400000, JANELA_DIAS = 30;

  /**
   * Situação do acesso. `expiracao` é Date (ou null). Sem vencimento (ex.: Grátis/administrador) não tem barra.
   * A barra mostra os últimos 30 dias: com 30 dias ou mais faltando ela está cheia; com 1 dia, quase vazia.
   * Quem vence hoje ainda está "ativo" até o fim do dia (conta 1 dia, nunca "0 dias").
   */
  function validade(expiracao, semVencimento, agora) {
    if (semVencimento) return { situacao: 'semvencimento', dias: null, pct: 100, texto: 'Sem vencimento' };
    if (!expiracao) return { situacao: 'nenhum', dias: null, pct: 0, texto: 'Nenhum plano ativo' };
    var resta = expiracao.getTime() - agora.getTime();
    if (resta <= 0) return { situacao: 'vencido', dias: 0, pct: 0, texto: 'Vencido' };
    var dias = Math.ceil(resta / DIA_MS);
    var pct = Math.max(3, Math.min(100, Math.round((dias / JANELA_DIAS) * 100)));
    return { situacao: 'ativo', dias: dias, pct: pct, texto: 'Ativo · ' + (dias === 1 ? 'falta 1 dia' : 'faltam ' + dias + ' dias') };
  }

  /**
   * Chaves do armazenamento que "Limpar histórico" apaga para o perfil: só o Continuar assistindo
   * (`cl.p.<perfil>.hist`) e o último canal visto (`cl.tv.ultimoCanal`).
   * Minha Lista (fav), notas, agenda de programas e preferências nunca entram aqui.
   */
  function chavesDoHistorico(idDoPerfil) {
    return ['cl.p.' + (idDoPerfil || 'x') + '.hist', 'cl.tv.ultimoCanal'];
  }

  /** Tira qualquer endereço (http/https) de um texto: o link do vídeo tem usuário e senha da lista. */
  function semLinks(t) { return String(t == null ? '' : t).replace(/\bhttps?:\/\/\S+/gi, '[link removido]'); }

  /**
   * Texto de suporte. d = { versao, aparelho, navegador, video: { nome, tipo, quando(ms), resolucao, travamentos } | null }
   * Nunca inclui o endereço do vídeo nem dados da lista.
   */
  function textoDeSuporte(d) {
    var l = ['CineHomeTV — dados para o suporte', 'Versão: ' + semLinks(d.versao), 'Código do aparelho: ' + semLinks(d.aparelho)];
    if (d.navegador) l.push('Navegador: ' + semLinks(d.navegador));
    var v = d.video;
    if (!v) l.push('Último vídeo: nenhum visto neste aparelho');
    else {
      var tipo = v.tipo === 'live' ? 'Ao vivo' : v.tipo === 'series' ? 'Série' : 'Filme';
      l.push('Último vídeo: ' + semLinks(v.nome) + ' · ' + tipo);
      if (v.quando) l.push('Visto em: ' + new Date(v.quando).toLocaleString('pt-BR'));
      if (v.resolucao) l.push('Resolução: ' + semLinks(v.resolucao));
      l.push('Travamentos: ' + (v.travamentos || 0));
    }
    return l.join('\n');
  }

  /**
   * Buffer do player HLS (#410): quantos segundos o app baixa à frente. Mínimo abre rápido e usa pouca internet;
   * Alto aguenta internet instável. Normal = o que o app já usava. Vale a partir do próximo vídeo.
   * Qualquer valor estranho vira Normal (nunca quebra o player).
   */
  var BUFFERS = [
    { id: 'minimo', rotulo: 'Mínimo', explica: 'Abre mais rápido e usa menos internet, mas pode travar se a rede oscilar.', hls: { maxBufferLength: 15, maxMaxBufferLength: 30, backBufferLength: 10 } },
    { id: 'normal', rotulo: 'Normal', explica: 'Equilíbrio entre abrir rápido e não travar (padrão do app).', hls: { maxBufferLength: 40, maxMaxBufferLength: 90, backBufferLength: 30 } },
    { id: 'alto', rotulo: 'Alto', explica: 'Demora um pouco mais para abrir, mas aguenta melhor internet instável.', hls: { maxBufferLength: 90, maxMaxBufferLength: 180, backBufferLength: 60 } }
  ];
  function bufferPorId(id) { return BUFFERS.filter(function (b) { return b.id === id; })[0] || BUFFERS[1]; }

  /**
   * Linha de estado de cada botão de Configurações (#416): o que está valendo, sem precisar abrir.
   * d = { dados:{nota,data}, bufferRotulo, perfil, versao, aparelho, validade:{situacao,texto} }
   */
  function estadoDosItens(d) {
    var dados = d.dados || {};
    var v = d.validade;
    return {
      apresentacao: 'Nota ' + (dados.nota ? 'ligada' : 'desligada') + ' · Data ' + (dados.data ? 'ligada' : 'desligada'),
      reproducao: 'Buffer: ' + (d.bufferRotulo || 'Normal'),
      historico: d.perfil ? 'Perfil: ' + d.perfil : 'Limpar o que você assistiu',
      suporte: 'Versão ' + d.versao + ' · aparelho ' + d.aparelho,
      plano: v && v.situacao !== 'nenhum' ? v.texto : 'Seu plano e opções'
    };
  }

  var API = { estadoDosItens: estadoDosItens, BUFFERS: BUFFERS, bufferPorId: bufferPorId, validade: validade, chavesDoHistorico: chavesDoHistorico, textoDeSuporte: textoDeSuporte, semLinks: semLinks, JANELA_DIAS: JANELA_DIAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CLConfigRegras = API;
})(typeof window !== 'undefined' ? window : globalThis);
