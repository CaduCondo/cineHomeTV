Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: Home com o menu lateral e o banner de destaques (31/dez/2026).
...               A Home deixa de ter barra no topo e cards: carrega com a coluna lateral ABERTA, que fecha no primeiro clique
...               e depois abre ao apontar; no topo fica um banner grande com o destaque da vez e o botão Assistir.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        home    menulateral

*** Test Cases ***
Cenário: A Home carrega com a coluna lateral aberta e fecha no primeiro clique
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "home.html"
    Então vejo a coluna lateral aberta na Home, sem barra no topo
    Quando clico num espaço vazio da página
    Então vejo a coluna lateral fechada na Home
    Quando aponto o mouse para a coluna lateral
    Então vejo a coluna lateral aberta de novo

Cenário: O banner de destaques aparece no topo da Home com o botão Assistir
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "home.html"
    Então vejo o banner de destaques com título e botão Assistir
    E o banner preenche o topo e a marca da coluna aparece inteira
    Quando toco em Assistir no banner
    Então estou na página "detalhe.html"

Cenário: No celular o banner cabe na largura
    Dado que estou num celular de 390x844
    Quando entro com o usuário "5511911111111" e a senha "Teste@222"
    E crio o perfil "Ana"
    Então estou na página "home.html"
    E nenhum bloco tem barra de rolagem lateral
