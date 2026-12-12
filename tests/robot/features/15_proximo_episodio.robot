Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: no player da série, botão Próximo episódio e contagem automática no fim (issue #62).
...               A série do provedor falso tem a temporada 1 com 6 episódios e a temporada 2 com 3 (vídeos de 30 s).
...               Em episódio curto a contagem usa no máximo 1/3 da duração (aqui, 10 s).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        player

*** Test Cases ***
Cenário: Próximo episódio começa o episódio seguinte
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 1 da temporada 1
    Quando toco em Próximo episódio
    Então o player mostra "S01E02"
    E o vídeo está tocando há 1 segundos

Cenário: No último episódio da temporada, Próximo episódio passa para a temporada seguinte
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 6 da temporada 1
    Quando toco em Próximo episódio
    Então o player mostra "S02E01"

Cenário: Perto do fim aparece a contagem e o próximo começa sozinho
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 1 da temporada 1
    Quando pulo o vídeo para faltar 6 segundos
    Então vejo o texto "Próximo episódio em"
    E vejo o botão "Cancelar"
    E o player mostra "S01E02"

Cenário: Nos créditos aparece o cartão com a cena do próximo episódio e o botão começa ele na hora
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 1 da temporada 1
    Quando pulo o vídeo para faltar 8 segundos
    Então aparece no canto o cartão do próximo episódio "S01E02" com a cena dele
    Quando toco em Próximo episódio no cartão
    Então o player mostra "S01E02"
    E o vídeo está tocando há 1 segundos

Cenário: Cancelar a contagem deixa o episódio terminar sem pular
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 1 da temporada 1
    Quando pulo o vídeo para faltar 6 segundos
    E toco em "Cancelar"
    Então não há contagem do próximo episódio
    Quando o vídeo termina
    Então o player mostra "S01E01"
    E não há contagem do próximo episódio

Cenário: No último episódio da série não há próximo nem contagem
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 3 da temporada 2
    Então não há botão Próximo episódio
    Quando pulo o vídeo para faltar 6 segundos
    E o vídeo termina
    Então o player mostra "S02E03"
    E não há contagem do próximo episódio

Cenário: Filme não tem botão Próximo episódio
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    Então o vídeo está tocando há 1 segundos
    E não há botão Próximo episódio
