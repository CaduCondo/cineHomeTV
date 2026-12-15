# Começar aqui (passo a passo para quem não programa)

## 0. Só quero navegar (sem instalar nada)

Abra https://caducondo.github.io/cineHomeTV/ no navegador (computador, celular ou TV) e toque em **Ver demonstração**. Tudo é conteúdo de exemplo. Perfis, favoritos e histórico ficam salvos naquele aparelho.

## 1. Rodar o app no seu computador (para importar uma lista de verdade)

1. Instale o **Python**: https://www.python.org/downloads/ → baixe, abra o instalador, **marque a caixinha "Add python.exe to PATH"** e clique em Install.
2. Abra a pasta `C:\Users\debor\Documents\automacao\CineHomeTV`.
3. Dê **dois cliques em `iniciar.bat`**. Abre uma janela preta (deixe aberta) e o navegador em `http://localhost:8080`.
4. Para parar: feche a janela preta.

Se aparecer "Python não encontrado", refaça o passo 1 (a caixinha do PATH é a que costuma faltar).

## 2. Entrar no app

Na tela **Entrar**, digite o usuário e a senha (números) pelo teclado da tela, pelas setas + Enter, ou pelo teclado do computador.

O app entra pelas **contas de verdade** (Firebase). No seu computador ele usa o projeto de teste `cinehometv-dev`; no site oficial, o `cinehometv-prod`.

**Primeira vez: criar o administrador no Firebase** (uma vez por projeto, a senha só você sabe):

1. Abra o [console do Firebase](https://console.firebase.google.com) → projeto **cinehometv-dev** → **Authentication** (o login por **E-mail/senha** já está ligado nos dois projetos).
2. Aba **Users** → **Add user**: e-mail `SEU_USUARIO@cinehometv.app` (ex.: `010101@cinehometv.app`) e a sua senha de 6 números. Copie o **User UID** que aparece na lista.
3. **Firestore Database** → **Iniciar coleção** `usuarios` → ID do documento = o **User UID** copiado → campos `papel` (string) = `admin` e `usuario` (string) = o seu usuário.
4. No **cinehometv-prod** o banco (Firestore) ainda não foi criado: crie em **Firestore Database → Criar banco** antes de repetir os passos lá.
5. Pronto: entre no app com o seu usuário e a senha. Os clientes você cria pela tela **Criar usuário** (ela funciona no site publicado na Vercel).

**Contas de teste (exemplo, não são as contas de verdade):** só no computador, abrindo `http://localhost:8080/app/entrar.html?modoLogin=teste` (para voltar às contas de verdade: `?modoLogin=firebase`).

| Conta | Usuário | Senha | O que testa |
|---|---|---|---|
| Administrador | 010101 | 123456 | vê "Criar usuário" e a importação de lista |
| Cliente pagante | 111111 | 222222 | plano Mensal, 2 telas |
| Plano vencido | 333333 | 444444 | mensagem de plano vencido |
| Tela em uso | 555555 | 666666 | mensagem de limite de telas |
| Pagante de 4 telas | 777777 | 888888 | Trimestral com 4 telas e um Mensal de 2 telas na fila (testa a troca de 4 para 2 telas) |

Depois escolha ou crie o seu **perfil**. No menu **Perfil → Configurações** ficam Minhas informações (ativação e expiração), Versão do sistema e Planos. Favoritos e "continuar assistindo" são de cada perfil.

**Administrador** (010101): na home, **Criar usuário** → automático ou manual → tempo de acesso → telas → **Criar usuário** → **Compartilhar por WhatsApp**. A lista do provedor só o administrador importa (Contas → Trocar lista).

Teclas: setas navegam, **Enter** abre, **Esc** volta. No player: ← → pulam 10 segundos, espaço pausa.

## 3. Atualizar a pasta com a versão mais nova (quando o Claude mexer no código pela nuvem)

O código novo vai para o GitHub. Para trazer para o seu computador:

**Primeira vez** (baixar o projeto): instale o **Git** (https://git-scm.com/download/win), abra o **Prompt de Comando** na pasta `C:\Users\debor\Documents\automacao` e digite:

```
git clone https://github.com/CaduCondo/cineHomeTV CineHomeTV-novo
```

Isso cria uma pasta nova com tudo. Use essa pasta daqui para frente (apague ou renomeie a antiga depois de conferir).

**Nas próximas vezes:** abra o Prompt de Comando dentro da pasta do projeto e digite:

```
git pull
```

> Se você abrir o projeto no **VS Code com o Claude Code** (como nos outros projetos), o Claude edita a pasta direto e você não precisa fazer `git pull`.

## 4. Se o app abrir "igual ao antigo"

- Apertou **Ctrl+F5** na página? (limpa o que o navegador guardou.)
- Os arquivos novos foram para a pasta certa? A pasta tem que ter `index.html`, `iniciar.bat`, `servidor.py` e a pasta `app/` (com as telas) **na raiz** (não dentro de outra pasta `projetoIPTV`).
- Você abriu pelo `iniciar.bat` (endereço `localhost:8080`)? Abrir o arquivo direto pelo Windows usa outro "espaço" do navegador e pode mostrar dados antigos.

## 4b. Relatório dos testes por e-mail

Não precisa configurar nada. A cada pacote que entra na `develop` (DEV) e a cada publicação da produção (PROD), o GitHub te manda **um** e-mail com o título `✅/❌ Projeto CineHomeTV - DEV/PROD - PASSOU/FALHOU` (é o relatório publicado na issue de relatórios daquele ambiente).

Se quiser parar os e-mails repetidos do próprio GitHub sobre cada rodada que falha: https://github.com/settings/notifications → **Actions** → desmarque **Email** (o nosso relatório já avisa).

## 4c. Fluxo das alterações (localhost → develop → produção)

Passo a passo em `docs/FLUXO-DE-BRANCHES.md`.

## 4d. Feedback por e-mail (Resend) — configurar uma vez

A tela **Configurações → Feedback** manda a mensagem para o seu e-mail pelo Resend. A chave é segredo: **nunca** cole em chat, issue ou código.

1. Entre em https://resend.com/api-keys, crie uma chave (permissão **Sending access**) e copie.
2. Abra https://vercel.com → projeto **cinehometv** → **Settings** → **Environment Variables**.
3. Crie `RESEND_API_KEY` = a chave copiada. Marque **Production** e **Preview** (o DEV). Se a Vercel perguntar, marque **Sensitive**.
4. Crie `FEEDBACK_EMAIL_PARA` = o e-mail que vai receber (o mesmo da sua conta do Resend), também em **Production** e **Preview**.
5. Se ainda não existir `FIREBASE_SERVICE_ACCOUNT` (em 07/dez/2026 a Vercel não tinha nenhuma variável): no https://console.firebase.google.com abra o projeto **cinehometv-dev** (é o que o site usa hoje) → ⚙ **Configurações do projeto** → **Contas de serviço** → **Gerar nova chave privada**. Abre um arquivo .json: copie **todo** o conteúdo e cole como valor de `FIREBASE_SERVICE_ACCOUNT` (Production e Preview, Sensitive). Sem ela o servidor não consegue conferir o login (nem o Feedback nem o Criar usuário funcionam no site). Depois apague o .json do computador.
6. Em **Deployments**, no último deploy, toque em **⋯ → Redeploy** (a variável nova só vale depois disso).
7. Teste: entre no site, **Configurações → Feedback**, escreva e envie. O e-mail chega com o assunto `[CineHomeTV] Feedback: ...` (confira o spam na primeira vez).

No app local (`iniciar.bat`) o envio não funciona (não há servidor de e-mail); a tela avisa isso.

## 5. Ajuda

Algo não funcionou? Conte para o Claude o que apareceu na tela (de preferência com print). Ele abre uma issue no GitHub e trata na fila.
