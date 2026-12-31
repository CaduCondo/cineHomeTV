Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: tela do filme/série rápida e arrumada (issues #340 a #343, pedido do CaDu de 29/dez/2026).
...               O provedor pode demorar quase 1 minuto para mandar sinopse, elenco e fundo: a tela mostra na hora o que a lista já tem.
...               Os botões ficam numa linha só (inclusive "Minha nota") e os blocos não deixam vazios grandes, mas o personagem tem o seu lugar.
...               Provedor falso: "Série Lenta" demora 4 s para mandar os detalhes.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        catalogo    detalhe

*** Test Cases ***
Cenário: Com o provedor lento a tela abre na hora com o que a lista já tem (#340)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Séries"
    E busco por "Série Lenta"
    E abro o primeiro título
    Então título, fundo e "Carregando sinopse…" de "Série Lenta" aparecem antes dos detalhes do provedor
    E a sinopse "Sinopse da série vinda do provedor." chega depois

Cenário: Depois de dar a nota, "Minha nota" continua na mesma linha dos outros botões (#341)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    E toco em "Add Lista"
    E dou nota 6 estrelas
    E salvo a nota
    Então vejo o texto "Minha nota: 6,00"
    E os botões de ação ficam todos na mesma linha

Cenário: O personagem aparece acima da foto e os espaços entre os blocos são curtos (#342 #343)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Título Único" é de "Brasil" e que "Ana Souza" faz "Capitã Lúcia"
    Quando abro o filme "Título Único"
    Então o personagem "Capitã Lúcia" aparece acima da foto
    E os espaços entre os blocos são curtos e o personagem tem o seu lugar acima da foto

Cenário: No celular o personagem tem o seu lugar e os espaços também são curtos (#343)
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    E o TMDB diz que "Título Único" é de "Brasil" e que "Ana Souza" faz "Capitã Lúcia"
    Quando abro o filme "Título Único"
    Então o personagem "Capitã Lúcia" aparece acima da foto
    E os espaços entre os blocos são curtos e o personagem tem o seu lugar acima da foto

Cenário: A data de lançamento vem escrita "Data Lançamento:" dentro do balão da data (#344)
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro o filme "Título Único"
    Então vejo o texto "Data Lançamento:"
    E o botão da data mostra "05/10/1996"
