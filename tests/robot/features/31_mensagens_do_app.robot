Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: toda mensagem do app usa a caixa do app, nunca alert/confirm nativos do navegador
...               (pedido do Cadu, 27/dez/2026). Issues #283 (canal de exemplo), #284 (apagar a lista), #285 (regra).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        mensagens

*** Test Cases ***
Cenário: Canal de exemplo mostra o aviso do app com OK focado
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E toco no canal sem endereço "Canal 1 HD"
    Então vejo a caixa do app dizendo "Este é um canal de exemplo e não tem transmissão."
    E nenhuma caixa nativa do navegador apareceu
    Quando toco em "OK" na caixa do app
    Então não há caixa do app aberta

Cenário: Esc fecha o aviso do canal de exemplo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "TV ao Vivo"
    E toco no canal sem endereço "Canal 1 HD"
    Então vejo a caixa do app dizendo "canal de exemplo"
    Quando pressiono a seta "Escape"
    Então não há caixa do app aberta

Cenário: Apagar a lista pergunta na caixa do app e Não mantém a lista
    Dado que entrei como administrador
    Quando abro a página "/contas.html"
    E toco exatamente em "Apagar a lista"
    Então vejo a caixa do app dizendo "Perfis e favoritos continuam salvos."
    E nenhuma caixa nativa do navegador apareceu
    Quando toco em "Não" na caixa do app
    Então não há caixa do app aberta
    E estou na página "contas.html"

Cenário: Apagar a lista com Sim leva para importar a lista
    Dado que entrei como administrador
    Quando abro a página "/contas.html"
    E toco exatamente em "Apagar a lista"
    E toco em "Sim, apagar" na caixa do app
    Então estou na página "lista.html"
