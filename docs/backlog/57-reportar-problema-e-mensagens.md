---
titulo: Reportar problema, e-mail ao administrador e caixa de Mensagens (respostas e avisos para todos)
labels: tipo:feature, prioridade:p1, estado:backlog, area:player
---
## Contexto
Pedido do Cadu (29/nov/2026).
- **Reportar problema:** botão no player (filme, série e TV ao vivo, canto direito) e na tela do filme/série. Abre um campo livre para descrever o erro; em filme e série tem caixas de assunto: **Qualidade do vídeo, Áudio, Legenda**; botões **Cancelar** e **Enviar**. A mensagem vai para um **e-mail** que o administrador define (o endereço poderá ser trocado por ele numa tela de Configurações que ele ainda vai pedir).
- **Mensagens** (em Configurações, todos os usuários): caixa de mensagens com abas **Recebidas** e **Enviadas**. Quando o administrador responde, a resposta aparece **abaixo da mensagem original**, que mostra de qual filme/série/canal era. O administrador também **envia mensagem para todos** (ex.: promoção).
- Depende do banco (issue #22).

## Critérios de aceitação (BDD)
- **Dado** um filme tocando, **quando** toco em Reportar problema, escolho "Áudio", escrevo e envio, **então** a mensagem vai para o administrador e aparece em Enviadas.
- **Dado** a resposta do administrador, **quando** abro Mensagens, **então** ela aparece abaixo da minha mensagem, com o título do filme.
- **Dado** o administrador, **quando** envia uma promoção para todos, **então** todos os usuários a recebem.
