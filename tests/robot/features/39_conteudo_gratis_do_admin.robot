Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: o administrador cadastra conteúdo grátis (com licença comprovada) que aparece para todos (pedido do CaDu, 02/jan/2027).
...               Não é a lista importada: endereço de provedor é recusado.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        gratisadmin

*** Test Cases ***
Cenário: O administrador inclui um filme grátis com licença e quem está sem plano o vê
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "Admin"
    Quando abro a página "/admin.html"
    E escolho "Conteúdo grátis"
    E incluo o conteúdo grátis "Filme do Admin" com o endereço "https://cdn.exemplo.org/livre.mp4" e a prova "https://cdn.exemplo.org/licenca"
    Então vejo o texto "Já aparece para todos"
    Quando abro outro aparelho sem lista
    E entro com o usuário "5511933333333" e a senha "Teste@444"
    Então estou na página "perfis.html"
    E o catálogo grátis deste aparelho tem o filme "Filme do Admin"

Cenário: Quem tem lista própria também vê o conteúdo grátis do administrador, sem misturar na lista guardada
    Dado que entrei com a lista de teste e o perfil "Admin"
    Quando abro a página "/admin.html"
    E escolho "Conteúdo grátis"
    E incluo o conteúdo grátis "Filme do Admin" com o endereço "https://cdn.exemplo.org/livre.mp4" e a prova "https://cdn.exemplo.org/licenca"
    Então vejo o texto "Já aparece para todos"
    Quando abro outro aparelho sem lista
    E entro com o usuário "5511911111111" e a senha "Teste@222"
    Então estou na página "perfis.html"
    E o filme grátis "Filme do Admin" aparece sem ficar gravado na lista guardada

Cenário: Endereço de provedor de lista é recusado
    Dado que entrei com a lista de teste e o perfil "Admin"
    Quando abro a página "/admin.html"
    E escolho "Conteúdo grátis"
    E incluo o conteúdo grátis "Do provedor" com o endereço "https://srv.com/get.php?username=a&password=b" e a prova "https://cdn.exemplo.org/licenca"
    Então vejo o texto "provedor de lista"
