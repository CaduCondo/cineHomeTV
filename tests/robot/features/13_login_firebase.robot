Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: login de verdade pelo Firebase e criar usuário pela função do servidor (issues #17 e #19).
...               O Google e a função /api/criar-usuario são FALSOS aqui (respondem como os de verdade), para rodar sem internet
...               e sem contas reais. O teste contra o Firebase de verdade (emulador) está em tests/api/login-firebase.test.js.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo No Login De Verdade
Test Teardown     Fechar Aparelho
Force Tags        login    firebase

*** Test Cases ***
Cenário: No login de verdade a tela não mostra as contas de exemplo
    Dado que estou na tela de entrar
    Então não vejo o texto "Modo de teste"

Cenário: Entrar pelo Firebase leva à escolha de perfil
    [Tags]    smoke
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511911111111" e a senha "Teste@222"
    Então estou na página "perfis.html"

Cenário: Senha errada no Firebase mostra a mensagem única
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511911111111" e a senha "Zz@00000"
    Então vejo o texto "Usuário ou senha incorretos."
    E estou na página "entrar.html"

Cenário: Administrador cria usuário chamando a função do servidor com o seu token
    [Tags]    sanity
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511982069969" e a senha "Teste@123"
    E estou na página "perfis.html"
    E abro a página "/criar-usuario.html"
    E digito o usuário "5511999995555" no campo manual
    E toco em "Continuar"
    E escolho "Mensal"
    E escolho "2 Telas"
    E toco exatamente em "Criar usuário"
    Então o usuário criado tem 13 números
    E a senha criada cumpre a regra da senha
    E a função do servidor recebeu o token do administrador
