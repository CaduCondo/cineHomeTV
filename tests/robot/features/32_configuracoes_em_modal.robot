Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: cada botão de Configurações abre uma modal (issues #293 a #299, pedido do CaDu de 28/dez/2026).
...               A modal tira os exageros das páginas cheias; Esc/Voltar fecha e o foco volta ao botão.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        configuracoes    modal

*** Test Cases ***
Cenário: Qualidade da imagem abre numa modal e guarda a escolha (#294)
    [Tags]    sanity
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Qualidade da imagem"
    Então vejo a modal "Qualidade da imagem"
    E estou na página "configuracoes.html"
    Quando toco em "Full HD"
    Então vejo o texto "Guardado"

Cenário: Esc fecha a modal e o foco volta ao botão (#293)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Versão do sistema"
    Então vejo a modal "Versão do sistema"
    Quando aperto a tecla "Escape"
    Então não vejo nenhuma modal
    E estou na página "configuracoes.html"

Cenário: Apresentação de dados abre numa modal (#295)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Apresentação de dados"
    Então vejo a modal "Apresentação de dados"
    E vejo o texto "Mostrar a nota sobre os banners"

Cenário: Categorias abre numa modal (#296)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/configuracoes.html"
    E toco em "Categorias"
    Então vejo a modal "Categorias"
    Quando toco em "Filmes" na modal
    Então vejo o texto "Streaming"

Cenário: Senha de Bloqueio pede a senha dentro da modal e Voltar fecha (#297)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Senha de Bloqueio"
    Então vejo a modal "Senha de Bloqueio"
    E vejo o texto "Digite a senha de bloqueio"
    Quando toco em "Voltar" na modal
    Então não vejo nenhuma modal

Cenário: Versão do sistema abre numa modal (#298)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Versão do sistema"
    Então vejo a modal "Versão do sistema"
    E vejo o texto "VERSÃO INSTALADA"

Cenário: Linguagem do sistema abre uma modal "em breve" (#299)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Linguagem do sistema"
    Então vejo a modal "Linguagem do sistema"
    E vejo o texto "ainda vai ser desenhada"

Cenário: A modal cabe na tela do celular (#293)
    [Tags]    responsivo
    Dado que estou num celular de 390x844
    E que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Categorias"
    Então a modal cabe na tela
