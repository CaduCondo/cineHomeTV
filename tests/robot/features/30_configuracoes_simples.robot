Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: Configurações simples (issues #258 a #263, pedido do CaDu de 27/dez/2026).
...               Categorias com caixa de marcar (aparece/oculta) para TV ao Vivo, Filmes e Séries; Apresentação de dados
...               (nota e data nos banners); sem Teclado na tela, Planos e Contas; Minhas informações e Lista revistas.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        configuracoes

*** Test Cases ***
Cenário: Categorias lista as categorias de Filmes com caixa e o Adultos pede senha (#258)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Então em Configurações › Categorias de "Filmes" vejo a categoria "Streaming"
    E em Configurações › Categorias de "Filmes" vejo a categoria "Adultos (pede a senha para mudar)"
    E em Configurações › Categorias de "TV ao Vivo" vejo a categoria "Adultos (pede a senha para mudar)"

Cenário: Desmarcar uma categoria de Filmes tira o botão dela do menu (#258)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando desmarco a categoria "Streaming" de "Filmes" em Configurações › Categorias
    E abro a página "/home.html"
    E abro a seção "Filmes"
    Então o menu de categorias não tem o botão "Streaming"

Cenário: Marcar a categoria de novo traz o botão de volta (#258)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando desmarco a categoria "Streaming" de "Filmes" em Configurações › Categorias
    E marco a categoria "Streaming" de "Filmes" em Configurações › Categorias
    E abro a página "/home.html"
    E abro a seção "Filmes"
    Então o menu de categorias tem o botão "Streaming"

Cenário: Categoria desmarcada em Filmes continua aparecendo em Séries (#258)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando desmarco a categoria "Streaming" de "Filmes" em Configurações › Categorias
    Então em Configurações › Categorias de "Séries" vejo a categoria "Streaming"

Cenário: Configurações não tem mais Teclado na tela nem Conta e lista, e passa a ter Ajustes (#260, #263, #278)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/configuracoes.html"
    Então não vejo o texto "Teclado na tela"
    E vejo o texto "Ajustes"
    E não vejo o texto "Conta e lista"
    E não vejo o texto "Nota nas capas"
    E vejo o texto "Apresentação de dados"
    E vejo o texto "Senha de Bloqueio"

Cenário: Apresentação de dados tem as caixas Nota e Data (#261)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/apresentacao-dados.html"
    Então vejo o texto "Mostrar a nota sobre os banners"
    E vejo o texto "Mostrar a data de lançamento sobre os banners"

Cenário: Desmarcar a data em Apresentação de dados guarda a escolha por perfil (#261)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando desmarco a caixa "data" em Configurações › Apresentação de dados
    E abro a página "/filmes.html"
    Então a página está com data-data "off"

Cenário: Perfil mostra o usuário logado e não tem botão Planos (#262)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/perfil.html"
    Então vejo o texto "Usuário"
    E vejo o texto "Data de expiração"
    E não vejo o texto "Ver planos"

Cenário: Perfil junta Minhas informações e Lista, sem botão Configurações (#277)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/perfil.html"
    Então vejo o texto "Minhas informações"
    E vejo o texto "Conteúdo"
    E vejo o texto "Código do aparelho"
    E não vejo o texto "Idioma, versão, planos"

Cenário: Categoria desmarcada também some de Todos (#258)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando desmarco a categoria "Streaming" de "Filmes" em Configurações › Categorias
    E abro a página "/home.html"
    E abro a seção "Filmes"
    E escolho a categoria "Todos"
    Então não vejo o texto "Noites de Vidro"
