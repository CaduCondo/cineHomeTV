Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: teclado na tela para buscar com o controle remoto (issue #64).
...               Na TV (controle remoto) o foco no campo de busca abre o teclado; no computador e no celular vale o teclado do próprio aparelho.
Resource          ../resources/passos.resource
Library           String
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo De TV
Test Teardown     Fechar Aparelho
Force Tags        listagem

*** Test Cases ***
Cenário: Na TV o foco na busca abre o teclado e as setas andam pelas teclas
    Dado que entrei pela demonstração com o perfil "CaDu"
    E abro a seção "Filmes"
    Quando o foco entra no campo de busca
    Então o teclado na tela está aberto
    Quando pressiono a seta "ArrowDown"
    Então a tecla em foco é "a"
    Quando pressiono a seta "ArrowRight"
    Então a tecla em foco é "b"

Cenário: Digitar "ação" com acento e cedilha
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    E abro a seção "Filmes"
    Quando o foco entra no campo de busca
    E digito no teclado da tela as teclas a, ç, Acentos, ã, Letras, o
    Então o campo de busca mostra "ação"

Cenário: Apagar tira a última letra e Limpar esvazia o campo
    Dado que entrei pela demonstração com o perfil "CaDu"
    E abro a seção "Filmes"
    Quando o foco entra no campo de busca
    E digito no teclado da tela as teclas c, a, s, a
    E toco na tecla "Apagar"
    Então o campo de busca mostra "cas"
    E vejo o texto "Casamento por Engano"
    Quando toco na tecla "Limpar"
    Então o campo de busca está vazio

Cenário: Esc fecha o teclado e o texto fica
    Dado que entrei pela demonstração com o perfil "CaDu"
    E abro a seção "Filmes"
    Quando o foco entra no campo de busca
    E digito no teclado da tela as teclas c, a, s
    E pressiono a seta "Escape"
    Então o teclado na tela está fechado
    E o campo de busca mostra "cas"
    E estou na página "filmes.html"

Cenário: No celular o campo usa o teclado do próprio aparelho
    Dado que estou num celular de 390x844
    E que entrei pela demonstração com o perfil "CaDu"
    Quando abro a página "/filmes.html"
    E toco no campo de busca
    Então o teclado na tela está fechado

Cenário: No computador, mesmo com a janela grande, o campo usa o teclado de verdade
    [Tags]    sanity
    Dado que estou num computador de 1920x1080
    E que entrei pela demonstração com o perfil "CaDu"
    E abro a seção "Filmes"
    Quando o foco entra no campo de busca
    Então o teclado na tela está fechado
