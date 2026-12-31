Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: datas, elenco e episódio na tela do filme/série (issues #253 a #257, pedido do Cadu de 27/dez/2026).
...               Data completa DD/MM/AAAA (a do TMDB quando o provedor não manda); cada temporada com a sua data e cada episódio com a dele;
...               o bloco Elenco nunca some; tocar num episódio abre o player já tocando.
...               Provedor falso: "Série Datada" tem episódios de 10/03/2022 (T1) e 01/08/2023 (T2); "Série Sem Elenco" não tem atores.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    detalhe

*** Test Cases ***
Cenário: A data completa do TMDB aparece e leva à listagem filtrada pelo ano (#253)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Série Datada" foi lançada em "15/02/2022", a temporada 1 em "15/02/2022" e a temporada 2 em "20/09/2022"
    Quando abro a seção "Séries"
    E busco por "Série Datada"
    E abro o primeiro título
    Então o botão da data mostra "15/02/2022"
    Quando toco no botão "Data Lançamento: 15/02/2022" embaixo do título
    Então estou na página "series.html"
    E o filtro "Ano de lançamento" está em "2022"

Cenário: Cada temporada mostra a sua data e cada episódio mostra a dele (#254)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Série Datada" foi lançada em "15/02/2022", a temporada 1 em "15/02/2022" e a temporada 2 em "20/09/2022"
    Quando abro a seção "Séries"
    E busco por "Série Datada"
    E abro o primeiro título
    Então a data da temporada é "15/02/2022"
    E o episódio 1 mostra "10/03/2022"
    Quando escolho a temporada "Temporada 2"
    Então a data da temporada é "20/09/2022"
    E o episódio 1 mostra "01/08/2023"
    Quando toco na data da temporada
    Então estou na página "series.html"
    E o filtro "Ano de lançamento" está em "2022"

Cenário: O bloco Elenco continua na tela mesmo sem atores, acima de "Você também pode gostar" (#255)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Séries"
    E busco por "Série Sem Elenco"
    E abro o primeiro título
    Então vejo o texto "Sem elenco nesta lista."
    E o bloco Elenco aparece acima de "Você também pode gostar"

Cenário: Tocar num episódio abre o player e o vídeo começa sozinho (#257)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Séries"
    E busco por "Série Datada"
    E abro o primeiro título
    E abro o episódio 2 da temporada 1
    Então estou na página "player.html"
    E o vídeo está tocando

Cenário: A data completa da lista do provedor aparece, sem depender do TMDB (#286)
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro o filme "A Origem"
    Então o botão da data mostra "16/07/2010"

Cenário: O elenco mostra o personagem acima da foto e o nome real do ator abaixo (#287)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro o filme "A Origem"
    Então no elenco, "Hugo Neves" aparece abaixo da foto e o personagem acima
    E o personagem "Seu Otávio" aparece acima da foto
