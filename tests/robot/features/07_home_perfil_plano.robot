Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: home nova (carrosséis), menu Perfil e tela de Plano.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        home    plano

*** Test Cases ***
Cenário: A home destaca TV ao Vivo, Filmes e Séries
    [Tags]    sanity
    Dado que entrei como cliente com o perfil "Ana"
    Então vejo o texto "TV ao Vivo"
    E vejo o texto "Filmes"
    E vejo o texto "Séries"

Cenário: A home não tem barra de rolagem lateral
    Dado que entrei como cliente com o perfil "Ana"
    Então vejo o texto "Últimos filmes adicionados"
    E nenhum bloco tem barra de rolagem lateral

Cenário: Últimos filmes e séries mostram a etiqueta e a nota X,XX
    Dado que entrei como cliente com o perfil "Ana"
    Então vejo a etiqueta "Filme" em "Últimos filmes adicionados"
    E vejo a etiqueta "Série" em "Últimas séries adicionadas"
    E as notas de "Últimos filmes adicionados" estão no formato X,XX

Cenário: O carrossel avança de página
    Dado que entrei como cliente com o perfil "Ana"
    Então o carrossel "Últimos filmes adicionados" está na página 1
    Quando toco em Próximos no carrossel "Últimos filmes adicionados"
    Então o carrossel "Últimos filmes adicionados" está na página 2

Cenário: Jogo que ainda não começou mostra o horário
    Dado que entrei como cliente com o perfil "Ana"
    Quando toco no jogo que ainda não começou
    Então vejo o texto "começa às"
    E estou na página "home.html"

Cenário: Jogo em andamento abre o canal
    Dado que entrei como cliente com o perfil "Ana"
    Quando toco no jogo em andamento
    Então estou na página "player.html"

Cenário: O botão Perfil leva às opções do usuário
    Dado que entrei como cliente com o perfil "Ana"
    Quando toco no meu perfil
    Então estou na página "perfil.html"
    E vejo o texto "Trocar perfil"
    E vejo o texto "Minhas informações"
    E vejo o texto "Data de expiração"
    E vejo o texto "Conteúdo"
    E não vejo o texto "Ajustes"

Cenário: Cliente vê o plano atual e só os planos para contratar
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/plano.html"
    Então vejo o texto "Plano da conta"
    E vejo o texto "Planos disponíveis"
    E vejo o texto "Trimestral"
    E não vejo o texto "Degustação"
    E não vejo o texto "Grátis"

Cenário: Administrador também vê Grátis e Degustação
    Dado que entrei pela demonstração com o perfil "Admin"
    Quando abro a página "/plano.html"
    Então vejo o texto "Degustação"
    E vejo o texto "Grátis"

Cenário: Cliente escolhe plano e telas e vê o preço da tabela, sem ativar nada sozinho
    [Tags]    sanity
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/plano.html"
    E escolho "Anual"
    E escolho "2 Telas"
    Então vejo o texto "R$ 494,99"
    E vejo o texto "não fornece canais, filmes nem séries"
    Quando toco em "Pedir este plano"
    Então vejo o texto "Pedido pendente: plano Anual, 2 tela(s), R$ 494,99"
    E não vejo o texto "Próximos planos"

Cenário: Detalhe e demais telas também não têm barra de rolagem lateral
    Dado que entrei pela demonstração com o perfil "Admin"
    Quando abro a seção "Séries"
    E busco por "Terra da Máfia"
    E abro o primeiro título
    Então vejo o texto "Temporada 2"
    E nenhum bloco tem barra de rolagem lateral

Cenário: Pagante de 4 telas vê o plano atual e o próximo de 2 telas na fila
    Dado que entrei como pagante de 4 telas com o perfil "Pagante"
    Quando abro a página "/plano.html"
    Então vejo o texto "Trimestral"
    E vejo o texto "4 tela(s) ao mesmo tempo"
    E vejo o texto "Próximos planos"
    E vejo o texto "2 tela(s)"
