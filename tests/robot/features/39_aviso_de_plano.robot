Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: linha colorida fixa no topo para quem está sem plano (issue #472, pedido do CaDu 02/jan/2027).
...               Plano que venceu: "atualize seu plano". Nunca teve plano: "escolha seu plano". O "aqui" leva à tela de planos.
...               Com plano e administrador não veem a linha. As regras de data (1 dia antes, no dia, 1 dia depois) estão em tests/unit/limites-do-plano.test.js.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        aviso_plano

*** Test Cases ***
Cenário: Quem teve plano e venceu vê a linha pedindo para atualizar
    [Tags]    sanity
    Quando entro com o usuário "5511933333333" e a senha "Teste@444"
    Então estou na página "perfis.html"
    E vejo a linha de aviso no topo com "Não deixe de ter acesso a todo o conteúdo, atualize seu plano agora clicando aqui"

Cenário: Quem nunca teve plano vê a linha pedindo para escolher
    Quando crio a conta com o WhatsApp "5511977776666", a senha "Abc@1234" e o e-mail "novo@exemplo.com"
    Então estou na página "perfis.html"
    E vejo a linha de aviso no topo com "Não deixe de ter acesso a todo o conteúdo, escolha seu plano agora clicando aqui"

Cenário: O "aqui" da linha abre a tela de planos
    Quando entro com o usuário "5511933333333" e a senha "Teste@444"
    E toco em "aqui" na linha de aviso
    Então estou na página "plano.html"

Cenário: A linha fica fixa no topo e não cria barra lateral
    Quando entro com o usuário "5511933333333" e a senha "Teste@444"
    Então vejo a linha de aviso fixa no topo sem barra lateral

Cenário: Quem tem plano ativo não vê a linha
    Quando entro com o usuário "5511911111111" e a senha "Teste@222"
    Então estou na página "perfis.html"
    E não vejo a linha de aviso de plano

Cenário: O administrador não vê a linha
    Quando entro com o usuário "5511982069969" e a senha "Teste@123"
    Então estou na página "perfis.html"
    E não vejo a linha de aviso de plano
