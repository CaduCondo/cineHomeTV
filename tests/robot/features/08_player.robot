Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: o player toca filmes e canais ao vivo, avisa quando não dá e retoma de onde parou.
...               Usa vídeos pequenos de teste servidos pelo provedor falso (tests/mock/media).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        player

*** Test Cases ***
Cenário: O filme toca e o tempo avança
    [Tags]    smoke
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    Então estou na página "player.html"
    E o vídeo está tocando há 1 segundos

Cenário: Formato que o navegador não toca avisa e oferece tentar de novo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Formato Estranho"
    E abro o primeiro título
    E toco em "Assistir"
    Então vejo o texto "formato que o aparelho não toca"
    E vejo o botão "Tentar de novo"

Cenário: Canal ao vivo (HLS) toca
    [Tags]    smoke
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E busco o canal "Canal 1 HD"
    E abro o primeiro canal
    Então estou na página "player.html"
    E o vídeo está tocando há 1 segundos

Cenário: Canal fora do ar avisa em vez de ficar parado
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E busco o canal "Canal Fora do Ar"
    E abro o primeiro canal
    Então vejo o texto "fora do ar"
    E vejo o botão "Tentar de novo"

Cenário: Lista vencida no provedor avisa em português em vez de parecer defeito do app
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a assinatura da lista venceu no provedor
    Quando abro a seção "TV ao Vivo"
    E abro o canal "Canal 1 HD"
    Então vejo o texto "A assinatura da sua lista venceu em"
    E vejo o texto "Fale com o seu provedor"

Cenário: Trocar de canal com as setas para o lado
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E escolho a categoria de canais "Abertos"
    E abro o canal "Canal 1 HD"
    Então o vídeo está tocando há 1 segundos
    Quando pressiono a seta "ArrowRight"
    Então vejo o texto "fora do ar"
    Quando pressiono a seta "ArrowRight"
    Então o vídeo está tocando há 1 segundos

Cenário: Voltar ao filme retoma de onde parou
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    Então o vídeo está tocando há 3 segundos
    Quando mexo o mouse
    E toco em "Voltar"
    Então vejo o botão "Continuar"
    Quando toco em "Continuar"
    Então o vídeo retomou em 2.5 segundos
