---
titulo: Login: ver onde está o foco, bolinhas da senha claras e botão de mostrar senha
labels: tipo:bug, prioridade:p1, estado:wip, area:login
---
## Contexto
Cadu (29/nov/2026): na digitação não dá para ver onde está o foco (cursor piscando); as bolinhas da senha misturam cheia/vazada; falta o olho para mostrar o que está sendo digitado.

## Critérios de aceitação (BDD)
- **Dado** o campo ativo, **quando** olho a tela, **então** vejo um cursor piscando nele.
- **Dado** que digitei 3 números na senha, **então** vejo 3 bolinhas cheias e nenhuma vazada.
- **Dado** o botão do olho, **quando** toco, **então** vejo os números e, ao tocar de novo, volto às bolinhas.
