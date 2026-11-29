---
titulo: Dados dos títulos: OMDb, Fanart.tv e TVmaze (idade, data DD/MM/AAAA, gêneros clicáveis, imagens)
labels: tipo:funcionalidade, prioridade:p2, estado:backlog, area:catalogo
---
## Contexto
Cadu (29/nov/2026): sem TMDB (pago), usar várias fontes grátis: OMDb (nota, classificação, data, gêneros, elenco), Fanart.tv (pôster/fundo/logo), TVmaze (séries, episódios, sem chave). Cada gênero é um link que filtra a listagem.

## Tarefas
- Chaves **nunca** no repositório nem no navegador: ficam como segredo no servidor (Supabase/Vercel), que faz as consultas (#22).
- Fanart.tv: chave de projeto (`api_key`) identifica o app; a pessoal (`client_key`) é opcional e dá dados mais novos. Testar qual é qual.
- Mostrar idade (classificação), data em DD/MM/AAAA e gêneros em links.

## Critérios de aceitação (BDD)
- **Dado** um filme com gêneros, **quando** toco em um gênero, **então** a listagem filtra por ele.
- **Dado** uma data de lançamento, **então** aparece como DD/MM/AAAA.
