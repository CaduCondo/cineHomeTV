# Referências visuais (fotos da TV do Cadu)

62 fotos (HEIC/JPG; apagadas do projeto em 06/dez/2026 a pedido do Cadu, que vai explicar foto por foto), de um app de IPTV em TV Android. Usamos como **modelo de ideias** (organização, fluxo, botões). Não copiamos nome, logo nem marca: o visual segue o design system CineHomeTV.

## O que vimos e o que vamos copiar

| Tela | O que a referência faz | Para o CineHomeTV |
|---|---|---|
| **Listagem** (Filmes/Séries) | Menu à esquerda com busca "Pesquisa em categorias" e **contagem** por categoria; título da categoria no topo; lupa e menu ⋮ (Início, Ordenar, Configurações, Sair, "Mostrar nome do filme"); nota no canto do pôster | Já temos menu + contagem + ordenar. Falta: menu ⋮, opção mostrar/ocultar nome, busca dentro das categorias (#53) |
| **Detalhe da série** | Pôster, Dirigido por / Data / Gênero / Enredo ("Consulte mais informação"), estrelas, botões **Play S1:E1** ou **Retomar S2:E1**, seletor de **Estação**, **Assista o trailer**; abas Episódios (N) e Relacionados; cada episódio com miniatura, estrelas, duração e sinopse | Detalhe novo (#33) com esse bloco; temporadas em diálogo de botões |
| **Player** | Topo: voltar, título, bandeira (reportar), recarregar, engrenagem. Base: play/pause, tempo, barra, duração; atalhos **Episódios, Proporção, Velocidade, Próximo episódio** | Player cheio (#34) e barra de opções (#40) |
| **Painel Settings do player** | Faixas de vídeo, áudio e legendas com bolinha de escolha; "Configurações de legendas" | Mesmo painel lateral (#40) |
| **Reportar problema** | Esquerda: Buffer/Carregando, Legendas, Áudio e Vídeo, Outro problema, Direitos autorais; direita: caixinhas do que houve + campo de texto + Enviar; teclado na tela; aviso "Reportado com sucesso" | Reportar problema (#43) |
| **TV ao Vivo** | 3 colunas: categorias, canais (logo, nome, programa agora), prévia ao vivo + guia (horário, programa, descrição); coração de favorito; foco laranja | TV ao Vivo nova (#36, #37) |
| **Configurações** | **Grade de ladrilhos**: Gerais, EPG, Formato de fluxo, Automação, Formato da hora, Controle dos pais, Mediaplayer, Multi-screen, Teste de velocidade, VPN, Subtítulos, Feedback, Conferir atualização | Nossa tela de Configurações segue a grade (#46) |
| **Configurações gerais** | Caixas: iniciar ao ligar, mostrar guia completo, legenda ativa, próximo episódio em 30 s, limpar cache, EPG na lista, canal ao vivo automático; limites de "adicionados recentemente" e histórico | Ajustes (#54) |
| **Controle dos pais** | Definir senha parental (senha + confirmar) | Controle dos pais (#54) |
| **Minha assinatura** | Usuário, estado da conta, expiração, teste, conexões ativas, criado em, conexões máximas | "Minhas informações" (#46) |
| **Perfis e login** | "Escolha seu perfil" com cartão do perfil e "+"; login com usuário, senha e olho | Já temos; manter o olho |
| **Mensagens** | Caixa de mensagens e aviso de atualização com botão Confirmar | Mensagens (#43) |
| **Teste de velocidade** | Medidor com ping, download e upload | Ideia nova (#55), baixa prioridade |
| **Abas do topo** | TV, Filmes, Séries, Kids, Anime | Abas do topo (#42) |
| **Tabela de benefícios** | Contas expiradas / Teste grátis / Membro × conteúdo grátis, todo o conteúdo, adulto, sem anúncios | Base para explicar os planos na tela Plano |

## Sobre a ideia "poucas telas, milhões de títulos"
O Cadu notou que o sistema tem poucos **modelos de página** e a lista importada só preenche cada um com dados. Isso está desenhado em `docs/FLUXOGRAMAS.md`. Regra: toda tela nova nasce de um destes modelos; só criamos modelo novo se nenhum servir.
