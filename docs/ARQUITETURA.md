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

`usuarios/{uid}` (usuário numérico, papel, `planoAte` = até quando o plano vale, gravado só pelo servidor) com subcoleções `periodos` (plano empilhado), `aparelhos`, `perfis` (com `favoritos` e `historico`) e `mensagens` · `pedidosPix` · `catalogo` · `avisos` · `limites_cadastro` (só o servidor) · `segredos` (ninguém lê). Regras de negócio em `docs/REGRAS_DE_NEGOCIO.md`; segurança em `docs/SEGURANCA.md`.

## Código (hoje)

- **Páginas** (`app/*.html`) + React local; `app/js/bundle.js` (componentes), `app/js/app.js` (núcleo, `window.CL`), `app/js/catalog.js` (leitura de listas, testável no Node), `app/js/listing.js`, `app/js/demo.js`, `servidor.py` (proxy local).
- **Alvo de organização (orientado a objeto, reuso, comentado):** `app/js/rules.js` (regras de negócio puras: planos, telas, senhas, bloqueio — **sem** navegador, testadas no Node) · `app/js/categorias.js` (limpeza das categorias da lista e Canais Adulto, issue #116: só a forma de mostrar, a lista guardada não muda) · `app/js/bloqueio.js` (Senha de Bloqueio, issue #118) · `app/js/auth.js` (login de TESTE, contas de exemplo no navegador) e `app/js/auth-firebase.js` (login de verdade pelo Firebase, pelos endereços REST, sem o pacote pesado); os dois têm os mesmos métodos e `app/js/app.js` escolhe qual usar (`CLFirebaseConfig.modoLogin`) · `app/js/services/*` (acesso ao banco).
- **Testes:** `tests/unit` (regras), `tests/robot` (BDD com **Page Objects**), `tests/security` (RLS/API/ZAP), `tests/load` (k6).

## Decisões em aberto

Ver issues `area:infra` (hospedagem na Vercel, Pix).

## Funções seguras na Vercel (pasta `api/`)
- `api/criar-usuario.js` (lógica em `lib/criarUsuario.js`): só o administrador (confere o token de login e o papel no banco). Cria a conta no Firebase Auth (`usuario@cinehometv.app`), grava o plano e devolve usuário e senha **uma vez**. Testada nos emuladores (`npm run test:api`).
- A chave de serviço do Firebase fica só em variáveis da Vercel. Nunca no repositório. `FIREBASE_SERVICE_ACCOUNT` = projeto PROD (Production); `FIREBASE_SERVICE_ACCOUNT_DEV` = projeto DEV (Preview, site da `develop`). Sem a `_DEV`, o Preview usa a chave única (issue #301). Quem é administrador = `usuarios/<uid>.papel == 'admin'`, conferido no servidor em toda chamada.
- A tela **Criar usuário** chama essa função pelo `app/js/auth-firebase.js` (mesmo endereço do site). No `servidor.py` local ela não existe: a tela mostra um aviso claro.

## Desempenho das telas (01/jan/2027)

Pedido do Cadu: nenhuma tela pode demorar, mesmo com o catálogo real (~43 mil filmes, 10 mil séries, 5 mil canais) e com mais usuários. Regras para não deixar piorar:

- **Lista grande vive no IndexedDB e só é lida por quem precisa.** Cada leitura copia todos os títulos; quem só precisa saber "há lista?" usa `CL.idbTem` (não copia). Favoritos lê só os tipos favoritados; Histórico e Perfis não leem a lista.
- **O que é caro e não muda é guardado pronto.** Dublado+legendado juntos (Filmes/Séries) e qualidades juntas (TV ao Vivo) são calculados ao importar e guardados em `movie.g`, `series.g` e `live.g` (`CL.loadAgrupado`). Se a regra de juntar mudar, **subir `VERSAO_AGRUPAMENTO`** (`catalog.js` ou `tvaovivo.js`) para o guardado antigo ser refeito.
- **Nada de montar expressão regular (`new RegExp`) nem comparador dentro de laço de milhares de títulos.** Montar uma vez no topo do módulo.
- **Conta secundária depois de desenhar.** Os combos de filtro da tela Filmes/Séries são calculados logo após as capas aparecerem.
- Teto automático em `tests/unit/desempenho-catalogo.test.js` (43 mil filmes, 5 mil canais).
- Como medir: subir o provedor falso com `MOCK_FILMES=43000 MOCK_SERIES=10000 MOCK_CANAIS=5000` e abrir a tela com a CPU do Chromium 4x mais lenta (simula TV). Medido em 01/jan/2027 (mediana de 5 aberturas): Filmes 2,2 s → 1,0 s; Séries 0,85 → 0,53 s; TV ao Vivo 0,53 → 0,41 s; Favoritos 0,54 → 0,2 s.
