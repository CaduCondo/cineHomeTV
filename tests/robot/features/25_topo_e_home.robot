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
Cenário: A barra da Home tem o logo à esquerda e os ícones do menu à direita, sem a coluna (pedido de 27/dez)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/home.html"
    Então a barra da Home tem os ícones "perfil, configuracoes, sair" à direita, o logo à esquerda e não há coluna lateral
    E os ícones da barra da Home têm alvo de toque de 44 px

Cenário: No celular a barra da Home também tem os ícones e cabe na largura
    Dado que estou num celular de 390x844
    Quando entro com o usuário "5511911111111" e a senha "Teste@222"
    E crio o perfil "Ana"
    Então a barra da Home tem os ícones "perfil, configuracoes, sair" à direita, o logo à esquerda e não há coluna lateral
    E os ícones da barra da Home têm alvo de toque de 44 px
    E nenhum bloco tem barra de rolagem lateral

Cenário: Sair na barra da Home pede confirmação, como na coluna
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a página "/home.html"
    E toco em Sair no menu lateral
    Então vejo o alerta "Deseja sair?" com o ícone de Sair habilitado
    Quando toco em "Sim, sair"
    Então estou na página "entrar.html"

Cenário: Todas as telas de dentro do app têm o menu lateral e nenhuma tem barra no topo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1

Cenário: A Home tem um único cabeçalho, com o nome do site e a saudação dentro da barra (#180)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/home.html"
    Então vejo um único cabeçalho com o nome do site e a saudação
    E a barra mostra o nome "CaDu"

Cenário: Na Home o logo fica à esquerda e não há selo Demonstração (#338)
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a página "/home.html"
    Então a barra da Home não tem o selo Demonstração e o logo fica à esquerda
    E vejo um único cabeçalho com o nome do site e a saudação

Cenário: No celular a Home também tem um único cabeçalho e não passa da largura (#180)
    Dado que estou num celular de 390x844
    Quando entro com o usuário "5511911111111" e a senha "Teste@222"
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

Cenário: Em Perfil e Configurações só o ícone da própria tela fica destacado (#182)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/configuracoes.html"
    Então o botão destacado da barra é "Configurações"
    Quando abro a página "/perfil.html"
    Então o botão destacado da barra é "Perfil"

Cenário: Telas de dentro do app sem seção própria não destacam nenhum ícone (#182)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/plano.html"
    Então nenhum botão da barra está destacado

Cenário: Na Home não há Voltar nem os botões de seção à esquerda (#183)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/home.html"
    Então não existe o botão Voltar nem os botões de seção na barra da Home

Cenário: O topo da Home fica fixo ao rolar a página (#338)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a página "/home.html"
    E rolo a Home até o fim
    Então o topo da Home continua visível no alto da tela
