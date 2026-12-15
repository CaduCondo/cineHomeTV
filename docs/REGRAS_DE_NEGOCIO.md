# Regras de negócio

Fonte da verdade do que o sistema deve fazer, em linguagem simples. Mudou uma regra? Atualiza aqui no mesmo Pull Request e ajusta os cenários BDD.

## 1. Usuários

- O acesso é por **usuário e senha numéricos**. O usuário é **chave única** (não existem dois iguais).
- **Criação automática:** usuário de **6 números** aleatórios e senha de **6 números** aleatórios. Se o usuário sorteado já existir, sorteia outro.
- **Criação manual:** o administrador digita o usuário, que deve ter **11 números** (o telefone da pessoa, com DDD). A senha é sempre gerada automaticamente (6 números).
- O administrador é o usuário `010101`, plano **Grátis**, **sem limite de dispositivos**. A senha dele **nunca** fica no código nem no repositório.
- Só o administrador vê o botão **Criar usuário** na home.

## 2. Planos (tempo de acesso)

| Plano | Duração | Quem pode escolher |
|---|---|---|
| Grátis | para sempre | só o administrador |
| Degustação | 2 horas | só o administrador (1 tela, sem escolher telas) |
| Mensal | 1 mês | todos |
| Trimestral | 3 meses | todos |
| Semestral | 6 meses | todos |
| Anual | 1 ano | todos |
| 2 Anos | 2 anos | todos |

## 3. Telas (dispositivos online ao mesmo tempo)

- Cada plano vem com **1 a 5 telas**: é quantos aparelhos podem estar **online ao mesmo tempo**. Degustação é sempre 1 tela.
- Um aparelho está **online** enquanto o app avisa o sistema que está aberto (a cada ~30 segundos). Sem aviso por ~2 minutos, o aparelho sai de online.
- Se o usuário tentar abrir o app com o limite de telas cheio, o app **não entra** e mostra: "Seu plano permite N tela(s) ao mesmo tempo e já estão em uso." O administrador pode liberar mais telas.
- O sistema identifica o aparelho por um **código do aparelho** gerado na instalação (não é possível ler o MAC em navegador nem em Android atual). Esse código não aparece na tela de login.

## 4. Renovação e troca de plano (empilha)

- Quem contrata um plano **enquanto ainda tem outro ativo** não perde o que sobrou: o novo plano **começa quando o atual termina**. Ex.: faltam 2 meses e compra 1 ano → fica com 1 ano e 2 meses.
- Durante o plano atual vale a quantidade de telas **dele**. A quantidade de telas do plano novo só vale quando ele começa.
- O Grátis e a Degustação não entram nessa conta (só o administrador os escolhe).

## 5. Login e mensagens

- Usuário ou senha errados: **sempre a mesma mensagem**: "Usuário ou senha incorretos." Nunca dizer qual dos dois errou.
- Muitas tentativas erradas: bloqueio temporário com a mensagem "Muitas tentativas. Tente novamente em alguns minutos." (também igual para usuário que não existe).
- Plano vencido: "Seu plano venceu. Escolha um plano para continuar."
- Sem internet / servidor fora: "Não consegui conectar. Verifique a internet e tente de novo."
- Login de verdade pelo **Firebase** (issues #17 e #19): o usuário numérico vira o e-mail interno `usuario@cinehometv.app`. Conta sem cadastro no banco, conta desativada, usuário inexistente ou senha errada dão **a mesma** mensagem. O bloqueio do aparelho (5 erros) vale antes de chamar o Firebase; se o próprio Firebase bloquear, aparece a mesma mensagem de bloqueio.
- O **papel** (administrador ou cliente) e o **plano** vêm do banco no login, nunca da tela. Plano vencido não deixa entrar.
- **Criar usuário** e **contratar plano** só pelo servidor: a tela de criar usuário chama a função `/api/criar-usuario` com o token de login, e o servidor confere de novo se é administrador.
- **Contas de exemplo** (modo de teste) só existem no computador local (`localhost`), ligadas por `?modoLogin=teste`. No site publicado esse pedido é ignorado.
- Ainda **pendente no login de verdade**: limite de telas ao mesmo tempo (o servidor precisa registrar o aparelho, issue #20) e envio do código de "Esqueci minha senha" (issue #21).

## 6. Esqueci minha senha

- Se o usuário cadastrou um **e-mail**, recebe um **código de 6 números** (vale 10 minutos, uso único, 5 tentativas). Com o código ele define uma senha nova.
- A resposta na tela é **a mesma** exista ou não o usuário: "Se houver um cadastro, enviamos um código para o e-mail dele."
- Quem não tem e-mail pede ao administrador, que gera uma senha nova.

## 7. Perfis

- Perfis servem para **separar o que é salvo**: favoritos de TV ao Vivo, de Filmes e de Séries (e o "continuar assistindo"). Ficam guardados no banco, ligados ao usuário e ao perfil, e valem em qualquer aparelho.

## 8. Home

- Três funções em destaque: **TV ao Vivo, Filmes, Séries**.
- **Últimos adicionados:** carrossel de 10 a 20 títulos (filmes e séries misturados); etiqueta "Filme" ou "Série" no canto superior esquerdo da capa e a **nota "X,XX"** no canto superior direito.
- **Jogos do dia:** cada jogo leva ao canal que transmite. Antes do início, mostra "O jogo começa às HH:MM"; depois do início, abre o canal direto.
- **Perfil:** Trocar perfil, Configurações, Ajustes e Plano.
- **Plano:** à esquerda o plano atual; à direita os planos disponíveis (sem Grátis e Degustação, que só o administrador vê).
- Nunca usar barra de rolagem lateral: onde houver lista que não cabe, usa **carrossel**.

## 9. Pagamento (futuro)

- O usuário escolhe plano e telas, o sistema gera um **Pix**, confirma o pagamento sozinho e libera o plano. O administrador é avisado de cada geração e confirmação.

## 10. Player

- **Filme, episódio e canal ao vivo** tocam na própria tela do app. Canais ao vivo usam HLS (`.m3u8`).
- **Erros sempre com mensagem clara e o que fazer:** formato que o aparelho não toca (ex.: `.mkv`, `.avi`), falha de conexão, arquivo com problema e **canal fora do ar**. Toda mensagem de erro vem com o botão **Tentar de novo**.
- **Retomar:** filme e episódio voltam de onde pararam, só se já passou de 2 segundos e não está nos últimos 10 segundos. O botão vira **Continuar**.
- **Ao vivo:** as setas ↑ ↓ trocam de canal dentro da mesma categoria, dando a volta nas pontas.
- No player: ← → pulam 10 s, espaço/Enter pausa, Esc/Voltar sai. O cabeçalho some depois de 3 s e volta ao mexer no mouse ou apertar uma tecla.

## 11. Listagens (Filmes e Séries; a TV ao Vivo tem tela própria, seção 16) — pronto

- Título em maiúsculas no topo esquerdo (**FILMES**, **SÉRIES**, **TV AO VIVO**) e, no topo direito, o combo **Ordenar**: De A até Z, De Z até A, Data de lançamento (mais novo primeiro; sem data por último), Melhor nota, Adicionados recentemente. Vale para todas as listas.
- **Uma barra de rolagem só:** o menu da esquerda e os títulos da direita rolam juntos; quando uma coluna termina, a outra continua.
- **Buscar:** só filtra a partir da **3ª letra** e procura em **qualquer parte do nome**, sem ligar para acento ou maiúscula ("amo" acha "Amor te amo", "amorzinho", "eu falei amor").
- **Menu, nesta ordem, cada botão com a contagem "(N)":** Continuar assistindo · Favoritos · Adicionados recentemente (os últimos 100) · Todos · ano atual (até 100) · ano anterior (até 100) · gêneros em ordem alfabética · streamings em ordem alfabética (AMC+, Apple TV+, Disney+, Netflix...). Botão sem título dentro não aparece.
- Um título com mais de um gênero aparece em todos (depende da base de catálogo, issue #7; a lista do provedor traz uma categoria só).
- **Teclado na tela (issue #64):** na TV, o foco no campo **Buscar** abre um teclado com letras em ordem alfabética (a–z e ç), **123** (números e símbolos), **áã** (acentos), **⇧ Aa** (maiúsculas), Espaço, Apagar, Limpar, **‹ Voltar** (fecha e o texto fica; Esc faz o mesmo) e **Avançar ›** (vai para os resultados). ↓ no campo leva à tecla "a". No celular e no tablet vale o teclado do próprio aparelho.
- **Continuar assistindo** mostra do **mais recente para o mais antigo** (não em A–Z), até a pessoa escolher outra ordem no combo.

### Minha lista, categorias e filtros de Filmes e Séries (issue #110) — pronto
- **Filmes e séries não têm "Favorito":** o detalhe tem **Add lista**, que vira **Tirar lista** quando o título já está na lista. Favoritos continuam só nos canais da TV ao Vivo. A Minha lista é do perfil e usa o mesmo lugar dos favoritos antigos (quem já tinha favoritado não perde nada).
- **Menu, nesta ordem, com "(N)":** Todos · Minha lista (o último adicionado primeiro) · Últimos Incluídos (os 100 mais novos) · Top Semanal · Top Mensal · Nos Cinemas (**só filmes**) · Oscar 2026 (séries: **Emmy Awards**) · **gêneros A–Z** (Ação, Aventura, Comédia, Drama, Ficção científica...). Gênero sem título não aparece; um título com dois gêneros aparece nos dois.
- Saíram do menu: **Continuar assistindo** (fica na home), os **anos** (viraram o filtro Ano) e os **streamings** (viraram o filtro Streaming). A categoria antiga guardada no aparelho é convertida (Favoritos → Minha lista).
- **Filtros em Todos:** combos **Ano, País, Streaming, Gênero, Nota**. Cada escolha restringe mais a lista; cada combo só oferece o que ainda tem título com os outros filtros, com a contagem. Nota = "X,XX ou mais". **Limpar filtros** volta tudo.
- **Dados que a lista do provedor não traz:** País, Top Semanal, Top Mensal, Nos Cinemas e Oscar/Emmy. Nada é inventado: o combo País fica desligado ("Sem dados") e essas categorias mostram (0) com o aviso do motivo, até ligarmos uma fonte de fora (catálogo de filmes e séries, ex.: TMDB).

### TV ao Vivo: prévia e Canais vistos recentemente (issue #61) — pronto
- Continua valendo na TV ao Vivo em colunas (seção 16): a prévia toca **sem som** quando o foco **para** num canal (0,7 s), OK abre a tela cheia, canal fora do ar avisa dentro da janelinha e **Canais vistos recentemente** guarda no máximo 20 canais, do mais recente para o mais antigo.

### Categorias limpas e Canais Adulto (issue #116) — pronto
Pedido do Cadu (13/dez/2026): a lista real traz "muita sujeira, muita categoria". A lista do provedor fica guardada **como veio**; a limpeza é só na forma de mostrar (regras em `app/js/categorias.js`).
- **Nome limpo:** sem enfeites (⭐, =====), sem bandeira do país no começo ("|BR|", "[BR]", "BR:") e sem o tipo ("Filmes - ").
- **Escondidas:** categorias que não são conteúdo — Área do cliente, avisos, informações, suporte, teste, renovação, pagamento, vencimento, contato, WhatsApp, revenda — e as que são só separador. Os canais/títulos que só estavam nelas também somem.
- **Repetidas:** o mesmo nome limpo vira uma categoria só ("Esportes" e "⭐ Esportes ⭐").
- **Mesmo começo:** "GLOBOS | CAPITAIS" + "GLOBOS | SUDESTE" viram **GLOBOS** com as subcategorias CAPITAIS e SUDESTE (separadores "|", ":" e " - "). Só agrupa quando o começo é usado por 2 ou mais. Na TV ao Vivo as subcategorias aparecem recuadas embaixo da mãe quando ela (ou uma filha) está escolhida; a busca de categoria acha todas.
- **Adulto:** categoria com XXX, adulto, +18, pornô (e alguns nomes conhecidos) vai para **Canais Adulto** (TV ao Vivo) ou **Adulto** (Filmes e Séries), sempre por último no menu. As subcategorias são o nome original sem o "XXX" ("XXX | BRAZZERS" → BRAZZERS; só "XXX" → Outros). Conteúdo adulto **não aparece** em Todos, Últimos incluídos/Adicionados recentemente, busca de Filmes/Séries, filtros, contagens e recentes da Home, nem no Canal +/− do player (a não ser que o canal atual já seja adulto). Desde a #118 o nome é **Adultos** e a categoria pede a Senha de Bloqueio (ver abaixo).
- **Gêneros de Filmes/Séries:** inglês e português viram o mesmo (Action = Ação, Thriller = Suspense, Horror = Terror); "Sci-Fi & Fantasy" vira Ficção científica + Fantasia. Categoria que não é gênero (Lançamentos, 4K, HD, Legendados, Dublados, Cinema, ano, Em alta, Top, Coleção) sai do menu; os títulos continuam em Todos. Nome desconhecido todo em maiúscula fica só com a primeira maiúscula ("NACIONAIS" → Nacionais).
- **Ajuste do administrador:** Contas › **Categorias da lista** mostra cada categoria do provedor (TV ao Vivo, Filmes, Séries) com o que o app faz e quantos itens tem; o admin troca para Automático, Mostrar, Esconder ou Adulto. O ajuste vale na hora, fica guardado **neste aparelho** e é pelo **nome** da categoria (o id muda a cada importação).

### Menus em árvore e Senha de Bloqueio (issue #118) — pronto
Pedido do Cadu (14/dez/2026). Regras em `app/js/regras-catalogo.js` (Filmes/Séries), `app/js/listagem.js` (TV ao Vivo, `montarMenuAoVivo`) e `app/js/bloqueio.js` (senha).
- **Nome:** a categoria adulta passa a se chamar **Adultos** na TV ao Vivo, em Filmes e em Séries (antes "Canais Adulto"/"Adulto").
- **Menu em árvore:** as subcategorias aparecem recuadas embaixo da mãe só quando ela (ou uma filha) está escolhida; ▸ fechada, ▾ aberta.
- **Filmes/Séries:** Continuar assistindo (histórico do perfil, mais recente primeiro; séries: 10 últimos, filmes: 20) · **Minha Lista de Filmes** / **Minha Lista de Séries** · Adicionados recentemente (100 últimos) · Todos (filtros Ano de lançamento, Gênero, Nota, País, Plataforma de streaming) · **Gênero** › Ação, Animação | Infantil, Aventura, Clássicos, Comédia, Documentários, Drama/Romance, Fantasia, Faroeste, Ficção, Guerra, Nacional, Terror/Suspense, Religiosos (sempre, com a contagem, mesmo 0) e **Outros** › as categorias do provedor que não são gênero nem streaming (Marvel, DC Comics, Legendados, KIDS Desenhos, Novelas...) · **Adultos** › subcategorias com o **nome do provedor** ("Club Do Desejo - Adultos"; o "Filmes I " da frente sai). Lançamentos, 4K, anos e "Top" não entram no menu (os títulos ficam em Todos). Top Semanal/Mensal, Nos Cinemas e Oscar/Emmy saíram (não estão na árvore do Cadu).
- **TV ao Vivo:** Assistidos recentemente · Favoritos · Conteúdos em Alta · Eventos do Dia · Indicações da Semana (estes 3 a lista do provedor não informa: aparecem com "–" e um aviso) · **Todos** › categorias com ⚡/⚽ ou sem símbolo · **24 Horas** › ⏰ · **Plataforma de streaming** › HBO, Telecine, Disney+, Prime Video... (mesmo com ⚡/⚽/⏰ na frente) · **Outros Países** › ▶ ou nome de país · categorias com outro símbolo (✨ BBB, ⛹ NBA) sozinhas · **Adultos** › ⛔ subcategorias. O símbolo do provedor aparece na frente do nome.
- **Nomes reais da lista:** "⏰ 24 Horas - Animes" vira 24 Horas › ⏰ Animes (a mãe com nome de grupo some e as filhas entram direto no grupo; streaming vai para Plataforma de streaming).
- **Canal na lista (15/dez):** 1º clique/OK abre a prévia; clicar de novo no **mesmo** canal abre em tela cheia; outro canal troca a prévia. A linha mostra logo, nome, programa de agora com início–fim e uma barrinha amarela fina do quanto já passou. Segurar favorita (coração na linha).
- **Esportes e nomes repetidos (15/dez):** na TV ao Vivo, "⚽ Canais - X" e "JOGOS DO DIA - …" entram no grupo **Esportes**, que fica em cima de Todos; "⚡ Canais - X", "▶ Canais - X" e "⏰ 24 Horas - X" perdem o trecho repetido (ficam "⚡ X", "▶ X", "⏰ X" dentro do grupo certo). Categoria com ⛔ na frente é Adultos. **Canal Adulto nunca entra em Assistidos recentemente** (nem é gravado ao assistir, nem aparece se já estava no histórico).
- **Capa de filme/série:** segurar põe/tira da Minha lista; coração no canto oposto ao da nota.
- **Senha de Bloqueio:** 4 números, padrão **0000**. Categoria bloqueada mostra o cadeado no menu e, ao abrir, a tela de senha no lugar dos títulos/canais. Senha certa libera o tipo (TV, Filmes ou Séries) por **30 minutos** nesta aba. Senha errada: "Senha incorreta"; 5 erros seguidos = espera de 30 s. Enquanto não digitar a senha, o conteúdo bloqueado também some de Favoritos, Minha Lista e Assistidos/Continuar assistindo.
- **Padrão:** Adultos bloqueada em TV ao Vivo, Filmes e Séries. Bloquear a mãe bloqueia as filhas.
- **Configurações › Senha de Bloqueio:** pede a senha atual para entrar; **Trocar senha** (nova + repetir); fichas das categorias de TV ao Vivo, Filmes e Séries para bloquear/liberar (Todos, Gênero, Favoritos e listas da pessoa não podem ser bloqueados).
- **Onde fica:** no aparelho (vale para todos os perfis daquela TV/celular). A senha não é guardada escrita, só um resumo (hash). É controle dos pais da casa, não proteção contra quem mexe no navegador.

## 12. Home — pronto

- Sem botão **Criar usuário** (fica em Perfil, só administrador).
- Carrosséis **Últimos filmes adicionados** e **Últimas séries adicionadas** (até 20 títulos): o título é um link para a lista com **Adicionados recentemente** selecionado.

## 13. Detalhe do filme/série — a fazer (issue #47)

- A tela é **a mesma para filme e série**; a série tem **um bloco a mais** (temporadas e episódios) que não muda com as regras abaixo.
- Sem pôster no topo esquerdo (a imagem vira fundo transparente; textos nunca transparentes). **Janela de player** no topo direito que começa sozinha (do começo ou de onde parou); tocar nela abre a **tela cheia**; faixa de progresso embaixo.
- Botões abaixo do título são **filtros**: gênero → lista do gênero; data **DD-MM-AAAA** → lista do ano; nota **⭐ X,XX** → títulos com o mesmo primeiro dígito da nota.
- **Assistir** (nunca começou) · **Voltar a assistir** (começou: abre dica com "Voltar a assistir" e "Começar novamente") · **Assistir novamente** (terminou). O progresso só é gravado em **tela cheia**.
- **Favorito** vira **Desfavoritar** com coração vermelho. Sem Relacionadas e sem Ouvir.

### Assistir trailer (issue #65) — pronto
- O botão **Assistir trailer** aparece no detalhe **só** quando a lista traz o trailer (código ou link do YouTube no campo `youtube_trailer`). Sem trailer, sem botão.
- OK abre o trailer em **tela cheia** (player do YouTube sem cookies); Voltar/Esc retorna ao detalhe.
- Só um código de YouTube válido é aceito (nada estranho entra no endereço); se vier inválido, aparece um aviso em vez de tela preta.

## 14. Player em tela cheia — a fazer (issue #48)

- Seta ↓ mostra a barra de tempo (atual e total), título e opções; ao avançar mostra **prévia da cena**. Configurações: áudio, legenda (ligar/desligar, idioma, tempo, tamanho Normal/Grande/Pequeno, estilo).

### Próximo episódio (issue #62) — pronto
- No player de **série**, a barra de cima tem **Próximo episódio ›**: abre o episódio seguinte; no último da temporada, o primeiro da temporada seguinte (temporadas em ordem numérica: 2 antes de 10).
- Quando faltam **30 s** (padrão; vai poder mudar em Ajustes, #54) aparece a contagem **"Próximo episódio em N s"** com **Assistir agora** (já em foco: OK assiste) e **Cancelar**. Chegando a zero, o próximo começa sozinho. Em episódio muito curto a contagem dura no máximo **1/3** do episódio.
- **Cancelar:** o episódio atual termina e o player fica nele.
- **Último episódio da série** e **filme**: sem botão e sem contagem.

### Episódios e Recarregar no player (issue #63) — pronto
- **☰ Episódios** (só série): abre por cima do vídeo a lista da temporada, com o episódio atual destacado "(assistindo)" e botões das outras temporadas. Escolher outro episódio começa ele **sem voltar para o detalhe**. Esc/Voltar fecha a lista.
- **↻ Recarregar** (filme, série e canal): reabre o vídeo quando trava. Filme/episódio voltam **do mesmo ponto**; canal ao vivo reabre **no ao vivo**.
- No celular a barra de cima quebra em duas linhas em vez de passar da largura.

## 15. Avaliação no fim do filme — a fazer (issue #49)

- No fim aparece uma telinha pequena: **"Qual sua nota?"** com 10 estrelas (setas, mouse ou toque; cada estrela sobe e fica amarela). A nota entra na conta da nota do título.

## 16. TV ao Vivo em colunas — pronto (issues #98, #99, #100, #101, #102; pedido do Cadu em 09/dez/2026)

**Tela (entrando pela home):** barra de ícones no topo, da esquerda para a direita, **Voltar, Início, Ordenar, Configurações, Sair**, com o título e o **relógio**. Embaixo, três colunas: **Categorias | Canais | Prévia + Programação**.
- **Busca em cada coluna**, a partir da 1ª letra, sem ligar para acento ou maiúscula: a de categorias procura **só nomes de categoria**; a de canais procura **só dentro da categoria escolhida**.
- **Categorias**, nesta ordem: Canais vistos recentemente · Favoritos · Adicionados recentemente · Todos · categorias da lista (gêneros A–Z e streamings A–Z), cada uma com a contagem.
- **Linha do canal:** símbolo, nome e, embaixo, o **programa que está passando agora**; coração quando é favorito; etiqueta da melhor qualidade quando o canal tem várias.
- **Ordenar** (ícone do topo): Ordem da lista (padrão, a numeração do provedor), De A até Z, De Z até A, Adicionados recentemente. Fica lembrado.
- **Favoritar segurando:** segurar **OK** no controle (ou o dedo / o botão do mouse) por **0,7 s** põe o **coração** e o canal entra em **Favoritos**; segurar de novo tira. Toque rápido continua abrindo o canal.
- Celular: as categorias ficam recolhidas num botão; a prévia e a programação aparecem acima dos canais depois de escolher um. Tablet: categorias e canais lado a lado, prévia e programação embaixo.

**Programação do canal (o "EPG"):** horário, nome e breve resumo, começando pelo programa de agora (os que já passaram ficam para cima).
- Programa **que já passou**: abre a **gravação** daquele programa (quando o canal ou o programa tem gravação no provedor). Canal sem gravação avisa "Este canal não guarda os programas que já passaram".
- Programa **de agora**: assiste ao vivo.
- Programa **que vai começar**: marca um **lembrete** (escolher de novo tira). Na hora, em qualquer tela do app, aparece o aviso **"Chegou a hora!"** com **Assistir** (abre o canal) e **Fechar**. Lembrete com mais de 6 h é descartado.
- A programação vem do provedor (Xtream). Lista M3U ou canal sem programação: "Este canal não tem programação na lista". Falha de rede: "Não consegui baixar a programação" com **Tentar de novo** (nunca fica vazio em silêncio).

**Dentro do canal (player ao vivo):**
- **Voltar** abre as mesmas colunas **por cima do vídeo**, já na categoria e no canal em que a pessoa estava. **OK num canal** troca o canal (o vídeo continua atrás) e abre a coluna da **Programação** dele; OK no canal que já está tocando volta à tela cheia. Voltar de novo sai do player.
- **OK ou ↓** mostram, embaixo, as **informações do canal** (símbolo, nome, resolução, programa de agora à esquerda, o próximo à direita e a barra de progresso) e a barra de ícones: **Programação** (abre a coluna da programação à esquerda), **Favorito** (tecla amarela do controle), **Filmes** (vermelha), **Séries** (verde), **Buscar** (azul; abre as colunas com a busca de canais), **Faixa de legenda**, **Faixa de áudio** e, no canal com várias qualidades, **Qualidade**. OK no canal ao vivo não pausa mais.
- **← →** (ou Canal + / Canal − do controle) trocam de canal dentro da categoria. ↑ vai para a barra de cima (Voltar, Recarregar).

**Canais repetidos (SD, HD, FHD, 4K):** canais com o mesmo nome e só a qualidade diferente (SD, HD, FHD/Full HD, 4K/UHD e 480/720/1080/2160) aparecem **uma vez só**, sem a qualidade no nome, em todas as categorias onde alguma versão aparecia. Favoritos e "vistos" antigos de uma versão continuam valendo para o canal.
- **Qualidade automática:** o canal começa na **melhor qualidade que a internet aguenta** (o player mede a velocidade e o aparelho lembra). Se a versão não abre, ou se o vídeo **trava 3 vezes em 30 s**, desce sozinho para a próxima e avisa "Qualidade ajustada para…".
- **Qualidade na mão:** botão **Qualidade** da barra: Automática, 4K, FHD, HD, SD.
- Nada disso é fixo no código: o agrupamento é feito na hora, sobre a lista de cada usuário.

**Lista vencida no provedor:** quando a assinatura do provedor vence, ele não dá erro: manda um vídeo de aviso em inglês ("Your service has expired!") no lugar do canal e o filme/série não abre ("formato que o aparelho não toca"). Se a data de validade que o provedor informou na importação já passou, o player mostra **"A assinatura da sua lista venceu em DD/MM/AAAA. Fale com o seu provedor para renovar; se já renovou, importe a lista de novo."** Sem data: não adivinha.
- Linha do canal: barra fina de **progresso do programa** e, sem programação, "Nenhum programa encontrado".

**Qualidade da imagem e travamentos (#102):** o servidor local repassa cada pedaço do vídeo **enquanto baixa** (antes esperava o pedaço inteiro) e reaproveita a conexão; o player tenta mais vezes cada pedaço, guarda mais vídeo à frente e **se recupera sozinho** (até 2 vezes seguidas) de erro passageiro de rede ou de vídeo antes de mostrar a mensagem. Canal que nem abre continua avisando logo "fora do ar".

## 17. Configurações (todos os usuários) — pronto em parte (issue #61)

Perfil → **Configurações** abre os botões abaixo e **Senha de Bloqueio** (issue #118, regras na seção 11):
- **Linguagem do sistema** (Português, Inglês, Espanhol): a fazer (#59).
- **Mensagens** (Recebidas e Enviadas; resposta do administrador abaixo da mensagem original; avisos do administrador para todos): a fazer (#58).
- **Versão do sistema:** mostra a versão instalada; **Verificar versão**; se houver mais nova, aparece **Atualizar**; caixinha **Atualizar automaticamente** (o app confere de tempos em tempos e atualiza sozinho). A versão fica em `app/version.json`, `package.json` e `app/js/app.js` (um teste confere que são iguais).
- **Minhas informações:** usuário, tipo, plano atual, telas, **data de ativação** (início do primeiro plano), **data de expiração** (fim do último plano; Grátis = sem vencimento) e próximos planos.
- **Planos:** a tela de planos (seção 3 e 4).

## 18. Pagamentos com baixa manual — a fazer (issue #60, bloqueada)

- Cada **Pix** gerado é um **pedido** (usuário, plano, telas, valor, código, data) com estado: aguardando pagamento → pago. O Pix sai com o nome do usuário e o plano.
- O usuário vê "aguardando confirmação do pagamento". O administrador vê um **relatório** com os pedidos e confere no banco; ao marcar **Confirmar pagamento**, só **aquele pedido** soma tempo à expiração (pagou 1 mês de dois pedidos: ganha 1 mês). As telas do plano novo valem quando ele começa.
- Se o banco puder avisar sozinho, a confirmação passa a ser automática.

## 19. Lista publicada pelo administrador para todos (issue #97)
Decisão do Cadu (09/dez/2026): a lista distribuída é de **conteúdo próprio ou licenciado**.
- Só o administrador importa e atualiza a lista (no aparelho dele) e aperta **Publicar para todos** no painel (`/admin/` > Minha lista).
- O catálogo vai para o banco em pedaços de até ~700 KB (`catalogo/p-<versão>-<n>`) e só depois o `catalogo/atual` passa a apontar para a versão nova; os pedaços antigos são apagados. Quem baixar no meio pega a versão antiga inteira, nunca metade.
- Cliente: ao entrar, baixa a lista publicada se a versão mudou (ou se o aparelho não tem lista); depois confere a cada 6 horas e, se mudou, recarrega a tela. Sem lista publicada: catálogo de demonstração.
- Falhou o download ao entrar: a mensagem aparece na tela e o cliente segue com a lista que já tinha (ou a demonstração).
- Para o vídeo tocar direto do provedor (sem proxy), o endereço/usuário da lista fica legível para quem está logado, como em qualquer player. Por isso só se publica lista própria ou licenciada.
- A lista nunca vai para o repositório.

## 20. Preços (rascunho, aguardando confirmação do Cadu — issue #60)
Preço por plano e número de telas. Mensal e a 1 tela dos demais planos foram dados pelo Cadu; o resto foi calculado pela mesma lógica (preço de 1 tela × telas − desconto por tela extra, desconto multiplicado pelos meses do plano, arredondado para terminar em ,90).

| Plano | 1 tela | 2 telas | 3 telas | 4 telas | 5 telas |
|---|---|---|---|---|---|
| Mensal | R$ 19,90 | R$ 33,90 | R$ 49,90 | R$ 65,90 | R$ 81,90 |
| Trimestral | R$ 51,90 | R$ 85,90 | R$ 125,90 | R$ 165,90 | R$ 205,90 |
| Semestral | R$ 89,90 | R$ 143,90 | R$ 209,90 | R$ 275,90 | R$ 341,90 |
| Anual | R$ 159,90 | R$ 247,90 | R$ 359,90 | R$ 471,90 | R$ 583,90 |
| 2 Anos | R$ 271,90 | R$ 399,90 | R$ 575,90 | R$ 751,90 | R$ 927,90 |

- Desconto por telas no Mensal: R$ 0, 6, 10, 14 e 18. O plano de 3 anos foi retirado (decisão do Cadu, 29/nov).
- Pix: o nome no Pix vem do cadastro (campo opcional do usuário; se vazio, usa o nome do administrador). A chave Pix e a cidade ficam na configuração do sistema (banco), não no código.

## 21. Painel do administrador (issue #95)
Endereço próprio: **/admin/** (leva para `app/admin.html`). Também abre pelo botão **Painel do administrador** em Contas.
- **Quem entra:** só administrador. Cliente é mandado embora sem ver nada; mesmo que force, o servidor (`/api/admin`) recusa.
- **Situação do usuário** (ordem de importância): Bloqueado > Administrador > Ativo (tem plano valendo agora) > Vencido.
- **Vence em:** fim do último plano empilhado; o número de dias é arredondado para cima. Grátis e administrador: "Não vence".
- **Bloquear:** pede confirmação na própria tela. Desativa o login no Firebase, derruba as sessões abertas e marca `bloqueado` no banco. Quem está bloqueado e tenta entrar vê **a mesma mensagem** de usuário/senha errados (não revela o bloqueio).
- **Liberar:** volta a permitir o login na hora.
- **Administrador nunca pode ser bloqueado** (nem por ele mesmo), para o dono não se trancar fora do sistema.
- **Relatórios:** usuários, ativos, vencidos, bloqueados, vencem em 7 dias (só ativos), criados neste mês, entraram nos últimos 7 dias (todos, inclusive o administrador) e nunca entraram.
- **Busca:** parte do número do usuário + filtro Todos/Ativos/Vencidos/Bloqueados.
- **Minha lista:** importar/atualizar a lista e **Publicar para todos** (regra 19).

## 22. App instalável (issue #10)
- Um APK serve para celular Android, Android TV e Fire TV/Firestick; o iPhone usa o mesmo projeto (`mobile/`).
- O app abre o site publicado; melhoria no site chega ao app sem reinstalar.
- Dentro do app, canal `http` toca (conteúdo misto liberado só no app) e o provedor não bloqueia por CORS.
- Sem internet: tela "Sem conexão" com "Tentar de novo" (volta sozinho quando a internet volta).
- Passo a passo: `docs/APP-INSTALAVEL.md`.

## 23. Telas ao mesmo tempo (aparelhos conectados) — issue #20
Decisão do Cadu (09/dez/2026).
- Cada plano tem um número de telas. Logar em vários aparelhos é permitido; **o que passa do limite derruba o mais antigo**.
- Exemplo (plano de 1 tela): entrou no aparelho A; entrou no B → **A é derrubado**, B segue. Se A entrar de novo, derruba o B ("faça o login novamente e derrube ele").
- O aparelho novo **sempre entra**; quem cai é o que entrou primeiro. Administrador não tem limite. Plano vencido não entra.
- Ocupa vaga só quem deu sinal nos últimos 2 minutos e não foi derrubado. Sair da conta libera a vaga na hora.
- O aparelho derrubado descobre no próximo batimento (a cada 30 s) e mostra um aviso com o texto exato:
  > Foi detectado que um sangue suga acessou o sistema e por isso fomos obrigados a te deslogar.
  > Faça o login novamente e derrube ele !!!!!
  Botões: **Login** (vai para a tela de entrar) e **Fechar** (fecha o aplicativo; no navegador tenta fechar a aba ou deixa a página em branco).
- Conta bloqueada pelo painel: o batimento falha e o aparelho volta ao login **sem** esse aviso.
- Se o servidor de sessão não responder (ex.: computador local sem as funções da Vercel), o login segue sem o controle de telas.
- Custo: o batimento só grava no Firestore a cada 60 s (cota do plano Spark: 20 mil gravações/dia).

## 24. Teclado na tela (issue #64, ajustado em 09/dez/2026)
- O teclado na tela só abre quando o aparelho é operado por **controle remoto** (TV, Fire TV/Firestick, TV box). No **computador** (navegador ou app instalado) e no celular/tablet vale o teclado do próprio aparelho.
- Como reconhece: o navegador da TV (Fire TV, Android TV, Tizen, webOS, Bravia...) ou, sem mouse e sem toque, é controle remoto. Mouse ou toque = não é TV.

## 25. Perfis (tela "Quem está assistindo?")
- Perfis lado a lado, centralizados; **Novo perfil** é o último, à direita. Embaixo de cada perfil fica um **lápis** que abre a mesma tela de criar, já preenchida: só se muda **nome** e **cor** (e dá para excluir).
- O nome é obrigatório e **não pode repetir** outro perfil da conta (ignora maiúsculas, acentos e espaços nas pontas), tanto ao criar quanto ao editar.
