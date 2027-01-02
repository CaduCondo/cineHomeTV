# Importar a lista (DEV e produção) — passo a passo do CaDu

Regra de ouro: **o link e a senha do provedor ficam só no seu computador/navegador.** Nunca cole em chat, issue ou código.

## Jeito simples (site publicado, sem computador)
1. Entre no site (DEV ou oficial) com o administrador e abra **Importar lista** (Contas > Atualizar lista).
2. Cole a mensagem do provedor (ou o link M3U) e toque **Importar e publicar**.
3. Deixe a tela aberta: o **servidor** baixa a lista do provedor e já publica para todos (passos: categorias, filmes, séries, canais, publicar). Leva alguns minutos. Se faltar alguma parte (ex.: séries), aparece um aviso e o resto fica publicado.
4. Pronto: cada usuário recebe ao entrar e a cada 6 horas. **Testar conexão** também roda no servidor.

Se aparecer "os servidores do CineHomeTV não conseguiram falar com o servidor do provedor", o provedor está fora do ar ou bloqueia a nuvem: use o jeito do computador abaixo.

## Jeito do computador (alternativa)
1. **Você importa** a lista no **seu computador** (servidor local, `iniciar.bat`).
2. **Você guarda na nuvem**: painel `Minha lista` > **Guardar na nuvem** (só para você; os outros usuários não recebem esta lista).
3. **Cada usuário recebe** ao entrar e a cada 6 horas.
4. **Programação (EPG) não é importada**: cada canal pergunta ao provedor na hora. No app Android/TV e no localhost vai direto; no site `https` passa pelo servidor (`/api/epg`, #366).

Regras do jeito simples: só administrador; usuário e senha do provedor só passam pela chamada (https) e não ficam em log; lista que vem vazia (assinatura vencida) nunca substitui a publicada; gasta ~30 gravações no banco por importação (plano grátis).

## A) Criar a chave do Firebase (uma por ambiente)
Só é preciso se o painel disser "sem permissão" ou "Conferir servidor" mostrar projeto diferente.
1. Abra https://console.firebase.google.com e escolha o projeto **cinehometv-dev** (para o DEV) ou **cinehometv-prod** (para produção).
2. Engrenagem ao lado de "Visão geral do projeto" > **Configurações do projeto** > aba **Contas de serviço**.
3. Botão **Gerar nova chave privada** > **Gerar chave**. Baixa um arquivo `.json`. **Esse arquivo é segredo**: não envie a ninguém.
4. Abra o arquivo no Bloco de Notas, **Ctrl+A, Ctrl+C** (copia tudo).

## B) Criar a variável na Vercel
1. https://vercel.com > projeto **cinehometv** > **Settings** > **Environment Variables**.
2. **Chave do DEV:** Name `FIREBASE_SERVICE_ACCOUNT_DEV`, Value = o JSON do **cinehometv-dev** (Ctrl+V), marque **só Preview**. Salvar.
3. **Chave da produção:** Name `FIREBASE_SERVICE_ACCOUNT`, Value = o JSON do **cinehometv-prod**, marque **só Production**. (Se já existir com Preview marcado, edite e desmarque Preview.)
4. Também precisam existir `TMDB_READ_TOKEN` (Production e Preview). Já existe.
5. **Redeploy**: aba **Deployments** > os três pontinhos do último > **Redeploy**. Variável nova só vale em deploy novo.
6. Apague o arquivo `.json` baixado.

## C) Ser administrador em DEV e produção
Seu usuário `010101` precisa existir **nos dois projetos** com `papel = admin` (tarefa #303, outra thread). Depois disso, no painel > **Minha lista** > **Conferir servidor** deve dizer "Servidor e site usam o mesmo banco".

## D) Importar e publicar no DEV
1. No computador, duplo clique em `iniciar.bat`; abra http://localhost:8080.
2. Entre com `010101` (banco DEV é o padrão no localhost).
3. Importe: tela de importar > **Colar mensagem** (cole a mensagem do provedor) > **Testar conexão** > **Importar**.
4. Abra http://localhost:8080/admin.html > **Minha lista**.
5. Confira a linha **"Lista neste aparelho: N filmes, N séries, N canais"** (compare com o que o provedor informa).
6. Toque **Conferir programação**: testa 20 canais espalhados e diz quantos têm programa.
7. Toque **Guardar na nuvem**.
8. No site DEV, entre com um usuário comum: a lista chega sozinha.

## E) Importar e publicar na produção
Mesmos passos do D, mas abra o localhost assim, uma vez: `http://localhost:8080/?ambiente=prod`, **saia da conta e entre de novo** com `010101` (agora no banco de produção). A linha "Este aparelho usa o banco: PRODUÇÃO (cinehometv-prod)" confirma. Para voltar ao normal: `http://localhost:8080/?ambiente=padrao` e saia/entre de novo.

## Como validar as contagens
| O que | Onde ver |
|---|---|
| Canais, filmes, séries importados | Painel > Minha lista > "Lista neste aparelho" |
| O que foi publicado | Mensagem ao publicar e "Última publicação deste aparelho" |
| Programação | Botão **Conferir programação** (amostra de 20 canais) |
| Servidor certo (projeto da chave) e TMDB | Botão **Conferir servidor** (só no site da Vercel) |

Observação: as contagens da Home/painel não incluem conteúdo adulto nem categorias escondidas, e juntam canais SD/HD/FHD/4K; por isso podem ser menores que o total bruto do provedor.
