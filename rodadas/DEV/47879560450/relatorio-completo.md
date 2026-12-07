# ✅ Projeto CineHomeTV - DEV - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

07/12/2026 14:46 (Brasília) · commit [`d45f0ff`](https://github.com/CaduCondo/cineHomeTV/commit/d45f0ffb5276494742d56817dbfc42ea19973795) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/47879560450)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 117 | 117 | 0 | 0 | 100,0% | 15min 45s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| 1ª rodada - Smoke | 11/11 passaram | 15,8s |
| 2ª rodada - Sanity (telas mexidas) | 20/20 passaram | 46,3s |
| 3ª rodada - Sistema completo | 86/86 passaram | 3min 47s |
| Produção (pós-publicação) | só roda depois que a main é publicada na Vercel | — |

## Todos os cenários
Quem passou tem o print do último passo nos Artifacts da rodada; quem falhou tem print e vídeo aqui.

|  | Cenário | Rodada | Arquivo | Hoje | Rodada anterior | Diferença | Evidência |
|---|---|---|---|---|---|---|---|
| ✅ | Cliente não consegue abrir a importação de lista | Regressão | 01_importar_lista.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Importar a demonstração leva à criação do perfil | Regressão | 01_importar_lista.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | Senha errada do provedor mostra a mensagem e não importa | Regressão | 01_importar_lista.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | Sem escolher perfil a home volta para a escolha de perfil | Regressão | 02_perfis_home.robot | 1,5s | 1,5s | = igual | print (Artifacts) |
| ✅ | A busca encontra o título pelo nome | Regressão | 03_catalogo.robot | 1,9s | 1,9s | = igual | print (Artifacts) |
| ✅ | TV ao Vivo lista os canais | Regressão | 03_catalogo.robot | 1,5s | 1,5s | = igual | print (Artifacts) |
| ✅ | A série da demonstração tem temporadas e episódios | Regressão | 04_demonstracao.robot | 2,1s | 2,1s | = igual | print (Artifacts) |
| ✅ | Filmes da demonstração têm várias categorias com vários títulos | Regressão | 04_demonstracao.robot | 1,8s | 1,8s | = igual | print (Artifacts) |
| ✅ | Título de exemplo sem vídeo avisa em vez de quebrar | Regressão | 04_demonstracao.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | Cliente sai da conta e volta para entrar | Regressão | 05_login_app.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | Digitar pelo teclado da tela, como no controle remoto | Regressão | 05_login_app.robot | 1,0s | 1,0s | = igual | print (Artifacts) |
| ✅ | Endereço antigo de uma tela continua funcionando | Regressão | 05_login_app.robot | 0,6s | 0,6s | = igual | print (Artifacts) |
| ✅ | Esqueci minha senha responde igual para usuário que existe e que não existe | Regressão | 05_login_app.robot | 0,6s | 0,6s | = igual | print (Artifacts) |
| ✅ | Plano vencido avisa depois de acertar a senha | Regressão | 05_login_app.robot | 1,1s | 1,1s | = igual | print (Artifacts) |
| ✅ | Tela do plano já em uso por outro aparelho | Regressão | 05_login_app.robot | 1,1s | 1,1s | = igual | print (Artifacts) |
| ✅ | Usuário que não existe mostra a MESMA mensagem | Regressão | 05_login_app.robot | 1,2s | 1,1s | = igual | print (Artifacts) |
| ✅ | A home não tem o botão Criar usuário; o administrador o encontra no Perfil | Regressão | 06_criar_usuario.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | Cliente não vê o botão Criar usuário e não abre a tela | Regressão | 06_criar_usuario.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Criar usuário automático com plano e telas | Regressão | 06_criar_usuario.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Degustação não pede a quantidade de telas | Regressão | 06_criar_usuario.robot | 1,1s | 1,1s | = igual | print (Artifacts) |
| ✅ | Telefone colado com máscara e +55 vira usuário de 11 números | Regressão | 06_criar_usuario.robot | 1,3s | 1,1s | = igual | print (Artifacts) |
| ✅ | Usuário manual com 11 números segue e é criado | Regressão | 06_criar_usuario.robot | 1,5s | 1,4s | = igual | print (Artifacts) |
| ✅ | Usuário manual com menos de 11 números é recusado | Regressão | 06_criar_usuario.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | A home não tem barra de rolagem lateral | Regressão | 07_home_perfil_plano.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Administrador também vê Grátis e Degustação | Regressão | 07_home_perfil_plano.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | Cliente vê o plano atual e só os planos para contratar | Regressão | 07_home_perfil_plano.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | Detalhe e demais telas também não têm barra de rolagem lateral | Regressão | 07_home_perfil_plano.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | Jogo em andamento abre o canal | Regressão | 07_home_perfil_plano.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Jogo que ainda não começou mostra o horário | Regressão | 07_home_perfil_plano.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | O botão Perfil leva às opções do usuário | Regressão | 07_home_perfil_plano.robot | 1,3s | 1,2s | = igual | print (Artifacts) |
| ✅ | O carrossel avança de página | Regressão | 07_home_perfil_plano.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Pagante de 4 telas vê o plano atual e o próximo de 2 telas na fila | Regressão | 07_home_perfil_plano.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | Últimos filmes e séries mostram a etiqueta e a nota X,XX | Regressão | 07_home_perfil_plano.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Canal fora do ar avisa em vez de ficar parado | Regressão | 08_player.robot | 1,6s | 1,7s | = igual | print (Artifacts) |
| ✅ | Formato que o navegador não toca avisa e oferece tentar de novo | Regressão | 08_player.robot | 1,8s | 1,8s | = igual | print (Artifacts) |
| ✅ | Trocar de canal com as setas | Regressão | 08_player.robot | 4,0s | 4,0s | = igual | print (Artifacts) |
| ✅ | Celular deitado (844x390) — nada passa da largura | Regressão | 09_responsivo.robot | 8,7s | 8,7s | = igual | print (Artifacts) |
| ✅ | Celular pequeno em pé (360x740) — nada passa da largura | Regressão | 09_responsivo.robot | 8,8s | 8,7s | = igual | print (Artifacts) |
| ✅ | Na TV 4K o conteúdo ocupa a tela toda | Regressão | 09_responsivo.robot | 2,5s | 2,5s | = igual | print (Artifacts) |
| ✅ | Na TV Full HD as categorias ficam ao lado e a grade tem 5 colunas | Regressão | 09_responsivo.robot | 2,0s | 2,0s | = igual | print (Artifacts) |
| ✅ | No celular as categorias viram um botão e a grade tem 2 colunas | Regressão | 09_responsivo.robot | 1,8s | 1,8s | = igual | print (Artifacts) |
| ✅ | No celular o carrossel mostra poucos itens e desliza com o dedo | Regressão | 09_responsivo.robot | 1,8s | 1,8s | = igual | print (Artifacts) |
| ✅ | No celular o texto fica legível | Regressão | 09_responsivo.robot | 1,6s | 1,7s | = igual | print (Artifacts) |
| ✅ | TV 4K (3840x2160) — nada passa da largura | Regressão | 09_responsivo.robot | 9,1s | 9,1s | = igual | print (Artifacts) |
| ✅ | TV 720p (1280x720) — nada passa da largura | Regressão | 09_responsivo.robot | 8,6s | 8,6s | = igual | print (Artifacts) |
| ✅ | TV Full HD (1920x1080) — nada passa da largura | Regressão | 09_responsivo.robot | 8,8s | 8,7s | = igual | print (Artifacts) |
| ✅ | Tablet em pé (768x1024) — nada passa da largura | Regressão | 09_responsivo.robot | 8,6s | 8,6s | = igual | print (Artifacts) |
| ✅ | A busca procura a palavra em qualquer parte do nome | Regressão | 10_listagem.robot | 1,6s | 1,6s | = igual | print (Artifacts) |
| ✅ | A busca só filtra a partir da terceira letra | Regressão | 10_listagem.robot | 1,7s | 1,7s | = igual | print (Artifacts) |
| ✅ | A tela mostra o título em maiúsculas e o combo de ordenação | Regressão | 10_listagem.robot | 1,4s | 1,5s | = igual | print (Artifacts) |
| ✅ | O menu não tem barra de rolagem própria | Regressão | 10_listagem.robot | 1,3s | 1,4s | = igual | print (Artifacts) |
| ✅ | O menu tem a ordem pedida e a contagem em cada botão | Regressão | 10_listagem.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | O título do carrossel de filmes da home leva aos adicionados recentemente | Regressão | 10_listagem.robot | 1,4s | 1,3s | = igual | print (Artifacts) |
| ✅ | O título do carrossel de séries da home leva aos adicionados recentemente | Regressão | 10_listagem.robot | 1,3s | 1,4s | = igual | print (Artifacts) |
| ✅ | Entrar na lista pelo Início começa do topo, sem filtro guardado | Regressão | 11_voltar_para_lista.robot | 2,1s | 1,9s | = igual | print (Artifacts) |
| ✅ | Voltar do título mantém a busca digitada | Regressão | 11_voltar_para_lista.robot | 1,8s | 1,6s | = igual | print (Artifacts) |
| ✅ | A caixa Atualizar automaticamente guarda a escolha | Regressão | 12_configuracoes.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Havendo versão mais nova aparece o botão Atualizar | Regressão | 12_configuracoes.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | Minhas informações do administrador não tem vencimento | Regressão | 12_configuracoes.robot | 1,1s | 1,2s | = igual | print (Artifacts) |
| ✅ | Minhas informações do pagante de 4 telas mostra o próximo plano | Regressão | 12_configuracoes.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | Minhas informações mostra ativação, expiração e plano do cliente | Regressão | 12_configuracoes.robot | 1,3s | 1,2s | = igual | print (Artifacts) |
| ✅ | Versão do sistema mostra a versão e confirma que está atualizada | Regressão | 12_configuracoes.robot | 1,2s | 1,2s | = igual | print (Artifacts) |
| ✅ | No login de verdade a tela não mostra as contas de exemplo | Regressão | 13_login_firebase.robot | 0,6s | 0,6s | = igual | print (Artifacts) |
| ✅ | Senha errada no Firebase mostra a mensagem única | Regressão | 13_login_firebase.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Canais vistos recentemente mostra os 3 últimos, do mais recente para o mais antigo | Regressão | 14_tv_ao_vivo.robot | 6,1s | 6,0s | = igual | print (Artifacts) |
| ✅ | Canal fora do ar avisa dentro da prévia | Regressão | 14_tv_ao_vivo.robot | 2,3s | 2,2s | = igual | print (Artifacts) |
| ✅ | No celular a prévia se encaixa sem barra de rolagem lateral | Regressão | 14_tv_ao_vivo.robot | 4,2s | 4,1s | = igual | print (Artifacts) |
| ✅ | Parar o foco num canal toca a prévia sem som | Regressão | 14_tv_ao_vivo.robot | 3,7s | 3,6s | = igual | print (Artifacts) |
| ✅ | Cancelar a contagem deixa o episódio terminar sem pular | Regressão | 15_proximo_episodio.robot | 9,4s | 9,3s | = igual | print (Artifacts) |
| ✅ | Filme não tem botão Próximo episódio | Regressão | 15_proximo_episodio.robot | 4,8s | 4,8s | = igual | print (Artifacts) |
| ✅ | No último episódio da série não há próximo nem contagem | Regressão | 15_proximo_episodio.robot | 11,4s | 11,4s | = igual | print (Artifacts) |
| ✅ | No último episódio da temporada, Próximo episódio passa para a temporada seguinte | Regressão | 15_proximo_episodio.robot | 2,0s | 2,0s | = igual | print (Artifacts) |
| ✅ | Perto do fim aparece a contagem e o próximo começa sozinho | Regressão | 15_proximo_episodio.robot | 7,9s | 7,9s | = igual | print (Artifacts) |
| ✅ | Episódios mostra a lista da temporada com o episódio atual destacado | Regressão | 16_episodios_recarregar.robot | 2,0s | 2,0s | = igual | print (Artifacts) |
| ✅ | No celular a barra do player e a lista de episódios cabem na tela | Regressão | 16_episodios_recarregar.robot | 2,3s | 2,4s | = igual | print (Artifacts) |
| ✅ | Recarregar um canal ao vivo reabre o canal | Regressão | 16_episodios_recarregar.robot | 3,4s | 3,4s | = igual | print (Artifacts) |
| ✅ | Recarregar volta o vídeo do mesmo ponto | Regressão | 16_episodios_recarregar.robot | 3,3s | 3,3s | = igual | print (Artifacts) |
| ✅ | Título sem trailer não mostra o botão | Regressão | 17_trailer.robot | 4,0s | 4,2s | = igual | print (Artifacts) |
| ✅ | Voltar do trailer retorna ao detalhe | Regressão | 17_trailer.robot | 2,3s | 2,5s | = igual | print (Artifacts) |
| ✅ | Apagar tira a última letra e Limpar esvazia o campo | Regressão | 18_teclado_na_tela.robot | 1,6s | 1,6s | = igual | print (Artifacts) |
| ✅ | Esc fecha o teclado e o texto fica | Regressão | 18_teclado_na_tela.robot | 1,8s | 1,8s | = igual | print (Artifacts) |
| ✅ | Na TV o foco na busca abre o teclado e as setas andam pelas teclas | Regressão | 18_teclado_na_tela.robot | 1,8s | 1,8s | = igual | print (Artifacts) |
| ✅ | No celular o campo usa o teclado do próprio aparelho | Regressão | 18_teclado_na_tela.robot | 1,8s | 1,8s | = igual | print (Artifacts) |
| ✅ | Conta que não existe mostra a mensagem única | Regressão | 19_producao.robot | 1,3s | 1,3s | = igual | print (Artifacts) |
| ✅ | Esqueci minha senha abre sem erro | Regressão | 19_producao.robot | 0,5s | 0,5s | = igual | print (Artifacts) |
| ✅ | Tela interna sem login manda para a tela de entrar | Regressão | 19_producao.robot | 0,7s | 0,7s | = igual | print (Artifacts) |
| ✅ | Importar a lista por link M3U | Smoke/Sanity | 01_importar_lista.robot | 1,0s | 1,1s | = igual | print (Artifacts) |
| ✅ | Importar com usuário e senha do provedor leva à criação do perfil | Smoke/Sanity | 01_importar_lista.robot | 1,1s | 1,2s | = igual | print (Artifacts) |
| ✅ | Quem ainda não entrou cai na tela de entrar | Smoke/Sanity | 01_importar_lista.robot | 0,5s | 0,6s | = igual | print (Artifacts) |
| ✅ | A home mostra as seções com a contagem da lista | Smoke/Sanity | 02_perfis_home.robot | 1,4s | 1,3s | = igual | print (Artifacts) |
| ✅ | Criar o primeiro perfil abre a home com saudação | Smoke/Sanity | 02_perfis_home.robot | 1,2s | 1,3s | = igual | print (Artifacts) |
| ✅ | A série mostra temporadas e episódios | Smoke/Sanity | 03_catalogo.robot | 2,0s | 2,0s | = igual | print (Artifacts) |
| ✅ | Favoritar um filme coloca ele em Favoritos | Smoke/Sanity | 03_catalogo.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | Filmes lista os pôsteres e a categoria muda a lista | Smoke/Sanity | 03_catalogo.robot | 1,4s | 1,4s | = igual | print (Artifacts) |
| ✅ | A home da demonstração mostra continuar assistindo e jogos de exemplo | Smoke/Sanity | 04_demonstracao.robot | 1,1s | 1,2s | = igual | print (Artifacts) |
| ✅ | A raiz do site leva às telas que ficam na pasta app | Smoke/Sanity | 05_login_app.robot | 0,5s | 0,5s | = igual | print (Artifacts) |
| ✅ | Cinco erros seguidos bloqueiam por alguns minutos | Smoke/Sanity | 05_login_app.robot | 2,4s | 2,5s | = igual | print (Artifacts) |
| ✅ | Entrar com usuário e senha certos leva à escolha de perfil | Smoke/Sanity | 05_login_app.robot | 1,1s | 1,2s | = igual | print (Artifacts) |
| ✅ | Senha errada mostra a mensagem única | Smoke/Sanity | 05_login_app.robot | 1,0s | 1,1s | = igual | print (Artifacts) |
| ✅ | O usuário criado consegue entrar | Smoke/Sanity | 06_criar_usuario.robot | 2,1s | 2,1s | = igual | print (Artifacts) |
| ✅ | A home destaca TV ao Vivo, Filmes e Séries | Smoke/Sanity | 07_home_perfil_plano.robot | 1,1s | 1,2s | = igual | print (Artifacts) |
| ✅ | Contratar com plano ativo empilha para depois do atual | Smoke/Sanity | 07_home_perfil_plano.robot | 1,1s | 1,2s | = igual | print (Artifacts) |
| ✅ | Canal ao vivo (HLS) toca | Smoke/Sanity | 08_player.robot | 2,5s | 2,6s | = igual | print (Artifacts) |
| ✅ | O filme toca e o tempo avança | Smoke/Sanity | 08_player.robot | 2,6s | 2,6s | = igual | print (Artifacts) |
| ✅ | Voltar ao filme retoma de onde parou | Smoke/Sanity | 08_player.robot | 4,7s | 4,8s | = igual | print (Artifacts) |
| ✅ | Celular em pé (390x844) — nada passa da largura | Smoke/Sanity | 09_responsivo.robot | 9,2s | 8,4s | ▲ +0,8s (+10%) | print (Artifacts) |
| ✅ | O combo ordena de A até Z e de Z até A | Smoke/Sanity | 10_listagem.robot | 1,9s | 2,0s | = igual | print (Artifacts) |
| ✅ | Voltar do título devolve a lista na mesma altura, com a mesma ordem e categoria | Smoke/Sanity | 11_voltar_para_lista.robot | 2,2s | 2,3s | = igual | print (Artifacts) |
| ✅ | Perfil leva à tela Configurações com os cinco botões | Smoke/Sanity | 12_configuracoes.robot | 1,2s | 1,3s | = igual | print (Artifacts) |
| ✅ | Administrador cria usuário chamando a função do servidor com o seu token | Smoke/Sanity | 13_login_firebase.robot | 1,4s | 1,6s | = igual | print (Artifacts) |
| ✅ | Entrar pelo Firebase leva à escolha de perfil | Smoke/Sanity | 13_login_firebase.robot | 1,7s | 1,4s | = igual | print (Artifacts) |
| ✅ | Apertar OK com a prévia tocando abre o canal em tela cheia | Smoke/Sanity | 14_tv_ao_vivo.robot | 4,7s | 4,4s | = igual | print (Artifacts) |
| ✅ | Próximo episódio começa o episódio seguinte | Smoke/Sanity | 15_proximo_episodio.robot | 2,7s | 2,8s | = igual | print (Artifacts) |
| ✅ | Escolher outro episódio no painel começa sem voltar para o detalhe | Smoke/Sanity | 16_episodios_recarregar.robot | 2,8s | 2,8s | = igual | print (Artifacts) |
| ✅ | Título com trailer mostra o botão e o trailer abre em tela cheia | Smoke/Sanity | 17_trailer.robot | 2,0s | 2,2s | = igual | print (Artifacts) |
| ✅ | Digitar "ação" com acento e cedilha | Smoke/Sanity | 18_teclado_na_tela.robot | 1,3s | 1,4s | = igual | print (Artifacts) |
| ✅ | O endereço do site abre a tela de entrar | Smoke/Sanity | 19_producao.robot | 0,5s | 0,6s | = igual | print (Artifacts) |

## Commits do pacote
- [`83c01f5`](https://github.com/CaduCondo/cineHomeTV/commit/83c01f5d057a385f7a1dd3adaa6505fb343895de) Relatório no layout do modelo do Cadu: faixa de status, KPIs com instáveis, rodadas, últimas 3, lentos/rápidos, commits e evidências, como …
