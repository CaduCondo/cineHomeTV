Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: perfis e a tela inicial (home).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        perfis    home

*** Test Cases ***
Cenário: Criar o primeiro perfil abre a home com saudação
    [Tags]    smoke
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Então vejo o texto "TV ao Vivo"
    E vejo o texto "Últimos filmes adicionados"
    E a página não tem erros de script

Cenário: A home mostra as seções com a contagem da lista
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Então vejo o texto "300 títulos"
    E vejo o texto "40 séries"
    E vejo o texto "30 canais"

Cenário: Sem escolher perfil a home volta para a escolha de perfil
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html"
    E abro a página "/home.html"
    Então estou na página "home.html"

Cenário: Tela de perfis centralizada, com Novo perfil à direita dos perfis
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html"
    Então os perfis estão centralizados na tela
    E o botão "Novo perfil" fica à direita dos perfis

Cenário: O lápis abaixo do perfil abre a edição de nome, cor e fotinho
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html"
    E toco no lápis do perfil "CaDu"
    Então vejo o texto "Editar perfil"
    E o campo do nome mostra "CaDu"
    E vejo a escolha de cor
    Quando troco o nome para "Cadu Pai" e a cor para "accent"
    E toco exatamente em "Salvar"
    Então vejo o perfil "Cadu Pai" com a cor "accent"

Cenário: Não deixa dois perfis com o mesmo nome
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html"
    E toco no botão Novo perfil
    E preencho o nome do perfil com "cadu"
    E toco exatamente em "Salvar"
    Então vejo o texto "Já existe um perfil com esse nome"
    E estou na página "perfis.html"

Cenário: Editar um perfil para o nome de outro também é recusado
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html"
    E toco no botão Novo perfil
    E preencho o nome do perfil com "Ana"
    E toco exatamente em "Salvar"
    E abro a página "/perfis.html"
    E toco no lápis do perfil "Ana"
    E preencho o nome do perfil com "CaDu"
    E toco exatamente em "Salvar"
    Então vejo o texto "Já existe um perfil com esse nome"

Cenário: No celular os perfis também ficam centralizados e sem rolagem lateral
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html"
    Então os perfis estão centralizados na tela
    E nenhum bloco tem barra de rolagem lateral

Cenário: Criar perfil oferece 10 cores e bastante fotinhos (#247 #249)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html?novo=1"
    Então vejo 10 cores para escolher
    E vejo pelo menos 40 fotinhos para escolher

Cenário: A fotinho escolhida aparece no perfil (#248)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfis.html"
    E toco no lápis do perfil "CaDu"
    E troco a fotinho para "Robô" e a cor para "roxo"
    E toco exatamente em "Salvar"
    Então vejo o perfil "CaDu" com a fotinho "🤖"
    E vejo o perfil "CaDu" com a cor "roxo"
