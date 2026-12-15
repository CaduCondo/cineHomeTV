Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: seta Voltar no topo esquerdo de todas as telas (pedido do Cadu, 12/dez/2026).
...               A seta e a tecla Voltar do controle (Esc) fazem a mesma coisa: voltam para a tela anterior.
...               Home e Entrar não têm seta (são as telas de partida). TV ao Vivo, player e trailer têm o próprio "‹ Voltar".
...               Regra: CLRules.destinoDoVoltar (docs/REGRAS_DE_NEGOCIO.md, seção 21). Issue #108.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        voltar

*** Test Cases ***
Cenário: Todas as telas têm a seta Voltar no topo esquerdo
    [Tags]    sanity
    Dado que entrei pela demonstração com o perfil "CaDu"
    Então todas as telas têm a seta Voltar no topo esquerdo

Cenário: A TV ao Vivo usa o Voltar da própria barra, sem seta duplicada
    Dado que entrei pela demonstração com o perfil "CaDu"
    Então a TV ao Vivo tem o próprio Voltar no topo esquerdo

Cenário: Home e Entrar não têm seta Voltar
    Dado que estou na tela de entrar
    Então não vejo a seta Voltar
    Quando entro com o usuário "010101" e a senha "123456"
    E estou na página "perfis.html"
    Então não vejo a seta Voltar
    Quando crio o perfil "CaDu"
    Então estou na página "home.html"
    E não vejo a seta Voltar

Cenário: A seta volta tela por tela pelo caminho que o usuário fez
    [Tags]    smoke
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando toco no meu perfil
    E toco em "Configurações"
    E toco em "Versão do sistema"
    Então estou na página "versao.html"
    Quando toco na seta Voltar
    Então estou na página "configuracoes.html"
    Quando toco na seta Voltar
    Então estou na página "perfil.html"
    Quando toco na seta Voltar
    Então estou na página "home.html"

Cenário: A tecla Voltar do controle faz o mesmo que a seta e não sai da Home
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    E aperto a tecla Voltar do controle
    Então estou na página "home.html"
    Quando aperto a tecla Voltar do controle
    Então continuo na página "home.html"

Cenário: No controle remoto a seta recebe o foco e o OK volta
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Séries"
    E estou na página "series.html"
    E vejo a seta Voltar no topo esquerdo
    E pressiono a seta "ArrowDown"
    Então a seta Voltar está com o foco
    Quando pressiono a seta "ArrowRight"
    Então a seta Voltar não está mais com o foco
    Quando pressiono a seta "ArrowUp"
    Então a seta Voltar está com o foco
    Quando pressiono a seta "Enter"
    Então estou na página "home.html"

Cenário: Tela aberta direto (sem tela anterior) volta para a tela mãe
    Dado que entrei pela demonstração com o perfil "CaDu"
    Quando abro direto a tela "/versao.html"
    E toco na seta Voltar
    Então estou na página "configuracoes.html"

Cenário: No celular a seta tem tamanho de toque e nada passa da largura
    [Tags]    responsivo
    Dado que estou num celular de 390x844
    E que entrei pela demonstração com o perfil "CaDu"
    Quando abro a seção "Filmes"
    Então a seta Voltar tem pelo menos 44 pixels
    E nada passa da largura nesta tela
