---
titulo: Configurações: Minhas informações, Versão do sistema (verificar/atualizar/automático) e atalhos
labels: tipo:feature, prioridade:p1, estado:wip, area:home
---
## Contexto
Pedido do Cadu (29/nov/2026): todos os usuários têm a tela **Configurações** com os botões: Linguagem do sistema, Mensagens, **Versão do sistema** (mostra a versão; botão **Verificar versão**; se houver mais nova, botão **Atualizar**; caixinha **Atualizar automaticamente**), **Minhas informações** (data de ativação e de expiração) e **Planos**.

## Critérios de aceitação (BDD)
- **Dado** Perfil, **quando** toco em Configurações, **então** vejo os cinco botões.
- **Dado** Minhas informações, **quando** abro, **então** vejo ativação, expiração, plano atual e próximos planos.
- **Dado** Versão do sistema, **quando** toco em Verificar versão e já estou na mais nova, **então** vejo "Você está na versão mais recente".
- **Dado** uma versão mais nova, **quando** verifico, **então** aparece o botão Atualizar.
- **Dado** a caixinha Atualizar automaticamente marcada, **quando** volto à tela, **então** continua marcada.
