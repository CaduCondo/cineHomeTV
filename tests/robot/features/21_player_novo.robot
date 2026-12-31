Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: player de filmes e séries igual ao de referência do Cadu (issue #104).
...               Topo: Voltar, S01E02, Reportar, Reiniciar e Configurações. Rodapé: tempo, barra, Episódios (série),
...               Proporção da tela, Velocidade e Próximo episódio (série). Reportar e Configurações em painéis.
...               O envio do report é trocado por um falso que guarda a mensagem: nenhum e-mail sai no teste.
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        player

*** Test Cases ***
Cenário: Série mostra o código do episódio e todos os botões
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 2 da temporada 1
    Então o player mostra "S01E02"
    E os botões do topo do player são "reportar,reiniciar,configuracoes"
    E os botões do rodape do player são "episodios,proporcao,velocidade,proximo"

Cenário: Filme não tem Episódios nem Próximo episódio
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    Então o vídeo está tocando há 1 segundos
    E os botões do topo do player são "reportar,reiniciar,configuracoes"
    E os botões do rodape do player são "proporcao,velocidade"

Cenário: Reiniciar volta o vídeo ao começo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E o vídeo está em 15 segundos
    E aperto "Reiniciar" no player
    Então o vídeo volta para o começo

Cenário: Trocar a proporção da tela e ela continua no próximo vídeo
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E aperto "Proporção da tela" no player
    E escolho "4:3" no menu
    Então a área do vídeo tem a proporção 4:3
    E o botão "proporcao" do player mostra "Proporção: 4:3"
    Quando abro o mesmo vídeo de novo
    Então a área do vídeo tem a proporção 4:3

Cenário: Mudar a velocidade para 1,5x
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E aperto "Velocidade" no player
    E escolho "1,5x" no menu
    Então o vídeo está na velocidade 1.5
    E o botão "velocidade" do player mostra "Velocidade: 1,5x"

Cenário: Seta para a direita mostra a prévia da cena e adianta 10 segundos
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E o vídeo está em 1 segundos
    E pressiono a seta "ArrowRight"
    Então a prévia da cena aparece em "00:11"
    E o vídeo andou para depois de 10 segundos

Cenário: Apertar a seta várias vezes soma no tempo e a prévia mostra a cena de lá
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E o vídeo está em 1 segundos
    E pressiono a seta "ArrowRight"
    E pressiono a seta "ArrowRight"
    Então a prévia da cena aparece em "00:21"
    E o vídeo andou para depois de 20 segundos

Cenário: Reportar um problema de legenda manda categoria, opção, título e momento
    [Tags]    sanity
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 2 da temporada 1
    E o vídeo está tocando há 1 segundos
    E o envio do report está sendo observado
    Quando aperto "Reportar" no player
    E escolho a categoria "Legendas" no report
    E marco "A legenda não acompanha o áudio" no report
    E escrevo "Atrasa uns 2 segundos" nos detalhes do report
    E toco em "Enviar"
    Então vejo o texto "Obrigado! Seu report foi enviado"
    E o report enviado contém "[Report do player] Legendas"
    E o report enviado contém "- A legenda não acompanha o áudio"
    E o report enviado contém "S01E02"
    E o report enviado contém "Momento do vídeo:"
    E o report enviado contém "Detalhes: Atrasa uns 2 segundos"
    E o report enviado não contém "http"

Cenário: Enviar o report sem marcar nada avisa o que falta
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E aperto "Reportar" no player
    E escolho a categoria "Áudio e vídeo" no report
    E toco em "Enviar"
    Então vejo o texto "Marque pelo menos uma opção ou escreva o que aconteceu."

Cenário: Denúncia de direitos autorais pede quem é o dono
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E aperto "Reportar" no player
    E escolho a categoria "Direitos autorais" no report
    E toco em "Denunciar direitos autorais"
    Então vejo o texto "Conte quem é o dono dos direitos e como falar com ele."

Cenário: Buscar legenda na internet liga a legenda escolhida sobre o vídeo (issue #392)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a internet tem legendas de teste "achou"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E aperto "Configurações" no player
    E escolho "Buscar legendas na internet" nas configurações
    Então a seção "Legendas da internet" tem a opção "Português (Brasil) · Rls"
    Quando escolho "Português (Brasil) · Rls" nas configurações
    Então a legenda da internet está ligada no vídeo

Cenário: Quando o limite diário de legendas acaba, a pessoa lê o aviso (issue #392)
    Dado que entrei com a lista de teste e o perfil "CaDu"
    E a internet tem legendas de teste "cota"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E aperto "Configurações" no player
    E escolho "Buscar legendas na internet" nas configurações
    E escolho "Inglês · Rls" nas configurações
    Então vejo o texto "limite de legendas da internet de hoje"

Cenário: Configurações mostram as faixas e o estilo da legenda
    Dado que entrei com a lista de teste e o perfil "CaDu"
    Quando abro a seção "Filmes"
    E busco por "Título Único"
    E abro o primeiro título
    E toco em "Assistir"
    E o vídeo está tocando há 1 segundos
    E aperto "Configurações" no player
    Então as configurações têm as seções "Faixas de vídeo,Faixas de áudio,Faixas de legendas,Legendas da internet,Configurações de legendas"
    E a seção "Faixas de legendas" tem a opção "Desativar"
    E a seção "Faixas de áudio" tem a opção "Desativar"
    Quando escolho "Grande" nas configurações
    Então a legenda fica com "font-size: 130%"

Cenário: No celular o player, o Reportar e as Configurações cabem na tela
    [Tags]    responsivo
    Dado que estou num celular de 390x844
    E que entrei com a lista de teste e o perfil "CaDu"
    E abro a primeira série
    E abro o episódio 2 da temporada 1
    Então percorro a tela e nada passa da largura
    Quando aperto "Reportar" no player
    Então percorro a tela e nada passa da largura
    Quando pressiono a seta "Escape"
    E aperto "Configurações" no player
    Então percorro a tela e nada passa da largura
