Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: botão Assistir trailer no detalhe (issue #65).
...               No provedor falso só o filme "Título Único" tem trailer (código do YouTube).
...               O teste confere o endereço do trailer, sem depender de a internet abrir o YouTube.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo

*** Test Cases ***
Cenário: Título com trailer mostra o botão e o trailer abre em tela cheia
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    Então vejo o botão "Assistir trailer"
    Quando toco em "Assistir trailer"
    Então estou na página "trailer.html"
    E o trailer do YouTube "aqz-KE-bpKQ" está em tela cheia

Cenário: Voltar do trailer retorna ao detalhe
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir trailer"
    Então estou na página "trailer.html"
    Quando pressiono a seta "Escape"
    Então estou na página "detalhe.html"
    E vejo o botão "Assistir trailer"

Cenário: Título sem trailer não mostra o botão
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Formato Estranho"
    E abro o primeiro título
    Então vejo o texto "Sinopse do filme vinda do provedor"
    E não vejo o botão "Assistir trailer"
