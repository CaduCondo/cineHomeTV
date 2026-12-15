Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: filmes, séries, busca e Minha lista.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo

*** Test Cases ***
Cenário: Filmes lista os pôsteres e a categoria muda a lista
    [Tags]    smoke
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então vejo o texto "Todos · 300 títulos"
    Quando escolho a categoria "Gênero"
    E escolho a categoria "Drama/Romance"
    Então vejo o texto "Drama/Romance ·"
    E a página não tem erros de script

Cenário: A busca encontra o título pelo nome
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    Então vejo 1 pôsteres

Cenário: Add Lista vira Remover da Lista e o filme aparece na Minha lista de Filmes
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Add Lista"
    Então vejo o texto "Remover da Lista"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Minha Lista de Filmes"
    Então vejo o texto "Título Único"
    E vejo o texto "Minha Lista de Filmes (1)"

Cenário: Remover da Lista tira o filme da Minha lista
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Add Lista"
    E toco em "Remover da Lista"
    Então vejo o texto "Add Lista"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Minha Lista de Filmes"
    Então vejo o texto "Sua lista está vazia"

Cenário: O filme da Minha lista não aparece na Minha lista de Séries
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Add Lista"
    Quando abro a página "/series.html"
    Então vejo o texto "Minha Lista de Séries (0)"

Cenário: A série mostra temporadas e episódios
    [Tags]    smoke
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Séries"
    E abro o primeiro título
    Então vejo o texto "Temporada 1"
    E vejo 6 episódios
    Quando escolho a temporada "Temporada 2"
    Então vejo 3 episódios

Cenário: TV ao Vivo lista os canais
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    Então vejo o texto "Todos · 29 canais"
