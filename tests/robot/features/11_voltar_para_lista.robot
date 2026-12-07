Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: ao voltar de um título, a lista reaparece com o mesmo filtro, busca, ordem e altura da rolagem.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        listagem

*** Test Cases ***
Cenário: Voltar do título devolve a lista na mesma altura, com a mesma ordem e categoria
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a ordem "De Z até A"
    E rolo a lista até 700 pixels
    E abro o pôster que estiver visível na tela
    Então estou na página "detalhe.html"
    Quando volto da tela do título para a lista
    Então estou na página "filmes.html"
    E a lista está na mesma altura de 700 pixels
    E a ordem escolhida continua "za"
    E o botão selecionado do menu é "Todos"

Cenário: Voltar do título mantém a busca digitada
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Cas"
    E abro o primeiro título
    E volto da tela do título para a lista
    Então o campo de busca continua com "Cas"
    E vejo o texto "Casamento por Engano"

Cenário: Entrar na lista pelo Início começa do topo, sem filtro guardado
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a ordem "De Z até A"
    E abro a página "/home.html"
    E abro a seção "Filmes"
    Então a ordem escolhida continua "az"
    E a lista está na mesma altura de 0 pixels
