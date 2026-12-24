Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: barra do topo e Home da rodada de 20/dez/2026 (issues #179, #180, #181, #182 e #183).
...               Menu do Perfil com ícones; Home com UM só cabeçalho (nome do site, saudação, selo de demonstração) dentro da barra;
...               blocos da Home juntos e separados; botão da página atual com o mesmo destaque em toda tela; Início grande no lugar do Voltar na Home.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        home    topo

*** Test Cases ***
Cenário: O menu do Perfil tem um ícone em Perfil, Configurações e Sair (#179)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/home.html"
    E abro o menu do Perfil
    Então cada item do menu do Perfil tem o seu ícone
    E os itens do menu do Perfil têm alvo de toque de 44 px
    E o foco do controle remoto aparece no item do menu do Perfil

Cenário: No celular os itens do menu do Perfil também têm ícone e alvo de toque (#179)
    Dado que estou num celular de 390x844
    Quando entro com o usuário "111111" e a senha "222222"
    E crio o perfil "Ana"
    E abro o menu do Perfil
    Então cada item do menu do Perfil tem o seu ícone
    E os itens do menu do Perfil têm alvo de toque de 44 px

Cenário: A Home tem um único cabeçalho, com o nome do site e a saudação dentro da barra (#180)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/home.html"
    Então vejo um único cabeçalho com o nome do site e a saudação
    E a barra mostra o nome "CaDu"

Cenário: Na demonstração o selo Demonstração fica dentro da barra (#180)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a página "/home.html"
    Então a barra mostra o selo de demonstração
    E vejo um único cabeçalho com o nome do site e a saudação

Cenário: No celular a Home também tem um único cabeçalho e não passa da largura (#180)
    Dado que estou num celular de 390x844
    Quando entro com o usuário "111111" e a senha "222222"
    E crio o perfil "Ana"
    Então estou na página "home.html"
    E vejo um único cabeçalho com o nome do site e a saudação
    E nenhum bloco tem barra de rolagem lateral

Cenário: Atalhos, carrossel de filmes e carrossel de séries ficam próximos e separados (#181)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/home.html"
    Então atalhos e carrosséis ficam próximos e separados

Cenário: O botão da página atual tem sempre o mesmo destaque em TV ao Vivo, Filmes e Séries (#182)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/filmes.html"
    Então o botão destacado da barra é "Filmes"
    E o destaque tem contraste suficiente
    E o destaque da página atual é igual em: /tv.html, /filmes.html, /series.html

Cenário: Em TV ao Vivo e em Séries só o botão da própria página fica destacado (#182)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/tv.html"
    Então o botão destacado da barra é "TV ao Vivo"
    Quando abro a página "/series.html"
    Então o botão destacado da barra é "Séries"

Cenário: A tela do filme mantém o topo com Filmes marcado (#205)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então o botão destacado da barra é "Filmes"

Cenário: A tela da série mantém o topo com Séries marcado (#205)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então o botão destacado da barra é "Séries"

Cenário: Telas que não são TV, Filmes nem Séries não destacam nenhum botão (#182)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/configuracoes.html"
    Então nenhum botão da barra está destacado

Cenário: Na Home não há Voltar e o Início aparece grande e destacado no lugar dele (#183)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/home.html"
    Então não existe o botão Voltar e o Início aparece grande e destacado
    E o botão destacado da barra é "Início"

Cenário: Nas outras telas o Voltar e o Início continuam aparecendo normais (#183)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Então em "/configuracoes.html" o Voltar e o Início aparecem normais
    E em "/perfil.html" o Voltar e o Início aparecem normais
