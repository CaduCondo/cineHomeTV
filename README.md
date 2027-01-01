# CineHomeTV

**Player de mídia para TV**: filmes, séries e TV ao vivo a partir de uma lista M3U ou de um servidor Xtream do próprio usuário. Feito para o controle remoto e funciona no navegador.

O app é um player genérico, como VLC ou Kodi: não vem com nenhum conteúdo. O repositório não guarda listas, links, usuários ou senhas de provedores. Na demonstração, os pôsteres e o elenco são fictícios, e os únicos vídeos que tocam são os curtas abertos da Blender Foundation.

> 🔗 **[Abrir a demonstração](https://caducondo.github.io/cineHomeTV/)**: sem instalar nada.

<p align="center"><img src="docs/img/tela-entrar.jpg" width="760" alt="Tela de entrar do CineHomeTV, com teclado numérico para controle remoto"></p>

## Qualidade

- **310 cenários BDD em Robot Framework** (32 suítes) com Playwright e Page Objects, rodando contra o app e um provedor falso (mock do Xtream).
- **404 testes unitários** das regras de leitura de listas, séries, planos e perfis.
- **43 testes das regras de segurança do Firestore e da API** nos emuladores do Firebase.
- **CI no GitHub Actions** em todo push e Pull Request. A produção (Vercel) só recebe o que passou.

```mermaid
flowchart LR
  TV[TV ou navegador<br>controle remoto] --> APP[App<br>HTML + React sem build]
  APP --> FB[Firebase<br>login e regras]
  APP --> API[Funções na Vercel]
  APP --> L[Lista do usuário<br>M3U ou Xtream]
  T[Testes BDD] -. provedor falso .-> APP
```

## Demonstração online (sem instalar nada)

https://caducondo.github.io/cineHomeTV/ — abra, toque em **Ver demonstração** e navegue. Conteúdo de exemplo; os filmes da categoria "Cinema livre" tocam de verdade. A importação de listas de provedor precisa do `iniciar.bat` (abaixo).

## Como rodar (Windows)

1. Instale o Python (https://www.python.org/downloads/, marcando **Add python.exe to PATH**).
2. Dê dois cliques em `iniciar.bat`. O app abre em http://localhost:8080.
3. Na primeira tela, importe a lista (ou use **Ver demonstração**).

Passo a passo completo, com como atualizar a pasta: [`docs/COMECAR_AQUI.md`](docs/COMECAR_AQUI.md).

## Contas de teste (exemplo)

Administrador `5511982069969` / `Teste@123` · Cliente `5511911111111` / `Teste@222`. Servem só para navegar no computador local, com `?modoLogin=teste`. O padrão é o login de verdade pelo Firebase (issues #17 e #19); a senha do administrador nunca entra no código.

## Como a pasta está organizada

- `app/` — o app em si: as telas (`*.html`), `js/`, `css/`, `assets/` (pôsteres de demonstração) e `version.json`.
- `api/` e `lib/` — funções de servidor da Vercel (ex.: criar usuário).
- `tests/` — testes (lógica, BDD em Robot Framework, regras do banco, API) · `docs/` — documentação · `tools/` — scripts de apoio.
- Raiz: `index.html` (só leva para `app/`), `servidor.py` + `iniciar.bat` (rodar no computador), `vercel.json`, configuração do Firebase e do Node.

## Telas

Entrar (com teclado numérico para o controle) · Esqueci minha senha · Criar usuário · Importar lista · Categorias da lista · Perfis · Home · Filmes · Séries · TV ao Vivo · Detalhe (elenco, temporadas, episódios) · Trailer · Player · Favoritos/Histórico · Página do ator · Em breve · Minhas informações · Plano · Preferência · Senha de bloqueio · Configurações · Contas · Administração · Versão do sistema.

## Testes

```
npm run test:unit   # 404 testes de lógica
npm run test:bdd    # 310 cenários em português (Robot Framework) contra o app e um provedor falso
npm run test:smoke  # só os cenários @smoke
npm run test:rules  # regras do Firestore no emulador
npm run test:api    # funções da API no emulador
```

Detalhes em [`docs/TESTES.md`](docs/TESTES.md). Os testes rodam sozinhos no GitHub Actions em todo push e Pull Request.

## Como trabalhamos

[`CLAUDE.md`](CLAUDE.md) (regras para o Claude) · [`docs/PROCESSO.md`](docs/PROCESSO.md) · [`docs/KANBAN.md`](docs/KANBAN.md) · [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`docs/PEDIDOS-E-DECISOES.md`](docs/PEDIDOS-E-DECISOES.md) · [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md)
