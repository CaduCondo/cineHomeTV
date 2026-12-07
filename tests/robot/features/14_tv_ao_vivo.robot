Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: TV ao Vivo com prévia do canal em foco e "Canais vistos recentemente" (issue #61).
...               Usa o provedor falso (tests/mock), que tem canais HLS que tocam de verdade.
Resource          ../resources/passos.resource
Library           Collections
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        tvaovivo

*** Test Cases ***
Cenário: Parar o foco num canal toca a prévia sem som
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E paro o foco no canal "Canal 1 HD"
    Então a prévia está tocando "Canal 1 HD" sem som
    E vejo o texto "Aperte OK para assistir"
    E a grade mostra 4 colunas

Cenário: Apertar OK com a prévia tocando abre o canal em tela cheia
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E paro o foco no canal "Canal 1 HD"
    Então a prévia está tocando "Canal 1 HD" sem som
    Quando pressiono a seta "Enter"
    Então estou na página "player.html"
    E o vídeo está tocando há 1 segundos

Cenário: Canal fora do ar avisa dentro da prévia
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E busco por "Fora do Ar"
    E paro o foco no canal "Canal Fora do Ar"
    Então a prévia avisa "fora do ar"

Cenário: Canais vistos recentemente mostra os 3 últimos, do mais recente para o mais antigo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E assisti aos canais "Canal 1 HD", "Canal 3 HD" e "Canal 4 HD"
    Quando abro a TV ao Vivo
    E escolho a categoria "Canais vistos recentemente"
    Então vejo o texto "Canais vistos recentemente (3)"
    E os canais aparecem nesta ordem: "Canal 4 HD", "Canal 3 HD" e "Canal 1 HD"

Cenário: No celular a prévia se encaixa sem barra de rolagem lateral
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E paro o foco no canal "Canal 1 HD"
    Então a prévia está tocando "Canal 1 HD" sem som
    E a grade mostra 2 colunas
    E percorro a tela e nada passa da largura
