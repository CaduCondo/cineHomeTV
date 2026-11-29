---
titulo: Contas de teste: administrador e pagantes (inclusive troca de 4 para 2 telas)
labels: tipo:teste, prioridade:p1, estado:wip, area:login
---
## Contexto
Pedido do Cadu (29/nov/2026): criar um usuário pagante e o usuário administrador para começar a testar planos, telas e pagamentos. A senha real do administrador **não** entra no código (ela vai direto no banco, issue #22); as contas de teste servem para navegar.

## Critérios de aceitação (BDD)
- **Dado** o pagante de 4 telas com um plano de 2 telas na fila, **quando** o plano atual vence, **então** ele passa a ter 2 telas ao mesmo tempo.
- **Dado** o administrador de teste, **quando** entra em 6 aparelhos, **então** todos entram.
