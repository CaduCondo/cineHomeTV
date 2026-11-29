---
titulo: Barra de opções do player: qualidade, áudio, legenda e Reportar problema (sobe de baixo)
labels: tipo:feature, prioridade:p1, estado:backlog, area:player
---
## Contexto
Pedido do Cadu (29/nov/2026). Ao **pausar** ou apertar **↓**, aparece no rodapé, com transição subindo, uma barra de ícones (em vez da telinha única de configurações):
- **Vídeo:** abre as opções de qualidade e o **Automático** (sempre tenta a melhor sem travar). Vale para filme, série e TV ao vivo.
- **Áudio:** idiomas dublados e o original. **Só filme e série.**
- **Legenda:** ligar/desligar (só se houver legenda); ao ligar, mostra tamanho, cor da letra e cor do fundo. **Só filme e série.** Na TV ao vivo, só se houver closed caption, com a mesma configuração.
- **Reportar problema** (canto direito): ver issue de mensagens.

## Critérios de aceitação (BDD)
- **Dado** um filme tocando, **quando** pauso, **então** a barra sobe com Vídeo, Áudio, Legenda e Reportar problema.
- **Dado** um canal ao vivo, **quando** aperto ↓, **então** a barra mostra Vídeo e Reportar problema, sem Áudio.
- **Dado** a legenda ligada, **quando** abro as opções, **então** escolho tamanho, cor da letra e cor do fundo.
