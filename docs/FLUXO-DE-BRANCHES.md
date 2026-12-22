# Fluxo de branches, testes e publicação (issue #80)

Combinado com o Cadu em 07/dez/2026: **nada vai para produção sem passar pelo computador dele e pelo DEV.**

```
  branch de trabalho            develop (DEV)                    main (PROD)
  claude/... ou feat/N-...
        │                            │                                │
  1. Claude altera ──► 2. Cadu testa no localhost
        │                (iniciar.bat → http://localhost:8080)
        │ ok do Cadu
        ├──── PR para develop ──► 3. CI: portão (smoke+sanity) → regressão
        │                          verde = Claude junta na develop
        │                            │
        │                      4. push na develop:
        │                         CI de DEV de novo + relatório DEV (1 e-mail)
        │                         Vercel publica a prévia da develop
        │                         (https://cinehometv-dev.vercel.app)
        │                         Cadu confere
        │                            │ ok do Cadu
        │                            ├──── PR develop → main ──► 5. CI de DEV no PR
        │                            │                             verde + ok do Cadu = junta
        │                            │                                │
        │                            │                          6. Vercel publica a produção
        │                            │                             (https://cinehometv.vercel.app)
        │                            │                             Testes (PROD) + relatório PROD (1 e-mail)
```

## Os 3 endereços fixos

| Ambiente | Endereço | De onde vem |
|---|---|---|
| **Localhost** (seu computador) | http://localhost:8080 | `iniciar.bat` (precisa do Python; deixe a janela preta aberta) |
| **DEV** | https://cinehometv-dev.vercel.app | sempre a última versão da branch `develop` (domínio fixo da branch, configurado na Vercel em 22/dez/2026) |
| **PROD** | https://cinehometv.vercel.app | sempre a branch `main` |

Se o DEV pedir login da Vercel, é a proteção do projeto (Vercel → projeto cinehometv → Settings → Deployment Protection).

## Regras

| Branch | Quem escreve | Como entra | O que roda | E-mail |
|---|---|---|---|---|
| `claude/...`, `feat/N-...`, `fix/N-...` | Claude | push direto | nada (o teste é o localhost do Cadu) | não |
| PR → `develop` | — | PR | portão + regressão (resumo na página da rodada) | não |
| `develop` | ninguém direto | só por PR verde, depois do ok do Cadu no localhost | portão + regressão + relatório DEV | **1 por pacote** |
| PR `develop` → `main` | — | PR | portão + regressão | não |
| `main` | ninguém direto | só por PR vindo da `develop`, com ok do Cadu | Vercel publica → Testes (PROD) + relatório PROD | **1 por publicação** |
| `historico-ci` | só o CI | — | histórico das 5 últimas rodadas, gráficos e evidências | — |

- **Relatório = comentário na issue fixa do ambiente** (etiqueta `relatorio-ci`; uma issue para DEV e outra para PROD). O título da issue vira o resultado da rodada e o comentário menciona o dono, então o GitHub manda **um** e-mail com o título no assunto. **Nenhum segredo** nem configuração. Ficam só os 5 últimos relatórios de cada ambiente.
- **Firebase:** localhost e prévias da Vercel usam o **cinehometv-dev**; só o endereço oficial usa o **cinehometv-prod** (`app/js/firebase-config.js`).
- **Vercel:** a `main` é a produção; toda outra branch vira prévia (a da `develop` tem endereço fixo). As prévias pedem o login da Vercel (proteção do projeto), por isso o CI de DEV testa o app subindo o `servidor.py` no próprio Actions.

## Passo a passo do Cadu

**Testar uma alteração no localhost** (o Claude diz o nome da branch):
```
git fetch
git switch NOME-DA-BRANCH
git pull
```
Depois duplo clique em `iniciar.bat` e abrir http://localhost:8080. Gostou? Responda "pode subir para a develop".

**Voltar para a versão do DEV:** `git switch develop` e `git pull`.

**Liberar para produção:** depois de conferir a prévia da develop, responda "pode subir para produção".
