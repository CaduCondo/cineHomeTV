# Começar aqui (passo a passo para quem não programa)

## 0. Só quero navegar (sem instalar nada)

Abra https://caducondo.github.io/cineHomeTV/ no navegador (computador, celular ou TV) e toque em **Ver demonstração**. Tudo é conteúdo de exemplo. Perfis, favoritos e histórico ficam salvos naquele aparelho.

## 1. Rodar o app no seu computador (para importar uma lista de verdade)

1. Instale o **Python**: https://www.python.org/downloads/ → baixe, abra o instalador, **marque a caixinha "Add python.exe to PATH"** e clique em Install.
2. Abra a pasta `C:\Users\debor\Documents\automacao\CineHomeTV`.
3. Dê **dois cliques em `iniciar.bat`**. Abre uma janela preta (deixe aberta) e o navegador em `http://localhost:8080`.
4. Para parar: feche a janela preta.

Se aparecer "Python não encontrado", refaça o passo 1 (a caixinha do PATH é a que costuma faltar).

### Importar a lista do seu provedor

1. Entre como administrador → **Importar lista** (ou Contas → **Trocar lista**, ou o botão **Atualizar lista** do aviso de vencimento na Home).
   - Jeito mais fácil: aba **Colar mensagem** → cole a mensagem inteira que o provedor mandou → confira a linha "Encontrei: usuário… servidores… vence em…" → **Testar conexão** (confere sem importar) → **Importar**.
2. Aba **Link M3U** → cole o link principal que o provedor mandou. Se ele mandou links alternativos, cole depois, separados por espaço: se o primeiro cair, o app usa o próximo.
3. **Importar**. Uma lista grande (dezenas de milhares de filmes) leva alguns segundos.
4. Se aparecer "A lista foi importada, mas faltou uma parte", toque em **Continuar** e depois tente **Contas → Atualizar lista**.

**Amostra do catálogo (para desenvolver):** crie o arquivo `.env` na pasta do projeto (modelo em `.env.exemplo`) com `XTREAM_LINK=` e o link, e dê dois cliques em `tools\amostra_xtream.bat`. O resultado vai para a pasta `amostras\`, **sem** usuário e senha, e nunca sobe para o GitHub.

## 2. Entrar no app

Na tela **Entrar**, digite o usuário e a senha (números) pelo teclado da tela, pelas setas + Enter, ou pelo teclado do computador.

O app entra pelas **contas de verdade** (Firebase). No seu computador ele usa o projeto de teste `cinehometv-dev`; no site oficial, o `cinehometv-prod`.

**Primeira vez: criar o administrador no Firebase** (uma vez por projeto, a senha só você sabe):

1. Abra o [console do Firebase](https://console.firebase.google.com) → projeto **cinehometv-dev** → **Authentication** (o login por **E-mail/senha** já está ligado nos dois projetos).
2. Aba **Users** → **Add user**: e-mail `SEU_USUARIO@cinehometv.app` (ex.: `5511982069969@cinehometv.app`, o seu celular com 55 e DDD) e a sua senha (6 a 10 caracteres com maiúscula, minúscula, número e símbolo, ex.: `Abc@1234`). Copie o **User UID** que aparece na lista.
3. **Firestore Database** → **Iniciar coleção** `usuarios` → ID do documento = o **User UID** copiado → campos `papel` (string) = `admin` e `usuario` (string) = o seu usuário.
4. No **cinehometv-prod** o banco (Firestore) ainda não foi criado: crie em **Firestore Database → Criar banco** antes de repetir os passos lá.
5. Pronto: entre no app com o seu usuário e a senha. Os clientes você cria pela tela **Criar usuário** (ela funciona no site publicado na Vercel).

**Quem é administrador?** Só quem tem o campo `papel` = `admin` no documento do usuário (passo 3). Cliente nenhum vira admin pela tela. O painel (`/app/admin.html`) pergunta isso ao servidor.

**Painel diz "sem permissão" no DEV mesmo você sendo admin?** A Vercel precisa de **uma chave de serviço para cada projeto**: no console do Firebase do **cinehometv-dev** → Configurações do projeto → Contas de serviço → Gerar nova chave privada. Na Vercel (Settings → Environment Variables) crie `FIREBASE_SERVICE_ACCOUNT_DEV` com o JSON inteiro, só em **Preview**, e faça Redeploy da `develop`. A `FIREBASE_SERVICE_ACCOUNT` (chave do **prod**) continua só em **Production**. Nunca cole a chave em chat, issue ou código.

**Contas de teste (exemplo, não são as contas de verdade):** só no computador, abrindo `http://localhost:8080/app/entrar.html?modoLogin=teste` (para voltar às contas de verdade: `?modoLogin=firebase`).

| Conta | Usuário | Senha | O que testa |
|---|---|---|---|
| Administrador | 5511982069969 | Teste@123 | vê "Criar usuário" e a importação de lista |
| Cliente pagante | 5511911111111 | Teste@222 | plano Mensal, 2 telas |
| Plano vencido | 5511933333333 | Teste@444 | entra como **sem plano**: vê só o conteúdo grátis |
| Criar conta | (tela Entrar > Criar conta) | — | cadastro pelo próprio usuário: WhatsApp de 13 números + senha + e-mail; no modo de teste o código do e-mail é 123456; nasce sem plano |
| Tela em uso | 5511955555555 | Teste@666 | mensagem de limite de telas |
| Pagante de 4 telas | 5511977777777 | Teste@888 | Trimestral com 4 telas e um Mensal de 2 telas na fila (testa a troca de 4 para 2 telas) |

Depois escolha ou crie o seu **perfil**. No menu **Perfil → Configurações** ficam Minhas informações e Lista (agora na página Perfil), Versão do sistema, Planos, **Qualidade da imagem** (Automática, 4K, Full HD, HD ou SD), **Teclado na tela** (se a sua TV não abrir o teclado na busca, escolha "Sempre") e **Senha de Bloqueio** (a categoria Adultos pede uma senha de 4 números; a senha que vem de fábrica é **0000**: entre em Senha de Bloqueio, digite 0000, toque em **Trocar senha** e escolha quais categorias ficam bloqueadas). Favoritos e "continuar assistindo" são de cada perfil: a capa do filme ganha uma barrinha colorida com quanto já foi assistido e o botão diz "Continuar de 12:34".
Depois escolha ou crie o seu **perfil**. No menu **Perfil → Configurações** ficam Minhas informações e Lista (agora na página Perfil), Versão do sistema, Planos, **Qualidade da imagem** (Automática, 4K, Full HD, HD ou SD) e **Teclado na tela** (se a sua TV não abrir o teclado na busca, escolha "Sempre"). Favoritos e "continuar assistindo" são de cada perfil: a capa do filme ganha uma barrinha colorida com quanto já foi assistido e o botão diz "Continuar de 12:34".
Depois escolha ou crie o seu **perfil**. No menu **Perfil → Configurações** ficam Minhas informações e Lista (agora na página Perfil), Versão do sistema, Planos e **Senha de Bloqueio** (a categoria Adultos pede uma senha de 4 números; a senha que vem de fábrica é **0000**: entre em Senha de Bloqueio, digite 0000, toque em **Trocar senha** e escolha quais categorias ficam bloqueadas). Favoritos e "continuar assistindo" são de cada perfil.

**Administrador** (5511982069969): em Perfil, **Criar usuário** → digite o celular do cliente (55 + DDD + número, 13 números) → tempo de acesso → telas → **Criar usuário** → **Compartilhar por WhatsApp**. A lista do provedor só o administrador importa (Contas → Trocar lista). Categoria sobrando ou no lugar errado: **Contas → Categorias da lista**, escolha a aba (TV ao Vivo, Filmes, Séries) e aperte **Mostrar**, **Esconder** ou **Adulto** na linha dela (**Automático** volta ao que o app decide sozinho).

Teclas: setas navegam, **Enter** abre, **Esc** volta. No player de filme/série: ← → pulam 10 segundos, OK/espaço pausa, ↑ ↓ mostram os botões (Reportar, Reiniciar, Configurações, Episódios, Proporção da tela, Velocidade, Próximo episódio).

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

## 4d. Painel do administrador

Entre como administrador e abra **/admin/** (no computador: http://localhost:8080/admin/; no site: https://cinehometv.vercel.app/admin/), ou toque em **Painel do administrador** na tela Contas.
- **Usuários:** busque pelo número, filtre (Ativos, Vencidos, Bloqueados), toque em **Bloquear** e depois em **Confirmar bloqueio**; para desfazer, **Liberar**. **Criar usuário** abre a tela de sempre.
- **Relatórios:** totais de usuários, ativos, vencidos, bloqueados, quem vence em 7 dias, quem entrou na semana.
- **Minha lista:** atualize a lista no seu aparelho e aperte **Guardar na nuvem**. Ela fica só na sua conta e volta nos seus outros aparelhos. Quem tem plano cadastra a própria lista.
- No computador, com o login de teste (`?modoLogin=teste`), o painel usa as contas de exemplo. Bloquear de verdade só funciona no site publicado (Vercel).

**Se `/admin/` abrir vazio no seu computador:** a pasta ainda tem a versão antiga. O painel está no Pull Request #96 (ainda não juntado). Para ver no computador: abra o Prompt de Comando na pasta do projeto e digite `git fetch origin claude/project-thread-axlzwa`, depois `git checkout claude/project-thread-axlzwa`, depois `iniciar.bat`. No navegador abra **http://localhost:8080/app/entrar.html?modoLogin=teste**, entre com `010101` / `123456` e abra **http://localhost:8080/admin/**. (No computador o painel usa as contas de exemplo; bloquear de verdade só no site publicado.)

## 4e. Instalar o app (celular, TV, Firestick)

Passo a passo completo em `docs/APP-INSTALAVEL.md`. Resumo: o GitHub gera o APK de teste sozinho (aba **Actions** > **App instalável** > rodada com ✅ > **Artifacts**). O mesmo APK serve para celular Android, Android TV e Firestick.

## 5. Ajuda

**Tela do filme ou da série:** a seta no canto de cima à esquerda volta para a tela anterior e a casinha no canto de cima à direita leva ao Início (em todas as telas). À direita fica a prévia: toque nela para assistir ali mesmo; "Assistir" abre em tela cheia. "Add Lista" põe o título na Minha Lista; "Dar nota" abre 10 estrelas. A data, a nota e os gêneros embaixo do título são botões: levam à lista já filtrada. Tocar num ator do Elenco abre a página dele com os filmes da sua lista em que ele aparece.

Algo não funcionou? Conte para o Claude o que apareceu na tela (de preferência com print). Ele abre uma issue no GitHub e trata na fila.
