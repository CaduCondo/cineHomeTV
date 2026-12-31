Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: listagens de Filmes/Séries (título, ordenação, busca, menu com contagens, links da home).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        listagem

*** Test Cases ***
Cenário: A tela mostra o título em maiúsculas e o combo de ordenação
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então vejo o texto "FILMES"
    E vejo o texto "Ordenar"

Cenário: O combo ordena de A até Z e de Z até A
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a ordem "De Z até A"
    Então os títulos estão em ordem za
    Quando escolho a ordem "De A até Z"
    Então os títulos estão em ordem az

Cenário: A busca só filtra a partir da terceira letra
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Ca"
    Então vejo pelo menos 10 pôsteres
    Quando busco por "Cas"
    Então vejo o texto "Casamento por Engano"
    E não vejo o texto "Dunkirk"

Cenário: A busca procura a palavra em qualquer parte do nome
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "asam"
    Então vejo o texto "Casamento por Engano"
    E vejo 1 pôsteres

Cenário: O menu de Filmes tem a ordem pedida e a contagem em cada botão
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então o menu de Filmes segue a ordem pedida
    E vejo o texto "Todos ("

Cenário: O menu de Séries tem Minha Lista de Séries e Gênero
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Séries"
    Então o menu de Séries segue a ordem pedida
    E não vejo o texto "Nos Cinemas"

Cenário: Gênero abre a lista fixa de gêneros do Cadu
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Gênero"
    Então o menu mostra os gêneros do Cadu dentro de Gênero

Cenário: Em Todos aparecem os filtros Ano de lançamento e Nota; País só quando há dados (#192, #209)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    Então vejo os filtros "Ano de lançamento, Nota"
    E não vejo o texto "Ainda sem país"

Cenário: O botão Gênero mostra os filmes do gênero escolhido (o combo de Gênero saiu, #192)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Gênero"
    E escolho a categoria "Drama/Romance"
    Então vejo o texto "A Margem do Rio"
    E vejo o texto "Silêncio de Inverno"

Cenário: O botão Streaming › Netflix mostra só os títulos daquele streaming (#187)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Streaming"
    E escolho a categoria "Netflix"
    Então vejo 3 pôsteres
    E vejo o texto "Noites de Vidro"

Cenário: Fora de Todos os filtros não aparecem
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Adicionados recentemente"
    Então não vejo os filtros

Cenário: O menu não tem barra de rolagem própria
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Séries"
    Então o menu não tem barra de rolagem própria

Cenário: O título do carrossel de filmes da home leva aos adicionados recentemente
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando toco no título "Últimos filmes adicionados"
    Então estou na página "filmes.html"
    E o botão selecionado do menu é "Adicionados recentemente"

Cenário: O título do carrossel de séries da home leva aos adicionados recentemente
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando toco no título "Últimas séries adicionadas"
    Então estou na página "series.html"
    E o botão selecionado do menu é "Adicionados recentemente"

Cenário: Segurar a capa põe o filme na Minha Lista de Filmes e mostra o coração
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E seguro a capa "Título Único"
    Então a capa "Título Único" mostra o coração
    E vejo o texto "Minha Lista de Filmes (1)"
    Quando seguro a capa "Título Único"
    Então a capa "Título Único" não mostra o coração

Cenário: Um clique na capa abre o resumo logo abaixo; o segundo clique abre a página (#399)
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E clico na capa de "Casamento por Engano"
    Então vejo o resumo de "Casamento por Engano" logo abaixo da capa
    Quando clico na capa de "Casamento por Engano"
    Então estou na página "detalhe.html"

Cenário: O resumo fecha ao trocar de categoria ou pelo botão Fechar (#399)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E clico na capa de "Casamento por Engano"
    Então vejo o resumo de "Casamento por Engano" logo abaixo da capa
    Quando fecho o resumo
    Então não vejo o resumo do título
    Quando clico na capa de "Casamento por Engano"
    E escolho a ordem "De Z até A"
    Então não vejo o resumo do título

Cenário: No celular o resumo abre abaixo da capa, cabe na tela e o Fechar tem 44 px (#399)
    Dado que estou num celular de 390x844
    E que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E clico na capa de "Casamento por Engano"
    Então vejo o resumo de "Casamento por Engano" logo abaixo da capa
    E o resumo cabe na tela do celular
