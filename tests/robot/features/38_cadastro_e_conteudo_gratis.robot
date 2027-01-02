Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: cadastro feito pelo próprio usuário (WhatsApp obrigatório = login) e tipos de usuário (issue #359).
...               Quem está sem plano (cadastrou-se sozinho ou o plano venceu) entra, navega e vê SÓ o conteúdo grátis e licenciado;
...               nada da lista que o administrador importa. Contas de TESTE: cliente 5511911111111/Teste@222, vencido 5511933333333/Teste@444.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        cadastro

*** Test Cases ***
Cenário: A tela de entrar leva ao cadastro
    [Tags]    sanity
    Dado que estou na tela de entrar
    Quando toco em "Criar conta"
    Então estou na página "cadastro.html"
    E vejo o texto "WhatsApp (obrigatório)"

Cenário: Cadastro com WhatsApp e senha entra já sem plano, só com o conteúdo grátis
    [Tags]    smoke    sanity
    Quando crio a conta com o WhatsApp "5511977776666", a senha "Abc@1234" e o e-mail "novo@exemplo.com"
    Então estou na página "perfis.html"
    E o catálogo deste aparelho é só o conteúdo grátis

Cenário: Código errado do e-mail não cria a conta
    Dado que estou na tela de criar conta
    Quando digito o usuário "5511977776666"
    E digito o usuário "Abc@1234"
    E aperto a tecla "Enter"
    E digito o usuário "Abc@1234"
    E aperto a tecla "Enter"
    E digito o usuário "novo@exemplo.com"
    E aperto a tecla "Enter"
    Então vejo o texto "Enviamos um código"
    Quando digito o usuário "000000"
    E aperto a tecla "Enter"
    Então vejo o texto "Código inválido ou vencido"
    E estou na página "cadastro.html"

Cenário: O WhatsApp é obrigatório (e o e-mail também)
    Dado que estou na tela de criar conta
    Quando toco em "Enviar código"
    Então vejo o texto "Informe o seu WhatsApp"
    E estou na página "cadastro.html"

Cenário: Senha fraca é recusada com a regra à vista
    Dado que estou na tela de criar conta
    Quando digito o usuário "5511977776666"
    E digito o usuário "abc"
    E aperto a tecla "Enter"
    E digito o usuário "abc"
    E aperto a tecla "Enter"
    E digito o usuário "novo@exemplo.com"
    E toco em "Enviar código"
    Então vejo o texto "6 a 10"
    E estou na página "cadastro.html"

Cenário: WhatsApp que já tem cadastro não cria outra conta
    Dado que estou na tela de criar conta
    Quando digito o usuário "5511911111111"
    E digito o usuário "Abc@1234"
    E aperto a tecla "Enter"
    E digito o usuário "Abc@1234"
    E aperto a tecla "Enter"
    E digito o usuário "novo@exemplo.com"
    E toco em "Enviar código"
    Então vejo o texto "já tem cadastro"
    E estou na página "cadastro.html"

Cenário: Plano vencido vira sem plano: entra, mas NÃO recebe a lista que o administrador publicou
    [Tags]    sanity
    Dado que o administrador publicou a lista de teste para todos
    Quando abro outro aparelho sem lista
    E entro com o usuário "5511933333333" e a senha "Teste@444"
    Então estou na página "perfis.html"
    E o catálogo deste aparelho é só o conteúdo grátis

Cenário: Quem tem plano NÃO recebe a lista do administrador (cada um cadastra a própria)
    [Tags]    sanity
    Dado que o administrador publicou a lista de teste para todos
    Quando abro outro aparelho sem lista
    E entro com o usuário "5511911111111" e a senha "Teste@222"
    Então estou na página "perfis.html"
    E a lista deste aparelho não tem filmes do administrador
    E o catálogo deste aparelho não é só o conteúdo grátis
