---
titulo: Pix com baixa manual: pedidos de plano, relatório e confirmação do administrador
labels: tipo:feature, prioridade:p1, estado:bloqueado, area:infra
---
## Contexto
Pedido do Cadu (29/nov/2026). O usuário escolhe plano e telas e gera um **Pix**; o Pix já sai com **o nome do usuário e o plano**. Cada Pix é um **pedido** com estado: *aguardando pagamento* → *pago* (ou cancelado).
- O usuário vê que o pagamento **precisa ser confirmado**.
- O administrador tem um **relatório**: "o usuário X gerou o Pix" com o que precisa para conferir no banco (valor, plano, telas, usuário, código do Pix, data e hora) e uma caixinha **Confirmar pagamento** (baixa manual). Só ao confirmar a data de expiração ganha o tempo **daquele pedido** (o usuário pode gerar Pix de 1 ano e de 1 mês, pagar só o de 1 mês: ganha só 1 mês). Se o banco puder avisar sozinho, a confirmação é automática depois.
- As **telas** do plano novo só valem quando ele começa (4 telas → 2 telas ao virar o plano novo).

**Bloqueada:** preciso da chave Pix, nome e cidade do recebedor e da tabela de preços (plano × telas).

## Critérios de aceitação (BDD)
- **Dado** um Pix gerado, **quando** o usuário abre Planos, **então** vê "aguardando confirmação do pagamento".
- **Dado** o administrador, **quando** abre o relatório, **então** vê os pedidos pendentes com os dados para conferir.
- **Dado** 2 pedidos (1 ano e 1 mês), **quando** confirmo só o de 1 mês, **então** a expiração ganha só 1 mês.
- **Dado** um plano de 4 telas e um novo de 2, **quando** o novo começa, **então** o usuário passa a ter 2 telas.
