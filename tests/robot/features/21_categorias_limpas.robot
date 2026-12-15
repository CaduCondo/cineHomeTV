Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: categorias limpas e "Adultos" (issue #116; nome "Adultos" e senha desde a #118).
...               Pedido do Cadu (13/dez/2026): a lista real traz muita sujeira e muita categoria; limpar
...               e juntar o conteúdo adulto numa categoria "Canais Adulto", com as subcategorias pelo nome
...               original (as categorias "XXX" do provedor). A lista do provedor não muda: só a forma de mostrar.
...               Provedor falso (tests/mock): "AREA DO CLIENTE", "Regionais | Capitais", "Regionais | Sudeste",
...               "XXX | Noite A", "XXX: Noite B" (canais) e "XXX | Filmes Adultos" (1 filme).
Resource          ../resources/passos.resource
Library           Collections
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        categorias

*** Test Cases ***
Cenário: Categoria que não é conteúdo some da TV ao Vivo
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    Então a coluna de categorias não tem "AREA DO CLIENTE"
    E a coluna de categorias tem "Adultos"

Cenário: Categorias com o mesmo começo ficam juntas, com subcategorias
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    Então a coluna de categorias tem "Regionais"
    E a coluna de categorias não tem "Capitais"
    Quando escolho a categoria de canais "Regionais"
    Então a coluna de categorias tem "Capitais"
    E a coluna de categorias tem "Sudeste"
    E a coluna de canais tem "Regional Capital" e "Regional Sudeste"

Cenário: Conteúdo adulto fica só em Adultos, com as subcategorias do XXX (depois da senha)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Todos"
    Então a coluna de canais não tem "Noite A Um"
    Quando escolho a categoria de canais "Adultos"
    E digito a senha de bloqueio "0000"
    Então a coluna de categorias tem "⛔ Noite A"
    E a coluna de categorias tem "⛔ Noite B"
    E a coluna de canais tem "Noite A Um" e "Noite B Um"

Cenário: Filme adulto não aparece em Todos nem na Home, só na categoria Adultos (depois da senha)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Então não vejo o texto "Filme Adulto Teste"
    Quando abro a página "/filmes.html"
    E escolho a categoria "Todos"
    Então vejo o texto "Todos · 300 títulos"
    Quando escolho a categoria "Adultos"
    E digito a senha de bloqueio "0000"
    Então vejo o texto "Filme Adulto Teste"

Cenário: O administrador esconde uma categoria e ela some da TV ao Vivo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando marco a categoria "Notícias" como "Esconder" em Categorias da lista
    E abro a TV ao Vivo
    Então a coluna de categorias não tem "Notícias"
    Quando marco a categoria "Notícias" como "Automático" em Categorias da lista
    E abro a TV ao Vivo
    Então a coluna de categorias tem "Notícias"
