Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: menu lateral de ícones em TV ao Vivo, Filmes e Séries (pedido do Cadu, 27/dez/2026).
...               Issues #241 (coluna), #242 (abre por cima ao apontar/focar), #243 (só a seção atual habilitada),
...               #244 (não empurra a página), #245 (Sair com confirmação), #246 (ícones da imagem).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        menulateral

*** Test Cases ***
Cenário: Filmes mostra a coluna de ícones fechada à esquerda
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    Então vejo o menu lateral fechado com os 7 ícones

Cenário: Só o ícone da seção atual fica habilitado
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "series.html"
    Então só o ícone "series" do menu lateral está habilitado
    Quando abro a tela "tv.html"
    Então só o ícone "tv" do menu lateral está habilitado

Cenário: Apontar para a coluna abre os nomes por cima sem empurrar a página
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    E anoto a posição do conteúdo da página
    E aponto o mouse para o menu lateral
    Então o menu lateral mostra o nome de cada ícone
    E o conteúdo da página não se mexeu

Cenário: Chegar com a seta (foco) também abre a coluna
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    E levo o foco para o menu lateral
    Então o menu lateral mostra o nome de cada ícone

Cenário: Sair pede confirmação e Não mantém a pessoa na tela
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    E toco em Sair no menu lateral
    Então vejo o alerta "Deseja sair?" com o ícone de Sair habilitado
    Quando toco em "Não"
    Então estou na página "filmes.html"

Cenário: Sair confirmado leva para a tela de entrar
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "series.html"
    E toco em Sair no menu lateral
    E toco em "Sim, sair"
    Então estou na página "entrar.html"

Cenário: Sem barra no topo: a coluna ocupa a altura toda (#253)
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    Então não há barra no topo e a coluna ocupa a altura toda
    E a coluna tem marca, Início, seções ao centro e Perfil, Configurações e Sair no rodapé

Cenário: A linha da borda do menu aberto fica rente ao texto (#255)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "tv.html"
    Então a linha da borda do menu aberto fica rente ao fim do texto

Cenário: O menu lateral continua na tela do filme, com Filmes azul (#254)
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "detalhe.html?t=movie&id=d1"
    Então não há barra no topo e a coluna ocupa a altura toda
    E só o ícone "filmes" do menu lateral está habilitado

Cenário: O menu lateral continua na tela da série, com Séries azul (#254)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "detalhe.html?t=series&id=sd1"
    Então não há barra no topo e a coluna ocupa a altura toda
    E só o ícone "series" do menu lateral está habilitado

Cenário: O menu lateral continua na página do ator (#254)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "ator.html?n=Tom%20Hardy"
    Então não há barra no topo e a coluna ocupa a altura toda
    E o menu lateral tem "Início, TV ao Vivo, Filmes, Séries, Perfil, Configurações, Sair" e não há barra no topo

Cenário: Fechada, a coluna mostra o logo minimalista; aberta, mostra o logo completo
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    Então vejo o logo minimalista no topo da coluna fechada
    Quando aponto o mouse para o menu lateral
    Então ao abrir a coluna o logo minimalista some e aparece o logo completo
