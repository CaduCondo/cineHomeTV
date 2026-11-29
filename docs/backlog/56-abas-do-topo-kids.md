---
titulo: Abas do topo (TV, Jogos, Filmes, Séries, Kids) com ativar/desativar em Configurações
labels: tipo:feature, prioridade:p2, estado:backlog, area:home
---
## Contexto
Pedido do Cadu (29/nov/2026): barra de abas no topo — TV, JOGOS, FILMES, SÉRIES, KIDS. **Kids** mostra só desenhos e animes, para instalar a TV do quarto das crianças. Em **Configurações** o usuário liga/desliga cada aba (assim a TV das crianças fica só com Kids).

## Critérios de aceitação (BDD)
- **Dado** as abas, **quando** desligo Filmes em Configurações, **então** a aba Filmes some do topo.
- **Dado** só Kids ligada, **quando** abro o app, **então** vejo apenas conteúdo infantil (desenhos e animes).
- **Dado** a aba Kids, **quando** abro, **então** não aparece título adulto.
