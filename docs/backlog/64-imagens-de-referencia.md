---
titulo: Copiar o visual das imagens de referência (pasta Mobile Devices do Cadu)
labels: tipo:melhoria, prioridade:p1, estado:backlog, area:visual
---
## Contexto
Cadu tem muitas imagens de apps que são o modelo do sistema. Enviar para `assets/referencias`; Claude analisa cada detalhe e propõe as telas.

## Critérios de aceitação (BDD)
- **Dado** as imagens em `assets/referencias`, **quando** o Claude termina a análise, **então** existe `docs/REFERENCIAS.md` com o que copiar de cada imagem e as issues das telas.
