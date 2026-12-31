Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: tela do filme/série refeita e página do ator (pedido do Cadu, 14/dez/2026).
...               Prévia à direita que toca com um clique; Início no topo direito e seta Voltar no topo esquerdo em todas as telas;
...               Add Lista / Remover da Lista; sem Relacionadas e sem Ouvir; "Você também pode gostar:" sempre aberto;
...               elenco com foto, nome acima e papel abaixo, levando à página do ator ("Filmes que <nome> participou:");
...               data DD/MM/AAAA, nota e gêneros levam à listagem filtrada; Dar nota com 10 estrelas vira Minha nota.
...               Provedor falso: o "Título Único (1996)" tem data 05/10/1996, gêneros Ação e Drama e elenco Ana Souza, Bruno Lima, Clara Reis.
...               O Wikidata é simulado (a foto e as informações da atriz não dependem da internet).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    detalhe

*** Test Cases ***
Cenário: A prévia fica à direita e toca na própria tela com um clique
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então a prévia fica à direita das informações, pronta para tocar
    Quando toco na prévia
    Então a prévia está tocando na própria tela do filme
    Quando toco na prévia
    Então estou na página "player.html"

Cenário: Todas as telas têm a seta Voltar no topo esquerdo e a barra do topo
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E toco no botão Início
    Então estou na página "home.html"
    E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade

Cenário: A tela do filme não inventa idiomas que a lista não informa (áudio e legenda, 31/dez/2026)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então vejo o texto "A lista não informa os idiomas de cada título"

Cenário: Add Lista vira Remover da Lista e não existem os botões Relacionadas, Ouvir e Favorito
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então vejo o texto "Add Lista"
    E não vejo o texto "Relacionadas"
    E não vejo o texto "Ouvir"
    E não vejo o texto "Favorito"
    Quando toco em "Add Lista"
    Então vejo o texto "Remover da Lista"

Cenário: Data no formato DD/MM/AAAA e gêneros viram botões
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então os botões embaixo do título trazem "Data Lançamento: 05/10/1996, Ação, Drama"

Cenário: Tocar na data abre Todos filtrado pelo ano
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E toco no botão "Data Lançamento: 05/10/1996" embaixo do título
    Então estou na página "filmes.html"
    E a categoria escolhida no menu é "Todos"
    E o filtro "Ano de lançamento" está em "1996"

Cenário: Tocar num gênero abre a listagem com aquele gênero escolhido no menu
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E toco no botão "Drama" embaixo do título
    Então estou na página "filmes.html"
    E a categoria escolhida no menu é "Drama/Romance"

Cenário: O botão da nota mostra só o número X,XX, sem a palavra Nota (#200)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então o botão da nota embaixo do título mostra só o número X,XX
    E não vejo o texto "Nota IMDb"

Cenário: Tocar na nota abre Todos filtrado pela nota
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E toco no botão da nota embaixo do título
    Então estou na página "filmes.html"
    E o filtro "Nota" mostra ",00 ou mais"

Cenário: Dar nota com 10 estrelas e o botão vira Minha nota
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E dou nota 5 estrelas
    Então vejo 5 estrelas acesas de 10
    Quando salvo a nota
    Então vejo o texto "Minha nota: 5,00"
    E não vejo o texto "Dar nota"
    E a estrela do botão da nota está amarela

Cenário: Antes de dar nota a estrela do botão não é amarela (#204)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então vejo o texto "Dar nota"
    E a estrela do botão da nota não está amarela

Cenário: Elenco com o personagem acima da foto, o nome real do ator abaixo (#202) e a página do ator
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o Wikidata conhece a atriz "Ana Souza"
    Quando abro o filme "Título Único"
    Então no elenco, "Ana Souza" aparece abaixo da foto e o personagem acima
    E a foto de "Ana Souza" aparece no elenco
    Quando toco no ator "Ana Souza"
    Então estou na página "ator.html"
    E vejo o texto "Atriz brasileira de cinema e televisão."
    E vejo o texto "07/03/1980"
    E vejo o texto "Rio de Janeiro, Brasil"
    E vejo o texto "Nacionalidade: Brasil"
    E o bloco "Filmes que Ana Souza participou:" traz "Título Único"

Cenário: Página do ator com papel acima da capa, nota e data de lançamento sobre a imagem (TMDB)
    [Tags]    atores
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o Wikidata conhece a atriz "Ana Souza"
    E o TMDB conhece a atriz "Ana Souza" que faz "Dona Lúcia" em "Título Único" com nota "8,10" e data "07/03/1996"
    Quando abro o filme "Título Único"
    E toco no ator "Ana Souza"
    Então vejo o texto "Nascimento: 22/11/1984"
    E vejo o texto "Local: São Paulo, Brasil"
    E vejo o texto "Nacionalidade: Brasil"
    E vejo o texto "História da atriz vinda do TMDB."
    E na capa de "Título Único" vejo o papel "Dona Lúcia" acima, a nota "8,10" e a data "07/03/1996" sobre a imagem

Cenário: Filmes › Gênero › Ação → título → ator → voltar duas vezes devolve a lista em Ação (#144)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o Wikidata conhece a atriz "Ana Souza"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Gênero"
    E escolho a categoria "Ação"
    E abro o pôster "Título Único" da lista que está na tela
    E toco no ator "Ana Souza"
    Então estou na página "ator.html"
    Quando aperto Voltar no controle
    Então estou na página "detalhe.html"
    Quando aperto Voltar no controle
    Então estou na página "filmes.html"
    E o botão selecionado do menu é "Ação"

Cenário: Página do ator sem internet para o Wikidata continua com os filmes da lista
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E toco no ator "Bruno Lima"
    Então vejo o texto "Não foi possível buscar a foto e as informações agora"
    E o bloco "Filmes que Bruno Lima participou:" traz "Título Único"

Cenário: "Você também pode gostar:" tem capas um pouco maiores que antes: 7 por vez na TV (#290)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então o carrossel do bloco ".dicas" mostra 7 capas por vez

Cenário: Os títulos "Elenco" e "Você também pode gostar:" têm letra menor que os outros títulos de seção (#291)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então os títulos "Elenco" e "Você também pode gostar:" têm letra de 22 px

Cenário: "Você também pode gostar:" sempre aberto e passa com dois dedos no touchpad
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então vejo o texto "Você também pode gostar:"
    E passo o carrossel ".dicas" com dois dedos no touchpad

Cenário: No celular a prévia desce para baixo e nada passa da largura
    [Tags]    responsivo
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então não há barra no topo e a coluna ocupa a altura toda
    E vejo a seta Voltar no topo esquerdo
    E percorro a tela e nada passa da largura

Cenário: O crédito ao TMDB e o símbolo do streaming aparecem bem pequenos abaixo da prévia (#167, #168)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Título Único" está na "Netflix"
    Quando abro o filme "Título Único"
    Então o símbolo da "Netflix" aparece bem pequeno abaixo da prévia
    E o crédito ao TMDB aparece abaixo da prévia

Cenário: Abaixo da prévia só o crédito, sem título repetido nem dica de toque (#201)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então abaixo da prévia há só o crédito com a imagem e um texto curto

Cenário: Nenhuma tela tem o botão Ouvir (#158)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então não há botão Ouvir na tela
    Quando abro a página "/filmes.html"
    Então não há botão Ouvir na tela
    Quando abro a página "/series.html"
    Então não há botão Ouvir na tela
    Quando abro a página "/tv.html"
    Então não há botão Ouvir na tela
    Quando abro a página "/home.html"
    Então não há botão Ouvir na tela

Cenário: O TMDB completa a ficha com o país e o personagem do elenco (#160)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Título Único" é de "Brasil e Portugal" e que "Ana Souza" faz "Dona Ana"
    Quando abro o filme "Título Único"
    Então a ficha mostra "País origem: Brasil"
    E a ficha mostra "Portugal"
    E a ficha mostra "Dona Ana"

Cenário: Sem dados do TMDB o crédito continua e nada quebra (#167)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então o crédito ao TMDB aparece abaixo da prévia
    E a página não tem erros de script

Cenário: Em Versão do sistema aparece o aviso do TMDB (#167)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/versao.html"
    Então vejo o texto "Dados e imagens de filmes e séries: TMDB"

Cenário: Tocar no país de origem abre a lista filtrada pelo país (#401)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Título Único" é de "Brasil" e que "Ana Souza" faz "Dona Ana"
    Quando abro o filme "Título Único"
    E toco no botão "País origem: Brasil" embaixo do título
    Então estou na página "filmes.html"
    E o filtro "País" mostra "Brasil"

Cenário: Tocar no logo do streaming abaixo da prévia abre a lista filtrada (#403)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Filme Streaming 10" está na "Netflix"
    Quando abro o filme "Filme Streaming 10"
    E toco no logo da "Netflix" abaixo da prévia
    Então estou na página "filmes.html"
