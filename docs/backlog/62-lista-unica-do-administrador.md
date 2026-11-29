---
titulo: Lista única do administrador: só o administrador importa e atualiza; usuários veem essa lista
labels: tipo:funcionalidade, prioridade:p1, estado:backlog, area:lista
---
## Contexto
Pedido do Cadu (29/nov/2026): quem inclui e atualiza as listas é o administrador. Os usuários só veem a lista que o administrador importou e atualizou. Hoje a lista fica no navegador de cada aparelho, então outro usuário não enxerga a lista do administrador.

## Causa / impacto
Sem servidor não há como compartilhar a lista entre aparelhos. Depende do banco (#22, Supabase). Até lá, em demonstração, cada aparelho guarda a sua.

## Tarefas
- Importar/atualizar lista: só administrador (já é assim na tela; passar a valer também no servidor).
- Guardar a lista (ou só o link/credencial) no servidor, nunca no repositório; usuário comum só lê.
- Ao administrador atualizar, todos veem a versão nova.
- Documentar em REGRAS_DE_NEGOCIO.md.

## Critérios de aceitação (BDD)
- **Dado** que o administrador importou uma lista, **quando** um usuário comum entra em outro aparelho, **então** vê os filmes, séries e canais dessa lista.
- **Dado** um usuário comum, **quando** tenta abrir a tela de importar, **então** não consegue.
- **Dado** que o administrador atualizou a lista, **quando** o usuário abre o app, **então** vê a versão atualizada.
