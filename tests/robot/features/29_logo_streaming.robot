Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: logomarca do streaming em filmes e séries (#237 filmes, #239 séries; pedido do CaDu, 27/dez/2026).
...               O streaming vem da categoria da lista do provedor (Netflix, Disney+, Max...). Provedor falso: filmes 10 e 12 na "Netflix",
...               filme 11 na "Disney+", série "Série Streaming Max" na "Max". Título sem streaming não mostra marca.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    streaming

*** Test Cases ***
Cenário: A capa do filme da Netflix NÃO mostra a marca; ela vive só na tela do título (#237, #429)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Streaming"
    E escolho a categoria "Netflix"
    Então a capa "Noites de Vidro" não mostra marca de streaming

Cenário: Filme sem streaming não mostra marca (#237)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    Então a capa "Silêncio de Inverno" não mostra marca de streaming

Cenário: A capa da série da Max também não mostra a marca (#239, #429)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Séries"
    Então a capa "Série Streaming Max" não mostra marca de streaming

Cenário: A tela do filme mostra a marca do streaming só abaixo da prévia (#237, #403)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Filme Streaming 10"
    Então a tela do título mostra a marca do streaming "netflix"
