Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: login do app (usuário e senha numéricos, teclado para controle remoto).
...               Contas de TESTE: administrador 5511982069969/123456, cliente 5511911111111/Teste@222, vencido 5511933333333/Teste@444, tela em uso 5511955555555/Teste@666.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        login

*** Test Cases ***
Cenário: Entrar com usuário e senha certos leva à escolha de perfil
    [Tags]    smoke
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511911111111" e a senha "Teste@222"
    Então estou na página "perfis.html"

Cenário: A raiz do site leva às telas que ficam na pasta app
    [Tags]    smoke
    Dado que abri o endereço da raiz do site "/"
    Então estou na página "app/entrar.html"

Cenário: Endereço antigo de uma tela continua funcionando
    Dado que abri o endereço da raiz do site "/entrar.html"
    Então estou na página "app/entrar.html"

Cenário: Na TV, o teclado flutuante abre por cima ao tocar no campo e some ao entrar
    [Tags]    sanity
    Dado que estou na tela de entrar
    Então o teclado embutido da tela de entrar não existe
    E o teclado na tela está fechado
    Quando toco no campo "Usuário" da tela de entrar
    Então o teclado na tela está aberto
    E o teclado aparece flutuando por cima da tela
    Quando toco nas teclas "5511911111111"
    Então os números entram no campo "Senha"
    E o teclado na tela está aberto
    Quando toco nas teclas "Teste@222"
    Então continuo na página "entrar.html"
    Quando toco no botão do teclado "Entrar"
    Então estou na página "perfis.html"

# ---------- pedido do CaDu, 27/dez/2026 (issues #233, #234, #235, #236, #238) ----------
Cenário: A tela de entrar tem o botão Entrar (#233)
    [Tags]    sanity
    Dado que estou na tela de entrar
    Então vejo o botão "Entrar" na tela de entrar
    Quando digito o usuário "5511911111111"
    E aperto a tecla "Enter"
    E digito a senha "Teste@222"
    E toco em "Entrar"
    Então estou na página "perfis.html"

Cenário: O texto de exemplo some quando o foco entra no campo (#234)
    Dado que estou na tela de entrar
    Então o texto de exemplo do campo "Senha" aparece
    E o texto de exemplo do campo "Usuário" não aparece

Cenário: Ao entrar, campos e botão travam e o loading fica dentro do botão (#235)
    Dado que estou na tela de entrar
    Quando clico em Entrar na tela e confiro que nada se mexe
    Então estou na página "perfis.html"

Cenário: O teclado numérico tem 5 teclas por linha (#238)
    Dado que estou na tela de entrar
    Quando toco no campo "Usuário" da tela de entrar
    Então o teclado numérico tem 5 teclas por linha

# ---------- issue #92: Tab e login só com Enter ----------
Cenário: Tab do usuário para a senha leva os números para a senha
    [Tags]    sanity
    Dado que estou na tela de entrar
    Quando digito o usuário "5511911111111"
    E aperto a tecla "Tab"
    E digito a senha "Teste@222"
    Então o campo "Usuário" mostra "5511911111111"
    E o campo "Senha" mostra "Teste@222"
    E os números entram no campo "Senha"

Cenário: Shift+Tab volta para o usuário e os números voltam a ir para ele
    Dado que estou na tela de entrar
    Quando digito o usuário "55119111"
    E aperto a tecla "Tab"
    E aperto a tecla "Shift+Tab"
    E digito o usuário "111"
    Então o campo "Usuário" mostra "55119111111"
    E o campo "Senha" mostra ""
    E os números entram no campo "Usuário"

Cenário: Digitar a senha certa não entra sozinho; só entra com Enter
    [Tags]    smoke
    Dado que estou na tela de entrar
    Quando digito o usuário "5511911111111"
    E digito a senha "Teste@222"
    Então continuo na página "entrar.html"
    Quando aperto a tecla "Enter"
    Então estou na página "perfis.html"

Cenário: Ao completar os 13 números do usuário o cursor vai sozinho para a Senha
    Dado que estou na tela de entrar
    Quando toco no campo "Usuário" da tela de entrar
    E digito o usuário "5511911111111"
    E digito a senha "Teste@222"
    Então o campo "Usuário" mostra "5511911111111"
    E o campo "Senha" mostra "Teste@222"
    E os números entram no campo "Senha"
    E continuo na página "entrar.html"
    Quando aperto a tecla "Enter"
    Então estou na página "perfis.html"

Cenário: O Enter no Usuário leva o foco junto para a Senha
    Dado que estou na tela de entrar
    E o foco do controle está no campo "Usuário"
    Quando digito o usuário "5511911111111"
    E aperto a tecla "Enter"
    Então os números entram no campo "Senha"

Cenário: No celular ou computador não há teclado na tela, só o do aparelho
    Dado que estou num computador
    E que estou na tela de entrar
    Então o teclado embutido da tela de entrar não existe
    E o teclado na tela está fechado
    Quando toco no campo "Usuário" da tela de entrar
    Então o teclado na tela está fechado

Cenário: Usuário com menos de 13 números não chega ao servidor e mostra a mensagem única
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511" e a senha "Teste@222"
    Então vejo o texto "Usuário ou senha incorretos."
    E estou na página "entrar.html"

Cenário: Senha antiga de 6 números ou curta demais não entra
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511911111111" e a senha "Ab@1"
    Então vejo o texto "Usuário ou senha incorretos."

Cenário: O campo Usuário aceita só números e no máximo 13
    Dado que estou na tela de entrar
    Quando digito o usuário "55abc11911111111999"
    Então o campo "Usuário" mostra "5511911111111"

Cenário: A senha aceita letras maiúsculas, minúsculas, números e símbolos, até 10 caracteres
    Dado que estou na tela de entrar
    Quando digito o usuário "5511911111111"
    E digito a senha "Ab@1234567XYZ"
    Então o campo "Senha" mostra "Ab@1234567"

Cenário: Senha errada mostra a mensagem única
    [Tags]    smoke
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511911111111" e a senha "Zz@00000"
    Então vejo o texto "Usuário ou senha incorretos."
    E estou na página "entrar.html"

Cenário: Usuário que não existe mostra a MESMA mensagem
    Dado que estou na tela de entrar
    Quando entro com o usuário "5599999999999" e a senha "Zz@00000"
    Então vejo o texto "Usuário ou senha incorretos."
    E não vejo o texto "não existe"

Cenário: Cinco erros seguidos bloqueiam por alguns minutos
    [Tags]    sanity
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511911111111" e a senha "Zz@00000"
    E digito a senha "Zz@00001" e aperto Enter
    E digito a senha "Zz@00002" e aperto Enter
    E digito a senha "Zz@00003" e aperto Enter
    E digito a senha "Zz@00004" e aperto Enter
    E digito a senha "Teste@222" e aperto Enter
    Então vejo o texto "Muitas tentativas"
    E estou na página "entrar.html"

Cenário: Plano vencido entra como sem plano (só conteúdo grátis), depois de acertar a senha (#359)
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511933333333" e a senha "Teste@444"
    Então estou na página "perfis.html"
    E o catálogo deste aparelho é só o conteúdo grátis

Cenário: Tela do plano já em uso por outro aparelho: o novo entra
    Dado que estou na tela de entrar
    Quando entro com o usuário "5511955555555" e a senha "Teste@666"
    Então estou na página "perfis.html"

Cenário: Esqueci minha senha responde igual para usuário que existe e que não existe
    Dado que estou na tela de entrar
    Quando toco em "Esqueci minha senha"
    E peço a recuperação para "5599999999999"
    Então vejo o texto "Se houver um cadastro com e-mail, enviamos um código"
    Quando peço a recuperação para "5511911111111"
    Então vejo o texto "Se houver um cadastro com e-mail, enviamos um código"

Cenário: Cliente sai da conta e volta para entrar
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/perfil.html"
    E toco em "Sair da conta"
    Então estou na página "entrar.html"

Cenário: Plano de 1 tela: quem estava logado vê o aviso quando outro aparelho entra
    [Tags]    sanity
    Dado que entrei com o usuário "5511955555555" e a senha "Teste@666" conferindo a cada 0,3 segundo
    Quando outro aparelho entra com o usuário "5511955555555" e a senha "Teste@666"
    Então vejo o aviso de que fui deslogado
    E o aviso tem os botões "Login" e "Fechar"

Cenário: O aviso de deslogado leva ao login
    Dado que entrei com o usuário "5511955555555" e a senha "Teste@666" conferindo a cada 0,3 segundo
    Quando outro aparelho entra com o usuário "5511955555555" e a senha "Teste@666"
    E toco no botão "Login" do aviso
    Então estou na página "entrar.html"

Cenário: Plano de 2 telas: o segundo aparelho não derruba o primeiro
    Dado que entrei com o usuário "5511911111111" e a senha "Teste@222" conferindo a cada 0,3 segundo
    Quando outro aparelho entra com o usuário "5511911111111" e a senha "Teste@222"
    E espero 1 segundo
    Então não vejo o aviso de que fui deslogado
