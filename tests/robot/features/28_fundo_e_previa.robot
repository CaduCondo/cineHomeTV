Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: tela do filme e da série (issues #190, #193, #194 e #195).
...               Fundo promocional do TMDB, filme em 2 colunas, série em imagem-texto-vídeo, 1º toque na prévia
...               toca e o 2º (ou duplo toque) abre em tela cheia, e nomes de canal limpos.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    detalhe

*** Test Cases ***
Cenário: A foto promocional do TMDB vira o fundo da tela do filme (#193)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB tem a foto promocional escuro de "Título Único"
    Quando abro o filme "Título Único"
    Então a foto promocional aparece como fundo da tela
    E o texto continua legível sobre a foto

Cenário: Mesmo com foto muito clara o texto continua legível (#193)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB tem a foto promocional claro de "Título Único"
    Quando abro o filme "Título Único"
    Então a foto promocional aparece como fundo da tela
    E o texto continua legível sobre a foto

Cenário: Com foto muito clara todo texto do topo e da ficha tem contraste mínimo de 4,5:1 (#199)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB tem a foto promocional claro de "Título Único"
    Quando abro o filme "Título Único"
    Então todo texto do topo e da ficha tem contraste mínimo

Cenário: Foto colorida e viva também mantém o contraste mínimo do texto (#199)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB tem a foto promocional colorido de "Título Único"
    Quando abro o filme "Título Único"
    Então todo texto do topo e da ficha tem contraste mínimo

Cenário: Foto escura também mantém o contraste mínimo do texto (#199)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB tem a foto promocional escuro de "Título Único"
    Quando abro o filme "Título Único"
    Então todo texto do topo e da ficha tem contraste mínimo

Cenário: Sem foto promocional a tela usa o fundo padrão (#193)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então a tela usa o fundo padrão

Cenário: O filme não tem a foto lateral (#193)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então não existe a foto lateral

Cenário: A série tem texto e vídeo em duas colunas, sem pôster ao lado da sinopse, com as temporadas abaixo (#255)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a primeira série
    Então vejo texto e vídeo em duas colunas, sem pôster ao lado da sinopse
    E temporadas e episódios continuam abaixo

Cenário: No celular a série empilha texto e vídeo sem rolagem lateral (#255)
    Dado que estou num celular de 390x844
    Quando entro com o usuário "5511911111111" e a senha "Teste@222"
    E crio o perfil "Ana"
    E abro a primeira série
    Então vejo as partes empilhadas sem rolagem lateral

Cenário: Primeiro toque toca, segundo toque abre em tela cheia (#195)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E toco na prévia
    Então a prévia está tocando na própria tela do filme
    Quando toco na prévia
    Então estou na página "player.html"

Cenário: Dois toques seguidos abrem direto em tela cheia (#195)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E toco duas vezes seguidas na prévia
    Então estou na página "player.html"

Cenário: Nome de canal bagunçado vira um canal só, com as qualidades FHD, HD e SD (#190)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E busco "max" na coluna de canais
    Então a coluna de canais mostra só "Esporte Max"
