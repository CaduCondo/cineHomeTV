# Arquitetura

## Visão geral (alvo)

```
 TV / celular / navegador         Vercel (funções, grátis)         Firebase (Spark, grátis)
 ┌────────────────────┐  HTTPS  ┌──────────────────────────┐    ┌──────────────────────────────┐
 │ App (HTML/JS/React)│────────▶│ Servidor seguro:         │───▶│ Authentication (e-mail/senha) │
 │ login + leitura    │         │  criar usuário, Pix,     │    │ Firestore + regras de acesso  │
 │ dos próprios dados │◀────────│  chaves OMDb/Fanart,     │    │ (firestore.rules)             │
 └────────────────────┘         │  proxy da lista, limites │    └──────────────────────────────┘
        │  (lê o catálogo direto)└──────────────────────────┘
        └──────────▶ Firestore (só leitura, com login)
```

- **Dois ambientes:** `cinehometv-dev` (testes, localhost) e `cinehometv-prod` (site oficial). `app/js/firebase-config.js` escolhe pelo endereço.
- **Firebase** = login e banco. As **regras de segurança** (`firestore.rules`) são a trava: o aparelho só lê o que é dele; plano, Pix, papel de administrador e segredos só o servidor grava.
- **Vercel** = site e funções seguras. Guarda os segredos (chaves de API, chave de serviço do Firebase, link e senha da lista) como variáveis de ambiente.
- **Lista única do administrador:** o catálogo (títulos, canais) fica em `catalogo`, lido por todos os logados. **Link e senha do provedor ficam em `segredos`, que nenhum aparelho lê**; a função da Vercel é quem os usa.
- **GitHub** = código, issues, testes (Actions). Regras testadas no emulador local (`npm run test:rules`).

## Dados (Firestore) — coleções principais

`usuarios/{uid}` (usuário numérico, papel) com subcoleções `periodos` (plano empilhado), `aparelhos`, `perfis` (com `favoritos` e `historico`) e `mensagens` · `pedidosPix` · `catalogo` · `avisos` · `segredos` (ninguém lê). Regras de negócio em `docs/REGRAS_DE_NEGOCIO.md`; segurança em `docs/SEGURANCA.md`.

## Código (hoje)

- **Páginas** (`app/*.html`) + React local; `app/js/bundle.js` (componentes), `app/js/app.js` (núcleo, `window.CL`), `app/js/catalog.js` (leitura de listas, testável no Node), `app/js/listing.js`, `app/js/demo.js`, `servidor.py` (proxy local).
- **Alvo de organização (orientado a objeto, reuso, comentado):** `app/js/rules.js` (regras de negócio puras: planos, telas, senhas, bloqueio — **sem** navegador, testadas no Node) · `app/js/auth.js` (login de TESTE, contas de exemplo no navegador) e `app/js/auth-firebase.js` (login de verdade pelo Firebase, pelos endereços REST, sem o pacote pesado); os dois têm os mesmos métodos e `app/js/app.js` escolhe qual usar (`CLFirebaseConfig.modoLogin`) · `app/js/services/*` (acesso ao banco).
- **Testes:** `tests/unit` (regras), `tests/robot` (BDD com **Page Objects**), `tests/security` (RLS/API/ZAP), `tests/load` (k6).

## Decisões em aberto

Ver issues `area:infra` (hospedagem na Vercel, Pix).

## Funções seguras na Vercel (pasta `api/`)
- `api/criar-usuario.js` (lógica em `lib/criarUsuario.js`): só o administrador (confere o token de login e o papel no banco). Cria a conta no Firebase Auth (`usuario@cinehometv.app`), grava o plano e devolve usuário e senha **uma vez**. Testada nos emuladores (`npm run test:api`).
- A chave de serviço do Firebase fica só na variável `FIREBASE_SERVICE_ACCOUNT` da Vercel. Nunca no repositório.
- `api/enviar-feedback.js` (lógica em `lib/feedback.js`, issue #86): qualquer usuário logado (sem token = 401). Valida a mensagem, aplica o limite (5 por hora, transação no Firestore) e envia o e-mail pela API do Resend. Variáveis da Vercel: `RESEND_API_KEY` (segredo), `FEEDBACK_EMAIL_PARA` e, opcional, `FEEDBACK_EMAIL_DE` (sem ela o remetente é `onboarding@resend.dev`, que só entrega no e-mail dono da conta do Resend). Testada com Resend falso (`tests/unit/feedback.test.js`): nenhum e-mail real sai nos testes.
- `lib/erros.js`: `ErroDeNegocio` (código + status HTTP), compartilhado pelas funções.
- A tela **Criar usuário** chama essa função pelo `app/js/auth-firebase.js` (mesmo endereço do site). No `servidor.py` local ela não existe: a tela mostra um aviso claro.
