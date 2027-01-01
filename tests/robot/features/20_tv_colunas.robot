Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: TV ao Vivo em colunas (issues #98, #99, #100, #101 e #102).
...               Categorias | Canais | Prévia + Programação, com busca em cada coluna, favoritar segurando,
...               programação do canal (gravação do que passou e lembrete do que vai passar), barra de ícones
...               e canais repetidos (SD/HD/FHD/4K) juntos num só, com qualidade automática.
...               Provedor falso (tests/mock): "Esporte Max" existe em SD, HD, FHD e 4K (a 4K está fora do ar);
...               "Canal 1 HD" guarda gravações; todo canal tem programação de 30 em 30 min.
Resource          ../resources/passos.resource
Library           Collections
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        tvaovivo

*** Test Cases ***
Cenário: A busca da coluna de categorias só procura categorias
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E busco "espor" na coluna de categorias
    Então a coluna de categorias mostra só "Esportes"

Cenário: A busca da coluna de canais só procura dentro da categoria escolhida
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Esportes"
    E busco "esporte" na coluna de canais
    Então a coluna de canais mostra só "Esporte Max"
    Quando busco "fora do ar" na coluna de canais
    Então a coluna de canais está vazia com o aviso "Nenhum canal com esse nome nesta categoria."

Cenário: Canais repetidos em SD, HD, FHD e 4K aparecem uma vez só
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E busco "max" na coluna de canais
    Então a coluna de canais mostra só "Esporte Max"

Cenário: A linha do canal mostra o programa que está passando agora
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    Então a linha do canal "Canal 1 HD" mostra o programa de agora "Programa de agora"

Cenário: A linha do canal mostra a barrinha colorida de quanto do programa de agora já passou (#127)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    Então a linha do canal "Canal 1 HD" tem a barrinha colorida de progresso

Cenário: Os prefixos "24 Horas -" e "Canais -" não aparecem: ficam só "Animes" e "Argentina" nos grupos (#125)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "24 Horas"
    Então a coluna de categorias tem "⏰ Animes"
    Quando escolho a categoria de canais "Outros Países"
    Então a coluna de categorias tem "▶ Argentina"
    E não vejo o texto "24 Horas - Animes"
    E não vejo o texto "Canais - Argentina"

Cenário: Eventos do Dia mostra os canais de "Jogos do Dia" do provedor (#126)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Eventos do Dia"
    Então a coluna de canais mostra só "Jogo Da Rodada"

Cenário: Indicações da Semana sem escolha do administrador avisa em vez de ficar vazia (#126)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Indicações da Semana"
    Então vejo o texto "O administrador ainda não escolheu as indicações da semana."

Cenário: Segurar OK no canal favorita e segurar de novo desfavorita
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E seguro o canal "Canal 3 HD"
    Então o canal "Canal 3 HD" mostra o coração
    Quando escolho a categoria de canais "Favoritos"
    Então a coluna de canais mostra só "Canal 3 HD"
    Quando seguro o canal "Canal 3 HD"
    Então a coluna de canais está vazia com o aviso "Nenhum favorito ainda"

Cenário: No celular, segurar o dedo no canal favorita sem abrir o canal
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E seguro o canal "Canal 4 HD" com o dedo
    Então o canal "Canal 4 HD" mostra o coração
    E estou na página "tv.html"

Cenário: Voltar dentro do canal abre a lista no canal e na categoria em que eu estava
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Abertos"
    E abro o canal "Canal 3 HD"
    E o vídeo está tocando há 1 segundos
    E aperto Voltar no controle
    Então as colunas abrem por cima do vídeo com "Abertos" e "Canal 3 HD" selecionados
    Quando abro o canal "Canal 1 HD"
    Então as colunas de canais estão fechadas
    E o vídeo está tocando há 1 segundos

Cenário: Programa que vai começar vira lembrete e avisa na hora com Acessar canal e Fechar
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 3 HD"
    E escolho um programa que ainda vai começar
    Então vejo o texto "Lembrete marcado"
    Quando chega o horário do programa
    Então vejo o texto "Chegou a hora!"
    E vejo o botão "Acessar canal"
    E vejo o botão "Fechar"
    Quando toco em "Acessar canal"
    Então estou na página "player.html"
    E o vídeo está tocando há 1 segundos

Cenário: Programa que já passou abre a gravação
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 1 HD"
    E escolho um programa que já passou
    Então o player está tocando uma gravação

Cenário: Canal que não guarda gravação avisa em vez de abrir
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 3 HD"
    E escolho um programa que já passou
    Então vejo o texto "Programa indisponível"

Cenário: Barra de ícones no topo da TV ao Vivo
    # Voltar e Início saíram da barra: são a seta do topo esquerdo e o Início do topo direito de todas as telas (14/dez/2026)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    Então não vejo o texto "Ordenar"
    # a coluna lateral tem o Início; o Voltar não é repetido na TV ao Vivo (levaria ao mesmo lugar)
    E não vejo o botão Início
    # Desde 27/dez (#241) os atalhos de seção, o Início e o Perfil foram para o menu lateral de ícones: o topo não existe mais (#253)
    E o menu lateral tem "Início, TV ao Vivo, Filmes, Séries, Kids, Esportes, Perfil, Configurações, Sair" e não há barra no topo

Cenário: Barra de ícones do canal e o botão Programação
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 1 HD"
    E o vídeo está tocando há 1 segundos
    E pressiono a seta "ArrowDown"
    Então os ícones da barra do player são "Canais, Programação, Favorito, Filmes, Séries, Buscar, Faixa de legenda, Faixa de áudio, Diagnóstico"
    Quando toco no ícone "Programação"
    Então vejo o texto "Programação · Canal 1 HD"

Cenário: OK no canal mostra as informações e as opções em vez de pausar
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 1 HD"
    E o vídeo está tocando há 1 segundos
    E pressiono a seta "Enter"
    Então vejo o texto "Programa de agora"
    E vejo o texto "Faixa de legenda"
    E vejo o texto "Faixa de áudio"
    E o vídeo está tocando há 1 segundos

Cenário: A qualidade que não abre desce sozinha para a próxima
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E busco "max" na coluna de canais
    E abro o canal "Esporte Max"
    Então o vídeo está tocando há 1 segundos
    E o botão Qualidade mostra "Automática · FHD"

Cenário: Escolher a qualidade na mão
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E busco "max" na coluna de canais
    E abro o canal "Esporte Max"
    E o vídeo está tocando há 1 segundos
    E pressiono a seta "ArrowDown"
    E toco no ícone "Automática"
    E escolho "HD" no menu do player
    Então o botão Qualidade mostra "HD"
    E o vídeo está tocando há 1 segundos

Cenário: 1º clique no canal abre a prévia e o 2º clique no mesmo canal abre em tela cheia
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E clico uma vez no canal "Canal 3 HD"
    Então estou na página "tv.html"
    E a prévia está tocando "Canal 3 HD" sem som
    Quando clico uma vez no canal "Canal 3 HD"
    Então estou na página "player.html"

Cenário: Colunas sobre o canal têm fundo transparente e o 1º clique só abre a prévia, o 2º abre em tela cheia (#405)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 3 HD"
    E o vídeo está tocando há 1 segundos
    E aperto Voltar no controle
    Então o fundo das colunas deixa ver o canal que está tocando
    Quando clico uma vez no canal "Canal 1 HD"
    Então vejo o texto "Programação · Canal 1 HD"
    E a prévia está tocando "Canal 1 HD" sem som
    E as colunas de canais estão abertas
    Quando clico uma vez no canal "Canal 1 HD"
    Então as colunas de canais estão fechadas
    E o vídeo está tocando há 1 segundos

Cenário: O ícone Canais da barra do canal abre as categorias e canais com fundo transparente (#428)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 1 HD"
    E o vídeo está tocando há 1 segundos
    E pressiono a seta "ArrowDown"
    E toco no ícone "Canais"
    Então as colunas de canais estão abertas
    E o fundo das colunas deixa ver o canal que está tocando

Cenário: Esc com a lista de canais aberta fecha só a lista e continua no canal (#438)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 3 HD"
    E o vídeo está tocando há 1 segundos
    E aperto Voltar no controle
    Então as colunas de canais estão abertas
    Quando aperto Voltar no controle
    Então as colunas de canais estão fechadas
    E estou na página "player.html"
    E o vídeo está tocando há 1 segundos

Cenário: A programação tem abas de data e o canal mostra horário e programa (#173)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 3 HD"
    Então a linha do canal "Canal 3 HD" mostra horário "às" e o nome do programa
    E a programação tem a aba de hoje marcada

Cenário: O controle de data mostra um dia por vez, com setas, e não uma fileira de datas (#346)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 3 HD"
    Então a programação mostra um dia só, "Hoje", com poucos botões
    Quando espero a programação completa
    E toco em "Próximo dia" no controle de data
    Então o controle de data mostra "Amanhã"
    E a lista de programas mostra "Programa de amanhã"
    Quando toco em "Dia anterior" no controle de data
    Então o controle de data mostra "Hoje"
    Quando toco em "Dia anterior" no controle de data
    Então o controle de data mostra "Ontem"
    E a lista de programas mostra "Programa de ontem"

Cenário: Clicar fora da camada da Programação fecha e a TV continua tocando (#347)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 1 HD"
    E o vídeo está tocando há 1 segundos
    E pressiono a seta "ArrowDown"
    E toco no ícone "Programação"
    Então a camada da programação está aberta
    Quando clico fora da camada da programação
    Então a camada da programação está fechada
    E o vídeo está tocando há 1 segundos

Cenário: Esc e o botão ✕ também fecham a camada da Programação (#347)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 1 HD"
    E o vídeo está tocando há 1 segundos
    E pressiono a seta "ArrowDown"
    E toco no ícone "Programação"
    Então a camada da programação está aberta
    Quando aperto Voltar no controle
    Então a camada da programação está fechada
    Quando pressiono a seta "ArrowDown"
    Então os ícones da barra do player são "Canais, Programação, Favorito, Filmes, Séries, Buscar, Faixa de legenda, Faixa de áudio, Diagnóstico"
    Quando toco no ícone "Programação"
    E toco no botão "Fechar a programação"
    Então a camada da programação está fechada

Cenário: Só os canais que aparecem na tela pedem o programa de agora, e recarregar usa o guardado (#348)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    Então só os canais que aparecem na tela pedem o programa de agora
    Quando recarrego a tela
    Então o programa de agora vem do guardado sem perguntar de novo ao provedor

Cenário: A lista mostra antes do clique quais canais guardam programas que já passaram (#393)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    Então a linha do canal "Canal 1 HD" mostra o selo "⏪ 3d"
    E a linha do canal "Canal 3 HD" não mostra selo de gravação
    Quando paro o foco no canal "Canal 1 HD"
    Então vejo o texto "Você pode assistir programas dos últimos 3 dias."
    Quando paro o foco no canal "Canal 3 HD"
    Então vejo o texto "Este canal não guarda programas que já passaram."

Cenário: Programa de dias atrás: dentro do limite toca, fora do limite avisa antes e depois do clique (#394)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 1 HD"
    E espero a programação completa
    E toco em "Dia anterior" no controle de data
    Então o programa "Programa de ontem" mostra a etiqueta "▶ Assistir gravado"
    Quando toco em "Dia anterior" no controle de data
    Então o programa "Programa de 5 dias atrás" mostra a etiqueta "Fora do limite (3 dias)"
    Quando escolho o programa "Programa de 5 dias atrás"
    Então vejo o texto "este canal guarda só os últimos 3 dias"

Cenário: Canal que não guarda programas passados diz "Sem gravação" já na lista (#394)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 3 HD"
    E espero a programação completa
    E toco em "Dia anterior" no controle de data
    Então o programa "Programa de ontem" mostra a etiqueta "Sem gravação"
    Quando escolho o programa "Programa de ontem"
    Então vejo o texto "não guarda gravação"
