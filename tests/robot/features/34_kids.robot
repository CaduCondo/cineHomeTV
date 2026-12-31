Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: área Kids (pedido do CaDu, 30/dez/2026).
...               Menu lateral ganha o Kids, colorido; dentro dele, vitrine só com o que é infantil: destaque e fileiras de canais, filmes e séries.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        kids

*** Test Cases ***
Cenário: O menu lateral tem o item Kids colorido
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "filmes.html"
    Então vejo no menu lateral o item Kids colorido

Cenário: Kids é uma vitrine com destaque e fileiras de canais, filmes e séries infantis (#365)
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a tela "kids.html"
    Então vejo no Kids o destaque e as fileiras de canais, filmes e séries
    E na fileira "live" do Kids vejo só "Mundo Kids, Desenhos 24h"
    E na fileira "movie" do Kids vejo só "Super Bichinhos, A Turma do Quintal, Big Buck Bunny, Elephant's Dream, Sintel"
    E na fileira "series" do Kids vejo só "Amigos da Floresta, Pequenos Exploradores"
