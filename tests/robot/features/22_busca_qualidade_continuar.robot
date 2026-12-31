Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: busca no topo, qualidade da imagem e continuar assistindo (issue #119).
...               Busca junto do Ordenar; na TV o teclado na tela flutua sem mexer na página e nos outros aparelhos
...               vale o teclado do aparelho. Configurações › Qualidade da imagem vale para a TV ao Vivo e para filmes
...               com mais de uma versão (a Automática desce sozinha). A lista de canais volta no grupo de onde o canal
...               foi assistido; Filmes volta no título aberto e a capa mostra a barrinha do que já foi assistido.
...               Provedor falso: "Duas Versões" existe também em 4K, e a 4K está fora do ar.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        assistir

*** Test Cases ***
Cenário: A busca fica no topo, junto do Ordenar
    [Tags]    sanity    listagem
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então a busca fica na barra do topo, ao lado do Ordenar

Cenário: Na TV o teclado flutua por cima e não mexe na página
    [Tags]    listagem
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a seção "Filmes"
    E guardo a posição do menu de categorias
    Quando o foco entra no campo de busca
    Então o teclado aparece flutuando por cima da tela
    E o menu de categorias continua no mesmo lugar

Cenário: No computador a busca usa o teclado do próprio aparelho
    [Tags]    listagem
    Dado que estou num computador
    E que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E o foco entra no campo de busca
    Então o teclado na tela está fechado

Cenário: A qualidade escolhida em Configurações vale para o canal
    [Tags]    tvaovivo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E escolho "HD" em Configurações › Qualidade da imagem
    Quando abro a TV ao Vivo
    E busco "max" na coluna de canais
    E abro o canal "Esporte Max"
    Então o vídeo está tocando há 1 segundos
    E o botão Qualidade mostra "HD"

Cenário: Filme em duas versões: a que não abre passa sozinha para a outra
    [Tags]    player
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Duas Versões"
    E abro o título "Duas Versões"
    E toco em "Assistir"
    Então o player está tocando o arquivo "1003.mp4"

Cenário: A lista de canais volta no grupo de onde o canal foi assistido
    [Tags]    sanity    tvaovivo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E seguro o canal "Canal 3 HD"
    E escolho a categoria de canais "Favoritos"
    E abro o canal "Canal 3 HD"
    E o vídeo está tocando há 1 segundos
    E aperto Voltar no controle
    E escolho a categoria de canais "Todos"
    E escolho a categoria de canais "Abertos"
    E abro o canal "Canal 3 HD"
    E aperto Voltar no controle
    Então as colunas abrem por cima do vídeo com "Favoritos" e "Canal 3 HD" selecionados

Cenário: Filme assistido: volta no título, mostra a barrinha e continua de onde parou
    [Tags]    sanity    player
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    Então o vídeo está tocando há 3 segundos
    Quando toco em Voltar no player
    Então vejo o botão "Continuar de 0:0"
    E a prévia do título mostra a barrinha de quanto foi assistido
    Quando toco na seta Voltar
    Então o título em foco é "Título Único"
    E a capa de "Título Único" tem a barrinha de quanto foi assistido
