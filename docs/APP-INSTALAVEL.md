# App instalável (celular, Android TV, Fire TV/Firestick e iPhone)

Issue #10. Decisão de 03/dez/2026 (issue #2): o site fica na Vercel e o app **abre o site** dentro de um app nativo,
que toca o vídeo **direto do provedor** (sem proxy de vídeo na Vercel).

## Como funciona (em uma frase por item)

- Um projeto só, em `mobile/`, feito com **Capacitor**: gera o app Android e o app do iPhone.
- O app abre `https://cinehometv.vercel.app/app/`. Toda melhoria do site aparece no app **sem reinstalar**.
- Dentro do app o provedor não bloqueia (CORS): as chamadas saem pelo lado nativo (plugin CapacitorHttp).
- Canal com endereço `http` toca dentro do app (no navegador ele é bloqueado por "conteúdo misto").
- Sem internet: aparece a tela **Sem conexão** com o botão **Tentar de novo** (já com foco para o controle).
- Só precisa reinstalar quando mudar algo em `mobile/` (ícone, permissões, nome).

## O que muda por aparelho

| Aparelho | O que é diferente | Como instalar |
|---|---|---|
| Celular/tablet Android | toque; botões de 44 px (já existe) | APK de teste (abaixo). Loja: Google Play, conta de US$ 25 (uma vez) |
| Android TV | aparece no menu de apps da TV (banner); só controle remoto (setas, OK, Voltar) | o **mesmo APK**, por pendrive ou pelo app *Downloader* |
| Fire TV / Firestick | Fire OS é Android: o **mesmo APK**. Precisa liberar "apps de fonte desconhecida" | app *Downloader* (passo a passo abaixo). Loja: Amazon Appstore (conta grátis) |
| iPhone/iPad | a Apple só deixa instalar app assinado | precisa de **Mac + Xcode** ou da conta **Apple Developer (US$ 99/ano)**; sem isso, usar o site e "Adicionar à Tela de Início" |

Lojas: Google, Amazon e Apple costumam recusar app de IPTV quando não fica claro que o conteúdo é licenciado.
Por isso, por enquanto, o caminho é o **APK direto**.

## Baixar o APK de teste

1. Abra https://github.com/CaduCondo/cineHomeTV/actions/workflows/app.yml
2. Clique na rodada mais recente com ✅.
3. Lá embaixo, em **Artifacts**, clique em **CineHomeTV-apk-teste** (baixa um .zip).
4. Abra o .zip: dentro está `CineHomeTV-teste.apk`.

## Instalar no celular Android

1. Mande o `CineHomeTV-teste.apk` para o celular (WhatsApp para você mesmo, Google Drive ou cabo).
2. Toque no arquivo. Se pedir, permita "instalar apps desconhecidos" para esse app (Drive, Arquivos...).
3. Toque em **Instalar** e depois em **Abrir**.

## Instalar no Firestick (ou Fire TV)

1. No Firestick: **Configurações > Minha Fire TV > Sobre**, clique 7 vezes em **Nome do dispositivo** até aparecer "Você agora é um desenvolvedor".
2. Volte em **Minha Fire TV > Opções do desenvolvedor > Instalar apps desconhecidos** e ligue para o **Downloader**.
3. Instale o app **Downloader** pela loja da Amazon (busca por "Downloader").
4. Coloque o APK num link direto (ex.: Google Drive com "qualquer pessoa com o link") e digite o endereço no Downloader.
5. Quando terminar de baixar, clique em **Instalar** e depois em **Abrir**. O CineHomeTV passa a aparecer em **Seus apps**.

## Instalar na Android TV

Igual ao Firestick: ligue "fontes desconhecidas" para o Downloader (ou gerenciador de arquivos) e instale o APK
por link ou por pendrive. O app aparece na fileira de apps da TV.

## iPhone/iPad (quando tiver Mac ou conta Apple)

1. No Mac: `cd mobile && npm ci && npx cap sync ios && npx cap open ios` (abre o Xcode).
2. No Xcode, em **Signing & Capabilities**, escolha sua conta Apple.
3. Ligue o iPhone no cabo e clique em ▶. Com conta grátis o app vale 7 dias; com a conta paga, 1 ano, e dá para mandar ao TestFlight.

## Para quem mexe no código

- Comando local (precisa de Node 24, JDK 21 e Android SDK): `cd mobile && npm ci && npm run apk`.
- O GitHub Actions (`.github/workflows/app.yml`) gera o APK e compila o iPhone no simulador em todo PR que mexe em `mobile/`.
- Configuração conferida por teste: `tests/unit/app-instalavel.test.js` (conteúdo misto, CORS, menu da TV, iPhone, sem chave no repositório).
- Versão para loja (assinada) fica para quando houver decisão sobre lojas: a chave de assinatura vai como **segredo do GitHub**, nunca no repositório.
