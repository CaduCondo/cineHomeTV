Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: novas opções de Configurações inspiradas em outro app (issues #408, #413, #414, pedido do CaDu de 31/dez/2026).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        configuracoes    modal

*** Test Cases ***
Cenário: Limpar histórico pede confirmação e depois avisa que limpou (#413)
    [Tags]    sanity
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Perfil e histórico"
    Então vejo a modal "Perfil e histórico"
    E vejo o texto "Minha Lista e suas notas continuam como estão"
    Quando toco em "Limpar histórico" na modal
    Então vejo o texto "Não dá para desfazer"
    Quando toco em "Sim, apagar" na modal
    Então vejo o texto "Histórico limpo."

Cenário: Cancelar a limpeza não apaga nada (#413)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Perfil e histórico"
    E toco em "Limpar histórico" na modal
    E toco em "Cancelar" na modal
    Então não vejo o texto "Histórico limpo."

Cenário: Sobre e suporte mostra versão e código do aparelho e não tem link (#414)
    [Tags]    sanity
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Sobre e suporte"
    Então vejo a modal "Sobre e suporte"
    E vejo o texto "CÓDIGO DESTE APARELHO"
    E vejo o texto "Nenhum vídeo visto neste aparelho ainda."
    E não vejo o texto "http"

Cenário: Minhas informações mostra a barra de validade do plano (#408)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/perfil.html"
    Então vejo o texto "A barra mostra os últimos 30 dias da validade."

Cenário: Reprodução guarda o tamanho do buffer (#410)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Reprodução"
    Então vejo a modal "Reprodução"
    Quando toco em "Alto"
    Então vejo o texto "Guardado: buffer Alto"

Cenário: Quem tem plano e o administrador veem a Lista em Configurações; sem plano não (#409, #359)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    Então vejo o texto "Reprodução"
    E vejo o texto "Atualizar e conferir a lista"

Cenário: Sem plano não vê a Lista em Configurações
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511933333333" e a senha "Teste@444"
    Então estou na página "perfis.html"
    Quando crio o perfil "Bia"
    Quando abro a página "/configuracoes.html"
    Então vejo o texto "Reprodução"
    E não vejo o texto "Atualizar e conferir a lista"

Cenário: O administrador vê o resumo da lista sem usuário nem senha (#409)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/configuracoes.html"
    E toco em "Atualizar e conferir a lista"
    Então vejo a modal "Lista"
    E vejo o texto "Atualizar lista"
    E não vejo o texto "Usuário da lista"

Cenário: Os botões de Configurações mostram o estado de cada item (#416)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    Então vejo o texto "Buffer: Normal"
    E vejo o texto "Perfil: Ana"
    E vejo o texto "Nota ligada"

Cenário: Reprodução guarda o zoom do ao vivo e não mostra o formato quando o provedor não informa os dois (#412, #411)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/configuracoes.html"
    E toco em "Reprodução"
    Então vejo a modal "Reprodução"
    E vejo o texto "Zoom do ao vivo"
    E não vejo o texto "Formato do ao vivo"
    Quando toco em "120%"
    Então vejo o texto "Guardado: zoom 120%"

Cenário: Diagnóstico do canal mostra resolução, buffer e travamentos sem endereço (#415)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E abro o canal "Canal 1 HD"
    E o vídeo está tocando há 1 segundos
    E pressiono a seta "ArrowDown"
    E toco no ícone "Diagnóstico"
    Então vejo o texto "Travamentos:"
    E vejo o texto "Buffer à frente:"
    E não vejo o texto "http"
