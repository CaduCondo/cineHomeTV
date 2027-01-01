# Testes

## Estratégia (pirâmide)

| Tipo | Ferramenta | Onde | Roda |
|---|---|---|---|
| Unitário (regras de negócio) | `node --test` | `tests/unit` | todo push/PR |
| Funcional / regressão (BDD) | Robot Framework + Playwright (Python), **Page Objects** | `tests/robot` | todo push/PR |
| Integração (app + banco com RLS) | emuladores do Firebase: regras (`npm run test:rules`) e servidor + login do app (`npm run test:api`) | `tests/rules`, `tests/api` | todo push/PR |
| Segurança / pentest | testes de RLS e API que devem falhar, OWASP ZAP | `tests/security` | PR + antes de publicar |
| Desempenho, carga e estresse | `tools/desempenho/medir.js` (Node, sem instalar nada) contra o servidor local do CI; regras em `app/js/desempenho.js` | job "Desempenho, carga e estresse" do `ci.yml` | todo push/PR (nunca contra DEV publicado nem PROD) |
| Homologação | ambiente de prévia na Vercel | — | todo PR |

**Login nos testes de tela:** o Robot usa por padrão as **contas de exemplo** (modo de teste, só em localhost). O arquivo `13_login_firebase.robot` testa o **login de verdade** com um Google/servidor **falso** (respostas iguais às reais), sem internet. O login contra o Firebase de verdade roda nos emuladores (`tests/api/login-firebase.test.js`).

Escrita dos cenários sempre em **BDD** (Dado/Quando/Então). Page Objects: cada tela tem uma classe com seus elementos e ações; os cenários só falam a linguagem do negócio.

## Rodar tudo

```
npm run test:unit    # lógica: leitura de listas M3U e Xtream (Node, 1 segundo)
npm run test:bdd     # funcional/regressão: Robot Framework + Python/Playwright
```

Para o BDD, uma vez: `pip install -r tests/robot/requirements.txt` e `python -m playwright install chromium`.

## Vídeos de teste

`tests/mock/media/` tem um filme de 30 s (`video.mp4`) e um canal ao vivo de 12 s (HLS), gerados com ffmpeg e servidos pelo provedor falso. O provedor falso também tem um filme `.avi` (formato que não toca) e um canal fora do ar, para os cenários de erro do player.

## Como o BDD funciona

- Cenários em português em `tests/robot/features/*.robot` (Dado / Quando / Então / E).
- As frases ficam em `tests/robot/resources/passos.resource`; a parte que controla o navegador fica em `tests/robot/libs/AppLib.py`.
- Cada rodada sobe o app (`servidor.py`) e um **provedor de lista falso** (`tests/mock/xtream_mock.py`: usuário `test`, senha `123`, 300 filmes, 40 séries, 20 canais). Nada acessa provedor real.
- Cada cenário começa com um "aparelho novo" (sem lista, sem perfil).

## As rodadas de teste (issue #77)

O CI roda em **duas camadas**, nesta ordem:

| Camada | O que é | Tempo | Quando |
|---|---|---|---|
| **1. Primeiro portão: Smoke + Sanity** | **Smoke** (tag `smoke`): os 11 caminhos E2E que nunca podem quebrar. **Sanity** (tag `sanity`): o caminho principal de cada área que o pacote mexeu. | até **5 min** (hoje ~20 s de smoke; com todo o sanity ~1 min 30 s) | todo PR, todo push na `develop` |
| **2. Regressão** | todo o resto (`--exclude smoke` e o sanity que já rodou) | ~5 min | só se o portão passar |
| **Produção** | tag `producao`, contra o site publicado | < 1 min | depois de cada publicação de produção na Vercel |

### Smoke: os caminhos que não podem quebrar
Entrar no app (cair na tela de entrar, raiz do site, entrar com usuário e senha, mensagem única de senha errada, login de verdade pelo Firebase) → importar a lista do provedor → criar o perfil e ver a home → ver os filmes → abrir uma série com temporadas e episódios → **tocar um filme** → **tocar um canal ao vivo**. São as três funções principais (TV ao Vivo, Filmes, Séries) de ponta a ponta.

### Sanity: o caminho principal do que mudou
Cada funcionalidade (arquivo `.robot`) tem **um** cenário com a tag `sanity`. O CI olha os arquivos alterados no PR (ou no push) e roda o sanity só das áreas mexidas (`tools/relatorio/sanity.py`). Mexeu na base de todas as telas (`app/css`, `bundle.js`, `app.js`, `rules.js`, `servidor.py`, a infraestrutura dos testes) → roda todo o sanity. Só documentação → só o smoke.

### Se o portão falhar, a regressão roda?
**Não.** O smoke é o *teste de verificação do pacote* (build verification test): se o básico quebrou, o pacote é **rejeitado** ali e volta para correção; rodar a regressão inteira num pacote reprovado só gasta tempo e gera falhas em cascata que escondem a causa. Esse é o uso descrito na literatura de QA (ISTQB trata smoke/sanity/intake test como a entrada para os testes seguintes; ver [Wikipedia: Smoke testing / Build verification test](https://en.wikipedia.org/wiki/Smoke_testing_(software)), [Tricentis: build verification testing](https://www.tricentis.com/learn/build-verification-testing), [TechTarget: smoke vs sanity](https://www.techtarget.com/searchsoftwarequality/tip/Smoke-testing-vs-sanity-testing-explainer-on-key-differences)). No CI: o job da regressão tem `needs: portao`, então fica "não rodou" e o e-mail explica por quê.

Cenário novo: exatamente uma camada (`smoke` ou regressão) e a tag da tela. Vira `smoke` só se for rápido, confiável, criar o próprio dado e for crítico. Ganha `sanity` se passar a ser o caminho principal da sua área (no máximo 1 ou 2 por arquivo).

## Testes em produção
- Arquivo `tests/robot/features/19_producao.robot` (tag `producao`), rodado pelo workflow **Testes (PROD)** (`.github/workflows/producao.yml`) sempre que a Vercel publica a produção, com `APP_URL=https://cinehometv.vercel.app` (sem `APP_URL` roda contra o app local, junto da regressão).
- **Regra de ouro: nunca mexer em dado real.** Só abrir telas, tentar login com conta que **não existe** (`000001`) e chamar a API **sem login** (tem de responder 401). Nada é gravado no banco; o navegador é descartado no fim de cada cenário.
- Cenário de produção que precisar **criar** algo (no futuro) só pode usar uma conta de teste exclusiva (segredo do GitHub, nunca no código), e o próprio cenário **cancela/apaga** tudo o que criou no `Test Teardown`, mesmo se falhar.

## Tags

| Tag | O que é |
|---|---|
| `smoke` | caminho crítico (primeiro portão, sempre) |
| `sanity` | caminho principal de uma área (primeiro portão, se a área mudou) |
| `producao` | roda também contra o site publicado (só leitura) |
| (nenhuma das acima) | **regressão** |
| `configuracoes`, `listagem`, `tvaovivo`, `voltar`, `topo`, `bloqueio`, `detalhe`, `responsivo`, `player`, `lista`, `login`, `firebase`, `usuarios`, `admin`, `perfis`, `home`, `plano`, `catalogo`, `demonstracao` | uma por assunto/tela. Ex.: `python -m robot --include catalogo tests/robot/features` |

## Evidência

Em `results/` (o Actions anexa a pasta na rodada):

- `results/evidencias/<cenário>/passo-NN.jpg`: **evidência no passo de validação** (lição do Cadu, 07/dez/2026). A foto é tirada logo depois de cada passo `Então` (e dos `E`/`Mas` que vêm depois dele), que é o momento em que o teste prova o que o título promete. O item conferido ganha **contorno verde** e uma **faixa embaixo** diz o passo, a tela e a prova (ex.: resposta do servidor, largura medida, tempo do vídeo). Passo que percorre várias telas (responsividade) tira uma foto por tela (`passo-NN-01.jpg`, `-02`...). Código: `tests/robot/libs/evidencias.py` (o AppLib "ouve" o Robot e as conferências dizem o que marcar).
- `results/prints/FALHOU-*.png` e `results/videos/FALHOU-*.webm`: print e vídeo de cada cenário que falhou.
- `results/**/report.html` e `log.html`: relatório do Robot, passo a passo.

## Relatório por e-mail, histórico e issues (`tools/relatorio/`)

- **Relatório completo** (link no e-mail, na branch `historico-ci`): lista dos cenários por funcionalidade; clicar no título abre os passos (BDD); clicar no passo de conferência 📷 abre a foto da evidência. Quem falhou já vem aberto, com print e vídeo. A branch guarda só o retrato atual (um commit, 5 rodadas por ambiente com as fotos), para não crescer para sempre.
- **Sem segredo nenhum:** cada ambiente tem uma issue fixa de relatórios (etiqueta `relatorio-ci`, fora da fila do quadro). A cada rodada o título dela vira o resultado e o relatório entra como **comentário** mencionando o dono; o próprio GitHub manda o e-mail, com o título no assunto. Só no **push na `develop`** (DEV) e em cada **publicação de produção** (PROD). **Pull Request não gera relatório por e-mail** (o resumo aparece na página da rodada). Rodada manual só publica se marcar a opção.
- Título: `✅ Projeto CineHomeTV - DEV - PASSOU`, `❌ Projeto CineHomeTV - DEV - FALHOU`, `✅ ... - PROD - PASSOU`, `❌ ... - PROD - FALHOU`.
- Corpo (layout pedido pelo Cadu, igual ao modelo do outro projeto dele): faixa de status com rodada, branch e commit; KPIs (cenários, passaram, falharam, **instáveis** = passaram agora mas falharam numa das rodadas guardadas, % de sucesso, tempo do CI × rodada anterior); **rodadas de teste** (1ª Smoke, 2ª Sanity das telas mexidas, 3ª Sistema completo, Produção pós-publicação) com barra e tempo; **últimas 3 rodadas** (tempo e taxa de sucesso); **10 cenários mais lentos**; os que **mais ficaram lentos** e **mais rápidos** × rodada anterior; **commits do pacote**; evidências. Como o GitHub não aceita cor nem barra em comentário, essa página vai como **imagem** (o navegador do Playwright a fotografa) e os links clicáveis (issues, relatório completo com todos os cenários, Actions, Kanban) ficam em texto logo abaixo.
- **Histórico:** as **5 últimas rodadas** de cada ambiente ficam na branch `historico-ci` (`DEV/`, `PROD/`, um JSON por rodada; a imagem e o relatório completo de cada rodada em `rodadas/`). Ao guardar a 6ª, a mais antiga é apagada, com a imagem e o relatório completo dela; o comentário de relatório mais antigo também é apagado (apagar não manda e-mail).
- **Issue automática** (DEV e PROD): uma por cenário que falhou, etiqueta `ci:falha`, com passo a passo BDD, massa usada (valores dos passos + massa do ambiente), esperado × obtido, print e vídeo (em `historico-ci/evidencias/`) e como reproduzir. Se já existe issue aberta para o mesmo cenário, só **comenta** nela (não duplica). Gravidade: PROD = P0, smoke = P1, regressão = P2.
- **Teste de performance (22/dez/2026):** o relatório mostra o **tempo de cada etapa do CI** (lógica, regras, smoke+sanity, regressão, publicação...) hoje × média das rodadas guardadas, com ▲ (mais lenta) / ▼ (mais rápida). Etapa com mais de +20% **e** +5s sobre a média ganha o alerta "⚠️ Performance" no topo da tabela. O tempo de cada cenário já era comparado com a rodada anterior. Rodadas guardadas antes dessa data não têm o tempo das etapas: a média vai se formando nas próximas. O relatório sai também quando o CI **falha** (o job roda sempre).
- Testes do próprio relatório: `npm run test:relatorio`.

## GitHub Actions

- `.github/workflows/ci.yml` (**Testes (DEV)**): lógica + regras → **portão (smoke + sanity, limite de 8 min desde 28/dez; o nome do check continua "até 5 min" para não soltar a proteção da main)** → regressão → relatório. Todo PR para `develop`/`main`, push na `develop` e manual. Um PR que recebe outro push cancela a rodada antiga. Fluxo completo em `docs/FLUXO-DE-BRANCHES.md`.
- `.github/workflows/producao.yml` (**Testes (PROD)**): quando a Vercel marca um commit da `main` com o status "Vercel" = success (publicação de produção; evento `status`) e manual.
- `.github/actions/relatorio/`: o passo de relatório, usado pelos dois.

Pull Request vermelho não entra.

## Meta

100% verde. Todo vermelho tem causa medida (log, print, vídeo): nunca "corrigir por dedução".

## Desempenho, carga e estresse (issues #313, #325-#327 e painel, 01/jan/2027)

- `node tools/desempenho/medir.js --saida results/desempenho` (com `python servidor.py` no ar) mede tempo e peso das 6 telas principais e 1/10/25/100 usuários ao mesmo tempo. Grava `desempenho.json`. Regras de limite e de piora: `docs/REGRAS_DE_NEGOCIO.md` ("Desempenho do sistema").
- O histórico (5 últimas) guarda as medidas junto de cada rodada na branch `historico-ci`; o relatório tem a seção **Desempenho** e o painel do administrador mostra a aba **Saúde do sistema**.
- Achado real na primeira medição: o `servidor.py` deixava a tela esperar 1 segundo à toa (fila de conexões de 5); corrigido (`request_queue_size`), tela de 1,2 s para ~20 ms localmente.
- Ainda NÃO coberto (issues #325-#327 seguem abertas para isso): Lighthouse em navegador real, carga nas rotas `/api` do DEV publicado, teste de duração longa (soak) e limites do plano gratuito do Firebase/Vercel.

