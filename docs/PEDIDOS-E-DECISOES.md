# Pedidos e decisões do Cadu

Registro do que foi pedido e decidido, em ordem. O Claude atualiza este arquivo sempre que o Cadu pedir ou decidir algo novo.

## 25/nov/2026 — começo do projeto

- **Objetivo:** app de filmes e séries a partir de uma lista, que depois será alimentada por uma lista de IPTV assinada (provedor ainda não escolhido). Primeira ideia foi só conteúdo gratuito e legal; depois ficou "deixar pronto para importar a lista e tudo funcionar". O app é um player genérico; nenhuma lista entra no repositório.
- **Referências de layout:** prints de apps de TV (Zuxo, Cortex Player, Funplay) e das telas de listagem, detalhe e ator. O Cadu pode mandar mais telas; **primeiro o esqueleto, depois o refinamento**.
- **Dados reais no demo:** pode usar pôsteres, fotos e notas reais só para demonstração; depois a carga de uma lista traz tudo.

### Telas pedidas

1. **Login / importar lista:** login, senha, algum código, algum jeito de importar a lista. Depois de entrar, o usuário já tem todo o conteúdo da lista. *(feito: usuário e senha, link M3U, arquivo, demonstração; "código" ainda não — issue no backlog)*
2. **Perfis:** o usuário cria o próprio perfil, com favoritos e configurações só dele (referência: tela "Quem está assistindo?" do Zuxo). *(feito: criar, editar, excluir, cor; favoritos e histórico por perfil)*
3. **Home (hub):** botões de TV ao Vivo, Filmes, Séries, Configurações e Conta. Gosta de ter **mais informação**: jogos do dia (decidir o que acontece ao clicar depois), últimos filmes/séries assistidos, últimos incluídos na lista. *(feito: continuar assistindo, adicionados recentemente, tiles com contagem; jogos do dia é só um espaço "em breve")*
4. **Listagem de Filmes e Séries:** categorias (filtros pré-definidos) em botões à esquerda; à direita os títulos da categoria. Cada título mostra o **pôster oficial**, nome embaixo e **a nota no canto superior esquerdo**. Séries é igual a Filmes. *(feito)*
5. **Detalhe do título:** imagem, nome, dados (data, nota, faixa etária, categorias), sinopse, fotos dos atores com o nome do personagem; em série: botões de temporadas e, abaixo, os episódios com **print real do episódio**, "Temporada 02 - Episódio 05" e uma pequena sinopse. *(feito com o que a lista traz; elenco com foto, print real e sinopse de episódio dependem de uma base de catálogo — issue no backlog)*
6. **Detalhe do ator:** informações do ator e, abaixo, os filmes em que atuou. *(só o modelo estático; depende da base de catálogo)*

### Decisões de processo

- O Claude desenvolve o ciclo todo: issue no GitHub, kanban, código, testes unitários e funcionais (Robot Framework com Python), CI no GitHub Actions, análise do resultado, issue para defeito do sistema com gravidade, backlog ordenado por importância e risco, e recomeça com a próxima issue. Tudo documentado.
- O Cadu não é programador: tudo explicado em linguagem simples.
- Links de referência que o Cadu achou: megacubo.tv (guia de lista IPTV), noticiasdoes.com.br, dicas.zone, lumi.new (IA que gera players IPTV). Lista a assinar: growthtech.com.br (depois do app pronto).

## 25/nov/2026 — navegar na demonstração

- Cadu quer abrir e navegar pelo app, mesmo com conteúdo mockado, para ir ajustando o visual. Decisão: demonstração publicada no GitHub Pages (https://caducondo.github.io/cineHomeTV/) e catálogo de exemplo maior (issue #17).
- Cadu quer respostas curtas e diretas, só com o importante e as decisões dele (issue #16, regra no `CLAUDE.md`).

## 27/nov/2026 — processo, segurança e sistema de usuários

### Processo e engenharia (pedido)
- Processo de desenvolvimento "muito bem feito" com as melhores ferramentas; GitHub (código/issues/Actions), Supabase (banco; já tem 2 projetos, talvez não possa criar mais — pode usar outros e-mails/contas ou outra ferramenta), Vercel.
- Segurança forte: senhas criptografadas, rotas de API com autenticação, limite de tentativas de login, RLS nas tabelas. "Não pode ser invadido de jeito nenhum" → ver `docs/SEGURANCA.md`.
- Testes: unitários, funcionais, carga, estresse, pentest, em BDD, com Page Objects; TDD; código comentado, orientado a objeto, reuso e refatoração contínua; regras de negócio documentadas.
- Esteira da issue: **BACKLOG → TO-DO → WIP → WTT → DONE → IN (In Production)**. Só publica se o CI passar; erro vira issue e ganha teste para nunca voltar.

### Tela de login (pedido)
- Usuário e senha. **Desde 28/dez/2026:** o usuário é o **celular com 13 números** (55 + DDD + número, ex.: 5511982069969); a senha tem 6 a 10 caracteres com maiúscula, minúscula, número e caractere especial. Senha de Bloqueio (adultos): 4 números, padrão 0000. (Antes: automático de 6 números e manual de 11.) Usuário é chave única.
- Controlar onde o app foi instalado e se está online (limite de telas ao mesmo tempo, que o administrador define). MAC não dá para ler: usar código do aparelho (ver `docs/REGRAS_DE_NEGOCIO.md`).
- Administrador: usuário `5511982069969` (antes `010101`), plano Grátis, sem limite de dispositivos, com botão **Criar usuário** na home. A senha dele **não** vai para o repositório.
- Criação de usuário: automático/manual → plano (Grátis, Degustação 2h, Mensal, Trimestral, Semestral, Anual, 2 Anos, 3 Anos) → telas (1 a 5; Degustação é 1) → Criar → **Compartilhar por WhatsApp** com mensagem pronta.
- Mensagens de erro de login sempre iguais (não dizer qual errou); tratar todas as possibilidades. Tem **Esqueci minha senha** (31/dez/2026, CaDu): digita usuário (13 números) ou e-mail; código por e-mail que vale **1 minuto**; com o código certo já abre a home. Em aberto: opção de criar senha nova ali (perguntado ao CaDu).
- Futuro: usuário recarrega o plano sozinho com **Pix** automático; planos empilham (novo começa quando o atual acaba).

### Perfil e favoritos (pedido)
- Perfil só separa favoritos (TV ao Vivo, Filmes, Séries). Decisão do Claude: salvar **no banco**, ligado a usuário+perfil (vale em qualquer aparelho), com cópia local.

### Home (pedido)
- Juntar o melhor de vários apps em layout simples e bonito, com foco em **TV online, Filmes e Séries**.
- **Sem barra de rolagem lateral: usar carrossel.**
- Botão **Perfil** (Trocar perfil, Configurações, Ajustes, **Plano**: atual à esquerda, disponíveis à direita; sem Grátis/Degustação, só o administrador vê).
- Bloco **Últimos adicionados** (10–20 títulos, filmes e séries; etiqueta "Filme"/"Série" no topo esquerdo, nota "X,XX" no topo direito). Bloco **Jogos do dia** (leva ao canal; antes do início mostra o horário).

## 27/nov/2026 — respostas do Cadu (nome, TV, banco)

- **Nome do app: CineHomeTV** (antes "Cinema Livre"/"IPTVHome"). Issue #40.
- **TV:** TCL com Android TV (confirmar o modelo). Decisão: o destino é um **app de Android TV** (instalado na TV, sem depender de computador); o `iniciar.bat` serve de ponte para testar. Issues #1 e #9.
- **Banco:** conta nova no Supabase com outro e-mail do Cadu. A conta precisa ser criada por ele (confirmação por e-mail e aceite dos termos); depois conectamos. Issue #22.
- **Modelo da TV:** Smart TV TCL 55" QLED Mini LED 4K **C6K** (Google TV/Android TV). Base para o app de TV (issue #9).

## 28/nov/2026 — responsivo

- O app deve ser **totalmente responsivo**: TVs de vários tamanhos e celulares de vários tamanhos, se encaixando na tela, qualquer que seja o tamanho (issue #43, `docs/RESPONSIVIDADE.md`).

## 28/nov/2026 — pedidos de telas (home, listagens, detalhe, player, TV ao vivo)

Registro fiel do que o Cadu pediu; o detalhe e os critérios em BDD estão nas issues e as regras em `docs/REGRAS_DE_NEGOCIO.md` (seções 11 a 16).

- **Home** (#45, pronto): sem "Criar usuário"; carrosséis "Últimos filmes/séries adicionados" (~20), título-link para a lista com "Adicionados recentemente".
- **Listagens** (#46, pronto): título, combo de ordenação, uma rolagem só, busca a partir da 3ª letra, menu com contagens (Continuar, Favoritos, Recentes 100, Todos, ano atual, ano anterior, gêneros A–Z, streamings A–Z). Em todas as telas de lista, combo de ordenação no canto superior direito.
- **Detalhe do filme/série** (#47): player pequeno que começa sozinho, botões-filtro, Assistir/Voltar a assistir/Assistir novamente, Favorito vermelho, sem Relacionadas/Ouvir. A série mantém o bloco de temporadas e episódios, que não pode ser afetado.
- **Player cheio** (#48): barra de tempo com prévia da cena, menu pela seta ↓, áudio e legendas (prints de referência).
- **Avaliação** (#49): 10 estrelas no fim do filme, entra na nota do título.
- **TV ao Vivo** (#50, #51, #52): colunas em cascata, guia de programação (7 dias atrás e à frente), assistir passado, agendar futuro, qualidade automática ou manual.
- **Decisão do Claude:** o botão de coração será um ícone vermelho (o app não usa emoji).
- **Segurança:** o Cadu colou códigos de backup do Vercel no chat; orientado a gerar novos. Nunca guardados.

## 29/nov/2026 — voltar para a lista, player, configurações, mensagens, pagamentos

- **Voltar para a lista no mesmo lugar** (#54, pronto): ao voltar de um título, a lista volta com o mesmo filtro, busca, ordem e altura da rolagem.
- **Barra de opções do player** (#55): Vídeo/qualidade (Automático = sempre a melhor sem travar), Áudio e Legenda (só filme/série), Reportar problema; sobe de baixo ao pausar ou apertar ↓.
- **Tela de novidades** antes das listas (#56) e **abas do topo** TV, Jogos, Filmes, Séries, Kids (#57): Kids = desenhos e animes; cada aba liga/desliga em Configurações (TV das crianças).
- **Reportar problema e Mensagens** (#58): e-mail do administrador, caixa Recebidas/Enviadas com a resposta embaixo da mensagem original, aviso do administrador para todos.
- **Configurações** (#61): Linguagem (PT/EN/ES, #59), Mensagens, Versão do sistema (verificar, atualizar, automático), Minhas informações, Planos.
- **Pix com baixa manual** (#60, bloqueada): cada Pix é um pedido; o administrador confirma cada um e só aquele tempo é somado; as telas do plano novo valem quando ele começa. Falta: chave Pix, nome e cidade do recebedor e a tabela de preços.
- **Dispositivos online:** o sistema controla (resposta registrada na issue #26).
- **Contas de teste** (#62): administrador e pagantes. A senha real do administrador não vai para o código.

- **Lista única do administrador** (#62, depende do banco #22): só o administrador inclui e atualiza listas; os usuários veem só a lista que ele importou e atualizou. Lista de terceiros sugerida (iptv-com, canais abertos do Brasil): só para teste, nada dela no repositório.
- **Colar telefone** (#65): na criação manual, o campo "Ou cole o telefone aqui" aceita `(11) 99999-8888` e `+55`.

## 29/nov/2026 (tarde) — visual, login, preços, dados dos títulos

- **Visual** (#68): cinza e azul-escuro, tiles menores e sem aparência de "clicado"; vale para todas as telas. Imagens de referência (#69): analisadas em `docs/REFERENCIAS.md`; as fotos foram apagadas do projeto a pedido do Cadu (06/dez/2026).
- **Login** (#70): cursor piscando no campo ativo, bolinhas da senha sempre cheias, botão do olho para mostrar a senha.
- **Plano é da conta**, não do perfil; Degustação mostra data e hora de fim (2 h).
- **Pix** (#60): nome do pagador vem do cadastro (campo opcional); chave Pix e cidade ficam no banco, não no código. Tabela de preços em rascunho na seção 20 de REGRAS_DE_NEGOCIO (aguardando confirmação).
- **Dados dos títulos** (#71): OMDb, Fanart.tv e TVmaze; gênero é link que filtra; data DD/MM/AAAA. Chaves só no servidor.
- **Lista de teste:** iptv-com (canais abertos do Brasil); nada dela no repositório.

## 01/dez/2026 — banco e login: Firebase (substitui o Supabase)
- O Cadu criou dois projetos Firebase no plano Spark (grátis): **cinehometv-dev** (testes) e **cinehometv-prod** (produção).
- **Login e banco:** Firebase Authentication (e-mail/senha; o usuário numérico vira `usuario@cinehometv.app` por trás) e Firestore. A regra de acesso por linha (antes RLS) passa a ser as **regras de segurança do Firestore**, testadas no emulador local e no CI.
- **Parte segura (chaves, Pix, criar usuário, limite de tentativas):** o plano Spark não tem Cloud Functions; usaremos **funções da Vercel** (grátis), que guardam os segredos. Chave de serviço do Firebase só como variável da Vercel, nunca no repositório nem no chat.
- Substitui as menções a Supabase em CLAUDE.md, ARQUITETURA.md e SEGURANCA.md (ajustar em PR próprio, issue #17).

## 03/dez/2026 — ideias das fotos de referência (aprovadas pelo Cadu)
- **TV ao Vivo** (#61): janelinha com a prévia do canal em foco ("Aperte OK para assistir") e categoria **Canais vistos recentemente** com contagem.
- **Player** (#62): botão **Próximo episódio** e contagem automática (30 s) no fim do episódio, com Cancelar.
- **P2:** atalho Episódios e Recarregar no player (#63), teclado na tela completo (#64), Assistir trailer (#65).

## 06/dez/2026 — limpeza da pasta do projeto
- Cadu disse que o sistema **não atendeu** as melhorias das fotos de referência e que vai explicar **foto por foto**.
- Pediu para **apagar a pasta `referencias`** com as fotos e **organizar a raiz** (muitos arquivos soltos).
- Feito: as telas, `js/`, `css/`, `assets/` e `version.json` foram para a pasta **`app/`**. Na raiz ficou só configuração, documentação, testes, `servidor.py` e `iniciar.bat`. O endereço da raiz e os endereços antigos (`/entrar.html` etc.) levam para `app/` sozinhos.
- Pediu **produção igual a desenvolvimento e ao repositório**: tudo sai da `main` (Vercel e GitHub Pages publicam a `main`; a pasta do computador acompanha a `main`).

## 07/dez/2026 — testes em duas camadas e e-mail do CI (issue #77)
- **Primeiro portão (até 5 min): Smoke + Sanity.** Smoke = caminhos E2E que não podem quebrar; Sanity = caminho principal da área que o pacote mexeu (definição do Cadu). Falhou: abre issue (uma por cenário) e o pacote não segue.
- **Smoke falhou → a regressão não roda** (decisão pela prática de QA: build verification test; detalhe em `docs/TESTES.md`).
- **Testes em produção** sem nunca mexer em dado real: o que for criado é cancelado/apagado.
- **E-mail do CI de DEV e de PROD**, um por rodada, título `✅/❌ Projeto CineHomeTV - DEV/PROD - PASSOU/FALHOU`, gráficos de KPI e desempenho, comparação com as **5 últimas rodadas** (a 6ª apaga a mais antiga), evidências, issues abertas com link e link do quadro, lista de commits do pacote.
- **Sem e-mail desnecessário:** o Cadu foi bombardeado de e-mails de CI. PR não manda e-mail; rodadas repetidas do mesmo PR se cancelam.

## 07/dez/2026 — e-mail sem segredo e fluxo localhost → develop → main (issue #80)
- O Cadu não quer criar segredo de e-mail (nos outros projetos o GitHub manda e-mail sozinho). O relatório passa a ser um comentário numa issue fixa de relatórios (uma para DEV, outra para PROD); o GitHub manda o e-mail. (Discussões exigiriam ligar uma opção do repositório, que o Claude não tem permissão de mudar.) Os segredos `EMAIL_*` deixam de existir.
- **Evidência certa e relatório curto** (lição trazida de outro projeto do Cadu): a evidência é a foto do passo de validação, que prova o título do cenário (item conferido em destaque e a prova escrita na foto). O relatório completo vira lista de títulos → BDD → evidência no passo de conferência. O Cadu aprovou fazer isso antes de liberar a main.
- **Fluxo:** o Claude altera, o Cadu testa no localhost, se estiver certo sobe para a **develop** (testa de novo no DEV) e só então vai para a **main** (produção na Vercel). Detalhe em `docs/FLUXO-DE-BRANCHES.md`.

## 09/dez/2026 — app instalável e painel do administrador (issues #10 e #95)
- **App em todas as plataformas:** celular Android e iOS, Android TV e Firestick, "nem que seja o web embarcado num APK". Feito com Capacitor (`mobile/`): o mesmo APK roda em celular, Android TV e Firestick; iPhone precisa de Mac ou conta Apple Developer. Passo a passo em `docs/APP-INSTALAVEL.md`.
- **Administração separada** (`/admin/`): ver, criar, liberar e bloquear usuários e relatórios "de tudo o que puder", sem nada fixo no código.
- O Cadu quer que quem acessa já tenha tudo, com as listas gerenciadas por ele. **Decisão (09/dez):** a lista distribuída é de conteúdo **próprio ou licenciado**; então o administrador publica a lista para todos pelo painel (issue #97, regra 19).
- Assinaturas: o Cadu ainda vai decidir como serão.
- Perguntas abertas: Mac/conta Apple para o iPhone; publicar nas lojas ou só APK direto.

## 09/dez/2026 — ajustes pedidos depois de testar (PR #96)
- **Admin:** não abriu em localhost:8080/admin/ porque a pasta dele ainda tinha a versão antiga (o código só está no PR).
- **Telas ao mesmo tempo:** o novo aparelho derruba o mais antigo, com aviso e botões Login/Fechar (regra 23).
- **Perfis:** centralizada, Novo perfil à direita, lápis embaixo de cada perfil (só nome e cor), nome único (regra 25).
- **Teclado na tela:** não abrir no computador (regra 24).
- **Fora desta tarefa (vai para a de TV ao Vivo):** programação (EPG) e agendamento, favoritar com clique longo, busca por coluna, prévia do canal, barra de opções no topo, canais repetidos por qualidade (SD/HD/FHD/4K) virarem um só com qualidade automática.

## 09/dez/2026 — tela Entrar (issue #92)

- Tab do Usuário para a Senha tem de levar os números para a Senha (antes só a borda mudava).
- Digitar a senha certa **não** pode entrar sozinho: entrar só com **Enter** (teclado físico ou controle) ou a tecla **Entrar** do teclado da tela, como nos outros sites.

## 08/dez/2026 — conteúdo de um provedor de verdade (issue #88)
- Cadu assinou um **teste de 6 horas** de um provedor com painel Xtream (1 conexão, link principal + links alternativos) e pediu para "arrancar tudo" para o conteúdo entrar no nosso sistema, e para entender como criar usuários para outras pessoas usarem o nosso sistema.
- Feito: importação com servidores alternativos, falha parcial vira aviso, formato do ao vivo conforme o provedor, e a ferramenta `tools/amostra_xtream.py` (amostra do catálogo **sem** usuário/senha, na pasta `amostras/` que não vai para o GitHub).
- Explicação de usuários do provedor × usuários do CineHomeTV em `docs/USUARIOS-E-PROVEDOR.md` (decisão pendente do Cadu sobre o modelo).
- 08/dez/2026, resposta do Cadu: ele **não quer** que o usuário cadastre a própria lista; quer ser o intermediário e liberar o acesso de cada pessoa com uma lista que ele providencia. O Claude não vai construir essa parte enquanto a origem for um provedor sem licença dos canais e catálogos (detalhe em `docs/USUARIOS-E-PROVEDOR.md`). Issue #89 em espera.

## 13/dez/2026 — erro ao abrir canal e filme (issue #114)
- Cadu mandou print do canal mostrando "Your service has expired" e do filme com "formato que o aparelho não toca". Causa: a lista guardada era a do teste antigo, já vencido. O app agora confere com o provedor e diz em português que a lista venceu, com o botão Atualizar lista.
- .mkv de verdade: o Chrome do PC toca só parte deles; na TV/Android o caminho é o app instalado (#10).

## 09/dez/2026 — TV ao vivo em colunas, programação e canais repetidos (issues #98 a #102)
- **Colunas** Categorias | Canais | (Prévia + Programação), cada uma com a **sua busca** no topo (categoria só procura categoria; canal só dentro da categoria escolhida). Linha do canal com símbolo, nome e o programa de agora.
- **Segurar** o canal põe/tira o coração (Favoritos).
- **Programação** (não "EPG"): passado = assistir gravado; futuro = lembrete com aviso **Assistir / Fechar** na hora.
- **Voltar dentro do canal** abre a lista por cima do vídeo, no canal e na categoria em que estava.
- **Sem os 3 pontinhos:** ícones no topo (Voltar, Início, Ordenar, Configurações, Sair) junto com o relógio; no canal, barra embaixo (Programação, Favorito, Filmes, Séries, Buscar, Legendas, Áudio).
- **Canais repetidos** SD/HD/FHD/4K viram um só; começa na melhor que a internet aguenta e desce sozinho; troca de qualidade dentro do canal.
- **Decisão do Claude (pode mudar):** como ↓ passou a abrir a barra de ícones, a troca de canal no player foi para **← →** e Canal +/−.
- Frase sobre a qualidade da TV ao vivo e dos vídeos chegou cortada ("não dá…"): perguntamos o sintoma; enquanto isso, melhoramos proxy, recuperação de erro e qualidade automática (#102).

## 12/dez/2026 — Minha lista e categorias de Filmes/Séries (issue #110)
- **Pedido:** filmes e séries com **Add lista / Tirar lista** no lugar de Favorito (favoritos só nos canais). Menu: Todos, Minha lista, Últimos Incluídos, Top Semanal, Top Mensal, Nos Cinemas (só filmes), Oscar 2026 (séries: Emmy Awards) e gêneros A–Z. Em **Todos**, filtros Ano, País, Streaming, Gênero e Nota que restringem mais a cada escolha.
- **Leitura do Claude (pode mudar):** "Minha lista" apareceu duas vezes no pedido; ficou **uma só**, logo depois de Todos. Continuar assistindo, anos e streamings saíram do menu (home, filtro Ano e filtro Streaming).
- **Pendente do Cadu:** fonte de fora (TMDB) para País, Top Semanal/Mensal e Nos Cinemas; lista de premiados para Oscar/Emmy.

## 14/dez/2026 — busca no topo, qualidade da imagem e continuar assistindo (issue #119)
- **Pedido:** busca no topo junto do Ordenar, com teclado flutuante que não mexe no layout e só na TV (se não der para diferenciar, talvez um app de TV); qualidades (FHD/HD/SD) dentro do player do canal, com opção **Qualidade da imagem** em Configurações e troca automática para pior quando travar (filmes e séries também, se der); ao chamar a lista de canais, o canal que está tocando já selecionado **no grupo em que foi clicado** (ex.: Favoritos, não Globo Sul); Filmes/Séries sempre voltam onde estavam; guardar o minuto assistido, voltar dali e barrinha fina embaixo da capa que muda de cor.
- **Feito:** tudo acima. A TV é reconhecida pelo nome do navegador; para TV não reconhecida há **Configurações › Teclado na tela › Sempre**, então não precisou de app separado.
- **Limite (dito ao Cadu):** filme/episódio em MP4 tem um arquivo só; a qualidade só troca quando a lista tem o mesmo filme em mais de uma versão (4K, HD...) ou quando o vídeo vem em HLS.
- **Decisões do Claude (podem mudar):** qualidade é por usuário e o teclado por aparelho; qualidade fixa não desce sozinha; a cor da barrinha vai de vermelho a verde; a TV ao Vivo mantém a busca em cada coluna (desenho de 09/dez).
- A senha de bloqueio e os menus novos de categorias do mesmo pedido estão na issue #118.

## 13/dez/2026 — Limpar categorias e Canais Adulto (issue #116)
- **Pedido:** "aparece muita sujeira, muita categoria em canais e filmes/série, limpe; deixe os pornográficos dentro de uma categoria Canais Adulto e as subcategorias XXX do texto".
- **Feito:** esconder o que não é conteúdo (Área do cliente etc.), juntar repetidas e as de mesmo começo (GLOBOS › CAPITAIS, SUDESTE), adulto em **Canais Adulto** com subcategorias pelo nome original sem "XXX", fora de Todos/Home/busca. Tela **Categorias da lista** (admin) para ajustar cada uma. A lista do provedor não é alterada.
- **Leitura do Claude (pode mudar):** em Filmes e Séries a categoria se chama **Adulto** ("Canais Adulto" só na TV ao Vivo). O ajuste do admin vale para o aparelho (vai para todos quando existir a lista única do administrador, issue #62). A listagem de canais da imagem 1 e o menu do OK/↓ da imagem 2 estão em outra tarefa.

## 14/dez/2026 — Senha de Bloqueio e menus em árvore (issue #118)
- **Pedido:** Adultos (Filmes e TV ao Vivo) pede senha de 4 números, padrão 0000; Configurações › Senha de Bloqueio para trocar a senha e escolher as categorias bloqueadas de TV e de Filmes; Adultos de Filmes com Adultos XXX, Adultos LGBTQ+, Club Do Desejo - Adultos, Paródias Eróticas-Adultos XXX, Tufos -Adultos XXX, Onlyfans/Privacy Adultos XXX; menus de TV ao Vivo, Filmes e Séries na árvore que ele mandou.
- **Leitura do Claude (pode mudar):** Séries também ganhou "Minha Lista de Séries" e a escolha de categorias bloqueadas; a senha libera por 30 min; Conteúdos em Alta, Eventos do Dia e Indicações da Semana ficam no menu com aviso até existir fonte (a lista do provedor não traz); gêneros fixos aparecem mesmo com 0.
- **Outras frentes do mesmo pedido** (busca no topo com teclado flutuante, qualidade automática, canal atual selecionado, barrinha de progresso) estão em outras tarefas.
## 12/dez/2026 — player de filmes e séries igual ao da referência (issue #104)
- O Cadu mandou 7 fotos de um player na TV e pediu o nosso **igual, com todas as funções**, para filmes e séries: topo com Voltar, título (S02E01), **Reportar**, **Reiniciar** e **Configurações**; rodapé com tempo, barra, **Episódios** (série), **Proporção da tela** (várias, porque as TVs variam), **Velocidade** e **Próximo episódio** (série).
- **Reportar:** "traduza, corrija e melhore" as telas do original. Corrigido: Áudio e vídeo repetia a descrição de Legendas; textos reescritos em português simples. Melhorado: Travando ganhou opções e o botão Recarregar; Direitos autorais pede quem é o dono.
- **Configurações:** faixas de vídeo, áudio e legenda com **nomes amigáveis** (Português, Inglês, Full HD) em vez dos dados técnicos, e o estilo da legenda.
- **Decisões do Claude (podem mudar):** o report vai pelo e-mail do Feedback (#86) como tipo "Problema"; o botão Recarregar do filme/série foi para dentro de Reportar > Travando; proporção e estilo da legenda ficam gravados no aparelho, a velocidade volta a Normal em cada vídeo.
- **12/dez (complemento):** Próximo episódio só em série; ao avançar/voltar, janelinha com o quadro do vídeo perto do marcador da barra (foto de exemplo da Netflix/Prime). Decisão do Claude: com o controle, os apertos se somam e o vídeo só pula ao parar de apertar.
- **12/dez (créditos):** em série, nos créditos aparece no canto direito de baixo um quadrado com uma cena do próximo episódio e o botão "Próximo episódio", que começa ele na hora. Decisão do Claude: os créditos "começam" no ponto da contagem que já existia (30 s antes do fim), porque a lista não diz onde eles começam; a contagem e o Cancelar continuam no cartão.
## 12/dez/2026 — tela da série (issue #106)
- **Pedido do Cadu:** cada temporada vira uma aba "Temporada 1", "Temporada 2"…; se não couberem, as abas descem para a linha de baixo. No celular: "Temporadas:" e abas só com o número | 1 | 2 | 3 |. Cada episódio com o código **TXXEXX**, nome, breve descrição e a nota no topo direito da imagem. Elenco acima das temporadas, com a foto do ator e o nome do papel abaixo da foto.
- **Decisões do Claude (podem mudar):** os episódios saíram do carrossel e viraram uma grade com todos os da temporada (4 por linha na TV, 1 por linha no celular), porque com abas e código a lista inteira fica mais fácil de achar; a contagem "N ep" saiu das abas.
- **Sem dado no provedor:** foto do ator e nome do personagem não vêm do painel Xtream (só os nomes). Precisam do TMDB.
- **Pedido do Cadu (mesmo dia):** a tela do filme é igual, só sem temporadas e episódios. No fim da série, abaixo do último episódio, carrossel de dicas com séries da mesma categoria; no filme, abaixo do elenco, filmes da mesma categoria. Decisão do Claude: o botão Relacionadas saiu, porque as dicas agora ficam sempre na tela.

## 12/dez/2026 — seta Voltar no topo de todas as telas (issue #108)
- **Pedido do Cadu:** no topo esquerdo de todas as telas, um botão com seta para a esquerda que volta para a tela anterior.
- **Decisões do Claude (podem mudar):** Início e Entrar ficam sem seta (são as telas de partida; na Home a tecla Voltar não faz nada); a seta nunca volta para o login; tela aberta direto volta para a tela "mãe" do fluxo; player e trailer mantêm o "‹ Voltar" próprio; saíram os botões "‹ Perfil"/"‹ Configurações" que ficaram repetidos.
- Os outros pedidos da mesma mensagem (filme igual à série sem temporadas, carrossel de parecidos no fim, quadrinho "Próximo episódio" nos créditos) seguem em outras frentes.

## 14/dez/2026 — tela do filme/série refeita, Início no topo e página do ator (issue #122)
- **Pedido do Cadu:** prévia à direita que toca com um clique; Início sempre no topo direito e seta Voltar no topo esquerdo em todas as telas; Add Lista/Remover da Lista no lugar de Favorito; sem Relacionadas e sem Ouvir; bloco fixo "Você também pode gostar:" (mesmo tipo e gênero) com carrossel que passa com dois dedos no touchpad; elenco com foto, nome acima e papel abaixo, levando à página do ator com "Filmes que <nome> participou:"; ano, nota e gêneros como botões para a listagem filtrada; data DD/MM/AAAA que filtra pelo ano; Dar nota com 10 estrelas que vira Minha nota.
- **Leituras do Claude (podem mudar):** gênero abre a categoria do gênero no menu (a 2ª opção dada pelo Cadu); data e nota abrem Todos com o filtro; a data aparece no lugar do ano quando o provedor manda a data completa; prévia só baixa o vídeo depois do toque (a lista tem 1 conexão); foto e informações do ator pelo Wikidata/Wikipédia (sem chave; o TMDB precisaria de cadastro); crime/policial caem em Terror/Suspense; o Início não aparece na própria Home; "Minha nota" com duas casas ("5,00").
- **Fora daqui (outras frentes):** menu de categorias e lista de canais da TV ao Vivo, segurar para favoritar, coração nas capas (PR #121); busca/qualidade/progresso (PR #120).
## 14/dez/2026 — Senha de Bloqueio e menus em árvore (issue #118)
- **Pedido:** Adultos (Filmes e TV ao Vivo) pede senha de 4 números, padrão 0000; Configurações › Senha de Bloqueio para trocar a senha e escolher as categorias bloqueadas de TV e de Filmes; Adultos de Filmes com Adultos XXX, Adultos LGBTQ+, Club Do Desejo - Adultos, Paródias Eróticas-Adultos XXX, Tufos -Adultos XXX, Onlyfans/Privacy Adultos XXX; menus de TV ao Vivo, Filmes e Séries na árvore que ele mandou.
- **Leitura do Claude (pode mudar):** Séries também ganhou "Minha Lista de Séries" e a escolha de categorias bloqueadas; a senha libera por 30 min; Conteúdos em Alta, Eventos do Dia e Indicações da Semana ficam no menu com aviso até existir fonte (a lista do provedor não traz); gêneros fixos aparecem mesmo com 0.
- **Outras frentes do mesmo pedido** (busca no topo com teclado flutuante, qualidade automática, canal atual selecionado, barrinha de progresso) estão em outras tarefas.

## 15/dez/2026 (3ª rodada, issue #118)
- Cadu: canais em lista (não em box) com programa de agora e barrinha; agrupar adultos atrás da senha; ⚽ vai para "Esportes" no topo; tirar "Canais - " repetido; canal Adulto não entra em "vistos recentemente". A tela dele ainda era a versão antiga (main), por isso via box: precisa `git checkout claude/project-thread-eva24x`.

## 20/dez/2026 — rodada de telas (issues #179 a #195)
- **Pedido do Cadu:** ícones no menu do Perfil; Home com cabeçalho único e Início grande no lugar do Voltar; botão da página atual destacado; Filmes com busca de categoria e de título, botões fixos, anos, Gênero/Streaming expansíveis; Adultos com senha e opção de esconder; nota nas capas ligável; filtros Ano/Nota/País; filme com fundo promocional; série imagem-texto-vídeo; prévia 1 toque toca, 2º toque tela cheia. Mandou 5 imagens de referência.
- **Decisões do Cadu:** implementar tudo em ordem de importância, testar e publicar seguindo o fluxo; na #192 apresentar sugestões de outros filtros antes de implementar; na #193 mostrar 2 ou 3 versões do fundo para ele escolher.
- **Leituras do Claude (podem mudar):** "Mostrar Adultos" começa ligado e fica dentro de Senha de Bloqueio; gêneros sem filmes somem; tela cheia = abrir o player do app; fundo do filme usa degradê + painel translúcido (versão única até o Cadu escolher).

## 27/dez/2026 — menu lateral de ícones (issues #241 a #246)
- **Pedido do CaDu:** em TV/Filmes/Séries o menu vira coluna à esquerda com os ícones da imagem enviada (cinza e azul); só a seção atual habilitada; desliza por cima ao apontar/focar, mostrando legendas; Sair com alerta de confirmação.
- **Leitura do Claude (pode mudar):** Início, Perfil, Configurações e Sair saem do topo nessas 3 telas e vão para a coluna; TV ao Vivo usa o ícone padrão porque a imagem não tem um para ela.
- **Ajuste do CaDu (27/dez, issues #264 a #266):** tirar toda a barra do topo nas telas com menu lateral; coluna de cima a baixo (marca e data, Início, seções ao centro, Perfil/Config/Sair no rodapé); linha da borda direita bem rente ao texto; menu lateral também na tela do filme, da série e do ator. **Leitura do Claude (pode mudar):** o Voltar vai para a coluna, junto do Início, e só aparece quando não leva ao Início; o player em tela cheia fica sem coluna.
## 27/dez/2026 — menu lateral em todas as telas (issue #280)
- **Pedido do CaDu:** TODAS as páginas têm o menu lateral esquerdo (nada de menu no topo); só a Home fica com o menu de cima e sem o lateral, e os ícones do menu lateral vão para o menu de cima da Home.
- **Leitura do Claude (pode mudar):** player/trailer em tela cheia, Entrar, Esqueci minha senha e escolha de perfil seguem sem a coluna (ainda não há perfil/ou é tela cheia). O menu em lista do Perfil sumiu da Home: Perfil, Configurações e Sair viraram ícones na barra.
- Perfil/Configurações (conteúdo, juntar Minhas informações + Lista) é outra tarefa.

## 26/dez/2026 — teclado do login
- **Pedido do Cadu:** tirar o teclado embutido da tela de login; usar o mesmo teclado do resto do sistema (flutuante, por cima, foco no campo digitado), só na TV; celular/computador seguem com o teclado do aparelho.
- **Leitura do Claude (pode mudar):** o teclado flutuante do login tem só números, porque usuário e senha são numéricos. A tela Criar usuário (administrador) não foi mexida.

## 27/dez/2026 — ajustes do login (issues #233, #234, #235, #236, #238)
- **Pedido do Cadu:** botão Entrar na tela; placeholder some ao focar; loading dentro do botão (campos e botão bloqueados, sem a linha "Entrando…"); campo do Esqueci minha senha no padrão; teclado numérico em 5 colunas. Cada item é uma issue.
- **Leitura do Claude:** loading = três pontos pulsando + luz que passa no botão.
## 27/dez/2026 — perfil
- **Pedido do Cadu:** na criação de perfil escolher tema/cor e a fotinho, com bastante imagens, até engraçadas. Uma issue por item: #247 (cor), #248 (fotinho), #249 (banco de fotinhos).
## 28/dez/2026 — Configurações em modais
- **Pedido do Cadu:** cada botão de Configurações abre uma modal, para tirar exageros (botões muito grandes). Uma issue por item: #293 (modal padrão), #294 a #299.
- **Leitura do Claude:** Minhas informações e Lista ficam como página (o PR #279 mexe nelas).

## 29/dez/2026 — Dados pessoais só no aparelho
CaDu pediu que tudo o que o usuário salva ou altera fique gravado no aparelho, não no banco (planos grátis). Já era assim; ficou como regra, com backup em arquivo (#350), pedido de proteção ao navegador (#351), menos gravações do controle de telas e do "Em Alta" (#352) e regras do banco sem perfis/favoritos (#353). Ver `docs/REGRAS_DE_NEGOCIO.md`.

## 29/dez/2026 — topo da Home
- **Pedido do Cadu:** arrumar o topo da Home: logo CineHomeTV alinhado à esquerda (com a saudação e a data) e sem o selo "Demonstração". Perfil, Configurações e Sair seguem à direita. Issue #338.
- **Pedido seguinte (29/dez):** fixar o topo da Home ao rolar. Feito no PR #339 (leitura do Claude: a mensagem veio cortada, só o topo fixo foi feito).


## 29/dez/2026 — Programação da TV ao Vivo (#346, #347, #348)
- Datas: muitas datas na tela; Cadu pediu um controle melhor. Feito: um dia por vez com setas e botão Hoje.
- Camada da Programação sobre o player travava ao clicar fora: agora fecha ao clicar fora, ✕, Esc/Voltar.
- Barra de progresso dos canais e Programação demoravam minutos: pedidos só dos canais visíveis, guardado no aparelho, Programação em dois tempos. Medido com provedor lento simulado (1,5 s por pedido, 8 s a tabela completa): Programação 8,6 s → 1,8 s; 7 barras visíveis 4,7 s → 3,3 s; trocar de categoria 3,8 s → 1,6 s.
- 30/dez/2026: Cadu quer o controle de data ainda mais simples: `Dia anterior ← Hoje 29/12/2026 → Amanhã`. Feito: lados com Ontem/Hoje/Amanhã (ou dd/mm), meio com o dia e a data completa.

## 31/dez/2026 — Áudio e legenda na tela do filme/série
- Cadu pediu, ao entrar num filme ou série, ver os idiomas de áudio e de legenda (ex.: "Áudio: Português, Inglês / Legenda: Português, Inglês, Francês") e perguntou onde achar sinopse e legendas. Medido na amostra real do provedor (08/dez): `get_vod_info` vem com `subtitles: []` e sem dado de áudio; só há etiquetas no nome/categoria ("[L]", "Legendados", "Dub"). Decisão do Claude (pode mudar): mostrar só o que é real e dizer de onde vem (confirmado ao abrir o vídeo, segundo a lista, TMDB). OpenSubtitles (legendas que faltam): plano grátis = 5 downloads/dia sem conta e 20/dia com conta; o CaDu deixou a escolha com o Claude (feito no #392).

- 31/dez/2026: sobre legendas que faltam o CaDu deixou a escolha com o Claude e cadastrou a chave do OpenSubtitles na Vercel (`API_TRADUCTION_KEY`). Feito a busca opcional no player (#392), com cache e limite diário próprio.

## 30/dez/2026 — Área Kids
- Cadu pediu um item **Kids** no menu (colorido, com cara de criança), com filmes e séries infantis separados, e um 4º card colorido na Home. Texto dos cards da Home passa a ficar centralizado. Detalhe em `docs/REGRAS_DE_NEGOCIO.md` (Área Kids).

## 31/dez/2026 — Esportes do dia
- Cadu pediu uma tela **Esportes** (item do menu lateral) com todos os esportes ao vivo de hoje, cada jogo com o fundo do SEU esporte (viu campo de futebol atrás de hóquei/NBA em outro app), botão de ir ao canal antes de começar e lembrete. Feito na v1 com a programação dos canais da própria lista (#367).
- Campo com escalação, fotos e posições (futebol) precisa de fonte externa de dados: #368, aguardando o Cadu escolher (cadastro/chave, possível custo). Opções pesquisadas: API-Football (grátis 100/dia, pago a partir de US$ 16/mês), TheSportsDB (grátis muito limitado), football-data.org (grátis, sem escalação).

## 31/dez/2026 — Senha, Adultos, setas e menus (#375 a #379)
- Cadu pediu: senha de Adultos em modal; Adultos em subcategorias (carregava muita coisa); seta ⤷ para subcategorias; menu sumia com DevTools aberto (janela baixa); letra menor nos menus de Filmes/Séries. Detalhe em `docs/REGRAS_DE_NEGOCIO.md`.
- Decisão do Claude (avisada): faixas por letra porque a lista tem um grupo adulto só; mãe continua ▼/▲; TV ao Vivo adulto fica para depois.
- 30/dez/2026: Cadu quer saber, antes de clicar, quais canais deixam assistir programas de dias atrás (Globo 7 dias, SBT não). Feito: selo na linha, frase na Programação e etiqueta por programa (#393, #394). Não conferi com a lista real do provedor dele se `tv_archive_duration` vem preenchido.

## 31/dez/2026 — Resumo do título na listagem (#399)
- Pedido (imagem 14): em Filmes/Séries, ao destacar um título abrir logo abaixo dele um bloco com informações resumidas (não numa barra no topo). Leitura do Claude: 1º clique/foco abre o resumo; 2º clique/OK ou "Ver mais informações" abre a página completa. Regra em `docs/REGRAS_DE_NEGOCIO.md` (seção 11).

## 01/jan/2027 — Cadastro com WhatsApp e conteúdo grátis (issues #359 e novas)
- Pedido do CaDu: além de ele incluir usuários, o **próprio usuário se cadastra**; **WhatsApp obrigatório** porque vira a chave e o login. Quem está **sem plano** (nunca teve ou venceu) navega vendo **só o conteúdo grátis que pode ser exibido em sistemas** (filmes, séries e canais livres), e **não vê nada da lista que ele importa**.
- Decisão anterior mantida (30/dez): plano vencido vira o mesmo tipo "sem plano" e consegue renovar.
- O bloqueio vale no servidor e nas regras do banco (`planoAte`), não só na tela. Ver `docs/REGRAS_DE_NEGOCIO.md` seção 1A.
- Conteúdo grátis: só com licença comprovada (`docs/FONTES-GRATIS.md`). Hoje 4 filmes Blender (CC BY); séries e canais ainda sem fonte comprovada.
- **Não feito de propósito:** o gerenciador para liberar a lista importada a outros usuários (a lista tem canais pagos e streaming sem licença aparente). Alternativas oferecidas ao CaDu: cada usuário traz a própria lista, ou um catálogo com licença comprovada.
- Pendente de decisão: confirmar que o WhatsApp é do dono (código por WhatsApp/SMS/e-mail).
- Outras partes da mesma mensagem (painel do administrador com valores, usuários e relatórios de CI; velocidade das telas; testes de performance) estão em outras tarefas.
## 01/jan/2027 — Painel do administrador com saúde e desempenho
- Pedido do CaDu: ver no painel o CI, usuários ativos e a performance; testes de performance melhores; relatório que destaca quando a performance está ruim ou piorou, inclusive com mais usuários. "Não pode demorar para carregar tela."
- Feito: aba **Saúde do sistema**, medição de tempo/peso/carga/estresse no CI, alerta de piora, "Entraram nas últimas 24 h". Detalhe em `docs/REGRAS_DE_NEGOCIO.md` ("Desempenho do sistema") e `docs/TESTES.md`.
- Decisão do Claude (avisada): carga só no servidor local do CI, nunca em produção; CI só reprova por limite fixo ou erro (piora relativa só alerta, para a oscilação da máquina do CI não travar entregas).
- Em aberto: "valores" (receita/planos) aguardam o CaDu dizer o que quer ver; carga nas rotas `/api` do DEV publicado e Lighthouse ficam nas issues #325-#327.

- 02/jan/2027: CaDu criou o Gmail `iptvcinehome@gmail.com` para enviar os códigos. Cadastro agora confirma o **e-mail** com código (não o número). Falta ele salvar `GMAIL_USUARIO` e `GMAIL_SENHA_APP` na Vercel. Controle de pagamentos/baixa manual: não construído (falta ele decidir o que cada plano entrega).

## 02/jan/2027 — Controle de pagamentos (baixa manual)
- CaDu: o usuário escolhe o plano e paga; ele dá a baixa manualmente e quer o controle de tudo (receita por plano, assinaturas vencendo). No cartão decidiu: o plano cobra pelo uso do app e cada pessoa usa a própria lista; a lista importada dele fica só na conta de administrador.
- Feito: aba Pagamentos no painel (regras em `docs/REGRAS_DE_NEGOCIO.md`, "Pagamentos e baixa manual"). Decisão do Claude (avisada): sem tabela de preços fixa; o administrador digita o valor recebido em cada baixa, porque os preços ainda não foram definidos.

- 02/jan/2027 (decisão do CaDu, cartão): o plano pago cobra pelo **uso do app**; cada usuário com plano cadastra a **própria lista**; a lista importada pelo administrador fica **só na conta dele** (banco e servidor recusam qualquer outra conta, mesmo com plano ativo). O botão "Publicar para todos" virou "Guardar na nuvem" (só o admin recupera). Substitui a regra antiga "só o admin vê a configuração da lista" (#359).
- 02/jan/2027 (CaDu): testes de que X telas não dão acesso a X+1; datas-limite do plano (1 dia antes e no dia funcionam, 1 dia depois não, com linha colorida no topo: "atualize seu plano" para quem já teve plano, "escolha seu plano" para quem nunca teve; "aqui" leva à tela de planos). Nos 2 casos a navegação fica livre, só com conteúdo grátis. Entendido: "no dia" = até 23:59 de Brasília. Issue #472.
