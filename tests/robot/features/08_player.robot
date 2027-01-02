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
    E o vídeo parou de carregar e o botão fica centralizado embaixo da mensagem

Cenário: Filme 4K que o aparelho não toca oferece a versão comum
    [Documentation]    Issue #94: o filme 4K/HDR da lista real não tocava e a mensagem não dizia o que fazer.
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Morro Teste 4K"
    E abro o primeiro título
    E toco em "Assistir"
    Então vejo o texto "Este vídeo é 4K/HDR"
    E vejo o botão "Assistir outra versão: Morro Teste"
    Quando toco em "Assistir outra versão: Morro Teste"
    Então o vídeo está tocando há 1 segundos

Cenário: Provedor que recusa o vídeo mostra o motivo certo
    [Documentation]    Issue #94: antes um 403 do provedor aparecia como "formato que o aparelho não toca".
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Filme Recusado"
    E abro o primeiro título
    E toco em "Assistir"
    Então vejo o texto "O provedor da lista recusou este vídeo"
    E vejo o botão "Tentar de novo"

Cenário: Canal que virou o aviso de "serviço expirado" explica que a lista venceu
    [Documentation]    Pedido do Cadu (13/dez/2026): com a assinatura vencida o provedor troca o canal por um vídeo
    ...    de 10 s "Your service has expired" e o app tocava esse vídeo sem explicar nada.
    Dado que entrei com a lista "vence-agora" e o perfil "Admin"
    Quando abro a seção "TV ao Vivo"
    E abro o canal "Canal 1 HD"
    Então vejo o texto "A assinatura da lista do provedor venceu"
    E vejo o botão "Atualizar lista"
    Quando toco em "Atualizar lista"
    Então estou na página "lista.html"

Cenário: Filme recusado porque a lista venceu diz o motivo certo
    [Documentation]    Pedido do Cadu (13/dez/2026): o filme da lista vencida aparecia como "formato que o aparelho não toca".
    Dado que entrei com a lista "vence-agora" e o perfil "Admin"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    Então vejo o texto "A assinatura da lista do provedor venceu"
    E não vejo o texto "formato que o aparelho não toca"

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

Cenário: Lista renovada no provedor toca mesmo com a data antiga guardada no app
    [Documentation]    O app guardou o vencimento da importação; se o provedor renovou, ele não pode acusar "venceu" só pela data velha: confere com o painel.
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a assinatura da lista venceu no provedor
    Quando abro a seção "TV ao Vivo"
    E abro o canal "Canal 1 HD"
    Então o vídeo está tocando há 1 segundos
    E não vejo o texto "A assinatura da lista do provedor venceu"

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
    Quando toco em Voltar no player
    Então vejo o botão "Continuar"
    Quando toco em "Continuar"
    Então o vídeo retomou em 2.5 segundos
