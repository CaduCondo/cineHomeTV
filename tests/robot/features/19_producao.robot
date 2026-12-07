Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: o site publicado está no ar e protegido (testes de PRODUÇÃO, issue #77).
...               Rodam depois de cada publicação na Vercel contra https://cinehometv.vercel.app (APP_URL) e também na
...               regressão local. Regra de ouro: NUNCA mexer em dado real. Aqui só se abre tela, tenta um login com conta
...               que não existe (000001) e chama a API sem login; nada é criado no banco. O navegador é descartado no fim.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho De Produção
Test Teardown     Fechar Aparelho
Force Tags        producao

*** Test Cases ***
Cenário: O endereço do site abre a tela de entrar
    [Tags]    sanity
    Dado que abri o endereço da raiz do site "/"
    Então estou na página "entrar.html"
    E vejo o texto "Esqueci minha senha"
    E a página não tem erros de script

Cenário: Tela interna sem login manda para a tela de entrar
    Dado que abri o endereço da raiz do site "/app/home.html"
    Então estou na página "entrar.html"

Cenário: Conta que não existe mostra a mensagem única
    Dado que estou na tela de entrar
    Quando entro com o usuário "000001" e a senha "000000"
    Então vejo o texto "Usuário ou senha incorretos."
    E estou na página "entrar.html"

Cenário: Esqueci minha senha abre sem erro
    Dado que estou na tela de entrar
    Quando abro a página "/recuperar.html"
    Então vejo o texto "senha"
    E a página não tem erros de script

Cenário: A função de criar usuário recusa quem não entrou
    Dado que estou testando o site publicado
    Então a função "/api/criar-usuario" recusa quem não entrou

Cenário: A função de feedback recusa quem não entrou (ninguém usa o nosso Resend sem login)
    Dado que estou testando o site publicado
    Então a função "/api/enviar-feedback" recusa quem não entrou
