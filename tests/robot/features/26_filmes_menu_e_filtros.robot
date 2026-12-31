Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: menu e filtros de Filmes e Séries da rodada de 20/dez/2026 (issues #184, #185, #186, #187 e #192).
...               Busca de categoria na coluna da esquerda; busca por título e Ordenar no bloco dos filmes; botões fixos;
...               botão do ano (e o anterior de janeiro a março); Gênero e Streaming que expandem com seta e subbotões recuados;
...               combos só de Ano, Nota e País.
...               Provedor falso: 300 filmes (299 cards: "Duas Versões" e "Duas Versões 4K" viram um só); "Netflix" e "Disney+" têm filmes (dois de 2026) para o botão Streaming.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    listagem

*** Test Cases ***
Cenário: A coluna da esquerda tem busca de categoria e o bloco da direita tem busca por título e Ordenar (#184)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então a busca por título e o Ordenar ficam no bloco dos filmes
    E vejo o texto "Buscar por categoria"
    E vejo o texto "Buscar por título"

Cenário: Digitar 3 letras no campo de categoria deixa só as categorias que combinam (#184)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco a categoria "co"
    Então o menu tem "Todos"
    Quando busco a categoria "com"
    Então o menu mostra só "Comédia"
    Quando busco a categoria "zzz"
    Então vejo o texto "Nenhuma categoria com esse nome"

Cenário: Digitar 3 letras no campo de título deixa só os filmes com aquele título (#184)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    Então vejo o texto "Título Único"
    E vejo 1 pôsteres

Cenário: O combo Ordenar reorganiza a lista exibida (#184)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a ordem "De Z até A"
    Então os títulos estão em ordem za

Cenário: O menu de Filmes tem Minhas notas, Continuar assistindo, Minha Lista, Últimos adicionados e Todos, nesta ordem (#185)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então o menu de Filmes segue a ordem pedida

Cenário: Últimos adicionados nunca passa de 100 filmes (#185)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então o botão "Últimos adicionados" não passa de 100 títulos
    E o botão "Todos" mostra uma contagem de pelo menos 200

Cenário: Minhas notas fica no topo do menu e lista os filmes que o perfil avaliou (#207)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E dou nota 5 estrelas
    E salvo a nota
    E abro a página "/filmes.html"
    E escolho a categoria "Minhas notas"
    Então vejo o texto "Minhas notas (1)"
    E vejo 1 pôsteres

Cenário: Minhas notas sem nenhuma avaliação mostra o aviso (#207)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Minhas notas"
    Então vejo o texto "Minhas notas (0)"
    E vejo o texto "Você ainda não deu nota a nenhum título"

Cenário: Continuar assistindo só traz o que foi começado e ainda não terminou (#185)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E que comecei a assistir o filme 1000 até 10%
    E que comecei a assistir o filme 1005 até 98%
    Quando abro a seção "Filmes"
    E escolho a categoria "Continuar assistindo"
    Então vejo o texto "Continuar assistindo (1)"
    E vejo 1 pôsteres

Cenário: Hoje é 20/12/2026 e o menu tem só o botão 2026 (#186)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando hoje é 20/12/2026
    E abro a seção "Filmes"
    Então os botões de ano do menu são "2026"
    E o menu mostra, nesta ordem, "Minhas notas, Continuar assistindo, Minha Lista de Filmes, Últimos adicionados, 2026, Todos, Gênero"

Cenário: Em fevereiro de 2027 o menu tem 2027 e o ano anterior, 2026 (#186)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando hoje é 10/02/2027
    E abro a seção "Filmes"
    Então os botões de ano do menu são "2027, 2026"

Cenário: Em 1º de abril de 2027 o menu volta a ter só o ano atual (#186)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando hoje é 01/04/2027
    E abro a seção "Filmes"
    Então os botões de ano do menu são "2027"

Cenário: O botão do ano mostra só os filmes daquele ano (#186)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando hoje é 20/12/2026
    E abro a seção "Filmes"
    E escolho a categoria "2026"
    Então vejo o texto "2026 · 2 títulos"

Cenário: Gênero abre os subbotões com a seta para cima e só mostra gêneros que têm filme (#187)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então o botão "Gênero" está fechado com a seta para baixo
    Quando escolho a categoria "Gênero"
    Então o botão "Gênero" está aberto com a seta para cima
    E os subbotões de "Gênero" aparecem recuados com o símbolo de entrada
    E o menu não tem "Faroeste"
    E o menu mostra os gêneros do Cadu dentro de Gênero

Cenário: Clicar de novo no botão-mãe recolhe os subbotões (#187)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Gênero"
    E escolho a categoria "Gênero"
    Então o botão "Gênero" está fechado com a seta para baixo
    E o menu não tem "Comédia"

Cenário: Clicar em um gênero mostra só os filmes dele (#187)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Gênero"
    E escolho a categoria "Comédia"
    Então o botão selecionado do menu é "Comédia"
    E o botão "Gênero" está aberto com a seta para cima

Cenário: Streaming expande só com as plataformas que têm filmes e mostra os filmes delas (#187)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Streaming"
    Então o botão "Streaming" está aberto com a seta para cima
    E os subbotões de "Streaming" aparecem recuados com o símbolo de entrada
    E o menu tem "Netflix"
    E o menu tem "Disney+"
    E o menu não tem "Globoplay"
    E vejo o texto "Streaming · 3 títulos"
    Quando escolho a categoria "Disney+"
    Então vejo o texto "Disney+ · 1 títulos"

Cenário: Em Todos os combos são só Ano de lançamento e Nota; País sem dados não aparece, sem aviso (#192, #209)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então os combos da lista são "Ano de lançamento, Nota"
    E não vejo o texto "Ainda sem país"
    E não vejo o texto "Sem dados"

Cenário: Depois que o TMDB conta os dados de um filme, aparecem os filtros País, Classificação, Duração e Idioma (#208)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Título Único" é do país "Brasil", classificação "16", com 100 minutos e idioma "pt"
    E abro o filme "Título Único"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Todos"
    Então os combos da lista são "Ano de lançamento, Nota, País, Classificação, Duração, Idioma original"
    E escolho no filtro "Classificação" a opção "16 anos"
    E vejo o texto "Todos · 1 títulos"
    E escolho no filtro "Idioma original" a opção "Português"
    E vejo o texto "Todos · 1 títulos"

Cenário: Escolher um filtro não encolhe os outros combos e eles continuam funcionando (25/dez)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    E guardo as opções do filtro "Ano de lançamento"
    E escolho no filtro "Nota" a opção "9,00 ou mais"
    Então o filtro "Ano de lançamento" continua com as mesmas opções
    E limpo os filtros e o botão some

Cenário: Ano e Nota combinados mostram só o que atende aos dois (#192)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E escolho a categoria "Todos"
    E escolho no filtro "Nota" a opção "9,00 ou mais"
    Então vejo o texto "Todos ·"
    E as notas das capas estão no formato X,XX

Cenário: Menu de Filmes e de Séries segue o tamanho do maior botão, sem sobra (#395)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então o menu de categorias segue o tamanho do maior botão
    Quando abro a seção "Séries"
    Então o menu de categorias segue o tamanho do maior botão
