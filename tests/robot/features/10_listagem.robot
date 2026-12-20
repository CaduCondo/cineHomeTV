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
    E não vejo o texto "Maré Baixa"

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

Cenário: Em Todos aparecem os filtros Ano de lançamento, Gênero, Nota, País e Plataforma de streaming
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    Então vejo os filtros "Ano de lançamento, Gênero, Nota, País, Plataforma de streaming"
    E o filtro "País" está desligado por falta de dados

Cenário: Cada filtro escolhido restringe mais a lista
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    E escolho no filtro "Gênero" a opção "Drama/Romance"
    Então vejo o texto "A Margem do Rio"
    E vejo o texto "Silêncio de Inverno"
    Quando escolho no filtro "Nota" a opção "8,00 ou mais"
    Então vejo o texto "Silêncio de Inverno"
    E não vejo o texto "A Margem do Rio"
    E não vejo o texto "Horizonte Partido"

Cenário: O filtro Plataforma de streaming mostra só os títulos daquele streaming
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    E escolho no filtro "Plataforma de streaming" a opção "Netflix"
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
