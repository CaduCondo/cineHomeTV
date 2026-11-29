---
titulo: Tela de novidades antes das listas de Filmes e Séries
labels: tipo:feature, prioridade:p2, estado:backlog, area:catalogo
---
## Contexto
Pedido do Cadu (29/nov/2026), com print de referência: ao tocar em Filmes ou Séries, primeiro aparece uma tela de **novidades** (destaque grande que troca sozinho, dois pôsteres ao lado) e, embaixo, **quadrados que são atalhos-filtro** (ex.: Gênero, ano atual, No Cinema, Todos). Tocar em um quadrado abre a tela de listas de hoje já com aquele filtro.

## Critérios de aceitação (BDD)
- **Dado** a home, **quando** toco em Filmes, **então** vejo primeiro a tela de novidades com os quadrados de atalho.
- **Dado** a tela de novidades, **quando** toco em "Todos", **então** abre a lista com todos os filmes.
- **Dado** um destaque, **quando** toco nele, **então** abre o detalhe do título.
