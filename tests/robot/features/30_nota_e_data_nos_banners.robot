Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: nota e data de lançamento sobre os banners de filmes e séries (pedido do Cadu, 27/dez/2026).
...               Nota no canto superior esquerdo (pequena, perto da borda, um pouco transparente); data DD/MM/AAAA no direito;
...               coração vermelho entre as duas para quem está na Minha Lista; o ano não aparece mais embaixo do título.
...               O perfil pode desligar a nota e a data (Configurações › Apresentação de dados).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        listagem    catalogo

*** Test Cases ***
Cenário: Banner da série mostra a nota à esquerda e a data à direita, sem o ano embaixo do título
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/series.html"
    Então os banners mostram a nota à esquerda e a data à direita, sem o ano embaixo do título
    E as datas dos banners estão no formato DD/MM/AAAA

Cenário: Com a data desligada nos dados do perfil, nenhum banner mostra a data
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/series.html"
    E desligo a data dos banners
    Então vejo 0 datas nos banners
    E vejo notas nas capas

Cenário: Com a nota desligada nos dados do perfil, nenhum banner mostra a nota
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/series.html"
    E desligo a nota dos banners
    Então vejo 0 notas nas capas

Cenário: Filme na Minha Lista mostra o coração vermelho entre a nota e a data
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E seguro a capa "Título Único"
    Então a capa "Título Único" mostra o coração
    E o coração da capa fica entre a nota e a data
