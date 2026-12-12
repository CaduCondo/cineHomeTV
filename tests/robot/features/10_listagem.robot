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

Cenário: O menu de Séries não tem Nos Cinemas e tem Emmy Awards no lugar do Oscar
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Séries"
    Então o menu de Séries segue a ordem pedida
    E não vejo o texto "Nos Cinemas"

Cenário: Em Todos aparecem os filtros Ano, País, Streaming, Gênero e Nota
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    Então vejo os filtros "Ano, País, Streaming, Gênero, Nota"
    E o filtro "País" está desligado por falta de dados

Cenário: Cada filtro escolhido restringe mais a lista
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    E escolho no filtro "Gênero" a opção "Drama"
    Então vejo o texto "A Margem do Rio"
    E vejo o texto "Silêncio de Inverno"
    Quando escolho no filtro "Nota" a opção "8,00 ou mais"
    Então vejo o texto "Silêncio de Inverno"
    E não vejo o texto "A Margem do Rio"
    E não vejo o texto "A Origem"

Cenário: O filtro Streaming mostra só os títulos daquele streaming
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    E escolho no filtro "Streaming" a opção "Netflix"
    Então vejo 3 pôsteres
    E vejo o texto "Noites de Vidro"

Cenário: Fora de Todos os filtros não aparecem
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Últimos Incluídos"
    Então não vejo os filtros

Cenário: Categoria sem fonte de dados explica o motivo em vez de ficar vazia sem aviso
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Top Semanal"
    Então vejo o texto "A lista do provedor não informa"

Cenário: O menu não tem barra de rolagem própria
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Séries"
    Então o menu não tem barra de rolagem própria

Cenário: O título do carrossel de filmes da home leva aos adicionados recentemente
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando toco no título "Últimos filmes adicionados"
    Então estou na página "filmes.html"
    E o botão selecionado do menu é "Últimos Incluídos"

Cenário: O título do carrossel de séries da home leva aos adicionados recentemente
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando toco no título "Últimas séries adicionadas"
    Então estou na página "series.html"
    E o botão selecionado do menu é "Últimos Incluídos"
