Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: tela da série (issue #106).
...               Temporadas em abas "Temporada N" que quebram de linha; no celular "Temporadas:" e abas só com o número.
...               Cada episódio mostra o código TXXEXX, o nome, a descrição e a nota no canto superior esquerdo da imagem.
...               O elenco fica acima das temporadas, com o personagem acima da foto.
...               Provedor falso: a 1ª série tem T1 com 6 episódios (notas 7.1 a 7.6) e T2 com 3 (sem nota);
...               a "Série Longa" tem 12 temporadas. A "Terra da Máfia" (demonstração) tem foto e personagem no elenco.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    serie

*** Test Cases ***
Cenário: As temporadas aparecem em abas "Temporada N" e trocam os episódios
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então vejo as abas "Temporada 1, Temporada 2"
    E vejo 6 episódios
    Quando escolho a temporada "Temporada 2"
    Então vejo 3 episódios
    E o episódio 1 mostra "T02E01"

Cenário: Cada episódio mostra o código TXXEXX, o nome e a descrição
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então o episódio 1 mostra "T01E01"
    E o episódio 1 mostra "Episódio 1"
    E o episódio 1 mostra "Resumo do episódio."
    E o episódio 6 mostra "T01E06"

Cenário: A nota do episódio fica no canto superior esquerdo da imagem
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então a nota do episódio 1 é "7,10" no canto superior esquerdo da imagem
    E a nota do episódio 6 é "7,60" no canto superior esquerdo da imagem

Cenário: Episódio sem nota no provedor não mostra selo de nota
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    E escolho a temporada "Temporada 2"
    Então nenhum episódio mostra nota

Cenário: Muitas temporadas quebram para a linha de baixo, sem barra lateral
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Séries"
    E busco por "Série Longa"
    E abro o primeiro título
    Então vejo 12 abas de temporada
    E as abas ocupam mais de uma linha
    E nenhum bloco tem barra de rolagem lateral
    E percorro a tela e nada passa da largura
    Quando escolho a temporada "Temporada 12"
    Então o episódio 1 mostra "T12E01"

Cenário: Na TV as abas não têm o rótulo "Temporadas:"
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então não vejo o rótulo das temporadas

Cenário: No celular aparece "Temporadas:" e as abas mostram só o número
    [Tags]    responsivo
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então vejo o rótulo "Temporadas:" antes das abas
    E vejo as abas "1, 2"
    E o episódio 1 mostra "T01E01"
    E a nota do episódio 1 é "7,10" no canto superior esquerdo da imagem
    E percorro a tela e nada passa da largura

Cenário: O elenco fica acima das temporadas com o personagem acima da foto
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Séries"
    E busco por "Terra da Máfia"
    E abro o primeiro título
    Então o elenco aparece acima das temporadas
    E o personagem "Henrique Duarte" aparece acima da foto

Cenário: No fim da série aparece "Você também pode gostar:" com séries do mesmo gênero, abaixo do último episódio
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então vejo as dicas "Você também pode gostar:" abaixo de ".temporadas"
    E as dicas não trazem o título aberto

Cenário: O filme tem a mesma tela, sem temporadas, com "Você também pode gostar:" logo abaixo do elenco
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E abro o primeiro título
    Então vejo as dicas "Você também pode gostar:" abaixo de ".elenco"
    E as dicas não trazem o título aberto
    E vejo 0 episódios


Cenário: Série assistida: ao voltar à tela, o botão continua de onde parou, com o episódio (#169)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    E toco em "Assistir"
    E o vídeo está tocando há 3 segundos
    E toco em Voltar no player
    Então vejo o botão "Continuar de 0:0"
