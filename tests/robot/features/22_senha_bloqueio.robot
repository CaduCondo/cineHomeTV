Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: Senha de Bloqueio (issue #118).
...               Pedido do Cadu (14/dez/2026): a categoria Adultos de Filmes e da TV ao Vivo pede uma senha
...               de 4 números antes de mostrar o conteúdo. A senha começa "0000" e é trocada em
...               Configurações › Senha de Bloqueio, onde também se escolhe quais categorias ficam bloqueadas.
...               Provedor falso (tests/mock): "XXX | Filmes Adultos" e "Filmes I Adultos LGBTQ+" (filmes),
...               "XXX | Noite A" e "XXX: Noite B" (canais).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        bloqueio

*** Test Cases ***
Cenário: A categoria Adultos de Filmes pede a senha antes de mostrar os títulos
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Adultos"
    Então aparece a tela pedindo a senha de bloqueio
    E não vejo o texto "Filme Adulto Teste"

Cenário: A senha de Adultos abre numa modal que fecha sozinha quando a senha está certa (#375)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Adultos"
    Então a senha de bloqueio é uma modal por cima da tela
    Quando digito a senha de bloqueio "0000"
    Então a tela de senha de bloqueio não aparece
    E vejo o texto "Filme Adulto Teste"

Cenário: Com a senha padrão 0000 aparecem os títulos e as subcategorias de Adultos
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Adultos"
    E digito a senha de bloqueio "0000"
    Então vejo o texto "Filme Adulto Teste"
    E vejo o texto "Filme LGBTQ Teste"
    E vejo o texto "Adultos LGBTQ+ (1)"

Cenário: Senha errada não libera a categoria
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Adultos"
    E digito a senha de bloqueio "1234"
    Então vejo a mensagem da senha "Senha incorreta"
    E aparece a tela pedindo a senha de bloqueio

Cenário: A categoria Adultos da TV ao Vivo também pede a senha
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Adultos"
    Então aparece a tela pedindo a senha de bloqueio
    Quando digito a senha de bloqueio "0000"
    Então a coluna de canais tem "Noite A Um" e "Noite B Um"

Cenário: Trocar a senha em Configurações: a 0000 deixa de abrir e a nova passa a abrir
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando entrei em Senha de Bloqueio com a senha "0000"
    E troco a senha de bloqueio para "4321"
    Então vejo o texto "Senha trocada"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Adultos"
    E digito a senha de bloqueio "0000"
    Então vejo a mensagem da senha "Senha incorreta"
    Quando digito a senha de bloqueio "4321"
    Então vejo o texto "Filme Adulto Teste"

Cenário: Liberar Adultos da TV ao Vivo em Configurações faz a categoria abrir sem senha
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando entrei em Senha de Bloqueio com a senha "0000"
    Então a categoria "Adultos" de "TV ao Vivo" está bloqueada em Senha de Bloqueio
    E a categoria "Adultos" de "Filmes" está bloqueada em Senha de Bloqueio
    Quando toco na categoria "Adultos" de "TV ao Vivo" em Senha de Bloqueio
    Então a categoria "Adultos" de "TV ao Vivo" está liberada em Senha de Bloqueio
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Adultos"
    Então a tela de senha de bloqueio não aparece
    E a coluna de canais tem "Noite A Um" e "Noite B Um"

Cenário: Bloquear outra categoria da TV ao Vivo passa a pedir a senha nela
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando entrei em Senha de Bloqueio com a senha "0000"
    E toco na categoria "Notícias" de "TV ao Vivo" em Senha de Bloqueio
    E abro a TV ao Vivo
    E escolho a categoria de canais "Notícias"
    Então aparece a tela pedindo a senha de bloqueio

Cenário: Esportes reúne os "⚽ Canais - X" sem repetir "Canais -", e o canal ⛔ vai para Adultos
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Esportes"
    Então a coluna de canais tem "ESPN Brasil" e "ESPN Brasil"
    E não vejo o texto "Canais - ESPN"
    Quando escolho a categoria de canais "Adultos"
    E digito a senha de bloqueio "0000"
    Então a coluna de canais tem "Noite C Um" e "Noite A Um"

Cenário: Canal Adulto assistido não entra em Assistidos recentemente
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Adultos"
    E digito a senha de bloqueio "0000"
    E abro o canal "Noite A Um"
    E o vídeo está tocando há 1 segundos
    E aperto Voltar no controle
    E escolho a categoria de canais "Assistidos recentemente"
    Então vejo o texto "Você ainda não assistiu nenhum canal."
    E a coluna de canais não tem "Noite A Um"

Cenário: Bloquear uma categoria de Filmes em Configurações passa a pedir a senha nela
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando entrei em Senha de Bloqueio com a senha "0000"
    Então a categoria "Comédia" de "Filmes" está liberada em Senha de Bloqueio
    Quando toco na categoria "Comédia" de "Filmes" em Senha de Bloqueio
    Então a categoria "Comédia" de "Filmes" está bloqueada em Senha de Bloqueio
    Quando abro a página "/filmes.html"
    E escolho a categoria "Gênero"
    E escolho a categoria "Comédia"
    Então aparece a tela pedindo a senha de bloqueio
