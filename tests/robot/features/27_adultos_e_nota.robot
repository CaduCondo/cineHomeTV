Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: Adultos escondidos por opção e nota nas capas (issues #188, #189 e #191).
...               Em Senha de Bloqueio (que já pede os 4 números) o administrador liga ou desliga "Mostrar Adultos" em
...               TV ao Vivo, Filmes e Séries. Em Configurações liga ou desliga a nota nas capas.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        bloqueio    configuracoes

*** Test Cases ***
Cenário: Com "Mostrar Adultos em Filmes" desligado a categoria Adultos some do menu (#189)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando entrei em Senha de Bloqueio com a senha "0000"
    E desligo "Mostrar Adultos em Filmes"
    E abro a página "/filmes.html"
    Então não vejo o texto "Adultos"

Cenário: Religar "Mostrar Adultos em Filmes" traz a categoria de volta, ainda com a senha (#188)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando entrei em Senha de Bloqueio com a senha "0000"
    E desligo "Mostrar Adultos em Filmes"
    E ligo "Mostrar Adultos em Filmes"
    E abro a página "/filmes.html"
    E escolho a categoria "Adultos"
    Então aparece a tela pedindo a senha de bloqueio

Cenário: Com "Mostrar Adultos em TV ao Vivo" desligado os canais adultos não aparecem (#189)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando entrei em Senha de Bloqueio com a senha "0000"
    E desligo "Mostrar Adultos em TV ao Vivo"
    E abro a TV ao Vivo
    Então não vejo o texto "Adultos"

Cenário: A tela de Mostrar Adultos só abre com a senha (#189)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/senha-bloqueio.html"
    Então aparece a tela pedindo a senha de bloqueio

Cenário: Nota nos banners pode ser desligada em Apresentação de dados (#191, #261)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/filmes.html"
    Então vejo notas nas capas
    E as notas das capas estão no formato X,XX
    Quando desmarco a caixa "nota" em Configurações › Apresentação de dados
    E abro a página "/filmes.html"
    Então vejo 0 notas nas capas

Cenário: Nota nos banners religada volta a aparecer (#191)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando desmarco a caixa "nota" em Configurações › Apresentação de dados
    E marco a caixa "nota" em Configurações › Apresentação de dados
    E abro a página "/filmes.html"
    Então vejo notas nas capas
