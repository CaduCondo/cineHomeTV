Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: atalho Episódios no rodapé do player (trocar sem sair do vídeo) e botão Recarregar (issue #63).
...               Filme/série: Recarregar fica em Reportar > Travando ou carregando (issue #104); ao vivo, na barra de cima.
...               A série do provedor falso tem 6 episódios na temporada 1 (vídeos de 30 s); "Canal 1 HD" é ao vivo (HLS).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        player

*** Test Cases ***
Cenário: Episódios mostra a lista da temporada com o episódio atual destacado
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 2 da temporada 1
    Quando toco em Episódios na barra do player
    Então vejo 6 episódios no painel
    E o episódio destacado é "E2"

Cenário: Escolher outro episódio no painel começa sem voltar para o detalhe
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 2 da temporada 1
    Quando toco em Episódios na barra do player
    E escolho o episódio "E4" no painel
    Então estou na página "player.html"
    E o player mostra "S01E04"
    E o vídeo está tocando há 1 segundos

Cenário: Recarregar (em Reportar > Travando ou carregando) volta o vídeo do mesmo ponto
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E o vídeo está em 15 segundos
    E toco em Recarregar no Reportar
    Então o vídeo recarrega e volta a tocar de 15 segundos

Cenário: Recarregar um canal ao vivo reabre o canal
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E busco o canal "Canal 1 HD"
    E abro o primeiro canal
    E o vídeo está tocando há 1 segundos
    E o vídeo está em 0 segundos
    E toco em Recarregar na barra do player
    Então o vídeo recarrega e volta a tocar

Cenário: No celular a barra do player e a lista de episódios cabem na tela
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 2 da temporada 1
    Quando toco em Episódios na barra do player
    Então vejo 6 episódios no painel
    E percorro a tela e nada passa da largura
