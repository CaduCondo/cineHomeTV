# CineHomeTV

App para assistir **filmes, séries e TV ao vivo** a partir de uma lista que você importa (usuário e senha do provedor, link M3U ou arquivo `.m3u`). Pensado para TV (controle remoto) e funciona no navegador.

> Os pôsteres e fotos da pasta `app/assets/` são só de demonstração. Nenhuma lista, usuário ou senha de provedor deve ser colocado neste repositório.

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

Entrar · Criar usuário · Importar lista · Perfis · Home · Filmes · Séries · TV ao Vivo · Detalhe (elenco, temporadas, episódios) · Player · Favoritos/Histórico · Contas. · Página do ator (foto e "Filmes que … participou").

## Testes

```
npm run test:unit   # lógica (leitura das listas)
npm run test:bdd    # cenários em português (Robot Framework) contra o app e um provedor falso
```

Detalhes em [`docs/TESTES.md`](docs/TESTES.md). Os testes rodam sozinhos no GitHub Actions em todo push e Pull Request.

## Como trabalhamos

[`CLAUDE.md`](CLAUDE.md) (regras para o Claude) · [`docs/PROCESSO.md`](docs/PROCESSO.md) · [`docs/KANBAN.md`](docs/KANBAN.md) · [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`docs/PEDIDOS-E-DECISOES.md`](docs/PEDIDOS-E-DECISOES.md) · [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md)
"# cineHomeTV" 
