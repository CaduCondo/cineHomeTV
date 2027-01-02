*** Settings ***
Documentation     Palavras-chave em português para os cenários BDD (Dado / Quando / Então / E).
Library           ../libs/AppLib.py    WITH NAME    App
Library           String
Library           Collections

*** Keywords ***
Preparar Ambiente
    App.Iniciar Ambiente

Desligar Ambiente
    App.Encerrar Ambiente

Abrir Aparelho Novo
    App.Abrir Contexto

Abrir Aparelho Novo No Login De Verdade
    App.Abrir Contexto    login_de_verdade=${True}
    App.Usar Firebase Falso

Fechar Aparelho
    App.Fechar Contexto    ${TEST STATUS}    ${TEST NAME}

# ---------- Dado ----------
Que abri o app
    App.Abrir Pagina    /index.html

Que abri o endereço da raiz do site "${caminho}"
    App.Abrir Endereco Da Raiz    ${caminho}

Que estou na tela de entrar
    App.Abrir Pagina    /entrar.html

Que entrei como administrador
    Entro com o usuário "5511982069969" e a senha "Teste@123"
    App.Esperar Pagina    perfis.html

Que entrei como cliente
    Entro com o usuário "5511911111111" e a senha "Teste@222"
    App.Esperar Pagina    perfis.html

Que estou na tela de importar a lista
    Que entrei como administrador
    App.Abrir Pagina    /lista.html?trocar=1

Que entrei com a lista de teste e o perfil "${nome}"
    Que estou na tela de importar a lista
    App.Clicar No Botao    Usuário e senha
    ${srv}=    App.Provedor Url
    App.Preencher Campo    0    ${srv}
    App.Preencher Campo    1    test
    App.Preencher Campo    2    123
    App.Clicar No Botao    Importar
    App.Esperar Pagina    perfis.html
    App.Preencher Campo    0    ${nome}
    App.Clicar No Botao    Salvar
    App.Esperar Pagina    home.html

Que entrei pela demonstração com o perfil "${nome}"
    Que entrei como administrador
    App.Preencher Campo    0    ${nome}
    App.Clicar No Botao    Salvar
    App.Esperar Pagina    home.html

Que entrei como cliente com o perfil "${nome}"
    Que entrei como cliente
    App.Preencher Campo    0    ${nome}
    App.Clicar No Botao    Salvar
    App.Esperar Pagina    home.html

Que entrei como pagante de 4 telas com o perfil "${nome}"
    Entro com o usuário "5511977777777" e a senha "Teste@888"
    App.Esperar Pagina    perfis.html
    App.Preencher Campo    0    ${nome}
    App.Clicar No Botao    Salvar
    App.Esperar Pagina    home.html

Que estou na tela de criar usuário
    Que entrei como administrador
    App.Abrir Pagina    /criar-usuario.html

Que estou no painel do administrador
    Que entrei como administrador
    App.Abrir Endereco Da Raiz    /admin/
    App.Esperar Pagina    admin.html
    App.Esperar Elementos    .adm-usuario

Que estou em Pagamentos no painel do administrador
    Que estou no painel do administrador
    Escolho "Pagamentos"
    App.Esperar Elementos    \#pagto-formulario

Dou baixa ao usuário "${usuario}" de "${valor}" no plano "${plano}" pago por "${forma}"
    App.Preencher Campo Por Nome    baixa-usuario    ${usuario}
    Escolho "${plano}"
    Escolho "${forma}"
    App.Preencher Campo Por Nome    baixa-valor    ${valor}
    App.Clicar No Botao Exato    Registrar baixa

Toco em "${botao}" no pagamento do usuário "${usuario}"
    App.Clicar No Botao Do Pagamento    ${usuario}    ${botao}

Toco em "${botao}" no pedido do usuário "${usuario}"
    App.Clicar No Botao Do Pedido    ${usuario}    ${botao}

O pedido do usuário "${usuario}" aparece na lista de pedidos
    App.Esperar Elementos    [data-pedido="${usuario}"]

O campo de valor da baixa mostra "${valor}"
    App.Valor Da Baixa E    ${valor}

O usuário "${usuario}" aparece na lista de vencimentos
    App.Esperar Elementos    [data-vencimento="${usuario}"]

Que estou na Saúde do sistema com o histórico do CI "${arquivo}"
    Que entrei como administrador
    App.Abrir Pagina    /admin.html?indice=%2Ftests%2Fmock%2F${arquivo}
    App.Esperar Pagina    admin.html
    App.Esperar Elementos    .adm-usuario
    Escolho "Saúde do sistema"

Vejo o alerta de nível "${nivel}" com o texto "${texto}"
    App.Alerta Da Saude    ${nivel}    ${texto}

A medida "${medida}" está em "${nivel}"
    App.Medida Da Saude    ${medida}    ${nivel}

O cartão "${ambiente}" do CI mostra "${texto}"
    App.Cartao Do Ci    ${ambiente}    ${texto}

Que o administrador publicou a lista de teste para todos
    Que entrei com a lista de teste e o perfil "Admin"
    App.Abrir Pagina    /admin.html
    Escolho "Minha lista"
    App.Clicar No Botao Exato    Guardar na nuvem
    App.Ver Texto    Lista publicada para todos

Abro outro aparelho sem lista
    App.Apagar Lista Do Aparelho
    App.Abrir Pagina    /perfil.html
    App.Clicar No Botao    Sair da conta
    App.Esperar Pagina    entrar.html

A lista deste aparelho tem ${n} filmes
    App.Lista Do Aparelho Tem Filmes    ${n}

A lista deste aparelho não tem filmes do administrador
    App.Lista Do Aparelho Nao Tem Filmes Do Administrador

Que estou num computador de ${l}x${a}
    # tv=False: computador de verdade, com a detecção automática de TV (sem forçar o teclado na tela)
    App.Abrir Contexto    ${l}    ${a}    tv=${False}

Que entrei com o usuário "${usuario}" e a senha "${senha}" conferindo a cada 0,3 segundo
    App.Conferir A Cada    300
    Entro com o usuário "${usuario}" e a senha "${senha}"
    App.Esperar Pagina    perfis.html

Outro aparelho entra com o usuário "${usuario}" e a senha "${senha}"
    App.Outro Aparelho Entra    ${usuario}    ${senha}

Espero ${n} segundo
    Sleep    ${n}s

Vejo o aviso de que fui deslogado
    App.Aviso Derrubado

Não vejo o aviso de que fui deslogado
    App.Aviso Derrubado    ${False}

O aviso tem os botões "${a}" e "${b}"
    App.Aviso Tem Texto E Botoes    ${a}    ${b}

Toco no botão "${nome}" do aviso
    App.Clicar Botao Do Aviso    ${nome}

Os perfis estão centralizados na tela
    App.Perfis Centralizados

O botão "${texto}" fica à direita dos perfis
    App.Botao Novo A Direita    ${texto}

Toco no botão Novo perfil
    App.Clicar No Elemento    .perfil-col--novo .cl-profile

Toco no lápis do perfil "${nome}"
    App.Tocar Lapis Do Perfil    ${nome}

O campo do nome mostra "${valor}"
    App.Campo Do Nome Mostra    ${valor}

Vejo a escolha de cor
    App.Ver Escolha De Cor

Troco o nome para "${nome}" e a cor para "${cor}"
    App.Trocar Nome E Cor    ${nome}    ${cor}

Vejo o perfil "${nome}" com a cor "${cor}"
    App.Ver Perfil Com Cor    ${nome}    ${cor}

Vejo ${n} cores para escolher
    App.Ver Quantas Cores    ${n}

Vejo pelo menos ${n} fotinhos para escolher
    App.Ver Minimo De Fotinhos    ${n}

Troco a fotinho para "${nome}" e a cor para "${cor}"
    App.Trocar Fotinho E Cor    ${nome}    ${cor}

Vejo o perfil "${nome}" com a fotinho "${emoji}"
    App.Ver Perfil Com Fotinho    ${nome}    ${emoji}

Preencho o nome do perfil com "${nome}"
    App.Preencher Campo    0    ${nome}

Que estou num aparelho de ${l}x${a}
    App.Abrir Contexto    ${l}    ${a}

Que estou num celular de ${l}x${a}
    App.Abrir Contexto    ${l}    ${a}    ${True}

O usuário de 13 números cabe inteiro no campo
    App.Usuario Cabe Inteiro No Campo

Que estou num computador
    App.Abrir Contexto    1280    720    ${False}    ${False}    ${False}

# ---------- Quando ----------
Mexo o mouse
    App.Mexer O Mouse

Toco em Próximos no carrossel "${titulo}"
    App.Clicar No Elemento    section[aria-label="${titulo}"] button[aria-label="Próximos"]

Toco no jogo que ainda não começou
    App.Clicar No Elemento    button.match:has-text("Começa às")

Toco no jogo em andamento
    App.Clicar No Elemento    button.match:has-text("Ao vivo")

Toco no meu perfil
    [Documentation]    O ícone Perfil fica no menu lateral (e na barra da Home, com o mesmo id).
    App.Clicar No Elemento    \#cl-menu-perfil

Abro Configurações pelo menu do Perfil
    [Documentation]    O Perfil não tem mais botão Configurações (#278): ela se abre pelo ícone do menu lateral.
    App.Clicar No Elemento    \#cl-menu-configuracoes

Deslizo o dedo no carrossel "${titulo}"
    App.Deslizar Carrossel    ${titulo}

Entro com o usuário "${usuario}" e a senha "${senha}"
    # O login só acontece com Enter (ou o botão Entrar): digitar a senha certa não entra sozinho (issue #92).
    App.Abrir Pagina    /entrar.html
    App.Digitar    ${usuario}
    App.Pressionar    Enter
    App.Digitar    ${senha}
    App.Pressionar    Enter

Digito o usuário "${usuario}"
    App.Digitar    ${usuario}

Digito a senha "${senha}"
    App.Digitar    ${senha}

Digito a senha "${senha}" e aperto Enter
    App.Digitar    ${senha}
    App.Pressionar    Enter

Aperto a tecla "${tecla}"
    App.Pressionar    ${tecla}

O foco do controle está no campo "${rotulo}"
    App.Focar Campo Do Login    ${rotulo}

Toco no campo "${rotulo}" da tela de entrar
    App.Tocar Campo Do Login    ${rotulo}

O teclado embutido da tela de entrar não existe
    ${n}=    App.Quantos Teclados Numericos Embutidos
    Should Be Equal As Integers    ${n}    0    O teclado numérico embutido ainda aparece na tela de entrar

Vejo o botão "${nome}" na tela de entrar
    App.Ver Botao Da Tela De Entrar    ${nome}

O texto de exemplo do campo "${rotulo}" ${estado}
    App.Conferir Texto De Exemplo    ${rotulo}    ${estado}

Clico em Entrar na tela e confiro que nada se mexe
    App.Entrar Pelo Botao E Medir

O teclado numérico tem ${n} teclas por linha
    App.Conferir Teclas Por Linha    ${n}

Toco nas teclas "${digitos}"
    App.Tocar Teclas    ${digitos}

Toco no botão do teclado "${nome}"
    App.Tocar No Botao Do Teclado    ${nome}

Toco em "${botao}" no usuário "${usuario}"
    App.Clicar No Botao Do Usuario    ${usuario}    ${botao}

Escolho "${texto}"
    App.Clicar No Elemento    .choice:has(b:text-is("${texto}"))

Escrevo as indicações "${texto}"
    App.Preencher Campo    0    ${texto}

Toco exatamente em "${botao}"
    App.Clicar No Botao Exato    ${botao}

Digito o usuário "${digitos}" no campo manual
    App.Digitar    ${digitos}

Colo o telefone "${texto}" no campo manual
    App.Preencher Campo    0    ${texto}

Peço a recuperação para "${quem}"
    App.Abrir Pagina    /recuperar.html
    App.Digitar No Usuario Da Recuperacao    ${quem}
    App.Clicar No Botao    Enviar código

Que estou na tela Esqueci minha senha
    App.Abrir Pagina    /recuperar.html

Que o relógio do aparelho anda por conta da gente
    App.Instalar Relogio Do Aparelho

Passam ${segundos} segundos
    App.Adiantar Relogio Do Aparelho    ${segundos}

O botão "${nome}" está ${estado}
    App.Botao Esta    ${nome}    ${estado}

Preencho servidor, usuário "${usuario}" e senha "${senha}"
    App.Clicar No Botao    Usuário e senha
    ${srv}=    App.Provedor Url
    App.Preencher Campo    0    ${srv}
    App.Preencher Campo    1    ${usuario}
    App.Preencher Campo    2    ${senha}

Toco em "${botao}"
    App.Clicar No Botao    ${botao}

Escolho a aba "${aba}"
    App.Clicar No Botao    ${aba}

Colo o link da lista M3U
    ${srv}=    App.Provedor Url
    App.Preencher Campo    0    ${srv}/lista.m3u

Colo o link de um servidor fora do ar e depois o link alternativo do provedor
    # porta 1 não tem ninguém escutando: simula o servidor principal fora do ar (issue #88)
    ${srv}=    App.Provedor Url
    App.Preencher Campo    0    http://127.0.0.1:1/get.php?username=test&password=123&type=m3u_plus ${srv}/get.php?username=test&password=123&type=m3u_plus

Crio o perfil "${nome}"
    App.Preencher Campo    0    ${nome}
    App.Clicar No Botao    Salvar

Abro a seção "${secao}"
    App.Clicar No Elemento    .cl-menu__item[aria-label="${secao}"]

Escolho a categoria "${categoria}"
    App.Clicar No Elemento    .cl-cat:has-text("${categoria}")

Busco por "${texto}"
    App.Buscar    ${texto}

Abro o primeiro título
    App.Esperar Elementos    .cl-poster
    App.Abrir Primeiro Poster

Abro a página "${caminho}"
    App.Abrir Pagina    ${caminho}

Escolho a temporada "${nome}"
    App.Escolher Aba Da Temporada    ${nome}

# ---------- Então ----------
Marco a caixa "${seletor}"
    App.Marcar Caixa    ${seletor}

A caixa "${seletor}" está marcada
    ${m}=    App.Caixa Marcada    ${seletor}
    Should Be True    ${m}


Rolo a lista até ${y} pixels
    App.Rolar Para    ${y}

Abro o pôster que estiver visível na tela
    App.Abrir Poster Visivel    1

Volto da tela do título para a lista
    [Documentation]    Espera a tela do título abrir de verdade antes do Esc: sem isso o Esc podia sair
    ...                ainda na lista (voltando para o Início) e o cenário falhava de vez em quando (PR #107).
    App.Esperar Pagina    detalhe.html
    App.Esperar Elementos    h1
    App.Pressionar    Escape

A lista está na mesma altura de ${y} pixels
    App.Esperar Rolagem Em    ${y}

A ordem escolhida continua "${valor}"
    ${o}=    App.Ordem Atual
    Should Be Equal    ${o}    ${valor}

O campo de busca continua com "${texto}"
    ${v}=    App.Valor Da Busca De Titulo
    Should Be Equal    ${v}    ${texto}


Escolho a ordem "${opcao}"
    App.Escolher Ordem    ${opcao}

Os títulos estão em ordem ${sentido}
    App.Conferir Ordem Alfabetica    ${sentido}

O menu segue a ordem pedida
    App.Conferir Ordem Do Menu    Filmes

O menu mostra os gêneros do Cadu dentro de Gênero
    App.Conferir Generos Do Menu

O menu de ${tipo} segue a ordem pedida
    App.Conferir Ordem Do Menu    ${tipo}

Vejo os filtros "${lista}"
    ${r}=    App.Filtros Visiveis
    ${esperado}=    Evaluate    [x.strip() for x in """${lista}""".split(',')]
    Lists Should Be Equal    ${r}    ${esperado}

Não vejo os filtros
    App.Nao Ver Elemento    .filtros

Escolho no filtro "${campo}" a opção "${opcao}"
    App.Escolher Filtro    ${campo}    ${opcao}

Guardo as opções do filtro "${campo}"
    ${ops}=    App.Opcoes Do Filtro    ${campo}
    Set Test Variable    ${OPCOES_GUARDADAS}    ${ops}

O filtro "${campo}" continua com as mesmas opções
    ${ops}=    App.Opcoes Do Filtro    ${campo}
    Lists Should Be Equal    ${ops}    ${OPCOES_GUARDADAS}

Limpo os filtros e o botão some
    App.Clicar No Botao    Limpar filtros
    App.Nao Ver Elemento    .filtros__limpar

O filtro "${campo}" está desligado por falta de dados
    ${d}=    App.Filtro Desligado    ${campo}
    Should Be True    ${d}

O menu não tem barra de rolagem própria
    ${r}=    App.Menu Tem Rolagem Propria
    Should Not Be True    ${r}

O botão selecionado do menu é "${texto}"
    ${b}=    App.Botao Selecionado Do Menu
    Should Start With    ${b}    ${texto}

Toco no título "${texto}"
    App.Clicar No Elemento    a.cl-carousel__link:has-text("${texto}")


Percorro todas as telas e nada passa da largura
    App.Abrir Pagina    /entrar.html
    App.Conferir Sem Estouro
    App.Abrir Pagina    /cadastro.html
    App.Conferir Sem Estouro
    Entro com o usuário "5511982069969" e a senha "Teste@123"
    App.Esperar Pagina    perfis.html
    App.Conferir Sem Estouro
    App.Preencher Campo    0    CaDu
    App.Clicar No Botao    Salvar
    App.Esperar Pagina    home.html
    App.Conferir Sem Estouro
    FOR    ${pagina}    IN    /filmes.html    /series.html    /tv.html    /plano.html    /criar-usuario.html    /admin.html    /perfil.html    /lista.html?trocar=1    /favoritos.html    /configuracoes.html    /senha-bloqueio.html    /versao.html    /preferencia.html?o=qualidade    /preferencia.html?o=teclado    /ator.html?nome=Ana%20Souza    /categorias.html
        App.Abrir Pagina    ${pagina}
        App.Esperar Elementos    .page
        App.Conferir Sem Estouro
    END
    App.Abrir Pagina    /series.html
    Abro o primeiro título
    App.Esperar Elementos    .cl-ep
    App.Conferir Sem Estouro

O texto não é menor que ${n} pixels
    ${m}=    App.Menor Texto
    Should Be True    ${m} >= ${n}

A grade mostra ${n} colunas
    ${c}=    App.Colunas Da Grade
    Should Be Equal As Integers    ${c}    ${n}

O carrossel do bloco "${seletor}" mostra mais de ${antes} capas por vez
    ${n}=    App.Capas Por Vez No Bloco    ${seletor}
    Should Be True    ${n} > ${antes}    Esperava mais de ${antes} capas por vez, veio ${n}

O carrossel do bloco "${seletor}" mostra ${n} capas por vez
    ${c}=    App.Capas Por Vez No Bloco    ${seletor}
    Should Be Equal As Integers    ${c}    ${n}

Os títulos "${a}" e "${b}" têm letra de ${px} px
    App.Titulos De Secao Tem Letra    ${a}    ${b}    ${px}

O carrossel "${titulo}" mostra ${n} itens por vez
    ${c}=    App.Itens Visiveis No Carrossel    ${titulo}
    Should Be Equal As Integers    ${c}    ${n}

O conteúdo ocupa a largura toda da tela
    ${p}=    App.Conteudo Ocupa A Largura
    Should Be True    ${p} >= 99


O vídeo está tocando
    App.Esperar Video Tocando    1

O vídeo está tocando há ${n} segundos
    App.Esperar Video Tocando    ${n}

O vídeo retomou em ${n} segundos
    App.Esperar Video Comecar Em    ${n}

Vejo o botão "${nome}"
    App.Esperar Elementos    button:has-text("${nome}")

Pressiono a seta "${tecla}"
    App.Pressionar    ${tecla}

Nenhum bloco tem barra de rolagem lateral
    ${n}=    App.Rolagens Laterais
    Should Be Equal As Integers    ${n}    0

O carrossel "${titulo}" está na página ${n}
    ${p}=    App.Pagina Do Carrossel    ${titulo}
    Should Be Equal As Integers    ${p}    ${n}

As notas de "${titulo}" estão no formato X,XX
    ${notas}=    App.Textos    section[aria-label="${titulo}"] .cl-poster .cl-rating
    FOR    ${nota}    IN    @{notas}
        Should Match Regexp    ${nota}    ^\\d,\\d{2}$
    END

Vejo a etiqueta "${etiqueta}" em "${titulo}"
    ${tags}=    App.Textos    section[aria-label="${titulo}"] .cl-flag
    Should Contain    ${tags}    ${etiqueta}

Vejo as etiquetas Filme e Série em "${titulo}"
    ${tags}=    App.Textos    section[aria-label="${titulo}"] .cl-flag
    Should Contain    ${tags}    Filme
    Should Contain    ${tags}    Série

O usuário criado tem ${n} números
    ${u}=    App.Ler Texto    \#res-usuario
    Should Match Regexp    ${u}    ^\\d{${n}}$
    Set Test Variable    ${USUARIO_CRIADO}    ${u}

A senha criada cumpre a regra da senha
    [Documentation]    6 a 10 caracteres, com maiúscula, minúscula, número e caractere especial (issue #310).
    ${s}=    App.Ler Texto    \#res-senha
    Should Match Regexp    ${s}    ^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{6,10}$
    Set Test Variable    ${SENHA_CRIADA}    ${s}

O usuário criado consegue entrar
    App.Abrir Pagina    /perfil.html
    App.Clicar No Botao    Sair da conta
    App.Esperar Pagina    entrar.html
    Entro com o usuário "${USUARIO_CRIADO}" e a senha "${SENHA_CRIADA}"
    App.Esperar Pagina    perfis.html

Fico na mesma tela mesmo depois de ${n} tentativas
    No Operation

Vejo a modal "${titulo}"
    App.Ver Modal    ${titulo}

Toco em "${botao}" na modal
    App.Clicar No Botao Da Modal    ${botao}

Não vejo nenhuma modal
    App.Modal Fechada

A modal cabe na tela
    App.Modal Cabe Na Tela

Estou na página "${nome}"
    App.Esperar Pagina    ${nome}

O campo "${rotulo}" mostra "${numeros}"
    App.Conferir Campo Do Login    ${rotulo}    ${numeros}

Os números entram no campo "${rotulo}"
    App.Conferir Campo Que Recebe Os Numeros    ${rotulo}

Vejo o texto "${texto}"
    App.Ver Texto    ${texto}

O catálogo deste aparelho é só o conteúdo grátis
    App.Catalogo Do Aparelho E So O Gratis

O catálogo deste aparelho não é só o conteúdo grátis
    App.Catalogo Do Aparelho Nao E O Gratis

Que estou na tela de criar conta
    App.Abrir Pagina    /cadastro.html

Crio a conta com o WhatsApp "${zap}", a senha "${senha}" e o e-mail "${email}"
    [Documentation]    Ao completar os 13 números o cursor vai sozinho para a Senha; Enter avança de campo. No e-mail, Enter pede o código (modo de teste: sempre 123456).
    App.Abrir Pagina    /cadastro.html
    App.Digitar    ${zap}
    App.Digitar    ${senha}
    App.Pressionar    Enter
    App.Digitar    ${senha}
    App.Pressionar    Enter
    App.Digitar    ${email}
    App.Pressionar    Enter
    App.Ver Texto    Enviamos um código
    App.Digitar    123456
    App.Pressionar    Enter

O usuário "${usuario}" aparece como "${situacao}"
    App.Situacao Do Usuario E    ${usuario}    ${situacao}

Sou mandado embora da página "${nome}" sem ver dados de usuários
    App.Fui Tirado Da Pagina    ${nome}

O usuário "${usuario}" não tem o botão "${botao}"
    App.Usuario Sem Botao    ${usuario}    ${botao}

O indicador "${chave}" mostra ${valor}
    App.Indicador Vale    ${chave}    ${valor}

A função do servidor recebeu o token do administrador
    App.A Api Recebeu O Token Do Administrador

Não há botão Ouvir na tela
    App.Nenhum Botao Ouvir

O vídeo parou de carregar e o botão fica centralizado embaixo da mensagem
    App.Erro Do Player Sem Carregar E Alinhado

Não vejo o texto "${texto}"
    App.Nao Ver Texto    ${texto}

Vejo ${n} pôsteres
    ${c}=    App.Contar Elementos    .cl-poster
    Should Be Equal As Integers    ${c}    ${n}

Vejo pelo menos ${n} pôsteres
    App.Esperar Elementos    .cl-poster
    ${c}=    App.Contar Elementos    .cl-poster
    Should Be True    ${c} >= ${n}

Vejo ${n} episódios
    ${c}=    App.Contar Elementos    .cl-ep
    Should Be Equal As Integers    ${c}    ${n}

A página não tem erros de script
    ${erros}=    App.Erros De Script
    Should Be Empty    ${erros}

# ---------- TV ao Vivo: prévia e canais vistos (issue #61) ----------
Paro o foco no canal "${nome}"
    App.Focar Poster    ${nome}

A prévia está tocando "${nome}" sem som
    App.Esperar Previa Tocando    1
    ${n}=    App.Nome Na Previa
    Should Be Equal    ${n}    ${nome}

Assisti aos canais "${a}", "${b}" e "${c}"
    App.Assistir Canal    ${a}
    App.Assistir Canal    ${b}
    App.Assistir Canal    ${c}

Os canais aparecem nesta ordem: "${a}", "${b}" e "${c}"
    @{t}=    App.Nomes Dos Canais
    ${esperado}=    Create List    ${a}    ${b}    ${c}
    Lists Should Be Equal    ${t}    ${esperado}

Abro a TV ao Vivo
    App.Abrir Pagina    /tv.html
    App.Esperar Elementos    .tvc__canal

# ---------- TV ao Vivo em colunas (issues #98-#102) ----------
Busco o canal "${texto}"
    App.Esperar Elementos    .tvc__canal
    App.Buscar Na Coluna    canais    ${texto}

Abro o primeiro canal
    App.Abrir Primeiro Canal

Clico uma vez no canal "${nome}"
    App.Clicar Uma Vez No Canal    ${nome}

As colunas de canais estão ${estado}
    App.As Colunas Estao    ${estado}

O fundo das colunas deixa ver o canal que está tocando
    App.Fundo Das Colunas E Transparente

Seguro a capa "${titulo}"
    App.Segurar Poster    ${titulo}

A capa "${titulo}" mostra o coração
    ${t}=    App.Poster Tem Coracao    ${titulo}
    Should Be True    ${t}

A capa "${titulo}" não mostra o coração
    ${t}=    App.Poster Tem Coracao    ${titulo}
    Should Not Be True    ${t}

A capa "${titulo}" mostra a marca do streaming "${chave}"
    ${c}=    App.Marca Do Streaming Na Capa    ${titulo}
    Should Be Equal    ${c}    ${chave}

A capa "${titulo}" não mostra marca de streaming
    ${c}=    App.Marca Do Streaming Na Capa    ${titulo}
    Should Be Empty    ${c}

A tela do título mostra a marca do streaming "${chave}"
    ${c}=    App.Marca Do Streaming Na Tela Do Titulo
    Should Be Equal    ${c}    ${chave}

Abro o canal "${nome}"
    App.Abrir Canal    ${nome}

Busco "${texto}" na coluna de categorias
    App.Buscar Na Coluna    categorias    ${texto}

Busco "${texto}" na coluna de canais
    App.Buscar Na Coluna    canais    ${texto}

Escolho a categoria de canais "${nome}"
    App.Escolher Categoria Tv    ${nome}

# ---------- Senha de Bloqueio (issue #118) ----------
Aparece a tela pedindo a senha de bloqueio
    App.Tela De Senha Aparece

A senha de bloqueio é uma modal por cima da tela
    App.Senha Esta Em Modal

O menu de categorias segue o tamanho do maior botão
    App.Menu De Categorias Segue O Maior Botao

A tela vira um aparelho de ${l}x${a}
    App.A Tela Vira Um Aparelho De    ${l}    ${a}

Nenhum item passa da tela
    App.Nenhum Item Passa Da Tela

Todos os botões e links têm 44 pixels ou mais
    App.Botoes E Links Tem 44px

O regime da tela é "${regime}"
    App.Regime Da Tela E    ${regime}

A tela de senha de bloqueio não aparece
    App.Tela De Senha Nao Aparece

Digito a senha de bloqueio "${senha}"
    App.Digitar Senha De Bloqueio    ${senha}

Vejo a mensagem da senha "${texto}"
    ${m}=    App.Mensagem Da Senha
    Should Contain    ${m}    ${texto}

Entrei em Senha de Bloqueio com a senha "${senha}"
    App.Abrir Pagina    /senha-bloqueio.html
    App.Digitar Senha De Bloqueio    ${senha}
    App.Esperar Elementos    .bloq__card

Troco a senha de bloqueio para "${nova}"
    App.Clicar No Botao    Trocar senha
    App.Digitar Senha De Bloqueio    ${nova}
    App.Digitar Senha De Bloqueio    ${nova}

Toco na categoria "${nome}" de "${tipo}" em Senha de Bloqueio
    App.Alternar Bloqueio    ${tipo}    ${nome}

A categoria "${nome}" de "${tipo}" está bloqueada em Senha de Bloqueio
    ${b}=    App.Categoria Bloqueada Em Configuracoes    ${tipo}    ${nome}
    Should Be True    ${b}

A categoria "${nome}" de "${tipo}" está liberada em Senha de Bloqueio
    ${b}=    App.Categoria Bloqueada Em Configuracoes    ${tipo}    ${nome}
    Should Not Be True    ${b}

A coluna de categorias mostra só "${nome}"
    @{c}=    App.Nomes Das Categorias
    ${esperado}=    Create List    ${nome}
    Lists Should Be Equal    ${c}    ${esperado}

A coluna de categorias tem "${nome}"
    @{c}=    App.Nomes Das Categorias
    List Should Contain Value    ${c}    ${nome}

A coluna de categorias não tem "${nome}"
    @{c}=    App.Nomes Das Categorias
    List Should Not Contain Value    ${c}    ${nome}

A coluna de canais tem "${a}" e "${b}"
    @{c}=    App.Nomes Dos Canais
    List Should Contain Value    ${c}    ${a}
    List Should Contain Value    ${c}    ${b}

A coluna de canais não tem "${nome}"
    @{c}=    App.Nomes Dos Canais
    List Should Not Contain Value    ${c}    ${nome}

Marco a categoria "${nome}" como "${opcao}" em Categorias da lista
    App.Ajustar Categoria    ${nome}    ${opcao}

A coluna de canais mostra só "${nome}"
    @{c}=    App.Nomes Dos Canais
    ${esperado}=    Create List    ${nome}
    Lists Should Be Equal    ${c}    ${esperado}

A coluna de canais está vazia com o aviso "${texto}"
    @{c}=    App.Nomes Dos Canais
    Should Be Empty    ${c}
    App.Ver Texto    ${texto}

Seguro o canal "${nome}"
    App.Segurar Canal    ${nome}

Seguro o canal "${nome}" com o dedo
    App.Segurar Canal Com O Dedo    ${nome}

O canal "${nome}" mostra o coração
    ${t}=    App.Canal Tem Coracao    ${nome}
    Should Be True    ${t}

O canal "${nome}" não mostra o coração
    ${t}=    App.Canal Tem Coracao    ${nome}
    Should Not Be True    ${t}

A linha do canal "${nome}" mostra o programa de agora "${programa}"
    ${t}=    App.Programa De Agora Na Linha    ${nome}
    Should Contain    ${t}    ${programa}

A linha do canal "${nome}" tem a barrinha colorida de progresso
    ${r}=    App.Barrinha Do Canal    ${nome}
    Should Be True    ${r}[0] > 0 and ${r}[0] <= 100    Percentual da barrinha fora de 1 a 100: ${r}[0]
    Should Match Regexp    ${r}[1]    ^rgb\\(    Cor da barrinha não calculada: ${r}[1]

A linha do canal "${nome}" não tem barrinha
    ${t}=    App.Linha Do Canal Tem Barrinha    ${nome}
    Should Not Be True    ${t}

Aperto Voltar no controle
    App.Pressionar    Escape

As colunas abrem por cima do vídeo com "${categoria}" e "${canal}" selecionados
    @{s}=    App.Categoria E Canal Selecionados
    ${esperado}=    Create List    ${categoria}    ${canal}
    Lists Should Be Equal    ${s}    ${esperado}

Escolho um programa que já passou
    App.Escolher Programa    passado

Escolho um programa que ainda vai começar
    App.Escolher Programa    futuro

Chega o horário do programa
    App.Chegar Hora Dos Lembretes

O player está tocando uma gravação
    ${t}=    App.Tipo No Player
    Should Be Equal    ${t}    gravacao
    App.Esperar Video Tocando    1

Os ícones do topo são "${lista}"
    @{t}=    App.Icones    topo
    @{esperado}=    Split String    ${lista}    ,${SPACE}
    Lists Should Be Equal    ${t}    ${esperado}

Os ícones da barra do player são "${lista}"
    @{t}=    App.Icones    player
    @{esperado}=    Split String    ${lista}    ,${SPACE}
    Lists Should Be Equal    ${t}    ${esperado}

Toco no ícone "${rotulo}"
    App.Tocar Icone    ${rotulo}

Escolho "${opcao}" no menu do player
    App.Escolher No Menu Do Player    ${opcao}

O botão Qualidade mostra "${texto}"
    App.Esperar Rotulo Da Qualidade    ${texto}

Percorro a tela e nada passa da largura
    App.Conferir Sem Estouro

A prévia avisa "${texto}"
    ${a}=    App.Aviso Da Previa
    Should Contain    ${a}    ${texto}    ignore_case=True

# ---------- Detalhe: Assistir trailer (issue #65) ----------
O trailer do YouTube "${codigo}" está em tela cheia
    ${src}=    App.Endereco Do Trailer
    Should Contain    ${src}    youtube-nocookie.com/embed/${codigo}
    ${p}=    App.Largura Do Trailer
    Should Be True    ${p} >= 99

Não vejo o botão "${nome}"
    App.Esperar Elementos    .cl-btn
    App.Esperar Um Instante
    ${c}=    App.Contar Elementos    button:has-text("${nome}")
    Should Be Equal As Integers    ${c}    0

# ---------- Player: próximo episódio (issue #62) ----------
Abro o episódio ${n} da temporada ${t}
    App.Abrir Episodio    ${t}    ${n}

O player mostra "${trecho}"
    App.Esperar Titulo Do Player    ${trecho}

Toco em Próximo episódio
    App.Esperar Botao Proximo
    App.Mexer O Mouse
    App.Clicar No Elemento    \#proximo

Pulo o vídeo para faltar ${n} segundos
    App.Pular Para Faltar    ${n}

O vídeo termina
    App.Esperar Video Terminar

Não há botão Próximo episódio
    ${b}=    App.Tem Botao Proximo
    Should Not Be True    ${b}

Aparece no canto o cartão do próximo episódio "${trecho}" com a cena dele
    ${t}=    App.Cartao Do Proximo
    Should Contain    ${t}    ${trecho}

Toco em Próximo episódio no cartão
    App.Clicar No Elemento    \#proximo-agora

Não há contagem do próximo episódio
    ${c}=    App.Tem Contagem
    Should Not Be True    ${c}

Abro a primeira série
    App.Clicar No Elemento    .cl-menu__item[aria-label="Séries"]
    App.Esperar Elementos    .cl-poster
    App.Abrir Primeiro Poster

# ---------- Teclado na tela (issue #64) ----------
O foco entra no campo de busca
    App.Focar Campo De Busca

Toco no campo de busca
    App.Tocar Campo De Busca

O teclado na tela está aberto
    ${a}=    App.Teclado Aberto
    Should Be True    ${a}

O teclado na tela está fechado
    ${a}=    App.Teclado Aberto
    Should Not Be True    ${a}

A tecla em foco é "${rotulo}"
    ${t}=    App.Texto Em Foco
    Should Be Equal    ${t}    ${rotulo}

Digito no teclado da tela as teclas ${teclas}
    @{lista}=    Split String    ${teclas}    ,
    FOR    ${t}    IN    @{lista}
        App.Tocar Tecla    ${t.strip()}
    END

Toco na tecla "${rotulo}"
    App.Tocar Tecla    ${rotulo}

O campo de busca mostra "${texto}"
    ${v}=    App.Valor Do Campo    0
    Should Be Equal    ${v}    ${texto}

O campo de busca está vazio
    ${v}=    App.Valor Do Campo    0
    Should Be Equal    ${v}    ${EMPTY}

# ---------- Player: Episódios e Recarregar (issue #63) ----------
Toco em Episódios na barra do player
    App.Clicar Na Barra Do Player    episodios

Toco em Recarregar na barra do player
    App.Clicar Na Barra Do Player    recarregar

Vejo ${n} episódios no painel
    @{e}=    App.Episodios No Painel
    Length Should Be    ${e}    ${n}

O episódio destacado é "${trecho}"
    ${d}=    App.Episodio Destacado
    Should Contain    ${d}    ${trecho}

Escolho o episódio "${trecho}" no painel
    App.Escolher Episodio No Painel    ${trecho}

O vídeo está em ${n} segundos
    App.Pular Para    ${n}
    App.Marcar Video

O vídeo recarrega e volta a tocar de ${n} segundos
    App.Esperar Recarregar Em    ${n}

O vídeo recarrega e volta a tocar
    App.Esperar Recarregar Em    0

# ---------- Produção (19_producao.robot, issue #77) ----------
Abrir Aparelho De Produção
    [Documentation]    Navegador limpo com o login de verdade. No site publicado (APP_URL) fala com o Firebase real,
    ...                mas só com contas que NÃO existem; no app local usa o Firebase falso.
    App.Abrir Contexto    login_de_verdade=${True}
    ${prod}=    App.Em Producao
    IF    not ${prod}    App.Usar Firebase Falso

Que estou testando o site publicado
    ${prod}=    App.Em Producao
    Skip If    not ${prod}    Só roda contra o site publicado (APP_URL); no app local não existe a função do servidor.

A função "${caminho}" recusa quem não entrou
    ${status}=    App.Status Da Api Sem Login    ${caminho}
    Should Be Equal As Integers    ${status}    401    A função do servidor aceitou um pedido sem login (esperado 401)

# ---------- issue #112: colar a mensagem do provedor, testar a conexão e aviso de vencimento ----------
Colo a mensagem que o provedor mandou com usuário "${usuario}" e senha "${senha}"
    ${srv}=    App.Provedor Url
    ${msg}=    Catenate    SEPARATOR=\n
    ...    >>> DADOS DE ACESSO <<<
    ...    ⚡ Usuário: ➤ ${usuario}
    ...    🔐 Senha ➤ ${senha}
    ...    📆 Vence em:➤ 31/12/2099 06:04:01
    ...    🔗 Link (M3U Principal): ${srv}/get.php?username=${usuario}&password=${senha}&type=m3u_plus&output=m3u8
    ...    ⚡ZUXO PLAYER⚡
    ...    ©️ Código: prime
    ...    ⬇️ Portal: https://ativar.exemplo.test/painel/
    App.Preencher Campo    0    ${msg}

Que entrei com a lista "${usuario}" e o perfil "${nome}"
    Que estou na tela de importar a lista
    Colo a mensagem que o provedor mandou com usuário "${usuario}" e senha "123"
    App.Clicar No Botao    Importar
    App.Esperar Pagina    perfis.html
    App.Preencher Campo    0    ${nome}
    App.Clicar No Botao    Salvar
    App.Esperar Pagina    home.html

Preencho a mensagem com "${texto}"
    App.Preencher Campo    0    ${texto}

A assinatura da lista venceu no provedor
    App.Vencer A Lista Do Provedor

# ---------- Player de filmes e séries (21_player_novo.robot, issue #104) ----------
Toco em Voltar no player
    App.Tocar No Player    back

Toco em Recarregar no Reportar
    App.Tocar No Player    reportar
    App.Escolher Categoria Do Report    Travando ou carregando
    App.Clicar No Elemento    \#recarregar

Aperto "${botao}" no player
    ${id}=    Set Variable If    '${botao}'=='Reportar'    reportar    '${botao}'=='Reiniciar'    reiniciar    '${botao}'=='Configurações'    configuracoes    '${botao}'=='Proporção da tela'    proporcao    '${botao}'=='Velocidade'    velocidade    '${botao}'=='Episódios'    episodios    ${botao}
    App.Tocar No Player    ${id}

Os botões do ${onde} do player são "${lista}"
    @{ids}=    App.Ids Dos Botoes Do Player    ${onde}
    ${txt}=    Evaluate    ','.join($ids)
    Should Be Equal    ${txt}    ${lista}

O vídeo volta para o começo
    App.Esperar Video Perto Do Comeco

Escolho "${opcao}" no menu
    App.Escolher No Menu    ${opcao}

A área do vídeo tem a proporção ${largura}:${altura}
    ${r}=    App.Proporcao Do Video
    ${esperado}=    Evaluate    ${largura} / ${altura}
    Should Be True    abs(${r} - ${esperado}) < 0.02    Proporção ${r} diferente de ${esperado}

Abro o mesmo vídeo de novo
    App.Recarregar A Pagina

O vídeo está na velocidade ${v}
    ${atual}=    App.Velocidade Do Video
    Should Be Equal As Numbers    ${atual}    ${v}

O botão "${id}" do player mostra "${texto}"
    ${t}=    App.Texto Do Botao    ${id}
    Should Contain    ${t}    ${texto}

O envio do report está sendo observado
    App.Capturar Envio Do Report

Escolho a categoria "${titulo}" no report
    App.Escolher Categoria Do Report    ${titulo}

Marco "${texto}" no report
    App.Marcar Opcao Do Report    ${texto}

Escrevo "${texto}" nos detalhes do report
    App.Escrever Detalhes Do Report    ${texto}

O report enviado contém "${trecho}"
    ${d}=    App.Report Enviado
    Should Be Equal    ${d}[tipo]    problema
    Should Contain    ${d}[mensagem]    ${trecho}

O report enviado não contém "${trecho}"
    ${d}=    App.Report Enviado
    Should Not Contain    ${d}[mensagem]    ${trecho}

As configurações têm as seções "${lista}"
    @{s}=    App.Secoes Das Configuracoes
    ${txt}=    Evaluate    ','.join($s)
    Should Be Equal    ${txt}    ${lista}

A seção "${secao}" tem a opção "${opcao}"
    @{o}=    App.Opcoes Da Secao    ${secao}
    Should Contain    ${o}    ${opcao}

A internet tem legendas de teste "${cenario}"
    App.Simular Legendas Da Internet    ${cenario}

A legenda da internet está ligada no vídeo
    App.Legenda Da Internet Ligada

Escolho "${opcao}" nas configurações
    App.Escolher Nas Configuracoes    ${opcao}

A legenda fica com "${trecho}"
    ${css}=    App.Estilo Da Legenda
    Should Contain    ${css}    ${trecho}

O vídeo andou para depois de ${n} segundos
    App.Esperar Video Passar De    ${n}

A prévia da cena aparece em "${tempo}"
    ${t}=    App.Previa Da Cena
    Should Be Equal    ${t}    ${tempo}

# ---------- Busca no topo, qualidade e continuar assistindo (22_busca_qualidade_continuar.robot, issue #119) ----------
A busca fica na barra do topo, ao lado do Ordenar
    ${ok}=    App.Busca Esta No Topo
    Should Be True    ${ok}    O campo Buscar não está na barra do topo junto do Ordenar

Guardo a posição do menu de categorias
    ${p}=    App.Posicao Do Menu De Categorias
    Set Test Variable    ${POSICAO_MENU}    ${p}

O teclado aparece flutuando por cima da tela
    ${ok}=    App.Teclado Esta Flutuando
    Should Be True    ${ok}    O teclado na tela não está flutuando (position: fixed)

O menu de categorias continua no mesmo lugar
    ${p}=    App.Posicao Do Menu De Categorias
    Should Be Equal    ${p}    ${POSICAO_MENU}    O teclado empurrou o menu de categorias

Escolho "${opcao}" em Configurações › ${tela}
    ${t}=    App.Escolher Preferencia    ${tela}    ${opcao}
    Should Start With    ${t}    ${opcao}

Desmarco a caixa "${chave}" em Configurações › Apresentação de dados
    ${ok}=    App.Definir Apresentacao    ${chave}    ${False}
    Should Not Be True    ${ok}

Marco a caixa "${chave}" em Configurações › Apresentação de dados
    ${ok}=    App.Definir Apresentacao    ${chave}    ${True}
    Should Be True    ${ok}

Desmarco a categoria "${nome}" de "${tela}" em Configurações › Categorias
    ${ok}=    App.Definir Categoria Exibida    ${tela}    ${nome}    ${False}
    Should Not Be True    ${ok}

Marco a categoria "${nome}" de "${tela}" em Configurações › Categorias
    ${ok}=    App.Definir Categoria Exibida    ${tela}    ${nome}    ${True}
    Should Be True    ${ok}

Em Configurações › Categorias de "${tela}" vejo a categoria "${nome}"
    @{c}=    App.Categorias Na Configuracao    ${tela}
    Should Contain Match    ${c}    ${nome}*

O menu de categorias ${tem} o botão "${nome}"
    ${n}=    App.Botoes Do Menu    ${nome}
    Run Keyword If    '${tem}' == 'tem'    Should Be True    ${n} > 0    O botão ${nome} não está no menu
    Run Keyword If    '${tem}' == 'não tem'    Should Be Equal As Integers    ${n}    0    O botão ${nome} apareceu no menu

A página está com ${atributo} "${valor}"
    ${v}=    App.Atributo Da Pagina    ${atributo}
    Should Be Equal    ${v}    ${valor}

Abro o título "${nome}"
    App.Abrir Titulo    ${nome}

Clico na capa de "${nome}"
    App.Clicar Na Capa    ${nome}

Vejo o resumo de "${nome}" logo abaixo da capa
    App.Resumo Aparece Abaixo Da Capa    ${nome}

Não vejo o resumo do título
    App.Nao Ha Resumo

O resumo cabe na tela do celular
    App.Resumo Cabe Na Tela

Fecho o resumo
    App.Fechar O Resumo

A capa de "${nome}" tem a barrinha de quanto foi assistido
    ${p}=    App.Progresso Da Capa    ${nome}
    Should Be True    ${p} > 0    A capa de "${nome}" não mostra a barrinha de progresso

A prévia do título mostra a barrinha de quanto foi assistido
    ${p}=    App.Progresso Da Previa
    Should Be True    ${p} > 0    A prévia da página do título não mostra a barrinha de progresso

O título em foco é "${nome}"
    ${t}=    App.Titulo Em Foco
    Should Be Equal    ${t}    ${nome}

O player está tocando o arquivo "${arquivo}"
    ${a}=    App.Versao Que Esta Tocando
    Should Be Equal    ${a}    ${arquivo}
# ---------- Tela da série (issue #106) ----------
Vejo as abas "${abas}"
    [Documentation]    Abas visíveis, na ordem, separadas por vírgula: "Temporada 1, Temporada 2" (no celular "1, 2").
    ${lista}=    Evaluate    [a.strip() for a in $abas.split(',')]
    ${vistas}=    App.Abas Das Temporadas
    Should Be Equal    ${vistas}    ${lista}

Vejo ${n} abas de temporada
    ${vistas}=    App.Abas Das Temporadas
    Length Should Be    ${vistas}    ${n}

As abas ocupam mais de uma linha
    ${linhas}=    App.Linhas Das Abas
    Should Be True    ${linhas} > 1    As abas não quebraram de linha (${linhas} linha)

Vejo o rótulo "${texto}" antes das abas
    ${r}=    App.Rotulo Das Temporadas Visivel
    Should Be Equal    ${r}    ${texto}

Não vejo o rótulo das temporadas
    ${r}=    App.Rotulo Das Temporadas Visivel
    Should Be Empty    ${r}

O episódio ${n} mostra "${trecho}"
    ${t}=    App.Texto Do Episodio    ${n}
    Should Contain    ${t}    ${trecho}

A nota do episódio ${n} é "${nota}" no canto superior esquerdo da imagem
    ${t}=    App.Nota No Canto Do Episodio    ${n}
    Should Be Equal    ${t}    ${nota}

Nenhum episódio mostra nota
    ${c}=    App.Notas Nos Episodios
    Should Be Equal As Integers    ${c}    0

O elenco aparece acima das temporadas
    ${ok}=    App.Elenco Fica Acima Das Temporadas
    Should Be True    ${ok}    O elenco não está acima das abas de temporada

Título, fundo e "Carregando sinopse…" de "${titulo}" aparecem antes dos detalhes do provedor
    App.Tela Mostra O Que Ja Tem    ${titulo}

A sinopse "${texto}" chega depois
    App.Sinopse Chega Depois    ${texto}

Os botões de ação ficam todos na mesma linha
    App.Botoes Na Mesma Linha

Os espaços entre os blocos são curtos e o personagem tem o seu lugar acima da foto
    App.Espacos Do Detalhe Curtos

O personagem "${papel}" aparece acima da foto
    ${ok}=    App.Personagem Abaixo Da Foto    ${papel}
    Should Be True    ${ok}    O personagem não está acima da foto

Vejo as dicas "${titulo}" abaixo de "${bloco}"
    [Documentation]    Carrossel de dicas (mesma categoria) no fim do detalhe; `bloco` é o seletor do que vem antes.
    App.Ver Texto    ${titulo}
    ${ok}=    App.Bloco Fica Abaixo    .dicas    ${bloco}
    Should Be True    ${ok}    As dicas não estão abaixo de ${bloco}

As dicas não trazem o título aberto
    ${aberto}=    App.Titulo Do Detalhe
    ${dicas}=    App.Titulos Das Dicas
    Should Not Be Empty    ${dicas}
    Should Not Contain    ${dicas}    ${aberto}

# ---------- seta Voltar do topo esquerdo (23_botao_voltar.robot) ----------
Todas as telas têm a seta Voltar no topo esquerdo
    App.Percorrer Telas Conferindo Seta    /filmes.html    /series.html    /tv.html    /detalhe.html?t=movie&id=d1    /detalhe.html?t=series&id=sd1    /favoritos.html    /perfil.html    /configuracoes.html    /plano.html    /criar-usuario.html    /lista.html?trocar=1    /versao.html    /embreve.html?t=Mensagens    /perfis.html    /recuperar.html

Levo o foco para a seta Voltar
    App.Levar O Foco Para A Seta Voltar

Não vejo a seta Voltar
    App.Nao Ver Seta Voltar

Toco na seta Voltar
    App.Tocar Seta Voltar

Aperto a tecla Voltar do controle
    # espera a tela terminar de abrir: apertada no meio do carregamento a tecla ainda não tem quem a atenda
    App.Esperar Tela Pronta
    App.Pressionar    Escape

Continuo na página "${nome}"
    Sleep    0.8s
    ${atual}=    App.Pagina Atual
    Should Be Equal    ${atual}    ${nome}
    App.Nao Ver Seta Voltar

A seta Voltar está com o foco
    App.Seta Voltar Tem O Foco

A seta Voltar tem pelo menos 44 pixels
    App.Seta Voltar Tem Tamanho De Toque

Abro direto a tela "${caminho}"
    App.Abrir Pagina Em Aba Nova    ${caminho}

Nada passa da largura nesta tela
    App.Conferir Sem Estouro

Vejo a seta Voltar no topo esquerdo
    App.Ver Seta Voltar No Topo Esquerdo

A seta Voltar não está mais com o foco
    App.Seta Voltar Sem O Foco

# ---------- Tela do filme/série refeita e página do ator (24_tela_do_filme.robot, pedido de 14/dez/2026) ----------
Vejo o botão Início no topo
    App.Ver Inicio No Topo Direito

Não vejo o botão Início
    App.Nao Ver Inicio

Percorro as telas conferindo a seta Voltar e o Início: ${lista}
    @{paginas}=    Split String    ${lista}    ,${SPACE}
    App.Percorrer Telas Conferindo Topo    @{paginas}

Toco no botão Início
    App.Tocar Inicio

Abro o pôster "${nome}" da lista que está na tela
    App.Abrir Poster Da Lista    ${nome}

Abro o filme "${nome}"
    App.Abrir Filme Pelo Nome    ${nome}

A prévia fica à direita das informações, pronta para tocar
    App.Previa Fica A Direita

Toco na prévia
    App.Tocar Na Previa

A prévia está tocando na própria tela do filme
    App.Previa Esta Tocando

A prévia está pausada
    App.Previa Esta Pausada

Os botões embaixo do título são "${lista}"
    ${chips}=    App.Chips Do Titulo
    ${texto}=    Evaluate    ", ".join($chips)
    Should Be Equal    ${texto}    ${lista}

Toco no botão "${texto}" embaixo do título
    App.Tocar No Chip    ${texto}

Toco no botão da nota embaixo do título
    App.Tocar Na Nota Do Titulo

O botão da nota embaixo do título mostra só o número X,XX
    App.Nota Do Titulo So O Numero

O filtro "${rotulo}" está em "${valor}"
    # a opção mostra a contagem junto: "1996 (3)"
    ${atual}=    App.Combo Do Filtro    ${rotulo}
    Should Start With    ${atual}    ${valor}${SPACE}(

A categoria escolhida no menu é "${texto}"
    ${atual}=    App.Categoria Ativa
    Should Start With    ${atual}    ${texto}

Dou nota ${n} estrelas
    App.Dar Nota    ${n}

Vejo ${n} estrelas acesas de ${total}
    ${acesas}=    App.Estrelas Acesas
    Should Be Equal As Integers    ${acesas}    ${n}
    ${todas}=    App.Total De Estrelas
    Should Be Equal As Integers    ${todas}    ${total}

Salvo a nota
    App.Salvar Nota

No elenco, "${ator}" aparece abaixo da foto e o personagem acima
    App.Elenco Nome Acima E Papel Abaixo    ${ator}

A foto de "${ator}" aparece no elenco
    App.Foto Do Ator Aparece    ${ator}

O Wikidata conhece a atriz "${ator}"
    App.Simular Wikidata    ${ator}

O TMDB conhece a atriz "${ator}" que faz "${papel}" em "${titulo}" com nota "${nota}" e data "${data}"
    App.Simular Tmdb Ator    ${ator}    ${titulo}    ${papel}    ${nota}    ${data}

Na capa de "${titulo}" vejo o papel "${papel}" acima, a nota "${nota}" e a data "${data}" sobre a imagem
    ${c}=    App.Capa Do Ator    ${titulo}
    Should Be Equal    ${c}[0]    ${papel}
    Should Be Equal    ${c}[1]    ${titulo}
    Should Contain    ${c}[2]    ${nota}
    Should Be Equal    ${c}[3]    ${data}
    Should Be True    ${c}[4]    O papel deve ficar acima da imagem e o nome do filme abaixo

Toco no ator "${ator}"
    App.Tocar No Ator    ${ator}

O bloco "${titulo}" traz "${nome}"
    ${titulos}=    App.Titulos Do Bloco    ${titulo}
    Should Contain    ${titulos}    ${nome}

Passo o carrossel "${seletor}" com dois dedos no touchpad
    ${r}=    App.Carrossel Por Touchpad    ${seletor}
    Should Be True    ${r}[1] > ${r}[0]    O carrossel não mudou de página com o touchpad

A estrela do botão da nota está amarela
    ${cor}=    App.Estrela Do Botao De Nota
    Should Be Equal    ${cor}    rgb(245, 197, 24)

A estrela do botão da nota não está amarela
    ${cor}=    App.Estrela Do Botao De Nota
    Should Not Be Equal    ${cor}    rgb(245, 197, 24)

Os botões embaixo do título trazem "${lista}"
    ${chips}=    App.Chips Do Titulo
    @{esperado}=    Split String    ${lista}    ,${SPACE}
    FOR    ${item}    IN    @{esperado}
        Should Contain    ${chips}    ${item}
    END

O filtro "${rotulo}" mostra "${trecho}"
    ${atual}=    App.Combo Do Filtro    ${rotulo}
    Should Contain    ${atual}    ${trecho}

# ---------- Créditos TMDB e streaming (issues #167/#168) ----------
O TMDB diz que "${titulo}" está na "${streaming}"
    App.Simular Tmdb    ${titulo}    ${streaming}

O TMDB diz que "${titulo}" é do país "${pais}", classificação "${classificacao}", com ${minutos} minutos e idioma "${idioma}"
    App.Simular Tmdb Filtros    ${titulo}    ${pais}    ${classificacao}    ${minutos}    ${idioma}

O TMDB diz que "${titulo}" é de "${pais}" e que "${ator}" faz "${papel}"
    App.Simular Tmdb Ficha    ${titulo}    ${pais}    ${ator}    ${papel}

A ficha mostra "${texto}"
    App.Ver Texto Na Ficha    ${texto}

O símbolo da "${nome}" aparece bem pequeno abaixo da prévia
    App.Streaming Abaixo Da Previa    ${nome}

Toco no logo da "${nome}" abaixo da prévia
    App.Tocar No Logo Do Streaming    ${nome}

O crédito ao TMDB aparece abaixo da prévia
    App.Credito Tmdb Abaixo Da Previa

Abaixo da prévia há só o crédito com a imagem e um texto curto
    App.Abaixo Da Previa So O Credito

A barra do topo tem os botões "${tem}" e não tem "${nao}"
    @{lista}=    Split String    ${tem}    ,${SPACE}
    App.Barra Do Topo Tem    ${nao}    @{lista}

Abro o menu Perfil
    App.Abrir Menu Perfil

O menu Perfil tem "${itens}"
    @{lista}=    Split String    ${itens}    ,${SPACE}
    App.Menu Perfil Tem    @{lista}

A linha do canal "${nome}" mostra horário "às" e o nome do programa
    App.Linha Do Canal Tem Horario    ${nome}

A programação tem a aba de hoje marcada
    App.Aba De Hoje Marcada

A linha do canal "${nome}" mostra o selo "${selo}"
    App.Linha Do Canal Tem Selo    ${nome}    ${selo}

A linha do canal "${nome}" não mostra selo de gravação
    App.Linha Do Canal Tem Selo    ${nome}    ${EMPTY}

O programa "${titulo}" mostra a etiqueta "${etiqueta}"
    App.O Programa Mostra Etiqueta    ${titulo}    ${etiqueta}

Escolho o programa "${titulo}"
    App.Escolher Programa Pelo Titulo    ${titulo}

A programação mostra um dia só, "Hoje", com poucos botões
    App.Aba De Hoje Marcada

Toco em "${botao}" no controle de data
    App.Andar No Controle De Data    ${botao}

O controle de data mostra "${comeco}"
    App.Controle De Data Mostra    ${comeco}

A lista de programas mostra "${titulo}"
    App.A Lista De Programas Mostra    ${titulo}

Toco no botão "${nome}"
    App.Clicar No Botao Por Rotulo    ${nome}

Espero a programação completa
    App.Esperar Programacao Completa

Clico fora da camada da programação
    App.Clicar Fora Da Camada

A camada da programação está ${estado}
    App.A Camada Da Programacao Esta    ${estado}

Só os canais que aparecem na tela pedem o programa de agora
    App.So Os Canais Da Tela Pedem Programa

Recarrego a tela
    App.Recarregar A Tela

O programa de agora vem do guardado sem perguntar de novo ao provedor
    App.O Programa De Agora Veio Do Guardado

# ---------- Rodada de 20/dez/2026 (issues #179 a #195) ----------
O botão destacado da barra é "${rotulo}"
    ${d}=    App.Botoes Destacados Da Barra
    ${esperado}=    Create List    ${rotulo}
    Lists Should Be Equal    ${d}    ${esperado}

Nenhum botão da barra está destacado
    ${d}=    App.Botoes Destacados Da Barra
    Should Be Empty    ${d}

O destaque da página atual é igual em: ${lista}
    @{paginas}=    Split String    ${lista}    ,${SPACE}
    App.Destaque Da Barra E Igual Em    @{paginas}

O destaque tem contraste suficiente
    App.Contraste Do Destaque




A barra mostra o nome "${nome}"
    App.A Barra Mostra O Nome Do Perfil    ${nome}




Todas as telas têm o menu lateral e nenhuma tem barra no topo: ${lista}
    @{paginas}=    Split String    ${lista}    ,${SPACE}
    App.Todas As Telas Tem Menu Lateral    @{paginas}

Atalhos e carrosséis ficam próximos e separados
    @{titulos}=    App.Blocos Da Home Juntos E Separados
    Should Be True    len($titulos) >= 2    Esperava os carrosséis de filmes e de séries
    Should Contain    ${titulos}[0]    Últimos filmes
    Should Contain    ${titulos}[1]    Últimas séries

Busco a categoria "${texto}"
    App.Buscar Categoria    ${texto}

O menu mostra só "${lista}"
    @{r}=    App.Rotulos Do Menu Sem Contagem
    ${esperado}=    Evaluate    [x.strip() for x in """${lista}""".split(',')]
    Lists Should Be Equal    ${r}    ${esperado}

O menu tem "${nome}"
    @{r}=    App.Rotulos Do Menu Sem Contagem
    List Should Contain Value    ${r}    ${nome}

O menu não tem "${nome}"
    @{r}=    App.Rotulos Do Menu Sem Contagem
    List Should Not Contain Value    ${r}    ${nome}

O menu mostra, nesta ordem, "${lista}"
    @{r}=    App.Rotulos Do Menu Sem Contagem
    ${esperado}=    Evaluate    [x.strip() for x in """${lista}""".split(',')]
    ${n}=    Get Length    ${esperado}
    ${inicio}=    Get Slice From List    ${r}    0    ${n}
    Lists Should Be Equal    ${inicio}    ${esperado}

O botão "${nome}" mostra uma contagem de pelo menos ${n}
    ${c}=    App.Contagem Do Botao    ${nome}
    Should Be True    ${c} >= ${n}

O botão "${nome}" não passa de ${n} títulos
    ${c}=    App.Contagem Do Botao    ${nome}
    Should Be True    ${c} <= ${n}    ${nome} mostra ${c}

O botão "${nome}" está aberto com a seta para cima
    ${aberto}=    App.Botao Do Menu Expandido    ${nome}
    Should Be True    ${aberto}
    ${seta}=    App.Seta Do Botao    ${nome}
    Should Be Equal    ${seta}    ▲

O botão "${nome}" está fechado com a seta para baixo
    ${aberto}=    App.Botao Do Menu Expandido    ${nome}
    Should Not Be True    ${aberto}
    ${seta}=    App.Seta Do Botao    ${nome}
    Should Be Equal    ${seta}    ▼

Os subbotões de "${pai}" aparecem recuados com o símbolo de entrada
    ${ok}=    App.Subbotoes Recuados    ${pai}
    Should Be True    ${ok}

Hoje é ${dia}/${mes}/${ano}
    App.Fixar Data De Hoje    ${dia}    ${mes}    ${ano}

Os botões de ano do menu são "${lista}"
    @{r}=    App.Titulos De Ano No Menu
    ${esperado}=    Evaluate    [x.strip() for x in """${lista}""".split(',')]
    ${nomes}=    Evaluate    [re.sub(r' \(\d[\d.]*\)$', '', x) for x in $r]    modules=re
    Lists Should Be Equal    ${nomes}    ${esperado}

Os combos da lista são "${lista}"
    @{r}=    App.Combos Da Lista
    ${esperado}=    Evaluate    [x.strip() for x in """${lista}""".split(',')]
    Lists Should Be Equal    ${r}    ${esperado}

A busca por título e o Ordenar ficam no bloco dos filmes
    ${ok}=    App.Busca De Titulo E Ordenar No Bloco Da Direita
    Should Be True    ${ok}

Ligo "Mostrar Adultos em ${tipo}"
    App.Alternar Mostrar Adultos    ${tipo}    ${True}

Desligo "Mostrar Adultos em ${tipo}"
    App.Alternar Mostrar Adultos    ${tipo}    ${False}

Vejo ${n} notas nas capas
    ${c}=    App.Notas Visiveis Nas Capas
    Should Be Equal As Integers    ${c}    ${n}

Vejo notas nas capas
    ${c}=    App.Notas Visiveis Nas Capas
    Should Be True    ${c} > 0

As notas das capas estão no formato X,XX
    App.Notas Das Capas No Formato

O TMDB tem a foto promocional ${foto} de "${titulo}"
    App.Simular Tmdb Com Fundo    ${titulo}    ${foto}

Todo texto do topo e da ficha tem contraste mínimo
    App.Todo Texto Do Topo E Da Ficha Tem Contraste

A foto promocional aparece como fundo da tela
    App.Fundo Promocional Aparece

A tela usa o fundo padrão
    App.Sem Fundo Promocional

Não existe a foto lateral
    App.Sem Foto Lateral

O texto continua legível sobre a foto
    App.Texto Legivel Sobre A Foto

Vejo texto e vídeo em duas colunas, sem pôster ao lado da sinopse
    App.Detalhe Em Duas Colunas

Vejo as partes empilhadas sem rolagem lateral
    App.Detalhe Empilhado Sem Rolagem Lateral

Temporadas e episódios continuam abaixo
    App.Temporadas E Episodios Abaixo

Toco duas vezes seguidas na prévia
    App.Tocar Duas Vezes Seguidas Na Previa

Espero ${ms} milissegundos
    App.Esperar Um Pouco    ${ms}

Que comecei a assistir o filme ${id} até ${pct}%
    App.Comecei A Assistir    ${id}    ${pct}

# ---------- Menu lateral de ícones (#241 a #246) ----------
Abro a tela "${pagina}"
    App.Abrir Pagina    /${pagina}
    App.Esperar Pagina    ${pagina}

Vejo o menu lateral fechado com os 9 ícones
    App.Menu Lateral Fechado Com Nove Icones

Só o ícone "${id}" do menu lateral está habilitado
    App.So Este Icone Do Menu Lateral Esta Habilitado    ${id}

Anoto a posição do conteúdo da página
    App.Anotar Posicao Do Conteudo

Aponto o mouse para o menu lateral
    App.Apontar Para O Menu Lateral

Levo o foco para o menu lateral
    App.Focar O Menu Lateral

O menu lateral mostra o nome de cada ícone
    App.Menu Lateral Mostra Os Nomes

O conteúdo da página não se mexeu
    App.Conteudo Nao Se Mexeu

Toco em Sair no menu lateral
    App.Clicar No Elemento    \#cl-menu-sair

Vejo o alerta "${titulo}" com o ícone de Sair habilitado
    App.Alerta Do Menu Lateral Com Sair Habilitado    ${titulo}

O menu lateral tem "${nomes}" e não há barra no topo
    App.Menu Lateral Tem E Sem Barra    ${nomes}

Não há barra no topo e a coluna ocupa a altura toda
    App.Ver Menu Lateral Sem Barra

A coluna tem marca, Início, seções ao centro e Perfil, Configurações e Sair no rodapé
    App.Ver Marca E Grupos Do Menu Lateral

A linha da borda do menu aberto fica rente ao fim do texto
    App.Borda Do Menu Aberto Rente Ao Texto

Os banners mostram a nota à esquerda e a data à direita, sem o ano embaixo do título
    App.Banner Com Nota A Esquerda E Data A Direita

As datas dos banners estão no formato DD/MM/AAAA
    App.Datas Dos Banners Em Dd Mm Aaaa

Desligo a data dos banners
    App.Desligar Nota E Data Dos Banners    ${True}    ${False}

Desligo a nota dos banners
    App.Desligar Nota E Data Dos Banners    ${False}    ${True}

Vejo ${n} datas nos banners
    ${c}=    App.Datas Visiveis Nos Banners
    Should Be Equal As Integers    ${c}    ${n}

O coração da capa fica entre a nota e a data
    App.Coracao Entre A Nota E A Data

# ---------- Datas, elenco e episódio (issues #253 a #257) ----------
O TMDB diz que "${titulo}" foi lançada em "${data}", a temporada 1 em "${t1}" e a temporada 2 em "${t2}"
    App.Simular Tmdb Datas    ${titulo}    ${data}    ${t1}    ${t2}

O botão da data mostra "${texto}"
    App.Botao Da Data Mostra    ${texto}

A data da temporada é "${texto}"
    App.Data Da Temporada Mostra    ${texto}

Toco na data da temporada
    App.Tocar Na Data Da Temporada

O bloco Elenco aparece acima de "Você também pode gostar"
    App.Bloco Elenco Antes De Voce Pode Gostar

Toco no canal sem endereço "${nome}"
    App.Tocar Canal Sem Endereco    ${nome}

Vejo a caixa do app dizendo "${texto}"
    App.Caixa Do App Mostra    ${texto}

Toco em "${nome}" na caixa do app
    App.Clicar Na Caixa    ${nome}

Não há caixa do app aberta
    App.Caixa Do App Fechada

Nenhuma caixa nativa do navegador apareceu
    App.Nenhuma Caixa Nativa
Vejo o logo minimalista no topo da coluna fechada
    App.Logo Minimalista Da Coluna Fechada

Ao abrir a coluna o logo minimalista some e aparece o logo completo
    App.Logo Completo Ao Abrir A Coluna

Rolo a Home até o fim
    App.Rolar Ate O Fim

O topo da Home continua visível no alto da tela
    App.Topo Da Home Fica No Alto

# ---------- Área Kids (30/dez/2026) ----------

Vejo no menu lateral o item Kids colorido
    App.Menu Lateral Tem Kids Colorido

Vejo no Kids o destaque e as fileiras de canais, filmes e séries
    App.Kids Tem Destaque E Tres Fileiras

Na fileira "${secao}" do Kids vejo só "${titulos}"
    App.Kids Mostra So Titulos Infantis    ${secao}    ${titulos}
# ---------- Outras fontes de sinopse, elenco, episódio e biografia (34_outras_fontes.robot, pedido do Cadu de 30/dez/2026) ----------
A Wikipédia em "${idioma}" conhece "${titulo}" e diz "${texto}"
    App.Simular Wikipedia    ${idioma}    ${titulo}    ${titulo}    ${texto}

O TVmaze conhece a série "${serie}" de ${ano} com o ator "${ator}" no papel de "${personagem}" e o episódio ${episodio} dizendo "${texto}"
    App.Simular Tvmaze    ${serie}    ${ano}    Sinopse da série vinda do TVmaze.    ${ator}    ${personagem}    ${episodio}    ${texto}

Aguardo as outras fontes terminarem e a mensagem "${texto}" não aparece
    App.Sem Mensagem De Falta    ${texto}
# ---------- Esportes do dia (35_esportes.robot, pedido do CaDu de 31/dez/2026, issue #367) ----------
Vejo no menu lateral o item Esportes depois de Kids
    App.Menu Lateral Tem Esportes Depois De Kids

O jogo "${titulo}" está em "${esporte}" com fundo de ${nome}
    App.Jogo Esta No Esporte Com Fundo    ${titulo}    ${esporte}

Não vejo o programa "${titulo}" nos Esportes
    App.Programa Nao Aparece Nos Esportes    ${titulo}

Escolho o esporte "${esporte}" em Esportes
    App.Escolher Esporte    ${esporte}

Em Esportes vejo só os jogos "${titulos}"
    App.Esportes Mostra So Os Jogos    ${titulos}

Marco o lembrete do jogo "${titulo}"
    App.Marcar Lembrete Do Jogo    ${titulo}

O lembrete do jogo "${titulo}" está marcado
    App.Lembrete Do Jogo Esta Marcado    ${titulo}

O jogo "${titulo}" tem o botão de ir para o canal
    App.Jogo Tem Botao De Canal    ${titulo}
# ---------- Escalação no campo (35_esportes.robot, issue #368) ----------
A fonte de dados tem a escalação de "${casa}" x "${fora}"
    App.Simular Escalacao    ${casa}    ${fora}    ${True}

A fonte de dados diz que a escalação de "${casa}" x "${fora}" ainda não saiu
    App.Simular Escalacao    ${casa}    ${fora}    ${False}

Abro a escalação do jogo "${titulo}"
    App.Abrir Escalacao Do Jogo    ${titulo}

Vejo o campo com 11 jogadores de "${casa}" e 11 de "${fora}"
    App.Campo Mostra Os Dois Times    ${casa}    ${fora}

A escalação avisa "${texto}"
    App.Escalacao Avisa    ${texto}


# ---------- Home com menu lateral e banner (31/dez/2026) ----------
Vejo a coluna lateral aberta na Home, sem barra no topo
    App.Home Com Coluna Aberta

Clico num espaço vazio da página
    App.Clicar Num Espaco Vazio

Vejo a coluna lateral fechada na Home
    App.Home Com Coluna Fechada

Aponto o mouse para a coluna lateral
    App.Apontar Para A Coluna

Vejo a coluna lateral aberta de novo
    App.Home Com Coluna Aberta

Vejo o banner de destaques com título e botão Assistir
    App.Banner Da Home Com Assistir

Toco em Assistir no banner
    App.Clicar No Elemento    .home-banner .cl-btn

O banner preenche o topo e a marca da coluna aparece inteira
    App.Banner Sem Espaco Vazio E Logo Inteiro

A fonte de dados não conhece o jogo de "${casa}" x "${fora}"
    App.Simular Fonte Sem O Jogo    ${casa}    ${fora}

Abro as informações do jogo "${titulo}" na aba "${aba}"
    App.Abrir Informacoes Do Jogo    ${titulo}    ${aba}

As informações mostram "${texto}"
    App.Informacoes Mostram    ${texto}

As informações cabem na tela sem rolagem
    App.Informacoes Nao Cabem Com Rolagem

Os filtros de esporte ficam em uma linha
    App.Abas Do Esporte Em Uma Linha

O bloco Jogos do dia da Home mostra "${texto}"
    App.Bloco Jogos Da Home Mostra    ${texto}

O bloco Jogos do dia da Home não tem o aviso "${texto}"
    App.Bloco Jogos Da Home Sem Aviso    ${texto}

Preencho o e-mail da conta com "${email}"
    App.Preencher Campo Por Nome    email-conta    ${email}

Que crio o perfil "${nome}"
    App.Preencher Campo    0    ${nome}
    App.Clicar No Botao    Salvar
    App.Esperar Pagina    home.html

incluo o conteúdo grátis "${nome}" com o endereço "${url}" e a prova "${prova}"
    App.Incluir Conteudo Gratis    ${nome}    ${url}    ${prova}

o catálogo grátis deste aparelho tem o filme "${nome}"
    App.Catalogo Gratis Do Aparelho Tem O Filme    ${nome}

o filme grátis "${nome}" aparece sem ficar gravado na lista guardada
    App.Gratis Do Admin Aparece Sem Entrar Na Lista Guardada    ${nome}
