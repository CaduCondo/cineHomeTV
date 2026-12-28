Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: o administrador cria usuários com plano e telas (e compartilha por WhatsApp).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        usuarios

*** Test Cases ***
Cenário: Criar usuário com o celular, plano e telas
    Dado que estou na tela de criar usuário
    Quando digito o usuário "5511999998888" no campo manual
    E toco em "Continuar"
    E escolho "Mensal"
    E escolho "2 Telas"
    E toco exatamente em "Criar usuário"
    Então vejo o texto "5511999998888"
    E o usuário criado tem 13 números
    E a senha criada cumpre a regra da senha
    E vejo o texto "Compartilhar por WhatsApp"

Cenário: O usuário criado consegue entrar
    [Tags]    sanity
    Dado que estou na tela de criar usuário
    Quando digito o usuário "5511999997777" no campo manual
    E toco em "Continuar"
    E escolho "Anual"
    E escolho "1 Tela"
    E toco exatamente em "Criar usuário"
    Então o usuário criado tem 13 números
    E a senha criada cumpre a regra da senha
    E o usuário criado consegue entrar

Cenário: Degustação não pede a quantidade de telas
    Dado que estou na tela de criar usuário
    Quando digito o usuário "5511999996666" no campo manual
    E toco em "Continuar"
    E escolho "Degustação"
    Então não vejo o texto "Quantas telas ao mesmo tempo"
    Quando toco exatamente em "Criar usuário"
    Então vejo o texto "1 tela(s)"

Cenário: Não existe mais criar usuário automático (o usuário é sempre o celular)
    Dado que estou na tela de criar usuário
    Então não vejo o texto "Criar usuário automaticamente"
    E vejo o texto "Qual o celular do cliente?"

Cenário: Usuário com menos de 13 números é recusado
    Dado que estou na tela de criar usuário
    Quando digito o usuário "123" no campo manual
    E toco em "Continuar"
    Então vejo o texto "13 números"
    E não vejo o texto "Quanto tempo de acesso"

Cenário: Usuário de 11 números (celular sem o 55) é recusado ao digitar, sem o telefone colado
    Dado que estou na tela de criar usuário
    Quando digito o usuário "11999998888" no campo manual
    E toco em "Continuar"
    Então vejo o texto "13 números"

Cenário: Na TV, o usuário usa o teclado flutuante padrão e não há teclado embutido
    Dado que estou na tela de criar usuário
    Então o teclado embutido da tela de entrar não existe
    E o teclado na tela está fechado
    Quando toco no campo "Usuário (13 números: 55 + DDD + celular)" da tela de entrar
    Então o teclado na tela está aberto
    E o teclado aparece flutuando por cima da tela
    Quando toco nas teclas "5511999998888"
    E toco no botão do teclado "Continuar"
    Então vejo o texto "Quanto tempo de acesso"

Cenário: No computador não há teclado na tela ao criar usuário
    Dado que estou num computador
    E que estou na tela de criar usuário
    Então o teclado embutido da tela de entrar não existe
    E o teclado na tela está fechado

Cenário: Telefone colado com máscara, sem o 55, vira usuário de 13 números
    Dado que estou na tela de criar usuário
    Quando colo o telefone "(11) 99999-8888" no campo manual
    E toco em "Continuar"
    Então vejo o texto "Quanto tempo de acesso"

Cenário: Telefone colado com máscara e +55 vira usuário de 13 números
    Dado que estou na tela de criar usuário
    Quando colo o telefone "+55 (11) 99999-8888" no campo manual
    E toco em "Continuar"
    Então vejo o texto "Quanto tempo de acesso"

Cenário: Cliente não vê o botão Criar usuário e não abre a tela
    Dado que entrei como cliente com o perfil "Ana"
    Então não vejo o texto "Criar usuário"
    Quando abro a página "/criar-usuario.html"
    Então estou na página "home.html"

Cenário: A home não tem o botão Criar usuário; o administrador o encontra no Perfil
    Dado que entrei pela demonstração com o perfil "Admin"
    Então não vejo o texto "Criar usuário"
    Quando toco no meu perfil
    Então vejo o texto "Criar usuário"
