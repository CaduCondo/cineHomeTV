# Fluxogramas e diagramas do CineHomeTV

Os diagramas abaixo aparecem desenhados direto no GitHub (formato Mermaid). Se mudar uma regra ou tela, atualize o desenho no mesmo PR.

## 1. Os cinco modelos de página (a ideia central)
Milhões de títulos, **cinco páginas**. A lista importada só muda os dados.

```mermaid
flowchart LR
  L[(Lista importada<br/>pelo administrador)] --> D[Dados: filmes, séries, canais]
  D --> M1[Modelo LISTAGEM<br/>filmes.html, series.html, tv.html, favoritos]
  D --> M2[Modelo DETALHE<br/>detalhe.html]
  D --> M3[Modelo PLAYER<br/>player.html]
  U[(Dados do usuário)] --> M4[Modelo GRADE DE OPÇÕES<br/>perfil, configurações, plano]
  U --> M5[Modelo FORMULÁRIO<br/>entrar, criar usuário, reportar]
  M1 -->|toca num título| M2
  M2 -->|Assistir| M3
```

## 2. Mapa de navegação (fluxograma geral)
```mermaid
flowchart TD
  A([Abrir o app]) --> B{Tem sessão?}
  B -- não --> C[Entrar: usuário e senha]
  C -->|erro| C2[Mensagem sempre igual]
  C2 --> C
  C -->|ok| P
  B -- sim --> P{Tem perfil?}
  P -- não --> P1[Escolher/criar perfil]
  P -- sim --> H
  P1 --> H[Home]
  H --> T[TV ao Vivo]
  H --> F[Filmes]
  H --> S[Séries]
  H --> PF[Perfil]
  F --> DET[Detalhe do filme]
  S --> DET2[Detalhe da série]
  DET --> PL[Player]
  DET2 --> PL
  T --> PL
  PL --> AV[Avaliar 1 a 10]
  PF --> CF[Configurações]
  PF --> PLN[Plano da conta]
  PF --> ADM{Administrador?}
  ADM -- sim --> CU[Criar usuário]
  ADM -- sim --> IL[Importar lista]
```

## 3. Casos de uso (quem faz o quê)
```mermaid
flowchart LR
  subgraph Usuário
    u1((Cliente))
  end
  subgraph Administrador
    a1((Admin))
  end
  u1 --> c1[Entrar]
  u1 --> c2[Assistir filmes, séries, TV]
  u1 --> c3[Favoritar e ver histórico]
  u1 --> c4[Contratar plano]
  u1 --> c5[Reportar problema]
  a1 --> d1[Importar e atualizar lista]
  a1 --> d2[Criar usuários]
  a1 --> d3[Confirmar pagamento Pix]
  a1 --> d4[Responder mensagens]
  a1 --> d5[Ver aparelhos online]
```

## 4. Estados do plano (regra de empilhamento)
```mermaid
stateDiagram-v2
  [*] --> SemPlano
  SemPlano --> Ativo: contrata ou admin cria
  Ativo --> Ativo: novo plano entra na fila
  Ativo --> Vencido: data final passou
  Vencido --> Ativo: plano da fila começa
  Vencido --> SemPlano: fila vazia
  Ativo --> [*]: Degustação acaba (2 horas)
```

## 5. Sequência: entrar no app
```mermaid
sequenceDiagram
  actor U as Usuário
  participant T as Tela Entrar
  participant A as Serviço de login
  U->>T: usuário e senha
  T->>A: entrar(usuário, senha, aparelho)
  A->>A: confere bloqueio por tentativas
  A->>A: compara hash da senha
  A->>A: confere telas online do plano
  alt tudo certo
    A-->>T: sessão
    T-->>U: Home
  else qualquer erro
    A-->>T: "Usuário ou senha incorretos."
  end
```

## 6. Sequência: pagamento Pix com baixa manual
```mermaid
sequenceDiagram
  actor C as Cliente
  participant S as Sistema
  actor A as Administrador
  C->>S: escolhe plano e telas
  S-->>C: gera Pix (nome e plano) como pedido PENDENTE
  C->>C: paga no banco
  A->>S: confere o extrato e confirma o pedido
  S->>S: soma só o tempo pago ao plano da conta
  S-->>C: plano ativo (telas novas valem quando o plano começa)
```

## 7. Estados do player
```mermaid
stateDiagram-v2
  [*] --> Carregando
  Carregando --> Tocando: pronto
  Carregando --> Erro: formato ou rede
  Tocando --> Pausado: pausa
  Pausado --> Tocando: play
  Tocando --> Carregando: trocar qualidade ou canal
  Erro --> Carregando: Tentar de novo
  Tocando --> Fim: acabou o vídeo
  Fim --> [*]: pede nota 1 a 10
```

## 8. Dados (diagrama entidade-relacionamento)
```mermaid
erDiagram
  CONTA ||--o{ PERIODO_PLANO : tem
  CONTA ||--o{ PERFIL : tem
  CONTA ||--o{ APARELHO : usa
  CONTA ||--o{ PEDIDO_PIX : paga
  CONTA ||--o{ MENSAGEM : troca
  PERFIL ||--o{ FAVORITO : marca
  PERFIL ||--o{ HISTORICO : assiste
  PERFIL ||--o{ AVALIACAO : da
  LISTA ||--o{ TITULO : contem
  LISTA ||--o{ CANAL : contem
  TITULO ||--o{ EPISODIO : tem
```
- **LISTA** é única e do administrador (issue #62). **TITULO/CANAL** vêm dela.
- Toda tabela tem regra de acesso por linha (RLS): usuário só vê o que é dele.

## 9. Arquitetura (blocos)
```mermaid
flowchart LR
  TV[TV, celular, navegador] --> SITE[Site estático<br/>HTML + JS + React]
  SITE --> API[Servidor: login, lista, Pix, chaves]
  API --> DB[(Banco de dados)]
  API --> META[OMDb, Fanart.tv, TVmaze]
  SITE --> PROXY[Proxy da lista<br/>evita bloqueio CORS]
  PROXY --> PROV[Provedor da lista]
```

## Tipos de diagrama que usamos (e para quê)
| Diagrama | Responde |
|---|---|
| Fluxograma | por onde o usuário passa |
| Casos de uso | quem pode fazer o quê |
| Estados | em que situação algo pode estar (plano, player) |
| Sequência | quem fala com quem, em que ordem (login, Pix) |
| Entidade-relacionamento | quais dados existem e como se ligam |
| Arquitetura em blocos | quais peças formam o sistema |
