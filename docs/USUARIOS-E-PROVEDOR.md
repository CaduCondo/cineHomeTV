# Usuários do provedor × usuários do CineHomeTV

Escrito em 08/dez/2026 (issue #88), a partir do teste de 6 horas que o Cadu assinou e do IBO Player que ele usou.

## São duas contas diferentes

| | Conta do **provedor** (a "linha") | Usuário do **CineHomeTV** |
|---|---|---|
| O que é | Usuário e senha do painel Xtream que dá acesso ao conteúdo (canais, filmes, séries) | Login do nosso app (Firebase): usuário e senha numéricos, plano, telas |
| Quem cria | **O provedor**, no painel dele. Só quem tem **painel de revendedor** (comprou créditos do provedor) cria linhas novas | **O administrador** (Cadu), na tela Criar usuário |
| Limite | `max_connections` da linha: quantos vídeos tocam **ao mesmo tempo** no total. A conta de teste do Cadu tem **1** | Telas do plano (1 a 5), regra 3 de `REGRAS_DE_NEGOCIO.md` |
| Onde fica | Só no navegador de quem importou (hoje) ou no servidor, protegida (futuro) | Firebase |

Não existe "criar usuário do provedor" a partir do nosso sistema: a conta que o provedor mandou é **uma** linha, de 1 conexão. Se duas pessoas assistirem ao mesmo tempo com ela, o provedor derruba uma (ou bloqueia a linha).

## Como o IBO Player (print do Cadu) faz

O IBO Player é **só o player**. Cada aparelho tem um código (lá, o "Mac Address"); no site, a pessoa entra com esse código e cadastra as **próprias** listas (Add Playlist / Add XC Playlist). O IBO cobra pela **ativação do app** (o "Trial" até 15/12 no print), não pelo conteúdo. O conteúdo é problema de quem assinou a lista.

O CineHomeTV já tem o equivalente do "Mac Address": o **código do aparelho** (`CL.deviceCode`).

## Como ligar uma coisa à outra: cada usuário traz a própria lista (modelo IBO)

O usuário do CineHomeTV cadastra a linha **dele** (link M3U ou servidor + usuário + senha) em "Minhas listas". A credencial fica guardada só para ele (Firestore com regra "só o dono lê"). O app é um **player genérico**, como diz a regra de conteúdo do `CLAUDE.md`: não guardamos nem servimos vídeo, e o que o Cadu cobrar (se cobrar) é o uso do app.

**O que o CineHomeTV não faz:** repassar a linha do administrador para outras pessoas nem criar linhas de provedor para clientes (painel de revendedor). A amostra de 08/dez/2026 mostrou canais pagos e catálogos de streaming (TV fechada, futebol pago, séries de serviços de assinatura) num provedor que não mostra licença para isso; distribuir esse conteúdo a terceiros é revenda sem licença, e não entra no sistema. Além disso a linha tem 1 conexão, então nem funcionaria para mais de uma pessoa ao mesmo tempo.

**Conteúdo próprio, se um dia quisermos oferecer:** canais abertos com transmissão livre, filmes em domínio público ou conteúdo licenciado com contrato.

## Proposta técnica

1. Firestore `listas/{id}`: `{ dono: uid, apelido, servidores: [...], usuario, senha, criadaEm }`, regra: lê e escreve só o dono. Senha nunca aparece em log nem em tela depois de salva.
2. Tela "Minhas listas" (no app e no site), parecida com a do IBO: adicionar por link M3U ou por servidor/usuário/senha, com servidores alternativos (já suportado pelo importador, issue #88).
3. O app avisa quando a linha está perto de vencer (`meta.exp`) e mostra o limite de conexões dela (`meta.conexoes`).
4. Controle dos pais: provedores costumam ter categorias adultas misturadas; esconder por padrão e liberar com PIN.

O item 19 de `REGRAS_DE_NEGOCIO.md` ("lista única do administrador para todos") precisa ser revisto à luz disto: vale para os aparelhos da própria casa do administrador, dentro do limite de conexões da linha dele.

Decisão pendente do Cadu: seguir com "Minhas listas" por usuário (issue a abrir).
