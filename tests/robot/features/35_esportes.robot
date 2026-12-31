Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: Esportes do dia (pedido do CaDu, 31/dez/2026, issue #367).
...               Os jogos de hoje vêm da programação dos canais de esporte; cada um fica no SEU esporte, com o fundo do SEU esporte
...               (nunca campo de futebol atrás de hóquei ou NBA). Cada jogo tem "Ir para o canal" e, se ainda não começou, "Lembrar".
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        esportes

*** Test Cases ***
Cenário: O menu lateral tem Esportes depois de Kids e leva à tela
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a tela "filmes.html"
    Então vejo no menu lateral o item Esportes depois de Kids

Cenário: Cada jogo aparece no seu esporte, com o fundo do seu esporte
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a tela "esportes.html"
    Então o jogo "NBA: Lakers x Celtics" está em "basquete" com fundo de basquete
    E o jogo "NHL: Bruins x Rangers" está em "hoquei" com fundo de hóquei
    E o jogo "Brasileirão: Flamengo x Palmeiras" está em "futebol" com fundo de futebol
    E o jogo "Tigres x Leões" está em "outros" com fundo de outros
    E não vejo o programa "Mesa Redonda" nos Esportes

Cenário: Filtrar por esporte mostra só os jogos dele
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a tela "esportes.html"
    E escolho o esporte "hoquei" em Esportes
    Então em Esportes vejo só os jogos "NHL: Bruins x Rangers"

Cenário: Jogo que ainda não começou pode ser lembrado e tem o botão de ir ao canal
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a tela "esportes.html"
    E marco o lembrete do jogo "Tigres x Leões"
    Então o lembrete do jogo "Tigres x Leões" está marcado
    E o jogo "Tigres x Leões" tem o botão de ir para o canal

Cenário: Jogo de futebol com escalação publicada mostra o campo com os dois times
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a fonte de dados tem a escalação de "Flamengo" x "Palmeiras"
    Quando abro a tela "esportes.html"
    E abro a escalação do jogo "Flamengo x Palmeiras"
    Então vejo o campo com 11 jogadores de "Flamengo" e 11 de "Palmeiras"

Cenário: Escalação que ainda não saiu explica em vez de mostrar campo vazio
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a fonte de dados diz que a escalação de "Flamengo" x "Palmeiras" ainda não saiu
    Quando abro a tela "esportes.html"
    E abro a escalação do jogo "Flamengo x Palmeiras"
    Então a escalação avisa "ainda não saiu"

Cenário: Mais informações mostra campeonato, estádio, árbitro, lances e estatísticas, e cabe na tela
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a fonte de dados tem a escalação de "Flamengo" x "Palmeiras"
    Quando abro a tela "esportes.html"
    E abro as informações do jogo "Flamengo x Palmeiras" na aba "resumo"
    Então as informações mostram "Estádio Teste"
    E as informações mostram "Árbitro Teste"
    Quando abro as informações do jogo "Flamengo x Palmeiras" na aba "lances"
    Então as informações mostram "Artilheiro Teste"
    E as informações cabem na tela sem rolagem

Cenário: Jogo que a fonte não conhece diz o motivo e ainda deixa ir ao canal
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a fonte de dados não conhece o jogo de "Flamengo" x "Palmeiras"
    Quando abro a tela "esportes.html"
    E abro as informações do jogo "Flamengo x Palmeiras" na aba "resumo"
    Então as informações mostram "Não encontrei este jogo"
    E as informações mostram "Ir para o canal"

Cenário: Os filtros de esporte ficam todos em uma linha
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a tela "esportes.html"
    Então os filtros de esporte ficam em uma linha

Cenário: A Home mostra o bloco Jogos do dia com os jogos de verdade e leva à tela de Esportes
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a tela "home.html"
    Então o bloco Jogos do dia da Home mostra "Lakers"
    E o bloco Jogos do dia da Home não tem o aviso "Em breve"
