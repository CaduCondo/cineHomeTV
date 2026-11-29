---
titulo: Novo visual do app: cinza e azul-escuro, telas menos pesadas (Perfil, Home, Plano, Configurações)
labels: tipo:melhoria, prioridade:p1, estado:wip, area:visual
---
## Contexto
Cadu (29/nov/2026) achou o visual ruim: cor turquesa "nem azul nem verde", quadrados enormes (Perfil, Plano), botão TV ao Vivo parecendo "clicado". Quer algo mais cinza, azul mais escuro, mais bonito. Vale para todas as telas.

## Tarefas
- Cores novas (cinza-azulado + azul médio) nos tokens e no design system.
- Tiles do Perfil/Home/Configurações iguais e menores; nenhum com aparência de "clicado".
- Plano da conta em cartões compactos; é da conta, vale para todos os perfis.
- Reformular o layout geral usando as imagens de referência (pasta `assets/referencias`, #64).

## Critérios de aceitação (BDD)
- **Dado** qualquer tela, **quando** abro, **então** nenhum cartão aparece destacado sem estar em foco.
- **Dado** o plano Degustação, **quando** vejo o plano atual, **então** aparece a data e a hora em que termina (2 horas).
