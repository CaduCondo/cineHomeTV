Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: Feedback (issue #86). O usuário escreve a opinião e ela vai para o e-mail do administrador.
...               Quem envia é o servidor (/api/enviar-feedback, pelo Resend). Aqui o Google e a função são FALSOS:
...               nenhum e-mail real sai nos testes. O envio pelo Resend é testado com Resend falso em tests/unit/feedback.test.js.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo No Login De Verdade
Test Teardown     Fechar Aparelho
Force Tags        feedback

*** Test Cases ***
Cenário: Configurações tem o ladrilho Feedback que abre a tela
    [Setup]    Abrir Aparelho Novo
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Feedback"
    Então estou na página "feedback.html"
    E vejo o texto "Sua mensagem"

Cenário: Cliente envia uma sugestão e ela vai para o servidor com o seu login
    [Tags]    sanity
    Dado que estou na tela de entrar
    Quando entro com o usuário "111111" e a senha "222222"
    E estou na página "perfis.html"
    E abro a página "/feedback.html"
    E escolho "Problema"
    E escrevo "O canal de esportes travou ontem à noite" no feedback
    E toco exatamente em "Enviar"
    Então vejo o texto "Obrigado! Seu feedback foi enviado."
    E a função de feedback recebeu o tipo "problema", a mensagem "canal de esportes travou" e o token "tk-uid-cli"

Cenário: Mensagem curta demais não é enviada
    Dado que estou na tela de entrar
    Quando entro com o usuário "111111" e a senha "222222"
    E estou na página "perfis.html"
    E abro a página "/feedback.html"
    E escrevo "oi" no feedback
    E toco exatamente em "Enviar"
    Então vejo o texto "Escreva pelo menos 5 letras."
    E nenhum feedback foi enviado

Cenário: Passou do limite de envios mostra o aviso do servidor
    Dado que estou na tela de entrar
    Quando entro com o usuário "111111" e a senha "222222"
    E estou na página "perfis.html"
    E a função de feedback está no limite
    E abro a página "/feedback.html"
    E escrevo "Mais uma ideia para o app" no feedback
    E toco exatamente em "Enviar"
    Então vejo o texto "Tente de novo daqui a uma hora."
    E não vejo o texto "Obrigado!"

Cenário: No app local de teste o aviso é claro e não finge que enviou
    [Setup]    Abrir Aparelho Novo
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/feedback.html"
    E escrevo "Gostei muito do app" no feedback
    E toco exatamente em "Enviar"
    Então vejo o texto "funciona no site publicado"
    E não vejo o texto "Obrigado!"

Cenário: Sem login a tela Feedback manda para a tela de entrar
    Quando abro a página "/feedback.html"
    Então estou na página "entrar.html"
