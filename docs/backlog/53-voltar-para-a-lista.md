---
titulo: Voltar para a lista no mesmo lugar (filtro, busca, ordem e rolagem)
labels: tipo:feature, prioridade:p1, estado:wip, area:catalogo
---
## Contexto
Pedido do Cadu (29/nov/2026), "muito importante": o usuário desce a lista, abre um título, e ao voltar o sistema deve devolver **a mesma tela, com o mesmo filtro e na mesma altura da barra de rolagem** (âncora), para ele continuar procurando de onde parou.

## Critérios de aceitação (BDD)
- **Dado** uma lista rolada até o meio, **quando** abro um título e volto, **então** a lista está na mesma altura.
- **Dado** a categoria, a busca e a ordem escolhidas, **quando** volto do título, **então** continuam as mesmas.
- **Dado** que entro na lista pelo Início (e não voltando), **quando** ela abre, **então** começa do topo, sem filtro guardado.
