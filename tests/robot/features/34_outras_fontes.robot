Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: sinopse, elenco, episódio e biografia vindos de outras fontes (pedido do Cadu, 30/dez/2026).
...               Quando o provedor da lista e o TMDB não trazem o texto, o app procura na Wikipédia (pt, depois en), no TVmaze
...               (séries: elenco com personagem e sinopse do episódio) e no Wikidata. Nos testes essas fontes são FALSAS
...               (AppLib bloqueia a internet delas por padrão). Provedor falso: "Filme Sem Sinopse - 2026" não tem sinopse nem elenco.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    detalhe    outras-fontes

*** Test Cases ***
Cenário: Filme sem sinopse no provedor mostra a da Wikipédia, mesmo com " - 2026" no nome
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a Wikipédia em "pt" conhece "Filme Sem Sinopse" e diz "Filme Sem Sinopse é um filme documentário sobre um pintor."
    Quando abro o filme "Filme Sem Sinopse"
    Então vejo o texto "é um filme documentário sobre um pintor."
    E não vejo o texto "Sem sinopse nesta lista."

Cenário: Sem nenhuma fonte, a tela continua dizendo que não há sinopse (sem travar nem dar erro)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Filme Sem Sinopse"
    Então vejo o texto "Sem sinopse nesta lista."
    E vejo o texto "Sem elenco nesta lista."

Cenário: Série sem elenco ganha o elenco com personagem e a sinopse do episódio vindos do TVmaze
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TVmaze conhece a série "Série Sem Elenco" de 2019 com o ator "Marina Lopes" no papel de "Lia" e o episódio 1 dizendo "Lia descobre o segredo da cidade."
    Quando abro a seção "Séries"
    E busco por "Série Sem Elenco"
    E abro o primeiro título
    Então vejo o texto "Marina Lopes"
    E vejo o texto "Lia"
    E vejo o texto "Lia descobre o segredo da cidade."
    E não vejo o texto "Sem elenco nesta lista."

Cenário: Página do ator sem biografia no TMDB mostra a da Wikipédia
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a Wikipédia em "pt" conhece "Ana Souza" e diz "Ana Souza é uma atriz brasileira de teatro e televisão."
    Quando abro a página "/ator.html?nome=Ana%20Souza"
    Então vejo o texto "é uma atriz brasileira de teatro e televisão."
    E não vejo o texto "Sem mais informações sobre esta pessoa."

Cenário: Página homônima que não é de pessoa do meio artístico é ignorada
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a Wikipédia em "pt" conhece "Ana Souza" e diz "Ana Souza é um bairro da cidade de Lisboa."
    Quando abro a página "/ator.html?nome=Ana%20Souza"
    Então vejo o texto "Não foi possível buscar a foto e as informações agora"
    E não vejo o texto "bairro da cidade de Lisboa"
