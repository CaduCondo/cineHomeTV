Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: Esqueci minha senha (issues #439, #440, #441). O usuário (13 números) ou o e-mail recebem um código
...               de 6 números que vale 1 minuto; com o código certo o app oferece criar uma senha nova (pode pular) e entra. No modo de teste o código é sempre 123456.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        recuperar

*** Test Cases ***
Cenário: Os 13 números do usuário cabem no campo
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "5511982069969"
    Então o campo "Usuário ou e-mail" mostra "5511982069969"

Cenário: O campo também aceita o e-mail
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "cliente@teste.com"
    Então o campo "Usuário ou e-mail" mostra "cliente@teste.com"

Cenário: Com o usuário certo recebe o código e, digitando-o, já entra
    [Tags]    sanity
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "5511911111111"
    E toco em "Enviar código"
    Então vejo o texto "Digite o código de 6 números"
    E vejo o texto "O código vale por mais"
    Quando digito o usuário "123456"
    E aperto a tecla "Enter"
    Então vejo o texto "Quer criar uma senha nova"
    Quando toco em "Pular e entrar"
    Então estou na página "perfis.html"

Cenário: Com o e-mail certo recebe o código e, digitando-o, já entra
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "cliente@teste.com"
    E toco em "Enviar código"
    E digito o usuário "123456"
    E aperto a tecla "Enter"
    Então vejo o texto "Quer criar uma senha nova"
    Quando toco em "Pular e entrar"
    Então estou na página "perfis.html"

Cenário: Depois do código, senha nova fraca é recusada e a forte é salva e entra
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "5511911111111"
    E toco em "Enviar código"
    E digito o usuário "123456"
    E aperto a tecla "Enter"
    E digito o usuário "abc"
    E toco em "Salvar senha e entrar"
    Então vejo o texto "A senha precisa ter de 6 a 10 caracteres"
    E estou na página "recuperar.html"
    Quando digito o usuário "Nova@1234"
    E toco em "Salvar senha e entrar"
    Então estou na página "perfis.html"

Cenário: Código errado não entra e a mensagem é única
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "5511911111111"
    E toco em "Enviar código"
    E digito o usuário "000000"
    E aperto a tecla "Enter"
    Então vejo o texto "Código inválido ou vencido"
    E estou na página "recuperar.html"

Cenário: Usuário que não existe vê a mesma tela e o código nunca entra
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "5599999999999"
    E toco em "Enviar código"
    Então vejo o texto "Digite o código de 6 números"
    Quando digito o usuário "123456"
    E aperto a tecla "Enter"
    Então vejo o texto "Código inválido ou vencido"
    E estou na página "recuperar.html"

Cenário: Formato inválido pede usuário de 13 números ou e-mail
    Dado que estou na tela Esqueci minha senha
    Quando digito o usuário "abc"
    E toco em "Enviar código"
    Então vejo o texto "13 números"
    E não vejo o texto "Digite o código de 6 números"

Cenário: Depois de 1 minuto o código vence e dá para pedir outro
    Dado que estou na tela Esqueci minha senha
    E que o relógio do aparelho anda por conta da gente
    Quando digito o usuário "5511911111111"
    E toco em "Enviar código"
    E passam 61 segundos
    Então vejo o texto "O código venceu"
    E o botão "Entrar" está desligado
    E o botão "Enviar outro código" está ligado
    Quando toco em "Enviar outro código"
    Então vejo o texto "Enviamos outro código"
    E vejo o texto "O código vale por mais"

Cenário: Outro código só depois de 20 segundos
    Dado que estou na tela Esqueci minha senha
    E que o relógio do aparelho anda por conta da gente
    Quando digito o usuário "5511911111111"
    E toco em "Enviar código"
    Então o botão "Outro código em" está desligado
    Quando passam 21 segundos
    Então o botão "Enviar outro código" está ligado

Cenário: O cliente cadastra o e-mail em Minhas informações
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/perfil.html"
    E preencho o e-mail da conta com "novo@teste.com"
    E toco em "Salvar e-mail"
    Então vejo o texto "E-mail salvo"

Cenário: E-mail inválido ou de outra conta é recusado
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/perfil.html"
    E preencho o e-mail da conta com "sem-arroba"
    E toco em "Salvar e-mail"
    Então vejo o texto "e-mail válido"

Cenário: Na TV, o teclado flutuante completo escreve o e-mail e depois só números para o código
    Dado que estou na tela Esqueci minha senha
    Quando toco no campo "Usuário ou e-mail" da tela de entrar
    Então o teclado na tela está aberto
    Quando toco nas teclas "cliente@teste.com"
    Então o campo "Usuário ou e-mail" mostra "cliente@teste.com"
    Quando toco no botão do teclado "Enviar"
    Então vejo o texto "Digite o código de 6 números"
