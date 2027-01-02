# Regras de negócio

Fonte da verdade do que o sistema deve fazer, em linguagem simples. Mudou uma regra? Atualiza aqui no mesmo Pull Request e ajusta os cenários BDD.

## 1. Usuários

- O acesso é por **usuário e senha**. O usuário é **chave única** (não existem dois iguais). Decisão do Cadu (28/dez/2026, issues #308 e #310).
- **Usuário = número de celular, sempre com 13 números:** 55 (Brasil) + DDD (2) + número (9). Exemplo: `5511982069969`. Não existe mais usuário sorteado nem usuário de 6 ou 11 números.
- **Criação:** o administrador digita (ou cola) o celular do cliente. Colado com máscara, `(11) 99999-8888` vira `5511999998888` (o app coloca o 55). A senha é sempre gerada pelo sistema e cumpre a regra abaixo.
- **Senha de login:** de **6 a 10 caracteres**, com pelo menos **1 letra maiúscula**, **1 letra minúscula**, **1 número** e **1 caractere especial** (ex.: `@ # ! ?`). Exemplo: `Abc@123`. Vale ao criar a conta (servidor e tela) e nas senhas novas. Na tela Entrar o formato errado dá a mensagem única "Usuário ou senha incorretos." (nunca diz qual dos dois errou).
- **Senha de Bloqueio** (canais/filmes/séries adultos) é outra coisa: **4 números**, padrão **0000** (ver abaixo).
- O administrador é o usuário `5511982069969` (antes `010101`), plano **Grátis**, **sem limite de dispositivos**. A senha dele **nunca** fica no código nem no repositório. A troca no Firebase (DEV e PROD) é feita por `tools/migrar-usuario-admin.js` (issue #309).
- Só o administrador vê o botão **Criar usuário** na home.
- **Cadastro pelo próprio usuário** (pedido do CaDu, 01/jan/2027; confirmação por e-mail decidida em 02/jan/2027): na tela Entrar, **Criar conta**. **WhatsApp obrigatório** (13 números), porque ele é o usuário/login; senha pela mesma regra; **e-mail obrigatório**. Em 2 passos: 1) preenche os dados e recebe um **código de 6 números no e-mail** (vale 10 min, 5 tentativas, uso único); 2) digita o código e a conta é criada. **Isso confirma o e-mail, não o número do WhatsApp** (confirmar o número exigiria enviar WhatsApp/SMS, serviço pago). O e-mail (uma conta por e-mail) fica confirmado e serve para o Esqueci minha senha. A conta nasce **cliente sem plano**. Papel, plano e acesso nunca vêm do aparelho. Limite de **8 pedidos de código por hora por rede** e 20 s entre pedidos do mesmo WhatsApp. Um WhatsApp ou e-mail que já tem conta é recusado. O envio usa o Gmail da Vercel (`GMAIL_USUARIO` e `GMAIL_SENHA_APP`, ver `lib/email.js`); sem isso o app avisa que não conseguiu enviar o código.

## 1A. Tipos de usuário (issue #359, decisões do CaDu de 30/dez/2026 e 01/jan/2027)

| Tipo | Quem é | Vê a lista importada pelo administrador | Vê o conteúdo grátis | Configura a lista |
|---|---|---|---|---|
| **admin** | o administrador | Sim (só ele) | Não precisa | Sim |
| **com_plano** | cliente com plano ativo | **Não** | Não (vê a própria lista) | **Sim: cadastra, troca e apaga a PRÓPRIA lista** |
| **sem_plano** | cadastrou-se sozinho **ou plano venceu** | **Não, nada** | **Sim: só o grátis e licenciado** | Não |

**Decisão do CaDu (02/jan/2027):** o plano pago cobra pelo **uso do app**; cada pessoa cadastra uma lista que tem direito de usar. A lista importada pelo administrador fica **só na conta dele** (nem plano ativo a lê). Isso substitui a regra antiga "só o admin vê a configuração da lista".

- O usuário sem plano **entra e navega** (login não barra mais por plano vencido) e consegue **renovar/contratar plano** do começo ao fim. Não ocupa tela (sem limite de telas) e não manda batimento ao servidor.
- **O bloqueio vale no servidor e no banco, não só na tela:** o servidor grava em `usuarios/{uid}.planoAte` até quando o plano vale (`lib/acesso.js`, no login, ao criar usuário e em toda mudança de plano); a regra do banco (`firestore.rules`) só libera `catalogo/*` (traz endereço e login do provedor) para o **administrador**, mesmo para quem tem plano ativo; a programação (`/api/epg`, que usa a lista do admin no servidor) também é só dele. `planoAte` passa a valer só como "até quando o plano do app vale" (o aparelho não consegue gravá-lo). **Antes de publicar a regra nova, rodar uma vez em cada ambiente `node tools/sincronizar-acesso.js dev|prod`** (grava `planoAte` nas contas antigas; sem isso quem já tem plano só volta a ver a lista no próximo login).
- No aparelho, quem está sem plano tem o catálogo **trocado pelo grátis** (a lista importada não fica guardada); se o plano vencer com o app aberto, a troca acontece na próxima tela.
- **Lista própria (com plano):** fica só no aparelho de quem a cadastrou (marca `listaDe`). Ao entrar, se o aparelho tem lista de OUTRA conta (ou a do administrador de antes desta regra), ela é apagada na hora (com endereço e senha do provedor) e entra a demonstração (com plano) ou o grátis (sem plano). Sem plano não configura lista.
- **Fora do escopo:** o *gerenciador* que libera a lista do administrador a outros usuários **não existe e não será construído** (canais pagos/streaming sem licença aparente; ver `docs/USUARIOS-E-PROVEDOR.md`).
- **Limite conhecido:** a lista própria fica só no aparelho; a importação e a programação (EPG) pelo servidor com provedor em http num site https ainda não funcionam para ela (pede guardar a lista de cada um no servidor; fica para outra issue).

### Conteúdo grátis do administrador para todos (pedido do CaDu, 02/jan/2027)
- No painel **Conteúdo grátis** o administrador inclui, edita e tira **filmes e canais** que aparecem para **todos** (coleção `gratis/{id}`, lida por qualquer conta logada; gravada **só pelo servidor**, `lib/gratisAdmin.js`, que recusa escrita de qualquer outra conta).
- Cada item exige **licença permitida + link que prova + autor** (mesmo validador do app). **Endereço de provedor de lista** (painel Xtream `get.php`/`player_api`, `/live/usuario/senha/`, usuário/senha no link, `token=`) é **recusado** no servidor e no app. Não existe botão que copie ou publique a lista importada aqui: o catálogo importado (`catalogo/*`) segue só do administrador.
- Aparece para **todos**: sem plano (dentro do catálogo grátis), com lista própria e o administrador. Fica guardado **à parte** no aparelho (`gratisAdmin`), **nunca gravado dentro** da lista importada nem da lista própria, e é juntado só na hora de mostrar (`CL.loadKind` junta; `CL.loadKindPuro` é só a lista, usada para contar e guardar na nuvem). Filmes, **séries** (episódios um por linha, cada um com endereço https) e canais.

### Conteúdo grátis (`app/js/regras-gratis.js`, `docs/FONTES-GRATIS.md`)
- **"Grátis para assistir" não basta.** Só entra o que tem **licença que permite exibir em outros sistemas** (domínio público, Creative Commons, ou transmissão oficial com incorporação autorizada) **e o link que prova** a licença. O teste `tests/unit/regras-gratis.test.js` barra fonte sem licença permitida, sem prova ou sem autor.
- Licença e autor aparecem na sinopse (as licenças CC BY exigem o crédito).
- Hoje: 4 filmes abertos da Blender Foundation (CC BY). **Séries e canais ao vivo ainda não têm fonte comprovada** (candidatos e motivos em `docs/FONTES-GRATIS.md`).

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
- Um aparelho está **online** enquanto o app avisa o sistema que está aberto (a cada ~2 minutos). Sem aviso por ~5 minutos, o aparelho sai de online.
- Se o usuário tentar abrir o app com o limite de telas cheio, o app **não entra** e mostra: "Seu plano permite N tela(s) ao mesmo tempo e já estão em uso." O administrador pode liberar mais telas.
- **Ninguém é deslogado por falha nossa (25/dez/2026):** o aparelho só vê o aviso "derrubado" quando OUTRO aparelho tomou a vaga. Se o registro do aparelho não existe (servidor fora do ar no login) ou o aparelho ficou parado além da janela de online (TV em espera), o próximo batimento registra de novo pela mesma regra do login: o limite de telas do plano continua valendo (cai o mais antigo) e administrador não tem limite. Erro passageiro do servidor ou token vencido não manda para o login; só conta bloqueada/removida manda.
- O sistema identifica o aparelho por um **código do aparelho** gerado na instalação (não é possível ler o MAC em navegador nem em Android atual). Esse código não aparece na tela de login.

## 4. Renovação e troca de plano (empilha)

- Quem contrata um plano **enquanto ainda tem outro ativo** não perde o que sobrou: o novo plano **começa quando o atual termina**. Ex.: faltam 2 meses e compra 1 ano → fica com 1 ano e 2 meses.
- Durante o plano atual vale a quantidade de telas **dele**. A quantidade de telas do plano novo só vale quando ele começa.
- O Grátis e a Degustação não entram nessa conta (só o administrador os escolhe).

## 5. Login e mensagens

- **Entrar só quando a pessoa confirma (issue #92):** digitar a senha completa **não** entra sozinho. Entra só com **Enter** (teclado do computador ou OK do controle) ou com a tecla **Entrar** do teclado da tela.
- **Foco e cursor juntos (issue #92):** o campo com a borda acesa é sempre o que recebe os números. Tab/Shift+Tab, as setas do controle e o toque trocam o campo; o Próximo/Enter no Usuário leva o foco para a Senha.
- Usuário ou senha errados: **sempre a mesma mensagem**: "Usuário ou senha incorretos." Nunca dizer qual dos dois errou.
- Muitas tentativas erradas: bloqueio temporário com a mensagem "Muitas tentativas. Tente novamente em alguns minutos." (também igual para usuário que não existe).
- Plano vencido: "Seu plano venceu. Escolha um plano para continuar."
- Sem internet / servidor fora: "Não consegui conectar. Verifique a internet e tente de novo."
- Login de verdade pelo **Firebase** (issues #17 e #19): o usuário numérico vira o e-mail interno `usuario@cinehometv.app`. Conta sem cadastro no banco, conta desativada, usuário inexistente ou senha errada dão **a mesma** mensagem. O bloqueio do aparelho (5 erros) vale antes de chamar o Firebase; se o próprio Firebase bloquear, aparece a mesma mensagem de bloqueio.
- O **papel** (administrador ou cliente) e o **plano** vêm do banco no login, nunca da tela. Plano vencido não deixa entrar.
- **Criar usuário** e **contratar plano** só pelo servidor: a tela de criar usuário chama a função `/api/criar-usuario` com o token de login, e o servidor confere de novo se é administrador.
- **Contas de exemplo** (modo de teste) só existem no computador local (`localhost`), ligadas por `?modoLogin=teste`. No site publicado esse pedido é ignorado.
- Ainda **pendente no login de verdade**: limite de telas ao mesmo tempo (o servidor precisa registrar o aparelho, issue #20) e envio do código de "Esqueci minha senha" (issue #21).

## 6. Esqueci minha senha (issues #439, #440, #441)

- A pessoa digita o **usuário (13 números) ou o e-mail** cadastrado. Se a conta existe e tem e-mail, o sistema envia um **código de 6 números** por e-mail.
- O código **vale 1 minuto**, é de **uso único** e tem **5 tentativas**. Com o código certo a pessoa **já está dentro** e o app oferece **criar uma senha nova** (mesma regra da senha do login) ou **pular e entrar** (a senha antiga continua). Depois segue o caminho do login: confere plano e telas, depois perfis/home (decisão do CaDu, 31/dez/2026).
- O e-mail pode demorar: a tela mostra a contagem do minuto e o botão **Enviar outro código** (liberado 20 segundos depois do envio, ou quando o código vence). Limite de **5 envios por hora** por conta.
- A resposta na tela é **a mesma** exista ou não a conta (ou o e-mail): "Se houver um cadastro com e-mail, enviamos um código." Código errado, vencido ou conta bloqueada: sempre "Código inválido ou vencido".
- **Cadastrar o e-mail:** em **Perfil → Minhas informações → E-mail**. Um e-mail só pode estar em uma conta. Sem e-mail cadastrado não há como receber o código: peça uma senha nova ao administrador.
- No servidor: `lib/recuperarSenha.js` (função `/api/recuperar` (na Vercel ela roda dentro de `api/sessao.js`, porque o plano Hobby só aceita 12 funções)). O código nunca é guardado em texto (só um resumo) e o documento `recuperacoes/{uid}` é só do servidor. O envio é grátis pelo **Gmail** (`GMAIL_USUARIO` + `GMAIL_SENHA_APP`, senha de app de 16 letras; exige verificação em duas etapas; limite de cerca de 500 e-mails por dia) ou, se houver domínio próprio, pelo Resend (`RESEND_API_KEY` e `EMAIL_DE`). Com as duas configuradas, vale o Gmail. No modo de teste (computador, `?modoLogin=teste`) não há e-mail: o código é sempre `123456` e a conta de teste `5511911111111` já tem e-mail.

## 7. Perfis

- Perfis servem para **separar o que é salvo**: favoritos de TV ao Vivo, de Filmes e de Séries (e o "continuar assistindo"). Ficam guardados no banco, ligados ao usuário e ao perfil, e valem em qualquer aparelho.
- **Cor e fotinho do perfil (#247, #248, #249):** ao criar ou editar o perfil escolhe-se uma de **10 cores** e uma de **48 fotinhos** (bichos, comidas e figuras engraçadas), com prévia ao vivo. Na criação já vem uma sugestão diferente a cada perfil. A fotinho é opcional: perfil antigo continua mostrando a inicial do nome. A lista fica em `js/rules.js` (`CORES_DE_PERFIL`, `AVATARES`); no perfil guarda-se só o id.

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

### Resumo do título na listagem (issue #399, pedido do CaDu de 31/dez/2026) — pronto
- Em **Filmes** e **Séries**, **1 clique/toque** numa capa (ou o **foco pelas setas**, depois de uma pausa de 0,4 s, para passar rápido não abrir nada) abre um **resumo logo abaixo da fileira** do título destacado, ocupando a largura da grade. A lista não muda de página.
- **Resumo fino (pedido de 31/dez):** o botão **Ver mais informações** fica no topo, entre o nome e o ×; a sinopse é cortada em 2 linhas e o elenco em 1 (no celular o elenco some), para a fileira de baixo continuar visível.
- O resumo traz: nome, ano, nota **X,XX**, duração, classificação, país, gêneros (dados do TMDB só quando já guardados), marcas de streaming, **sinopse** (do provedor; se faltar, do TMDB guardado) e elenco principal. Sem sinopse, o bloco avisa ("Sem sinopse nesta lista." / "Carregando sinopse…" / erro claro); nunca fica vazio nem some.
- **2º clique/OK no mesmo título** ou o botão **Ver mais informações** abre a página completa. Segurar a capa continua pondo/tirando da **Minha lista**.
- O resumo **fecha** ao trocar de categoria, busca, ordem ou filtro, e pelo botão **×** (44 px no celular). Ao **voltar** da página de um título o foco volta à capa, mas o resumo **não** reabre sozinho.
- Celular/tablet: mesmo comportamento; o bloco usa a largura toda e o botão de ação ocupa a linha inteira.
- Código: regras puras em `app/js/regras-resumo.js` (testes `tests/unit/regras-resumo.test.js`); tela em `app/js/listing.js`.

### Minha lista, categorias e filtros de Filmes e Séries (issue #110) — pronto
- **Filmes e séries não têm "Favorito":** o detalhe tem **Add lista**, que vira **Tirar lista** quando o título já está na lista. Favoritos continuam só nos canais da TV ao Vivo. A Minha lista é do perfil e usa o mesmo lugar dos favoritos antigos (quem já tinha favoritado não perde nada).
- **Menu, nesta ordem, com "(N)":** Todos · Minha lista (o último adicionado primeiro) · Últimos Incluídos (os 100 mais novos) · Top Semanal · Top Mensal · Nos Cinemas (**só filmes**) · Oscar 2026 (séries: **Emmy Awards**) · **gêneros A–Z** (Ação, Aventura, Comédia, Drama, Ficção científica...). Gênero sem título não aparece; um título com dois gêneros aparece nos dois.
- Saíram do menu: **Continuar assistindo** (fica na home), os **anos** (viraram o filtro Ano) e os **streamings** (viraram o filtro Streaming). A categoria antiga guardada no aparelho é convertida (Favoritos → Minha lista).
- **Filtros em Todos:** combos **Ano, País, Streaming, Gênero, Nota**. Cada escolha restringe mais a lista; cada combo **sempre oferece o catálogo completo** (todas as opções e contagens, não encolhem com os outros filtros; combinação sem título mostra a mensagem de lista vazia). Nota = "X,XX ou mais". **Limpar filtros** volta tudo.
- **Dados que a lista do provedor não traz:** País (hoje preenchido pelo TMDB, ver "Filtro País" abaixo), Top Semanal, Top Mensal, Nos Cinemas e Oscar/Emmy. Nada é inventado: o combo País não aparece (#209) e essas categorias mostram (0) com o aviso do motivo, até ligarmos uma fonte de fora (catálogo de filmes e séries, ex.: TMDB).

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

### Tela da série: temporadas, episódios e elenco (issue #106) — pronto
- **Elenco acima das temporadas**: foto do ator e, **abaixo da foto, o nome do personagem** (e o nome do ator embaixo). No máximo 16, sem repetidos. O provedor Xtream manda **só os nomes** (sem foto e sem personagem): aí aparece a inicial e o nome do ator. Foto e personagem dependem de um catálogo externo (TMDB), a fazer.
- **Temporadas em abas** "Temporada 1", "Temporada 2"… em ordem numérica (2 antes de 10; "01" vira "1"). Se não couberem na largura, **quebram para a linha de baixo** (nunca barra lateral).
- **Celular:** rótulo **"Temporadas:"** e abas só com o número: | 1 | 2 | 3 |.
- **Episódio:** código **TXXEXX** (T01E01 = temporada 1, episódio 1; acima de 99 não corta: T01E105), nome, breve descrição e a **nota do episódio no canto superior esquerdo da imagem** (a **data** do episódio, quando o provedor manda, no direito) (X,XX). Sem nota no provedor (ou nota 0/fora de 0 a 10): sem selo.
- Todos os episódios da temporada aparecem numa grade que desce a página: 4 por linha na TV, 2 no tablet, 1 no celular (imagem à esquerda, texto à direita).
- **Filme:** a mesma tela, sem temporadas e episódios (elenco logo abaixo dos dados).
- **Dicas no fim da tela:** o carrossel **"Você também pode gostar:"** fica abaixo do último episódio (série) ou logo abaixo do elenco (filme), com títulos do mesmo tipo e da mesma categoria/gênero (regra em `regras-catalogo.js`, `vocePodeGostar`; ver issue #122).
- Regras em `app/js/regras-serie.js`; testes em `tests/unit/regras-serie.test.js` e `tests/robot/features/22_tela_da_serie.robot`.

## 14. Player de filmes e séries — pronto (issue #104; pedido do Cadu em 12/dez/2026; a prévia da cena da #48 continua a fazer)
## 14. Player em tela cheia — a fazer (issue #48)

Regras em `app/js/regras-player.js` (testadas em `tests/unit/regras-player.test.js`); tela em `app/js/controles-player.js`. TV ao Vivo não muda (seção 16).

- **Topo:** Voltar · título · à direita **Reportar** (bandeira), **Reiniciar** e **Configurações** (engrenagem). Na série o título é o código **S02E01** e, embaixo, o nome da série e do episódio.
- **Rodapé:** Play/Pausa, tempo atual, barra de progresso, tempo total (até 1 h em `MM:SS`, acima `H:MM:SS`). Embaixo: **Episódios** (só série), **Proporção da tela**, **Velocidade** e **Próximo episódio** (só série, quando existe). Filme: só Proporção e Velocidade.
- **Controle remoto:** com os controles escondidos, OK toca/pausa, ← → andam 10 s e ↑ ↓ mostram os controles. Com eles na tela, as setas andam entre os botões; na barra de progresso ← → andam 10 s. Os controles somem depois de 4 s tocando.
- **Prévia da cena** (pedido de 12/dez, como Netflix/Prime): ao avançar ou voltar aparece, acima do marcador da barra, uma janelinha com o **quadro do vídeo naquele ponto** e o tempo. Com o controle, cada ← → soma 10 s num alvo e o vídeo só pula quando a pessoa para de apertar (0,7 s); no toque/mouse, arrastando mostra a prévia e pula ao soltar; mouse parado em cima da barra só mostra a prévia. A janelinha não sai da barra. Se o provedor não deixar abrir a prévia, ela mostra só o tempo (o vídeo principal não é afetado).
- **Próximo episódio:** só aparece em série (e só se existir um próximo); filme nunca tem.
- **Reiniciar:** volta o vídeo para o 0 e toca.
- **Proporção da tela:** Automática (imagem inteira), Preencher a tela (sem faixas pretas, corta as bordas), Esticar, 16:9, 4:3 e 21:9 (cinema). Proporção fixa = a maior caixa daquele formato que cabe na tela. A escolha fica **gravada no aparelho** (cada TV tem a sua).
- **Velocidade:** 0,5x · 0,75x · Normal · 1,25x · 1,5x · 2x. Vale só para o vídeo aberto.
- **Reportar** (o vídeo pausa; Voltar fecha e ele continua): à esquerda as categorias, à direita as opções com caixas de marcar, "Adicionar mais detalhes (opcional)" e **Enviar**.
  - *Travando ou carregando:* imagem borrada/baixa qualidade · para toda hora para carregar · não abre ou tela preta. Tem também **Recarregar o vídeo agora** (volta do mesmo ponto).
  - *Legendas:* erros de ortografia, pontuação, gramática ou tradução · não acompanha o áudio · aparece errada (rápida demais ou não muda com a fala) · não há no idioma que eu quero.
  - *Áudio e vídeo:* som fora de sincronia com a imagem · som ausente, baixo, alto ou oscilando · cortes, chiado ou distorção · imagem some ou fica estranha · dublagem ruim ou difícil de entender.
  - *Outro problema:* classificação indicativa errada · episódios/temporadas fora de ordem · título ou descrição errados · imagens erradas, enganosas ou com spoiler.
  - *Direitos autorais:* texto explicando e botão **Denunciar direitos autorais**; exige contar quem é o dono e como falar com ele (pelo menos 10 letras).
  - Para enviar: pelo menos **uma opção marcada ou 5 letras** de detalhes; detalhes até **1000** letras. Sem isso, a mensagem diz o que falta.
  - O report vai pelo mesmo caminho do **Feedback por e-mail** (#86), como tipo "Problema", com: categoria, opções, detalhes, filme ou série + S01E02, momento do vídeo, proporção e velocidade. **Nunca** vai o link do vídeo (nele estão o usuário e a senha da lista).
- **Configurações** (painel à direita; o vídeo continua): **Faixas de vídeo** (Desativar = só o som; Automática quando há várias qualidades; cada qualidade com nome como "Full HD (1080p)"), **Faixas de áudio** (Desativar = sem som; cada faixa), **Faixas de legendas** (Desativar; cada legenda) e **Configurações de legendas** (tamanho Pequena/Média/Grande/Muito grande, cor Branca/Amarela, fundo Sem fundo/Fundo escuro, gravadas no aparelho).
  - **Nomes amigáveis:** o código do idioma vira o nome em português ("por" → Português, "eng" → Inglês). Nome técnico ("2, AUDIO, aac, 124 kb/s, por") vira o idioma que está nele; sem idioma, "Áudio 3"/"Legenda 3". Dois iguais: "Inglês" e "Inglês (2)".

### Próximo episódio (issue #62) — pronto
- No player de **série**, o rodapé tem **Próximo episódio** (antes ficava na barra de cima; mudou na #104): abre o episódio seguinte; no último da temporada, o primeiro da temporada seguinte (temporadas em ordem numérica: 2 antes de 10).
- Quando faltam **30 s** (padrão; vai poder mudar em Ajustes, #54) aparece a contagem **"Próximo episódio em N s"** com **Assistir agora** (já em foco: OK assiste) e **Cancelar**. Chegando a zero, o próximo começa sozinho. Em episódio muito curto a contagem dura no máximo **1/3** do episódio.
- **Cartão nos créditos** (formato pedido pelo Cadu em 12/dez/2026, #104): a contagem aparece no **canto de baixo à direita**, num cartão do tamanho da prévia da barra de tempo, com **uma cena do próximo episódio** (logo depois da abertura, 1min30, nunca além de 10% do episódio), o código e o nome dele (S01E02 · nome) e o botão **Próximo episódio** (já em foco: OK começa na hora; tocar na cena também). Se a cena não abrir, o cartão fica sem a imagem e o botão continua funcionando. O "começo dos créditos" é o mesmo ponto da contagem (30 s antes do fim, no máximo 1/3 do episódio): a lista não informa onde os créditos começam.
- **Cancelar:** o episódio atual termina e o player fica nele.
- **Último episódio da série** e **filme**: sem botão e sem contagem.

### Episódios e Recarregar no player (issue #63) — pronto
- **Episódios** (só série, no rodapé desde a #104): abre por cima do vídeo a lista da temporada, com o episódio atual destacado "(assistindo)" e botões das outras temporadas. Escolher outro episódio começa ele **sem voltar para o detalhe**. Esc/Voltar fecha a lista.
- **↻ Recarregar**: reabre o vídeo quando trava. Canal ao vivo: na barra de cima; filme/série: em **Reportar > Travando ou carregando** (#104). Filme/episódio voltam **do mesmo ponto**; canal ao vivo reabre **no ao vivo**.
- No celular a barra de cima quebra em duas linhas em vez de passar da largura.

## 15. Avaliação no fim do filme — a fazer (issue #49)

- No fim aparece uma telinha pequena: **"Qual sua nota?"** com 10 estrelas (setas, mouse ou toque; cada estrela sobe e fica amarela). A nota entra na conta da nota do título.

## 16. TV ao Vivo em colunas — pronto (issues #98, #99, #100, #101, #102; pedido do Cadu em 09/dez/2026)

**Tela (entrando pela home):** barra de ícones no topo, da esquerda para a direita, **Voltar, Início, Configurações, Sair** (sem Ordenar), com o título e o **relógio**. Embaixo, três colunas: **Categorias | Canais | Prévia + Programação**.
- **Busca em cada coluna**, a partir da 1ª letra, sem ligar para acento ou maiúscula: a de categorias procura **só nomes de categoria**; a de canais procura **só dentro da categoria escolhida**.
- **Categorias**, nesta ordem: Canais vistos recentemente · Favoritos · Adicionados recentemente · Todos · categorias da lista (gêneros A–Z e streamings A–Z), cada uma com a contagem.
- **Linha do canal:** símbolo, nome e, embaixo, o **programa que está passando agora**; coração quando é favorito; etiqueta da melhor qualidade quando o canal tem várias.
- **Sem botão Ordenar** (decisão do Cadu, 22/dez/2026: quebrava o layout): os canais seguem sempre a ordem da lista do provedor.
- **Favoritar segurando:** segurar **OK** no controle (ou o dedo / o botão do mouse) por **0,7 s** põe o **coração** e o canal entra em **Favoritos**; segurar de novo tira. Toque rápido continua abrindo o canal.
- Celular: as categorias ficam recolhidas num botão; a prévia e a programação aparecem acima dos canais depois de escolher um. Tablet: categorias e canais lado a lado, prévia e programação embaixo.

**Lista de canais sobre o canal em tela cheia (31/dez, #405/#406):** apertar OK/Voltar assistindo abre categorias e canais por cima do vídeo com **fundo bem transparente** (o canal continua visível). 1 clique em outro canal abre a **prévia + programação** à direita (o canal que toca não muda); 2º clique no mesmo canal, clique na prévia ou no programa de agora abre em **tela cheia**. A camada da Programação (↓ › Programação) também é transparente. Barra de rolagem das listas: fina e discreta (#407).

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

### Busca, qualidade da imagem e continuar assistindo (issue #119) — pronto

Regras puras em `app/js/regras-assistir.js` (testes em `tests/unit/regras-assistir.test.js`, BDD em `22_busca_qualidade_continuar.robot`).

- **Busca no topo:** em Filmes e Séries o campo **Buscar** fica na barra do topo, ao lado do **Ordenar** (a TV ao Vivo continua com a busca em cada coluna, desenho do Cadu de 09/dez).
- **Teclado na tela só na TV:** aparece quando o app reconhece uma TV (nome do navegador: Samsung/Tizen, LG/webOS, Sony BRAVIA, Android TV/Google TV, Fire TV, Roku, Hisense VIDAA, Philips... ou aparelho sem mouse nem toque). Celular, tablet e computador usam o teclado do próprio aparelho. Ele **flutua** por cima da página (não empurra nada). **Configurações › Teclado na tela** (Automático / Sempre / Nunca, vale para o aparelho) resolve TV que não for reconhecida; por isso não foi preciso um app separado para TV.
- **Qualidade da imagem:** **Configurações › Qualidade da imagem** (Automática / 4K / Full HD / HD / SD, por usuário). Automática = começa na melhor que a internet aguenta e, se travar 3 vezes em 30 s (ou a versão não abrir), desce sozinha para a próxima mais leve. Qualidade fixa = toca a escolhida; sem ela, a melhor abaixo; se só existe acima, a mais leve; **não desce sozinha**. No player dá para trocar só para o vídeo que está passando (barra do canal › Qualidade; filme › Configurações › Faixas de vídeo).
  - **TV ao Vivo:** o canal aparece uma vez só e as versões (4K, FHD, HD, SD) ficam dentro do player.
  - **Filmes:** só dá para trocar quando a lista tem o **mesmo filme em mais de uma versão** (mesmo nome sem a qualidade e mesmo ano, ex.: "Vingadores 4K" e "Vingadores"); a troca continua do mesmo minuto. Filme em MP4 com uma versão só tem um arquivo: não há qualidade para trocar.
  - **Séries e vídeos HLS:** quando o provedor manda o vídeo em várias qualidades (HLS), a troca automática é a do próprio player (Faixas de vídeo › Automática). Episódio em MP4 tem uma qualidade só.
- **Voltar para onde estava:**
  - **Canais:** ao chamar a lista de novo, ela abre no **grupo de onde o canal foi escolhido** (ex.: Favoritos, mesmo o canal estando também em Globo Sul) e com o canal que está tocando em foco. Se o grupo não tem mais o canal, abre na última categoria aberta (se tiver o canal) ou na do canal. ← → trocam de canal dentro desse grupo (inclusive Favoritos e Assistidos recentemente).
  - **Filmes e Séries:** voltando do detalhe ou do player (seta Voltar ou Voltar do controle), a lista volta com a mesma categoria, busca, ordem, filtros e rolagem e **com o foco no título que foi aberto**. Entrando pelo Início, começa do topo. A série abre na **temporada do último episódio assistido**.
- **Continuar assistindo:** o player guarda o minuto a cada 5 s, ao pausar e ao sair. Ao abrir de novo, continua de onde parou (menos de 2 s ou os últimos 10 s: começa do zero). O botão do detalhe diz **"Continuar de 12:34"** (série: e o episódio, "· T2 E3"); terminado (95% ou mais), volta a "Assistir".
  - **Barrinha:** capa de filme e série (listagem, Home, Minha lista/Histórico, Relacionadas) e episódio mostram uma **barrinha fina embaixo** com quanto já foi assistido. A **cor muda** conforme avança: vermelho no começo → amarelo → verde no fim. Série usa o último episódio assistido.
  - **Prévia do título (#397):** a página do filme/série também mostra a barrinha embaixo da prévia (filme: o filme; série: o episódio em que parou) e ela cresce enquanto a prévia toca.

## 17. Configurações (todos os usuários) — pronto em parte (issue #61)

Perfil → **Configurações** abre os botões abaixo e **Senha de Bloqueio** (issue #118, regras na seção 11):
- **Linguagem do sistema** (Português, Inglês, Espanhol): a fazer (#59).
- **Mensagens** (Recebidas e Enviadas; resposta do administrador abaixo da mensagem original; avisos do administrador para todos): a fazer (#58).
- **Versão do sistema:** mostra a versão instalada; **Verificar versão**; se houver mais nova, aparece **Atualizar**; caixinha **Atualizar automaticamente** (o app confere de tempos em tempos e atualiza sozinho). A versão fica em `app/version.json`, `package.json` e `app/js/app.js` (um teste confere que são iguais).
- **Minhas informações:** usuário, tipo, plano atual, telas, **data de ativação** (início do primeiro plano), **data de expiração** (fim do último plano; Grátis = sem vencimento) e próximos planos.
- **Planos:** a tela de planos (seção 3 e 4).
- **Qualidade da imagem** e **Teclado na tela** (issue #119): ver "Busca, qualidade da imagem e continuar assistindo".

## 18. Pagamentos com baixa manual — a fazer (issue #60, bloqueada)

- Cada **Pix** gerado é um **pedido** (usuário, plano, telas, valor, código, data) com estado: aguardando pagamento → pago. O Pix sai com o nome do usuário e o plano.
- O usuário vê "aguardando confirmação do pagamento". O administrador vê um **relatório** com os pedidos e confere no banco; ao marcar **Confirmar pagamento**, só **aquele pedido** soma tempo à expiração (pagou 1 mês de dois pedidos: ganha 1 mês). As telas do plano novo valem quando ele começa.
- Se o banco puder avisar sozinho, a confirmação passa a ser automática.

## 19. Lista do administrador guardada na nuvem (issue #97; desde 02/jan/2027 só para ele)
Antes a lista era entregue a todos os usuários. **Não é mais**: o botão agora é **Guardar na nuvem** e só o administrador recupera a lista nos outros aparelhos dele.
- O administrador importa a lista no aparelho dele e aperta **Guardar na nuvem** no painel (`/admin/` > Minha lista).
- O catálogo vai para o banco em pedaços de até ~700 KB (`catalogo/p-<versão>-<n>`) e só depois o `catalogo/atual` passa a apontar para a versão nova; os pedaços antigos são apagados. Quem baixar no meio pega a versão antiga inteira, nunca metade.
- Só o administrador, ao entrar em aparelho sem lista, baixa a lista guardada (e confere a cada 6 h). Cliente (com ou sem plano) **nunca** baixa: o banco e o modo de teste recusam.
- Falhou o download ao entrar: a mensagem aparece na tela e o cliente segue com a lista que já tinha (ou a demonstração).
- Para o vídeo tocar direto do provedor (sem proxy), o endereço/usuário da lista fica legível para quem consegue ler o catálogo. **Desde 02/jan/2027 o banco só deixa ler o catálogo o administrador**, com plano ativo ou não.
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
- **Minha lista:** importar/atualizar a lista e **Guardar na nuvem** (regra 19).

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
- Ocupa vaga só quem deu sinal nos últimos 5 minutos e não foi derrubado. Sair da conta libera a vaga na hora.
- O aparelho derrubado descobre no próximo batimento (a cada 30 s) e mostra um aviso com o texto exato:
  > Foi detectado que um sangue suga acessou o sistema e por isso fomos obrigados a te deslogar.
  > Faça o login novamente e derrube ele !!!!!
  Botões: **Login** (vai para a tela de entrar) e **Fechar** (fecha o aplicativo; no navegador tenta fechar a aba ou deixa a página em branco).
- Conta bloqueada pelo painel: o batimento falha e o aparelho volta ao login **sem** esse aviso.
- Se o servidor de sessão não responder (ex.: computador local sem as funções da Vercel), o login segue sem o controle de telas.
- Custo: o batimento só grava no Firestore a cada 60 s (cota do plano Spark: 20 mil gravações/dia).

## 24. Teclado na tela (issue #64 e #119)
- Só abre em aparelho de **TV** (Fire TV/Firestick, Android TV, TV box ou o que o Cadu escolher em Configurações); no **computador** (navegador ou app instalado), celular e tablet vale o teclado do próprio aparelho. A regra única é `CLAssistir.ehTv` (`app/js/regras-assistir.js`).
- **Tela Entrar (pedido do Cadu, 26/dez/2026):** o teclado numérico embutido na tela saiu. Na **TV**, tocar/focar no campo Usuário ou Senha abre o **mesmo teclado flutuante** da busca, só com números (0–9, Apagar, Limpar), por cima da tela e valendo para o campo em foco. O teclado tem 5 teclas por linha (1–5, 6–0), Apagar/Limpar e Voltar/Próximo. **Próximo ›** passa do usuário para a senha; **Entrar ›** (na senha) confirma; **‹ Voltar** ou Esc fecha. No celular e no computador abre o teclado numérico do próprio aparelho. Ao abrir a tela, o teclado não aparece sozinho. O botão **Entrar** fica sempre na tela (issue #233); o texto de exemplo ("Digite o usuário") some quando o foco entra no campo (#234); ao entrar, Usuário, Senha e botão ficam bloqueados e o *loading* aparece dentro do botão, sem linha nova (#235). A tela Esqueci minha senha usa o mesmo campo numérico do login (#236). A tela **Criar usuário** (usuário manual) segue o mesmo padrão: teclado flutuante só com números na TV, teclado do aparelho no resto, botão Continuar na tela (decisão do Cadu, 27/dez/2026).

## 25. Perfis (tela "Quem está assistindo?")
- Perfis lado a lado, centralizados; **Novo perfil** é o último, à direita. Embaixo de cada perfil fica um **lápis** que abre a mesma tela de criar, já preenchida: só se muda **nome** e **cor** (e dá para excluir).
- O nome é obrigatório e **não pode repetir** outro perfil da conta (ignora maiúsculas, acentos e espaços nas pontas), tanto ao criar quanto ao editar.

## 26. Botão Voltar (seta no topo esquerdo) — pronto (issue #108)

Pedido do Cadu (12/dez/2026): em **todas as telas**, uma seta para a esquerda no topo esquerdo volta para a tela anterior.
- **A seta e a tecla Voltar do controle (Esc) fazem a mesma coisa.** Regra num lugar só: `CLRules.destinoDoVoltar` (`app/js/rules.js`); o app coloca a seta sozinho em toda tela (`CL.voltar`, `app/js/app.js`).
- **Veio de outra tela do app:** volta para ela (pelo histórico, então a lista volta com o mesmo filtro, busca e rolagem).
- **Abriu a tela direto** (link salvo, aba nova): vai para a "tela mãe" do desenho de fluxo — Filmes/Séries/TV/Favoritos/Perfil → Início; Configurações/Plano/Criar usuário → Perfil; Versão/Minhas informações/Conta e lista/Em breve → Configurações; Detalhe → Filmes ou Séries; Esqueci minha senha → Entrar; Importar lista → Lista.
- **Nunca volta para Entrar** (nem para a abertura do app): voltar dos Perfis não reabre o login.
- **Sem seta:** Início (Home) e Entrar, que são as telas de partida; Perfis logo depois de entrar (ainda sem perfil escolhido); Importar lista quando ainda não existe lista. Na Home a tecla Voltar não faz nada.
- **Player e trailer** mantêm o próprio "‹ Voltar" no topo esquerdo, por cima do vídeo.
- Os botões "‹ Perfil" e "‹ Configurações" do topo de Configurações, Plano, Versão e Minhas informações saíram (a seta faz o mesmo). O "Início" continua.

## 27. Tela do filme e da série (refeita) e página do ator — pronto (issue #122; pedido do Cadu em 14/dez/2026)
- **Topo de todas as telas:** seta **Voltar** no canto esquerdo (volta para a tela anterior, seção 21) e botão **Início** no canto direito. O Início não aparece na própria Home, nas telas de antes de entrar (Entrar, abertura, Esqueci minha senha) nem sem perfil escolhido. Os botões "Início" que ficavam no meio das telas saíram (um só, sempre no mesmo lugar). Na TV ao Vivo, Voltar e Início saíram da barra de ícones (ficam os do topo). Regra: `CLRules.mostraInicio`.
- **Prévia à direita** (igual à "telinha" da TV ao Vivo): fica parada, com a capa e o ▶, **sem baixar nada** antes do toque (a lista tem 1 conexão; baixar antes ocuparia essa conexão). Um toque no quadrado toca ali mesmo, com som; outro toque pausa. Série: toca o episódio que o "Assistir" tocaria. O ponto onde parou fica guardado e o "Assistir" (tela cheia) continua dali. No tablet e no celular a prévia desce para baixo das informações.
- **Botões:** Assistir (ou "Continuar de 12:34"), Assistir trailer, **Add Lista / Remover da Lista** (Minha Lista; mesmo armazenamento dos favoritos) e **Dar nota**. Saíram: Favorito, Relacionadas, Ouvir, "Filmes/Séries" e Início do meio da tela.
- **Dar nota:** janelinha com **10 estrelas apagadas**; tocar na 5ª acende da 1ª à 5ª; "Salvar nota". Depois o botão vira **"Minha nota: 5,00"** (nota com duas casas e vírgula). Dá para trocar ou tirar a nota. É de cada perfil, guardada no aparelho.
- **Data, nota e gêneros são botões** que abrem a listagem já filtrada:
  - **Data** no formato **DD/MM/AAAA** (sem data completa do provedor, mostra o ano) → Todos com o filtro **Ano de lançamento** daquele ano.
  - **Nota** → Todos com o filtro **Nota** "a partir de" a parte inteira (6,50 → "6,00 ou mais", que inclui o próprio título). Na tela do filme/série o botão da nota mostra **só o número X,XX** (sem a palavra "Nota", #200).
  - **Gênero** → a listagem com a **categoria do gênero escolhida no menu** (ex.: Drama → Drama/Romance). Mistério, suspense, thriller, crime e policial caem em Terror/Suspense. Gênero que não existe no menu do Cadu aparece sem link.
  - Voltando da listagem para o filme e de novo para a listagem pelo Voltar, a lista volta como estava; o endereço só manda quando se chega por um desses botões.
- **Elenco:** **personagem acima da foto** e **nome real do ator/atriz abaixo** (#202). O provedor manda só os nomes: a **foto vem do Wikidata/Wikimedia** (aberto, sem chave). Só vai para lá o nome do ator. Se o Wikidata não tiver uma pessoa do cinema/TV com esse nome exato, fica a inicial (melhor sem foto que foto de um homônimo). O papel só aparece quando a lista manda (o Xtream não manda).
- **Página do ator** (`ator.html`): foto, quem é, nascimento (DD/MM/AAAA), resumo da Wikipédia e link "Ler mais". Bloco **"Filmes que <nome> participou:"** (e "Séries que <nome> participou:") com os títulos **desta lista**: pelo elenco que o provedor mandou (títulos já abertos ficam guardados) e pela filmografia do Wikidata, casando nome e ano. Sem internet para o Wikidata, avisa e mostra só o que achou pelo elenco. Conteúdo adulto não entra.
- **"Você também pode gostar:"** sempre aberto no fim da tela: títulos do **mesmo tipo** (filme só com filme, série só com série) e **mesmo gênero**, os que dividem mais gêneros primeiro, depois os com capa e nota maior; sem o próprio título e sem adulto. Título sem gênero conhecido: os da mesma categoria. Até 20.
- **Carrossel:** além das setas e do arrastar no toque, passa de página com **dois dedos para o lado no touchpad** (ou Shift + roda do mouse). Um gesto = uma página.
- **Página do ator, ficha completa (#267, 27/dez/2026):** nascimento (DD/MM/AAAA), **local de nascimento**, **nacionalidade** (Wikidata) e a história (biografia do TMDB em português; se não houver, o resumo da Wikipédia). O **TMDB manda primeiro** (função `/api/ator`, com cache de 30 dias; só o nome da pessoa vai ao servidor) e o Wikidata completa o que faltar. Cada capa de "Filmes/Séries que <nome> participou:" mostra o **papel acima** da imagem, o **nome do filme abaixo** e **nota (X,XX) e data de lançamento (DD/MM/AAAA) sobre a imagem**. Nota e data só aparecem se a pessoa deixou ligado em Configurações (`CL.preferenciaDados()`; o CSS do app esconde sozinho). Sem TMDB ou sem papel, a capa fica sem a linha do papel. Regras puras: `dadosDaObra` e `fichaDoAtor` em `regras-detalhe.js`; servidor em `lib/tmdb.js` (`obterPessoa`).
- Regras em `app/js/regras-detalhe.js`, `app/js/regras-catalogo.js` (`vocePodeGostar`, `pedidoDoEndereco`) e `app/js/rules.js` (`mostraInicio`); busca do Wikidata em `app/js/ator.js`. Testes: `tests/unit/regras-detalhe.test.js`, `tests/unit/inicio.test.js`, `tests/robot/features/24_tela_do_filme.robot`.

## TV ao Vivo: ordem do menu, prefixos e barrinha (issues #124, #125, #127)
- Prefixos repetidos do provedor ("⏰ 24 Horas - X", "▶ Canais - X", "⚽ Canais - X") nunca aparecem no nome, mesmo com uma categoria só; cada canal vai para o grupo pelo símbolo (⚽ Esportes, ⏰ 24 Horas, ▶ Outros Países, ⚡ Todos).
- Plataformas de streaming seguem a ordem: Discovery+, HBO, Telecine, Disney+, Hbo Max, Paramount+, Prime Video. Em Esportes, "Jogos do dia" fica por último.
- Fora dos grupos: NBA (⛹) vem antes de A Fazenda, BBB e UFC (✨); Adultos sempre por último.
- A barrinha do programa de agora (linha do canal) muda de cor (vermelho → verde) conforme o programa passa, igual à dos filmes.

## 23. Importar lista do provedor (issue #88) — pronto

- **Importar e publicar pelo servidor:** no site publicado (sem servidor local) o botão é **Importar e publicar**: a função `/api/importar` (só administrador) baixa a lista do provedor em etapas e publica para todos. Lista vazia nunca substitui a publicada; usuário e senha do provedor não ficam em log. Passo a passo em `docs/IMPORTAR-LISTA.md`.
- O administrador importa por **usuário e senha** (painel Xtream), por **link M3U** ou por **arquivo**. Link M3U com usuário e senha (`get.php?username=…&password=…`) usa o modo completo do painel (filmes, séries com episódios, canais, categorias, capas).
- **Servidores alternativos:** o provedor costuma mandar um link principal e links reserva (outro endereço, mesmo usuário e senha). O administrador cola todos (no campo Servidor separados por vírgula, ou no campo Link separados por espaço). O app tenta em ordem e usa o primeiro que aceitar o login; "Atualizar lista" tenta todos de novo.
- **Senha errada** não tenta os outros endereços (o login é o mesmo): mostra "Usuário ou senha incorretos."
- **Falha numa parte** (ex.: as séries) **não some em silêncio:** a lista é salva com o que veio e a tela mostra "A lista foi importada, mas faltou uma parte: Não consegui baixar as séries (…)" com o botão **Continuar**.
- **Formato do ao vivo:** usa `.m3u8` quando o provedor libera; se ele só liberar `ts`, usa `.ts`.
- O app guarda do provedor: situação da conta, vencimento, **limite de conexões** e se é **conta de teste**. Usuário, senha e links **nunca** vão para o repositório; ficam só no navegador do administrador (e, no futuro, no servidor — item 19).
- Conta do provedor ≠ usuário do CineHomeTV: ver `docs/USUARIOS-E-PROVEDOR.md`.

## 24. Vídeo que não toca: motivo certo e outra versão (issue #94) — pronto
- Quando o aparelho não toca um filme, o app testa o endereço no provedor (pelo servidor local, pedindo só 1 byte) e mostra o motivo:
  - provedor recusou (401/403/429): "O provedor da lista recusou este vídeo agora…" (assinatura vencida ou conexão em uso em outra tela);
  - vídeo sumiu (404/410): "Este vídeo não está mais disponível no provedor.";
  - sem resposta: falha de conexão;
  - respondeu normal: é o formato. Se o nome tem 4K/UHD/HDR/HEVC/H265: "Este vídeo é 4K/HDR, um formato que este aparelho não consegue tocar."
- Se a lista tem o **mesmo título em outra versão** (sem aspas, ano, 4K, HDR, [L], dublado/legendado), aparece o botão **Assistir outra versão: …**, preferindo a versão comum, depois a legendada, depois outra de alta qualidade.
- No site publicado (sem servidor local) não há teste do endereço: vale a mensagem de formato (com o aviso de 4K pelo nome).

## 25. Vencimento da lista do provedor e mensagem de acesso (issue #112) — pronto

- O administrador pode **colar a mensagem inteira** do provedor: o app tira usuário, senha, servidores (principal e reservas, sem repetir) e a data de vencimento. Usuário e senha vêm do primeiro link `get.php`; sem link, das linhas "Usuário" e "Senha". Links de apps, lojas, portais e IPs soltos são ignorados. Nada sai do aparelho e nada é gravado no repositório.
- **Testar conexão** só confere usuário e senha no provedor (mostra situação, vencimento e telas); não baixa nem troca a lista.
- **Aviso de vencimento** (só administrador, na Home e em Contas): lista vencida; vence em menos de 24 h (em horas ou minutos); vence em até 3 dias. Mais longe que isso, sem aviso. O botão leva para a tela de atualizar com os dados atuais já preenchidos.

## 26. Lista do provedor vencida no player (issue #114) — pronto

- Com a assinatura vencida, o painel do provedor **não dá erro**: no canal ao vivo ele entrega um vídeo curto (≈10 s) escrito "Your service has expired"; no filme/episódio ele recusa (403) e o navegador chama isso de "formato".
- O player pergunta ao painel se a lista ainda vale (sem baixar o catálogo) em três momentos: **antes de tocar**, se a data de vencimento guardada já passou (pode ter sido renovada); quando um **canal ao vivo tem duração curta e finita** (até 60 s; canal de verdade não tem fim); e em **qualquer erro** do vídeo.
- Se a conta está vencida (situação "Expired" ou data passada): o vídeo para e aparece "A assinatura da lista do provedor venceu em DD/MM/AAAA às HH:MM…". Administrador: botão **Atualizar lista** (vai para colar os dados novos). Outros perfis: "Peça para quem administra o app atualizar a lista." Se o painel não aceita mais o usuário e a senha, a mensagem diz isso.
- A resposta do painel atualiza a data guardada (o aviso da Home/Contas fica certo). Sem resposta do painel, nada é acusado e vale a mensagem normal do erro.
- Erro de "formato": enquanto confere, mostra "Conferindo por que o vídeo não abriu…" em vez de dizer um motivo que pode estar errado.
- Vale também para o **ao vivo em colunas**: o canal só começa a tocar depois da conferência. Se o painel diz que a conta está em dia, a data velha guardada é ignorada (lista renovada) e o vencimento guardado é atualizado.
- Se o painel **não responde** (sem internet, servidor fora do ar) e a data guardada já passou, o player mostra a faixa "A assinatura da sua lista venceu em…" (aviso pela data guardada) e deixa tentar tocar.

## Dados do TMDB com cache em banco (issues #160 e #161)
- Função de servidor `api/titulo.js` (login obrigatório) chama o TMDB com o token da variável **`TMDB_READ_TOKEN`** da Vercel (nunca no repositório; o teste `tests/unit/tmdb.test.js` varre os arquivos atrás de tokens).
- Cache sob demanda na coleção `cache_titulos` do Firestore: só o título que alguém abriu é guardado; vale **30 dias**, depois renova na próxima abertura. Leitura: usuário logado; escrita: só o servidor (regra testada).
- TMDB fora do ar ou sem token: devolve o cache velho ou `semDados`, e a tela segue com os dados do provedor.
- Falta ligar as telas do filme/série a essa função e mostrar a atribuição do TMDB em Configurações › Sobre (depende do Cadu colocar o token na Vercel).

## TV ao Vivo: Eventos do Dia e Conteúdos em Alta (issue #126, decisão do Cadu 16/dez)
- **Eventos do Dia** = canais das categorias "Jogos do Dia" do provedor; sem canais, a tela diz que hoje não há eventos.
- **Conteúdos em Alta** = os 10 canais mais abertos por todos os usuários nas últimas 3 horas (função `api/em-alta`, coleção `em_alta` só do servidor; cada abertura soma 1 por canal e hora). Canal adulto nunca é contado nem mostrado. Sem servidor, a tela avisa em vez de ficar vazia.
- **Indicações da Semana** = canais escolhidos pelo administrador no painel (aba "Indicações da Semana": um nome por linha, até 30); gravado em `catalogo/indicacoes` (todos leem, só o administrador grava).

## Créditos TMDB, streaming e progresso (issues #167, #168, #169; pedido do Cadu 16/dez)
- Toda tela de filme/série mostra, bem pequeno abaixo da prévia, o crédito "TMDB" com o aviso exigido; também em Versão do sistema. O crédito aparece mesmo sem dados do TMDB.
- O símbolo do streaming (ex.: Netflix) vem do TMDB (Brasil, assinatura) e aparece bem pequeno (18 px) abaixo da prévia, no máximo 4. Sem dados, nada aparece.
- Progresso: filme e episódio gravam a posição a cada 5 s tocando, ao pausar e ao sair da página (player e prévia); a tela do título oferece "Continuar de MM:SS" (série: com o episódio) e termina em "Assistir" a partir de 95%.
- O logo oficial do TMDB pode substituir a marca de texto quando o arquivo oficial for adicionado ao projeto.

## Barra padrão do topo e programação por dia (#171, #172, #173 — pedido do Cadu, 16/dez/2026)

- Toda tela de dentro do app tem a mesma barra no topo: à esquerda **Voltar, Início, TV ao Vivo, Filmes, Séries**; no centro o **título** da tela; à direita **hora, data e botão Perfil**, que abre o menu **Perfil, Configurações, Sair**. Botões e letras menores que antes.
- **Nunca repetir destino:** não mostra o botão da tela em que o usuário já está, nem botão que leva ao mesmo lugar do Voltar (ex.: quando o Voltar leva ao Início, não há botão Início). No menu do Perfil também some o item da tela atual. Regra pura em `CLRules.botoesDaBarra` / `itensDoMenuPerfil`.
- Sem barra: Entrar, abertura, player e trailer. Sem perfil escolhido só aparece o Voltar quando há para onde voltar (ex.: Esqueci minha senha).
- **Linha do canal na TV ao Vivo:** logo, nome e, embaixo, "12:00 às 13:00 - Nome do programa" com a barrinha colorida.
- **Programação do canal:** controle de data com **um dia por vez** (`← Ontem   Hoje 29/12/2026   Amanhã →`: o meio mostra o dia, os lados mostram o dia vizinho como Ontem/Hoje/Amanhã ou dd/mm, mais o botão Hoje quando está em outro dia; #346), só dias com programa, até 7 dias para trás; começa em hoje com o programa de agora no topo. Aparece em dois tempos (#348): os próximos programas chegam primeiro (resposta pequena) e a semana completa entra depois, avisando "carregando o resto…". Programa futuro vira lembrete e, na hora, avisa "O programa X começou" com **Acessar canal** (abre em tela cheia) e **Fechar**. Programa passado toca a gravação; sem gravação mostra "Programa indisponível".

## Ficha do filme/série completada pelo TMDB (#160)

- O **provedor da lista manda primeiro**; o TMDB só preenche o que faltou: sinopse, gêneros e nota (X,XX) quando o provedor não mandou.
- **Elenco:** com os mesmos nomes do provedor, o TMDB acrescenta foto e personagem; sem elenco do provedor, usa o do TMDB.
- **País de origem (#401)** só vem do TMDB. Cada país é um balão ("País origem: Brasil"; o primeiro leva o rótulo) junto dos botões de data/nota/gênero; tocar abre Filmes/Séries filtrado pelo país. Sem dados do TMDB a tela abre igual a antes.
- Regra pura em `CLSerie.completarComTmdb` (`app/js/regras-serie.js`).

## Rodada de telas de 20/dez/2026 (issues #179 a #195, pedido do Cadu)

**Barra e Home**
- Menu do Perfil: cada item tem ícone (pessoa, engrenagem, porta de saída) (#179).
- A Home tem **um só cabeçalho**: nome do site, saudação ("Bom dia, Nome · data · hora") e selo de demonstração ficam dentro da barra; blocos da Home juntinhos, cada um num painel com borda e título com faixa de cor (#180, #181).
- O botão da **página atual** (TV ao Vivo, Filmes ou Séries) fica sempre visível e destacado, igual em toda tela; o Início só some quando o Voltar já leva à Home (#182).
- Na Home não há Voltar: o **Início grande** e destacado ocupa o lugar dele (#183). Regra pura em `CLRules.botoesDaBarra`.

**Filmes e Séries (menu à esquerda)**
- "Buscar por categoria" (coluna da esquerda) e "Buscar por título" + Ordenar (bloco da direita); busca só vale com 3 letras ou mais, sem ligar para acento (#184).
- Botões fixos nesta ordem: Continuar assistindo (começou e não passou de 95%), Minha Lista, Adicionados recentemente (no máximo 100), botões de ano, Todos, Gênero, Streaming, Adultos (#185).
- **Botões de ano:** o ano atual; de janeiro a março também o ano anterior (abril volta só ao atual). O ano usado na regra vem do relógio do aparelho (#186).
- Gênero e Streaming expandem com ▼/▲; os filhos vêm recuados com ↳ e só aparecem os que têm filmes (n maior que 0). Substitui a decisão antiga de mostrar gêneros com (0) (#187).
- Combos de "Todos": só **Ano de lançamento, Nota e País**. Filtro sem dados **não aparece** (sem combo cinza e sem aviso): País só surge quando algum título tem país vindo do TMDB (#192, #209). Outros filtros possíveis ficam para o Cadu escolher (comentário na #192).

**Adultos e nota**
- Adultos continua atrás da senha de 4 números (padrão 0000) e fora de Todos, buscas, recentes e Home (#188).
- Em Senha de Bloqueio (já protegida pela senha) há "Mostrar Adultos em TV ao Vivo / Filmes / Séries": desligado, a categoria some do menu. Padrão: ligado (#189).
- Configurações › Apresentação de dados (antes "Nota nas capas", #191 e #261): caixas "nota" e "data de lançamento" sobre os banners; por perfil, as duas ligadas de início. Ver "Configurações simplificadas" abaixo.

**TV ao Vivo (#190)**
- O nome do canal é limpo: letrinhas ᴴᴰ/ˢᴰ/⁴ᴷ viram letras normais, etiquetas de codec (H.265, HEVC, x265, 50fps) saem e separadores repetidos se juntam. Canais do mesmo nome viram um só, com as qualidades FHD/HD/SD dentro.

**Tela do filme e da série (#193, #194, #195)**
- Filme: duas colunas (texto e vídeo), sem foto lateral; a foto promocional do TMDB (ou a do provedor) vira o fundo da tela, com degradê e painel translúcido para o texto continuar legível. Sem foto, o fundo escuro padrão.
- Série: três colunas imagem, texto e vídeo (empilham no celular); temporadas e episódios abaixo.
- Prévia: o 1º toque toca no próprio lugar; o 2º toque (ou duplo toque) abre em tela cheia (player) retomando de onde estava. Regra pura em `CLDetalhe.acaoDoCliqueNaPrevia`.
- Tela do filme/série: abaixo da prévia só o crédito (imagem TMDB + "Dados e imagens: TMDB"), sem título repetido nem dica de toque (#201). O aviso completo do TMDB fica em Versão do sistema.
- "Você também pode gostar:" mostra 7 capas por vez na TV, 5 no tablet e 2 no celular (#203 deixou 9/6/3, pequeno demais; #290, 28/dez/2026). Os títulos "Elenco" e "Você também pode gostar:" têm letra menor que os outros títulos de seção: 22 px (18 px no celular) (#291).
- Botão da nota na tela do filme/série: a estrela fica **amarela e preenchida** depois que o perfil dá nota ("Minha nota: X,XX"); antes disso fica na cor normal (#204).
- Tela do filme/série (#205): a barra do topo continua e marca **Filmes** (filme) ou **Séries** (série) como a seção atual, igual às listagens (#182).
- Filmes e Séries: o botão **Minhas notas (N)** é o primeiro do menu, acima de Continuar assistindo; lista os títulos a que o perfil deu nota (as estrelas de "Dar nota"). Sem nenhuma nota: "(0)" e o aviso "Você ainda não deu nota a nenhum título" (#207).
- Tela do filme/série com foto promocional (#199): todo texto do topo (nome do site, saudação, botões) e da ficha tem contraste mínimo **4,5:1** com foto clara, escura ou colorida. O nome do site e a saudação ficam sobre um painel escuro próprio. O teste mede letra por letra (esconde o texto, fotografa o fundo e compara).

## Filtros extras de "Todos": País, Classificação, Duração e Idioma original (#208; decisão do CaDu, 24/dez/2026)
- Além de Ano e Nota, "Todos" ganha quatro combos que vêm do **TMDB**: **País**, **Classificação** indicativa do Brasil (Livre, 10, 12, 14, 16, 18 anos), **Duração** (Até 30 min, 30 a 60, 60 a 120, Mais de 120; em série vale o tempo de um episódio) e **Idioma original** (nome em português, ex.: Inglês, Japonês).
- O provedor da lista não manda esses dados. Quando a ficha de um título abre e o TMDB responde, o app **guarda país, classificação, duração e idioma neste aparelho** (`cl.tmdbfichas`, vale para todos os perfis) e a listagem usa isso. Por isso os filtros começam vazios e **vão aparecendo conforme se abrem títulos**; só contam os títulos já abertos.
- **Combo sem nenhum título com o dado não aparece** (sem combo cinza e sem aviso, regra do #209). Título sem o dado não entra em nenhuma opção do combo e some quando o filtro é escolhido.
- Classificação e Duração aparecem na ordem natural (da mais livre à mais pesada; da mais curta à mais longa); País e Idioma em ordem A–Z. Nada é inventado: classificação que não seja do Brasil (ex.: "TV-MA") é ignorada.
- Regra pura em `app/js/regras-catalogo.js` (`comFichasDoTmdb`, `CAMPOS`); dados em `lib/tmdb.js` (`classificacaoBR`, `idioma`).

## Sem botão Ouvir (#158)
- O botão **Ouvir** não existe em nenhuma tela (filme, série, canal, player, Home). O cenário "Nenhuma tela tem o botão Ouvir" (`24_tela_do_filme.robot`) confere filme, Filmes, Séries, TV ao Vivo e Home, para o botão não voltar.

## Menu lateral de ícones (#241 a #246; pedido do CaDu, 27/dez/2026)
- **TODAS as telas de dentro do app (#280)** (com perfil escolhido) têm o menu lateral: TV ao Vivo, Filmes, Séries, filme/série, ator, Perfil, Configurações, Lista, Favoritos, Plano, Versão, Categorias etc. Ficam **sem** a coluna: a Home, o player/trailer (tela cheia) e as telas de antes de entrar (Entrar, Esqueci minha senha, escolha de perfil). Perfil e Configurações ficam azuis nas próprias telas.
- **A Home não tem coluna: tem a barra de cima (#280, #282)** com o logo e a saudação à esquerda e os ícones do menu (Perfil, Configurações e Sair) à direita; os botões de seção (Início, TV, Filmes, Séries) não ficam mais na barra (celular: ícones de 44 px, logo na linha de baixo).
- **Coluna fechada (#282):** um logo minimalista (C/H) ocupa o topo; ao abrir, ele some e entra o logo completo com a data. Sair abre o mesmo alerta. O menu em lista do Perfil (antigo) deixou de existir.
- Em **TV ao Vivo, Filmes, Séries, tela do filme/série e página do ator** (com perfil escolhido) o menu vira uma coluna no canto esquerdo, só com ícones: Início, TV ao Vivo, Filmes, Séries, Perfil, Configurações e Sair. **Não existe barra no topo** nessas telas (#253): a coluna vai do alto ao fim da tela.
- Ordem na coluna (#253): nome CineHomeTV e data (aparecem com a coluna aberta), espaço, Início, espaço, TV ao Vivo/Filmes/Séries mais ao centro, espaço, Perfil/Configurações/Sair no rodapé. O **Voltar** entra junto do Início, só quando não leva ao Início (ex.: na tela do filme); tecla Voltar do controle segue funcionando em todas.
- Aberta, a coluna tem a largura do texto mais longo (212 px; 196 px no celular): a linha da borda direita fica rente a "Configurações" (#255).
- Na tela do filme/série (#254) o ícone azul é Filmes ou Séries, conforme o tipo; na página do ator nenhum. O player em tela cheia mantém os controles próprios.
- Só o ícone da **seção atual** fica habilitado (azul); os outros ficam apagados (cinza), mas continuam levando à sua tela.
- Ao **apontar o mouse ou chegar com a seta/controle**, a coluna desliza e mostra o nome de cada ícone **por cima** da página: o conteúdo não anda.
- **Sair** abre o alerta "Deseja sair?" (Não / Sim, sair), com o ícone de Sair azul por trás e dentro do alerta.
- Ícones: os da imagem do CaDu (`app/assets/menu/`). **TV ao Vivo ainda não tem ícone na imagem**: usa o ícone padrão do app até chegar um.
- Regra: `CLRules.mostraMenuLateral` / `itensDoMenuLateral` / `mostraBarraDaHome`; teste `tests/unit/menu-lateral.test.js` e `29_menu_lateral.robot`.
## Logomarca do streaming em filmes e séries (#237, #239, #240)
- Pedido do CaDu (27/dez/2026): cada filme e série mostra um **selo pequeno do streaming de origem** (ex.: N vermelho da Netflix).
- O streaming vem da **categoria da lista do provedor** (Netflix, Disney+, Prime Video, Max...). Título sem categoria de streaming **não mostra selo**; no máximo 2 selos na capa.
- O selo é cor + símbolo da plataforma (sem imagem de logotipo de terceiros no repositório). Plataforma sem marca própria ganha a inicial numa cor fixa. Onde incluir uma nova: `MARCAS` em `app/js/regras-catalogo.js`.
- Aparece na **capa** (canto de baixo à esquerda) e na **tela do filme/série** (ao lado da nota e dos gêneros). Componente `StreamingMark` no design system.
- #240 (manter visíveis todos os canais, filmes, séries e canais gravados): nada é escondido por causa do selo nem de filtro novo; a marca só informa.

## Nota e data nos banners (pedido do CaDu, 27/dez/2026)
- Em **filmes, séries e episódios** o banner (capa) mostra: **nota "X,XX" no canto superior esquerdo**, **data de lançamento no canto superior direito** e, se o título está na Minha Lista, o **coração vermelho no meio do topo (entre a nota e a data)**. Nota e data ficam perto das bordas, com letra pequena e **um pouco transparentes**.
- A data é **DD/MM/AAAA** (a da própria série/filme/episódio; cada episódio pode ter a sua). O **ano deixa de aparecer embaixo do título** (a data já diz).
- Se o provedor só manda o **ano** na lista (comum em filmes), o banner mostra o ano no lugar da data; sem nada, não mostra. A tela do filme continua mostrando a data completa (vem da ficha do filme).
- As etiquetas "Filme/Série/Canal" (Home e Favoritos) passam para o **canto inferior esquerdo** da capa, para não brigar com a nota, o coração e a data.
- **Preferência por perfil** (começa ligada): mostrar a nota e mostrar a data. Desligou, some de todos os banners (filmes, séries, episódios) de uma vez; a nota continua na tela do filme. Guardada em `CL.preferenciaDados()` → `{ nota, data }`; `CL.setPreferenciaDados({ nota, data })` (a tela Configurações › Apresentação de dados só liga os botões). A opção antiga "Nota nas capas" (#191) continua valendo como ponto de partida da nota.
- Regra pura: `app/js/regras-banner.js` (`CLBanner.dataDoBanner`, `normalizarPreferencia`, `atributosDoHtml`); testes `tests/unit/regras-banner.test.js` e `30_nota_e_data_nos_banners.robot`.

## Configurações simplificadas (#258 a #263; pedido do CaDu, 27/dez/2026)
- **Botões de Configurações:** Linguagem, Mensagens, Qualidade da imagem, Apresentação de dados, Categorias, Versão do sistema, Senha de Bloqueio, Minhas informações e Lista. Saíram: Teclado na tela (fica sempre no Automático: aparece só em TV), Planos (também em Minhas informações) e Conta e lista (virou **Lista**; "Trocar perfil" mora no menu lateral).
- **Categorias (#258):** três botões (TV ao Vivo, Filmes, Séries); ao tocar, aparecem as categorias desse menu com caixa de marcar. Marcada = aparece; desmarcada = o botão some do menu (e as filhas dele). Vale por usuário, guardado pelo nome limpo da categoria. "Todos", Minha lista, anos e Gênero nunca somem. Só o **menu** esconde: o título continua em Todos. Regras: `app/js/exibicao.js`.
- **Adultos (#259):** a caixa de Adultos é o mesmo "Mostrar Adultos" de Senha de Bloqueio e **pede a senha de 4 números** para mudar. Trocar a senha e bloquear categorias continua em Senha de Bloqueio.
- **Apresentação de dados (#261):** a tela usa `CL.preferenciaDados()` / `CL.setPreferenciaDados({ nota, data })` (regras em "Nota e data nos banners" acima).
- **Minhas informações (#262):** usuário, tipo, plano, telas, ativação e expiração do usuário logado, sem botão Planos.


## Datas, elenco e episódio na tela do filme/série (#253 a #257; pedido do Cadu em 27/dez/2026)
- **Data de lançamento completa:** o botão mostra DD/MM/AAAA. Vale a data do provedor (a do detalhe); sem ela, a do TMDB; sem TMDB, a da lista (a mesma dos banners — #286); sem data completa, só o ano. A demonstração traz data completa nos filmes de vitrine e personagens de exemplo no elenco (#287); na lista real o personagem vem do TMDB e, sem ele, a faixa acima da foto fica vazia. Tocar nela abre a listagem filtrada pelo ano.
- **Temporada:** cada temporada tem a sua data (TMDB; sem ele, a do episódio mais antigo). Aparece abaixo das abas como botão que filtra pelo ano. Cada episódio mostra a sua data ao lado do código TXXEXX, quando o provedor manda.
- **Elenco:** o bloco nunca some. Sem atores, mostra "Sem elenco nesta lista." Fica acima de "Você também pode gostar:" (personagem, foto, nome do ator).
- **Série igual ao filme em cima:** texto à esquerda e prévia à direita, sem pôster ao lado da sinopse (substitui o 3 colunas da #194).
- **Episódio:** tocar abre direto o player e o vídeo começa sozinho.

- **Perfil unificado (#278):** a página Perfil mostra quem está assistindo, **Minhas informações** (usuário, tipo, plano, telas, ativação, expiração, próximos planos) e **Lista** (tipo, servidor, situação, vencimento, conteúdo, atualizada em, código do aparelho), mais as ações do administrador (painel, atualizar/trocar/apagar lista, categorias da lista, criar usuário). Não tem botão Configurações (ela fica no menu). **Ajustes** e **Plano** passaram para Configurações, que não tem mais Minhas informações nem Lista. As páginas `minhas-informacoes.html` e `contas.html` foram removidas (links agora vão para `perfil.html`).
## Configurações em modal (issues #293-#299)
- **Cada botão de Configurações abre uma modal** (caixa por cima da tela) em vez de levar para outra página: Qualidade da imagem, Apresentação de dados, Categorias, Senha de Bloqueio, Versão do sistema e, "em breve", Linguagem do sistema e Mensagens. Plano continua como página; Ajustes é "em breve" (Minhas informações e Lista agora ficam no Perfil, #278).
- A modal tem título e botão **Fechar** no topo; **Esc/Voltar** fecha; o resto da tela fica parado (setas e foco só dentro da caixa) e, ao fechar, o foco volta ao botão que abriu.
- O conteúdo de cada tela é o mesmo componente da página própria (`app/js/config-*.js`); as páginas diretas (ex.: `versao.html`) continuam existindo.

## Mensagens do app (issues #283-#285, pedido do CaDu, 27/dez/2026)

- **Nenhuma tela usa `alert`, `confirm` ou `prompt` do navegador.** Todo aviso passa pela caixa do app: `CL.avisar(texto, titulo)` (botão OK) ou `CL.confirmar(texto, titulo, rotuloSim)` (Não/Sim, foco começa em "Não").
- A caixa tapa a tela, deixa o resto sem foco, funciona com setas/OK do controle remoto e **Esc/Voltar fecha** (equivale a OK no aviso e a "Não" na pergunta). Ao fechar, o foco volta para onde estava.
- Textos fixos ficam em `CLRules.MENSAGENS` (ex.: `canalExemplo`, `apagarLista`).
- Teste que impede a volta do problema: `tests/unit/sem-caixas-nativas.test.js` (varre `app/` e `admin/`) e `tests/robot/features/31_mensagens_do_app.robot` (falha se o navegador abrir caixa nativa).
- **Camada da Programação sobre o player (#347):** fecha ao clicar fora, no ✕, com Esc/Voltar; abre já, sem esperar a lista de canais, e nunca fica sem saída. A TV continua tocando.
- **Programa de agora na linha do canal (#348):** só os canais que aparecem na tela (mais uma folga) perguntam ao provedor, 5 por vez; a linha que sai da tela cancela o pedido que ainda não saiu. A resposta fica guardada no aparelho até o programa acabar (canal sem programação: 30 min), então reabrir a tela não repete os pedidos.

## Conferência da importação e do ambiente (issues #304, #305, #306)
- O painel do administrador (Minha lista) mostra qual banco o aparelho usa (DEV ou PRODUÇÃO), conta filmes/séries/canais da lista local e confere a programação de uma **amostra de 20 canais** espalhados pela lista.
- "Conferir servidor" compara o projeto Firebase do site com o da chave do servidor (`/api/saude`, sem segredo) e avisa se `TMDB_READ_TOKEN` falta.
- Só no localhost: `?ambiente=prod|dev` escolhe o banco (fica lembrado; `?ambiente=padrao` desfaz). No site publicado o pedido é ignorado.
- Passo a passo em `docs/IMPORTAR-LISTA.md`.
## Tela do filme/série rápida e arrumada (#340 a #343; pedido do CaDu, 29/dez/2026)

- **Nada espera pelo provedor para aparecer.** Ao abrir o título, o pedido dos detalhes ao provedor sai na hora (só precisa do código do título), em paralelo com a leitura da lista. A tela já mostra título, data, nota, botões, pôster e, como fundo provisório, o pôster borrado; onde ainda falta dado aparece "Carregando sinopse…" / "Carregando elenco…" (nunca "Sem …" enquanto algo ainda está chegando). Quando chega a foto promocional, ela substitui o fundo provisório.
- **Ficha do TMDB guardada no aparelho** (7 dias, os 30 últimos títulos): na segunda vez a sinopse, o elenco com personagem, os gêneros e o fundo aparecem na hora. As chamadas ao TMDB no servidor têm limite de 8 s.
- **Cronômetro no console** (`[detalhe] … s`): se demorar de novo, mostra qual etapa foi a lenta (provedor, lista ou TMDB).
- **Cache do TMDB no servidor tem versão** (`v: 2`): o que foi gravado antes do personagem existir é buscado de novo, senão o elenco ficava sem o nome do personagem por até 30 dias.
- **Botões de ação numa linha só** (Assistir, trailer, lista, nota) na TV e no computador, inclusive "Minha nota: X,XX"; só no tablet e no celular eles podem descer de linha.
- **Espaços:** as setas do carrossel de Elenco e de "Você também pode gostar:" ficam na linha do título; a linha do personagem (acima da foto) mantém 36 px reservados.
- Testes: `tests/robot/features/33_tela_do_filme_rapida.robot` e `tests/unit/tmdb.test.js`.
- **Data de Lançamento (#345):** na tela do filme/série a data completa vem num único balão "Data Lançamento: dd/mm/aaaa" (#400; o balão abre a listagem do ano). Só o ano, sem data completa, aparece sem o rótulo.

## Dados pessoais só no aparelho (#350 a #353; pedido do CaDu, 29/dez/2026)

Motivo: o sistema roda em planos grátis (Firebase e Vercel). Quanto menos grava no banco, mais gente cabe.

- **No aparelho (navegador):** perfis, minha lista, favoritos, notas, histórico, "continuar assistindo", preferências, categorias ocultas, Senha de Bloqueio, tema. Nada disso vai para o banco.
- **No servidor:** login, usuários, senha, plano, controle de telas ao mesmo tempo, a lista publicada pelo administrador, o ranking "Em Alta" e o cache de dados dos títulos.
- **Custo aceito:** não sincroniza entre aparelhos e some se a pessoa limpar o navegador. Por isso: **Configurações › Dados deste aparelho** exporta um arquivo `.json` com os dados da pessoa e importa de volta (a importação troca os dados atuais e nunca aceita sessão, token ou bloqueio vindos do arquivo).
- O app pede ao navegador para **não apagar** os dados sozinho; se o navegador negar, a tela de backup avisa.
- O banco **não tem regra** liberando perfis, favoritos ou histórico; um teste falha se o app tentar gravar isso lá.
- **Menos gravações (#352):** o aparelho avisa que está aberto a cada **2 minutos** (e fica "online" por até **5 minutos** sem aviso); aberturas de canal para o "Em Alta" são juntadas no aparelho e enviadas **em lote a cada 10 minutos** (a primeira vai na hora).

## Lista guardada no aparelho (issue #357)
- A lista é gravada no banco do navegador numa transação só: se falhar, a lista anterior continua.
- Lista nova **vazia** nunca substitui uma lista existente (ex.: assinatura vencida do provedor).
- O app pede ao navegador para não apagar o armazenamento sozinho; se a lista guardada sumir, o app esquece a marca de lista e baixa/oferece importar de novo.
- Administrador sem lista no aparelho recebe a lista guardada na nuvem ao entrar.
- Arquivo .m3u grande é lido em fatias, com andamento na tela. Dica: não baixe o .m3u (o Chrome bloqueia); use **Colar mensagem** ou **Usuário e senha**, que baixam sem criar arquivo.
- Onde importar uma vez para todos: Painel > Minha lista > **Guardar na nuvem** (Firestore; só os aparelhos do administrador baixam).

## Títulos repetidos (dublado/legendado/4K) e ano no nome (pedidos do CaDu, 30 e 31/dez/2026; issues #369 a #372)

- Filmes e séries repetidos na lista (dublado, legendado [L], 4K/HDR) viram **um card só**. Dentro do vídeo, em Configurações do player, a pessoa escolhe **Idioma** (Dublado/Legendado) e **Qualidade do filme** (4K, HDR...), continuando do mesmo ponto. Na série a troca de idioma vai para o mesmo episódio (temporada e número) da outra versão.
- **Quando juntar (regra segura):** mesmo nome (sem ano, qualidade, etiqueta de idioma, acento e pontuação) **e** mesmo ano. Mesmo nome com anos diferentes (refilmagem, ex.: Duna 1984 e 2021) **nunca** se junta. Sem ano: só junta com o único título de mesmo nome que tenha o **mesmo pôster**. Na dúvida, fica separado.
- O card que abre é o **dublado** (nome sem etiqueta conta como dublado quando existe um [L]) e, no mesmo idioma, a versão **mais leve** (sem 4K). Favoritos, notas e "continuar assistindo" antigos dos códigos juntados continuam valendo. A lista guardada no aparelho não muda: o agrupamento é só na hora de mostrar.
- **Preferência** (Configurações › Qualidade da imagem › "Filmes e séries começam em"): Dublado (padrão) ou Legendado. Vale quando o título tem as duas versões.
- O **nome mostrado não leva ano, qualidade (4K, HDR, 1080p, HEVC...) nem [L]/[D]**, com ou sem hífen separando. Código: `app/js/catalog.js` (`agruparTitulos`, `nomeDoTitulo`, `idiomasDe`); testes em `tests/unit/titulos-repetidos.test.js`.
- Limite conhecido: versões com nomes diferentes (tradução diferente) não são juntadas.

**Complemento (31/dez/2026, séries, Home e Kids):**
- Ano solto no fim do nome ("(Des)encanto 2018", "DC Super Hero Girls 2019") também sai do nome mostrado, desde que seja um ano plausível (não passa do ano que vem), sobre um nome de verdade na frente, e a ficha não diga outro ano. "2012", "Blade Runner 2049" e "Wonder Woman 1984" (ficha 2020) ficam como estão.
- Esse ano solto conta como o ano do título para juntar: "(Des)encanto" (ficha 2018) e "(Des)encanto 2018" viram um card. Anos diferentes continuam separados.
- Sem ano: junta com o único grupo de mesmo nome se o pôster for o mesmo, mesmo que o endereço mude de servidor (compara o nome do arquivo).
- A Home limpa o nome na hora de mostrar (os "recentes" guardados antes da regra tinham ano) e o Kids junta os repetidos como Filmes e Séries.

## Área Kids (30/dez/2026, pedido do Cadu)

- Novo item **Kids** no menu lateral (depois de Séries), colorido, e um 4º card colorido na Home. Os textos dos cards da Home ficam **centralizados**.
- A tela `kids.html` é uma vitrine (issue #365): destaque no topo (título infantil mais recente) e fileiras de **Canais**, **Filmes** e **Séries** infantis, cada uma com "Ver todos" (grade completa, `?t=live|movie|series`).
- **O que é infantil:** o título está numa categoria do provedor cujo nome indica criança (Kids, Infantil, Desenhos, Crianças, Cartoon, Pixar, Nickelodeon, Junior, Baby, Animação, Família...), ou o gênero do próprio título é Animação ou Família (31/dez/2026). Categorias de streaming (Disney+, Netflix) não contam, pois misturam adulto. Animação entra porque o Cadu quer as animações e os desenhos (31/dez/2026, o bloco de filmes infantis estava vazio); animação adulta continua fora pelos nomes abaixo. Nomes com "adulto", "+18", "XXX" ou "anime" nunca contam. Regra em `app/js/kids.js`.
- **Segurança:** conteúdo adulto nunca aparece em Kids. Categoria trancada pela Senha de Bloqueio (e ainda não liberada) também fica de fora.
- **Outras fontes de sinopse, elenco, episódio e biografia (30/dez/2026):** a mensagem "Sem sinopse nesta lista." / "Sem elenco nesta lista." só aparece depois de tentar todas as fontes, nesta ordem: 1) provedor da lista; 2) TMDB (servidor, com login; agora busca pelo **nome limpo** — sem "(2019)", " - 2026", [4K] —, tenta sem o ano se não achar e completa com **inglês** quando a sinopse/biografia vem vazia em português); 3) fontes abertas, sem chave e sem login (por isso valem também na demonstração): **Wikipédia** pt e depois en (sinopse e biografia; só vale a página cujo título bate e cujo começo fala de filme/série ou de pessoa do meio artístico), **TVmaze** (série: sinopse, elenco **com personagem** e sinopse de cada **episódio**, numa chamada só) e **Wikidata** (elenco de filme, só nomes). OMDb não entrou porque exige chave. Só o **nome** do título/da pessoa vai a esses serviços. **Plano grátis:** o resultado fica guardado no aparelho (`cl.fontes`: 30 dias se achou, 3 dias se não achou; falha de internet nunca é guardada como "não existe"), nada vai para o banco, e uma tela só pede o que falta. O cache do TMDB no banco subiu de versão (3) para refazer fichas antigas sem sinopse. Código: `app/js/regras-fontes.js` (regras puras), `app/js/fontes.js` (busca), `lib/tmdb.js`. Testes: `tests/unit/regras-fontes.test.js`, `tests/unit/fontes.test.js`, `tests/unit/tmdb.test.js`, `tests/robot/features/34_outras_fontes.robot`.
## Tela Filmes/Séries rápida e canal bloqueado no site (30/dez/2026)
- O menu da esquerda conta todos os botões (gêneros, streamings, anos, adultos) em **uma passada** pela lista. Com 43 mil filmes a tela passou de ~30 s em "Carregando…" para menos de 1 s de cálculo. A contagem de cada botão continua igual ao que a tela mostra ao clicar nele (teste em `tests/unit/regras-catalogo.test.js`).
- Site `https` (DEV/produção) **não toca nem consulta** provedor com endereço `http` (conteúdo misto + CORS). Nesse caso o canal e a programação mostram o motivo ("O navegador bloqueia…") em vez de "A conexão com o servidor falhou". Funciona no app Android/TV/Firestick e no localhost (`iniciar.bat`). Regra: `CLRules.bloqueadoPeloNavegador`.

## Esportes do dia (31/dez/2026, pedido do Cadu, issue #367)

- Novo item **Esportes** no menu lateral (depois de Kids), tela `esportes.html`. Não é card da Home.
- **De onde vêm os jogos:** da programação (EPG) dos canais de esporte da própria lista (categoria ou nome com esporte, futebol, ESPN, Premiere, Combate, NBA, NFL, NHL, UFC, F1, "Jogos do Dia"...). Adulto nunca entra. No máximo 40 canais por consulta, 5 pedidos por vez.
- **O que é "hoje":** o dia do relógio do aparelho (não UTC). Jogo que começou ontem à noite e ainda está rolando também aparece, como ao vivo (#447).
- **O que é jogo:** programa de hoje com confronto "A x B" (x, vs, ×) ou sinal de evento (ao vivo, rodada, final, GP...). Repetição, melhores momentos, debate e programa de estúdio ficam de fora. O mesmo jogo em vários canais vira um só, com todos os canais.
- **Esporte certo, sem chute:** o esporte vem do texto do programa (NBA, NHL, NFL, MLB, tênis, vôlei, F1, UFC, rugby, golfe, handebol, futsal, futebol/campeonatos). Só "A x B" sem pista, com clube de futebol conhecido, vira futebol; pelo canal (ex.: NBA TV) vale como dica fraca; sem certeza vai para **Outros**. Nunca campo de futebol atrás de hóquei ou NBA.
- **Fundo por esporte** (futebol = campo, hóquei = gelo, basquete = quadra, etc.) e filtro por esporte com contagem. Ordem: ao vivo, depois os que vão começar por horário, por último os encerrados.
- **Cada jogo (cartão enxuto):** campeonato e fase, os dois times, o canal, **Ir para o canal** (também antes de começar), **Mais informações** e, se ainda não começou, um botão ⏰ de **Lembrar** (usa a agenda de lembretes da TV ao Vivo). Filtros de esporte compactos, **sempre em uma linha** (se não couber, deslizam sem barra de rolagem).
- **Título da TV:** o título vem com campeonato e fase misturados ("Campeonato Inglês : Ipswich Town x Chelsea", "Final: Palmeiras x Estudiantes - Copa Libertadores : Final: ..."). O app parte o título em pedaços, acha o confronto "A x B" e usa o resto como campeonato e fase.
- **Mais informações** (camada em abas, sem rolagem): **Resumo** (horário, situação em português, estádio, árbitro, onde assistir, resumo do programa, Ir para o canal, Lembrar), **Lances** (gols, cartões, trocas), **Estatísticas** (posse de bola, finalizações, escanteios, faltas...) e **Escalação** (campo na horizontal, casa à esquerda e fora à direita, cada jogador na posição com foto e número). As três últimas só existem para **futebol** e quando a fonte conhece o jogo. Escalação ainda não publicada (sai ~1 h antes): a aba explica e a tela pergunta de novo a cada minuto enquanto está aberta (o servidor guarda, sem gastar a cota).
- **Fonte dos detalhes:** **API-Football** (decisão do Cadu, 31/dez), só pela função de servidor `api/jogo.js`, com a chave na variável `API_FOOTBALL_KEY` da Vercel. Plano grátis = 100 pedidos/dia: os jogos do dia vêm em 1 pedido (guardado 3 h) e cada jogo aberto custa 1 pedido (`/fixtures?id=`, que já traz lances, estatísticas e escalação), guardado **2 min ao vivo, 10 min antes de começar, 6 h depois de acabar** (Firestore, `cache_titulos`). O jogo da TV é ligado ao da API pelos nomes dos times e pelo horário (±3 h; se o horário do provedor vier deslocado, vale o único confronto igual do dia). Na dúvida (nenhum ou mais de um) não mostra nada. Sem chave, plano sem acesso, limite do dia ou jogo não encontrado: a tela explica o motivo e mostra um "detalhe técnico" curto, nunca campo vazio.
- **Home:** o bloco **Jogos do dia** mostra os jogos reais (ao vivo primeiro, depois os que vão começar) em carrossel; tocar abre a tela de Esportes já no "Mais informações" do jogo. Os jogos ficam guardados no aparelho por 10 min (`cl.esportes.jogos`), então abrir Home e Esportes não repete os pedidos aos canais.
- Código: `app/js/esportes.js` (regras puras), `app/esportes.html`. Testes: `tests/unit/esportes.test.js`, `tests/unit/escalacao.test.js`, `tests/robot/features/35_esportes.robot`. Detalhes do jogo: `lib/esportes.js`, `api/jogo.js`.


## Home com menu lateral e banner de destaques (pedido do CaDu, 31/dez/2026)

- A Home **não tem mais barra no topo nem os 4 cards** (TV ao Vivo, Filmes, Séries, Kids): usa a **mesma coluna lateral** das outras telas, e Kids/Esportes ficam só no menu.
- A coluna **carrega aberta** na Home e fecha no **primeiro clique** em qualquer lugar; depois só abre ao apontar o mouse ou focar com o controle. Enquanto está aberta no início, o conteúdo reserva o espaço dela (não fica por baixo).
- No topo da Home entra um **banner grande de destaques** (regra `destaquesDaHome` em `rules.js`): filmes e séries recentes intercalados, só os que têm pôster, no máximo 6; troca sozinho a cada 8 s (pausa ao apontar/focar), tem pontinhos para escolher e o botão **Assistir** (abre a tela do filme/série).
- Saiu da Home a contagem "N títulos/séries/canais" que ficava nos cards.

## Senha, Adultos, setas e menus (31/dez/2026, pedido do CaDu; #375 a #379)

- **Senha de Bloqueio em modal (#375):** em Filmes, Séries e TV ao Vivo a senha abre numa **modal** por cima da tela (fundo escuro, resto da página inerte). Senha certa: a modal fecha e os títulos/canais carregam. Esc, clicar fora ou "Voltar para Todos" fecham e voltam para Todos.
- **Adultos em faixas (#376):** subcategoria adulta com **mais de 600 títulos** ganha subcategorias fixas pela 1ª letra do nome (sem acento, ignorando aspas/símbolos): 0–9, A–C, D–F, G–I, J–L, M–O, P–R, S–U, V–Z (só as que têm título). Cada título cai em uma faixa só. Categoria menor não é dividida. TV ao Vivo ainda não.
- **Seta de subcategoria (#377):** todo botão filho usa `⤷` (Filmes, Séries, TV ao Vivo). A mãe mostra ▼ (fechada) e ▲ (aberta) em todas as telas.
- **Janela baixa (#378):** o regime "tv" vale com largura ≥ 1000 px e altura ≥ 300 px (antes 500). Com o DevTools aberto a janela fica baixa e não vira "tablet" (menu some, capas gigantes).
- **Letra do menu (#379):** menu de categorias de Filmes/Séries com letra menor (15 px; subcategorias 14 e 13 px).
## Programação (EPG) no site https (#366)
- EPG = guia de programação: o que passa em cada canal e a que horas. No site `https` com provedor `http` o navegador bloqueia a consulta, então ela passa pelo servidor (`/api/epg`).
- Segurança: exige login; o servidor usa SEMPRE o provedor da lista publicada (quem chama não escolhe o endereço); só `curta` (get_short_epg) e `tabela` (get_simple_data_table); canal tem de ser número; 120 pedidos/min por usuário; resposta guardada 5 min.
- O **vídeo não passa pelo servidor** (issue #2). No site https o app usa o endereço https do provedor se a lista tiver um entre os reservas; senão, o aviso de bloqueio explica o motivo. No app Android/TV e no localhost nada muda.
- **Programas que já passaram (#393, #394):** o canal que guarda gravação (Xtream `tv_archive` + `tv_archive_duration`) mostra o selo "⏪ 3d" na linha e a Programação diz antes do clique "Você pode assistir programas dos últimos N dias."; canal sem gravação diz "Este canal não guarda programas que já passaram." Cada programa passado mostra "▶ Assistir gravado", "Fora do limite (N dias)" ou "Sem gravação". Canal com várias qualidades vale o maior prazo e toca pela melhor versão que realmente guarda. Programa marcado pelo provedor como gravado (`has_archive`) sempre toca.

## Tela do filme, série e ator: fundo, balões e streaming (#398, #402, #403, 31/dez/2026)
- **Fundo (#398):** a foto promocional fica bem visível (degradês e painel do texto leves); a legibilidade vem da sombra das letras. A página do ator usa a foto dele, borrada, como fundo.
- **Balões (#402):** letra menor e sem quebra dentro do balão; a estrela da nota é amarela.
- **Streaming (#403):** o logo só aparece abaixo da prévia (acima do TMDB), com 28 px; tocar abre a listagem já no botão da plataforma. Plataforma que a lista do usuário não tem fica sem link (nunca abre lista vazia). Sem logos do TMDB, usa as marcas que a própria lista conhece.
- **Futuro (#404, não implementado):** nota final juntando TMDB e usuários, com peso maior para os daqui.
## Filtro País e Idioma preenchidos para o catálogo inteiro (31/dez/2026)
- **Um país, um nome, em português.** O TMDB manda o país como nome em inglês ("United States of America") e como sigla ("US"); antes o combo País mostrava os dois como se fossem países diferentes. Agora tudo vira o nome em português ("Estados Unidos"), sem repetir (`app/js/regras-paises.js`). Vale para o servidor (`lib/tmdb.js`, cache subiu para a versão 4) e para fichas já guardadas no aparelho (`paisDoItem`).
- **Preenchimento aos poucos.** O provedor não manda país, e o país só era guardado quando alguém abria o título (por isso o combo tinha quase nada). Agora, com Filmes ou Séries aberta, o app pede ao servidor (`/api/paises`, exige login) lotes de 24 títulos sem ficha, um por vez, e guarda país e idioma original no aparelho. Os mais bem avaliados e com capa vêm primeiro; adulto fica de fora. Não grava no banco (o plano grátis do Firestore não aguenta). Título que o TMDB não acha é marcado e não é perguntado de novo.
- **Classificação e Duração** continuam vindo só da ficha aberta (a busca em lote não traz esses dados para séries).
## Áudio e legenda na tela do título (31/dez/2026)
- A tela do filme/série mostra linhas **Áudio:** e **Legenda:** e **nunca inventa idioma**. O provedor não informa isso por título; as únicas fontes são: (1) **confirmado ao abrir o vídeo** (faixas que o player enxergou; guardadas no aparelho, últimas 200); (2) **segundo a lista**: etiqueta no nome (`[L]`, Legendado, Dub, Dual) ou categoria (Legendados, Dub, Leg, Dublagem Não Oficial), o nome vale mais que a categoria; (3) **TMDB**: idioma original.
- Confirmado ao abrir sempre vence a lista. Legendado pela lista **não diz o idioma da legenda** (só "Legendado"). Sem nenhuma informação a tela mostra só o aviso de que os idiomas aparecem depois de abrir o vídeo uma vez. Faixa de nome técnico, sem idioma reconhecível, não aparece.
- Limite: navegadores como o Chrome não listam faixas de arquivos MP4/MKV diretos; nesses aparelhos a linha "confirmado" pode nunca aparecer (HLS e Safari/WebViews que listam, sim).
- Regras em `app/js/regras-idiomas.js`; testes `tests/unit/regras-idiomas.test.js` e `24_tela_do_filme.robot`.


## Legendas da internet no player (#392, 31/dez/2026)
- Configurações › **Legendas da internet** (só filme e série, nunca canal ao vivo): "Buscar legendas na internet" lista as opções por idioma (Português Brasil/Portugal, Inglês, Espanhol; até 3 por idioma, a comum antes da "para surdos", a mais baixada primeiro). Escolher uma liga a legenda sobre o vídeo; "Tirar a legenda da internet" desliga.
- A busca usa o id do TMDB guardado no aparelho (episódio: id da série + temporada + episódio); sem ele, cai no nome do título.
- **Chave só no servidor**: variável `API_TRADUCTION_KEY` (Vercel), função `/api/legendas` com login. Opcionais: `OPENSUBTITLES_USER` e `OPENSUBTITLES_PASSWORD` (cota maior do serviço), `LEGENDAS_LIMITE_DIARIO` (padrão 4, abaixo dos 5 downloads/dia do plano sem conta).
- **Cota**: buscar lista não gasta download. Baixar: primeiro o cache no banco (`cache_legendas`, grátis para todos), depois o contador do dia (`cota_legendas`); se o serviço disser que acabou (remaining 0, 406, 429) o dia fecha. Mensagens em português (`CLIdiomas.mensagemDeLegenda`).
- Legenda baixada vira WebVTT no servidor (`lib/legendas.js`). Testes: `tests/unit/legendas.test.js`, `21_player_novo.robot`. Não testado contra o serviço real (a nuvem não alcança o host); conferir no preview com a chave.
- **Banner e logo da Home (#390, #391; 31/dez/2026):** a arte do destaque ocupa o lado direito do banner (sem área vazia, com degradê para o texto); o logotipo da coluna cresce (30 px aberto, "CH" de 30 px fechado) e a data aparece curta ("qui., 31 de dez. · 05:29") numa linha só, sem ser cortada.
## Novas opções de Configurações (31/dez/2026, pedido do CaDu; #408, #413, #414)
- **Validade (#408):** em Perfil › Minhas informações, o cliente vê "Ativo · faltam N dias" (ou "Vencido"), a data e uma barra que mostra os **últimos 30 dias** da validade (30 dias ou mais = cheia). Administrador e plano sem vencimento não têm barra. Regra: `CLConfigRegras.validade`.
- **Limpar histórico (#413):** Configurações › Perfil e histórico, com confirmação na tela. Apaga só o **Continuar assistindo** do perfil (e a barrinha de progresso) e o último canal visto. **Nunca** apaga Minha Lista, notas nem lembretes de programas. O app não guarda histórico de buscas, então não há o que limpar nelas.
- **Sobre e suporte (#414):** versão, código do aparelho (gerado e guardado no aparelho; o navegador não deixa ler o MAC) e dados do último vídeo (nome, tipo, resolução, travamentos). O botão Copiar dados gera um texto **sem nenhum link** (o endereço do vídeo tem usuário e senha da lista).
- Ficaram no backlog: #409 a #412, #415 e #416.
## Temporadas e episódios no site https
- Site https com provedor http: o navegador bloqueia a consulta dos detalhes. Série e filme pedem então ao servidor (`/api/epg?acao=serie|filme&id=`), com login, só para o provedor da lista publicada. O vídeo continua direto do provedor.
## Menu de categorias do tamanho do maior botão (31/dez/2026; #395, #396)
- Em Filmes e Séries (TV/computador) a coluna do menu tem a **largura do maior texto** (no máximo 340 px) e todos os botões ficam dessa largura; o campo de busca acompanha, sem alargar a coluna.
- O botão "Adicionados recentemente" passou a **"Últimos adicionados"** (continua com os 100 mais novos).
- **Buffer (#410):** Configurações › Reprodução: Mínimo, Normal (padrão, o que o app já usava) ou Alto. Guardado no aparelho, vale a partir do próximo vídeo e só nos vídeos em HLS (filmes em arquivo MP4 o navegador controla sozinho).
- **Lista em Configurações (#409):** só o administrador vê o item. Mostra tipo, situação, vencimento, última atualização e contagens (canais, filmes, séries) com Atualizar lista e Trocar lista. Nunca mostra usuário, senha nem servidor da lista. Quem não é administrador e abre a tela direto vê só "Esta opção é só do administrador."
- **Estado nos botões (#416):** cada botão de Configurações mostra o que está valendo (ex.: "Buffer: Normal", "Perfil: Ana", "Ativo · faltam 12 dias"). Os itens continuam abrindo em modal (decisão de 31/dez); as duas colunas ficam como opção futura.
- **Zoom do ao vivo (#412):** Configurações › Reprodução, 100% a 150% (padrão 100%). Amplia só o canal em tela cheia do player; vale a partir do próximo canal.
- **Formato do ao vivo (#411):** HLS (.m3u8, padrão) ou TS direto, **só aparece quando o painel do provedor informa os dois**. Listas importadas antes desta versão não guardam essa informação e só mostram a opção depois de importar de novo. O TS pode não abrir em alguns aparelhos; é só voltar para HLS.
- **Diagnóstico (#415):** botão na barra do canal (↓ no player) com resolução, buffer à frente, travamentos e internet medida. Nunca mostra o endereço do vídeo. Filmes e séries ficam para depois.
- **Marca do streaming (#429):** não aparece mais nas capas das listagens nem no resumo do título; só na tela do filme/série, abaixo da prévia (ver #403).

## Desempenho do sistema e Saúde do sistema no painel (01/jan/2027, pedido do CaDu)

- O CI mede, a cada rodada de DEV, o **tempo de abrir** e o **peso** das 6 telas principais (Entrar, Home, Filmes, TV ao Vivo, Filme/Série, Player) e o comportamento com **1, 10, 25 e 100 usuários ao mesmo tempo** (o de 100 é o estresse). Só roda no servidor local do CI: **carga nunca roda na produção** nem no site publicado (o script recusa qualquer endereço que não seja localhost).
- Cada medida tem **limite fixo** (`app/js/desempenho.js`): abrir tela até 400 ms, 25 usuários até 2,5 s, 100 usuários até 10 s, peso até 400 KB comprimidos, **zero erros**.
- Situação de cada medida: **Ruim** = passou do limite, deu erro, ou mais que dobrou contra a mediana das 5 últimas rodadas. **Atenção** = ficou 50% pior que a mediana das últimas rodadas, ou já usa 80% do limite. **Bom** = o resto. Diferença pequena (menos de 40 ms ou 15 KB) é ruído e não alarma.
- O CI **reprova** só por algo objetivo (passou do limite fixo ou deu erro). Piora relativa não reprova: aparece como **Atenção/Ruim** no relatório (e-mail) e no painel.
- O relatório nunca mostra como verde o que não rodou: rodada sem medida diz "Não medido nesta rodada" (em PROD: "carga nunca roda na produção").
- **Painel do administrador > Saúde do sistema:** alerta no topo quando (a) a última rodada do CI falhou, (b) o desempenho está em Atenção/Ruim, (c) o CI ficou 30% (e mais de 2 min) mais lento que na rodada anterior. Mostra o cartão de DEV e PROD, cada medida com valor, limite e o "antes", e as barras das últimas rodadas. Lê o `indice.json` da branch `historico-ci`.
- **Painel > Relatórios** ganhou "Entraram nas últimas 24 h" (usuários ativos recentes), ao lado de 7 dias.

## Pagamentos e baixa manual (02/jan/2027, pedido do CaDu)

- O usuário escolhe o plano e **paga por fora** (Pix etc.). O administrador dá a **baixa manual** no painel (aba **Pagamentos**): usuário (celular de 13 números), plano pago (Mensal, Trimestral, Semestral, Anual ou 2 Anos; Grátis e Degustação não), telas de 1 a 5, valor recebido, como foi pago (Pix, Dinheiro, Transferência, Cartão, Outro) e a data (em branco = hoje).
- A baixa **renova o plano do app**: cria um período que empilha depois do plano atual (ou começa agora se venceu) e atualiza `planoAte`. **Nunca libera a lista importada pelo administrador**: essa lista é só da conta do administrador.
- Validação: valor maior que zero e até R$ 10.000,00; data não pode ser futura nem de mais de 1 ano atrás; não existe baixa para o administrador. Dinheiro é guardado em **centavos**.
- **Estorno:** baixa registrada errada pode ser estornada; ela sai da receita e o período sai do usuário. Só dá para estornar a **última** baixa do usuário (com plano empilhado depois, não). Estornado nunca conta na receita.
- **Painel financeiro:** receita do mês, do mês anterior e total (mês conta à meia-noite de Brasília), valor médio por baixa, receita por plano, últimos 6 meses, assinaturas vencendo em 7 e 30 dias (com botão Dar baixa e WhatsApp) e vencidos para cobrar, e os últimos 50 pagamentos.
- Segurança: os recibos ficam em `pagamentos/` (só o servidor lê e grava; nenhuma regra libera aparelho, nem o do administrador). Cada recibo guarda quem deu a baixa e quando.

## Preços e pedido de plano do usuário (02/jan/2027, tabela do CaDu)

- **Tabela de preços** (valores exatos, em `app/js/regras-financeiro.js`; não se recalcula pelo desconto, alguns foram arredondados à mão). Telas × período (Mensal, Trimestral, Semestral, Anual, 2 Anos): 1 tela R$ 29,99 / 80,99 / 152,99 / 269,99 / 467,99 · 2 telas 54,99 / 147,99 / 279,99 / 494,99 / 857,99 · 3 telas 74,99 / 201,99 / 381,99 / 674,99 / 1.169,99 · 4 telas 89,99 / 242,99 / 458,99 / 809,99 / 1.403,99 · 5 telas 99,99 / 269,99 / 509,99 / 899,99 / 1.559,99.
- **Baixa:** ao escolher plano e telas o valor já vem da tabela, mas o administrador pode digitar outro (desconto, acerto).
- **Usuário pede o plano** (tela Plano): escolhe período e telas, vê o preço e toca em "Pedir este plano". Nasce um **pedido pendente** (um por usuário; pedir de novo troca a escolha; pode cancelar). **Nada é liberado** até o pagamento ser confirmado. O **preço é sempre o da tabela do servidor**, nunca o que o aparelho mandar. Só planos pagos e de 1 a 5 telas.
- **Administrador:** os pedidos pendentes aparecem em Pagamentos, com "Dar baixa" (preenche usuário, plano, telas e valor) e "Descartar". A baixa encerra o pedido.
- **Texto da tela Plano:** o plano é pelo uso do app, com a lista que o próprio usuário cadastra; o CineHomeTV não fornece canais, filmes nem séries.
- **Telas ao mesmo tempo:** o limite do plano **já é aplicado no servidor** (`lib/aparelhos.js`): ao entrar, o aparelho novo sempre entra e o mais antigo é derrubado se passar do limite; sem plano não ocupa tela. Testado em `tests/api/aparelhos.test.js`.

