Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: área Kids (pedido do CaDu, 30/dez/2026).
...               Menu lateral e Home ganham o Kids, colorido; dentro dele, só o que é infantil, com Filmes e Séries em abas separadas.
...               Os textos dos cards da Home ficam centralizados.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        kids

*** Test Cases ***
Cenário: A Home tem o 4º card Kids, colorido, e o texto dos cards fica no meio
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "home.html"
    Então vejo na Home 4 cards com o Kids colorido e o texto centralizado

Cenário: O menu lateral tem o item Kids colorido
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    Então vejo no menu lateral o item Kids colorido

Cenário: Em Kids os filmes e as séries infantis ficam em abas separadas
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "kids.html"
    Então na aba "movie" do Kids vejo só "Super Bichinhos, A Turma do Quintal"
    E na aba "series" do Kids vejo só "Amigos da Floresta, Pequenos Exploradores"
