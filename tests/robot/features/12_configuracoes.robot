Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: tela Configurações (todos os usuários): Minhas informações, Versão do sistema e atalhos.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        configuracoes

*** Test Cases ***
Cenário: Perfil leva à tela Configurações com os botões simplificados
    [Tags]    sanity
    Dado que entrei como cliente com o perfil "Ana"
    Quando toco no meu perfil
    E abro Configurações pelo menu do Perfil
    Então estou na página "configuracoes.html"
    E vejo o texto "Linguagem do sistema"
    E vejo o texto "Mensagens"
    E vejo o texto "Versão do sistema"
    E vejo o texto "Dados deste aparelho"
    E vejo o texto "Ajustes"
    E vejo o texto "Plano"
    E não vejo o texto "Minhas informações"
    E vejo o texto "Categorias"
    E vejo o texto "Apresentação de dados"
    E não vejo o texto "Teclado na tela"

Cenário: Perfil (Minhas informações) mostra ativação, expiração e plano do cliente
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/perfil.html"
    Então vejo o texto "Mensal"
    E vejo o texto "Data de ativação"
    E vejo o texto "Data de expiração"
    E não vejo o texto "Sem vencimento"

Cenário: Perfil (Minhas informações) do administrador não tem vencimento
    Dado que entrei pela demonstração com o perfil "Admin"
    Quando abro a página "/perfil.html"
    Então vejo o texto "Sem vencimento"
    E vejo o texto "Administrador"

Cenário: Perfil (Minhas informações) do pagante de 4 telas mostra o próximo plano
    Dado que entrei como pagante de 4 telas com o perfil "Pagante"
    Quando abro a página "/perfil.html"
    Então vejo o texto "Trimestral"
    E vejo o texto "Próximos planos"

Cenário: Dados deste aparelho oferece exportar e importar o backup (#350)
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Dados deste aparelho"
    Então vejo o texto "ficam só neste aparelho"
    E vejo o botão "Exportar meus dados"
    E vejo o botão "Importar backup"

Cenário: Versão do sistema mostra a versão e confirma que está atualizada
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Versão do sistema"
    Então vejo o texto "VERSÃO INSTALADA"
    Quando toco em "Verificar versão"
    Então vejo o texto "versão mais recente"
    E não vejo o texto "Nova versão disponível"

Cenário: Havendo versão mais nova aparece o botão Atualizar
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html?versaoRemota=9.9.9"
    E toco em "Versão do sistema"
    E toco em "Verificar versão"
    Então vejo o texto "Nova versão disponível: 9.9.9"
    E vejo o botão "Atualizar"

Cenário: A caixa Atualizar automaticamente guarda a escolha
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/configuracoes.html"
    E toco em "Versão do sistema"
    E marco a caixa "#auto"
    E abro a página "/configuracoes.html"
    E toco em "Versão do sistema"
    Então a caixa "#auto" está marcada
