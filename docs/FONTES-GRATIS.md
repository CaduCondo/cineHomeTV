# Fontes do conteúdo grátis (usuário sem plano)

Pedido do CaDu (01/jan/2027): o usuário sem plano vê só filmes, séries e canais **grátis e livres**, que podem ser apresentados em sistemas.
**Ser grátis para assistir não basta**: precisa ter licença que permita exibir em outro sistema, e cada fonte guarda a prova.

Onde fica: `app/js/regras-gratis.js` (lista `FONTES`). O teste `tests/unit/regras-gratis.test.js` recusa fonte sem licença permitida, sem link de prova ou sem autor.
Licenças aceitas: Domínio público, CC0, CC BY 2.5/3.0/4.0, CC BY-SA 3.0/4.0. (CC BY exige crédito ao autor: já aparece na sinopse.)

## Fontes em uso

| Título | Licença | Autor | Prova (página oficial) | Conferido por pessoa? |
|---|---|---|---|---|
| Big Buck Bunny (2008) | CC BY 3.0 | Blender Foundation | https://peach.blender.org/about/ | **Não ainda** |
| Sintel (2010) | CC BY 3.0 | Blender Foundation | https://durian.blender.org/sharing/ | **Não ainda** |
| Tears of Steel (2012) | CC BY 3.0 | Blender Foundation | https://mango.blender.org/about/ | **Não ainda** |
| Elephant's Dream (2006) | CC BY 2.5 | Blender Foundation | https://orange.blender.org/license/ | **Não ainda** |

O vídeo é tocado do endereço de exemplo do Google (`commondatastorage.googleapis.com/gtv-videos-bucket/sample/`), que hospeda cópias desses filmes; o endereço respondeu 200 nos quatro arquivos em 01/jan/2027.
**Pendência:** o ambiente em que isto foi feito não alcança os sites da Blender, então os links de prova **ainda não foram abertos**. Antes de publicar em produção, alguém deve abrir cada link e conferir a licença (e então preencher `verificadoEm` no arquivo).

## Candidatos ainda NÃO incluídos (falta comprovar)

| Candidato | Tipo | O que falta comprovar |
|---|---|---|
| NASA TV / NASA+ (transmissão ao vivo) | canal | Confirmar a regra de uso de mídia da NASA para retransmitir o sinal em outro sistema e achar o endereço oficial estável do sinal |
| Acervos do Internet Archive marcados como domínio público | filmes | Item a item: licença declarada no próprio item e arquivo tocável no navegador (cuidado: "Prelinger" e outros nem sempre são livres em todos os países) |
| TV Câmara e TV Senado (canais públicos) | canais | Confirmar por escrito a licença de retransmissão e o endereço do sinal oficial |
| Vídeos do YouTube com Creative Commons | filmes/séries | Só com o player incorporado oficial e licença CC BY declarada no vídeo |
| Canais FAST (Pluto, Samsung TV Plus etc.) | canais | **Não servem**: são grátis só dentro do app do próprio serviço, sem licença para outros sistemas |

Regra para acrescentar: achar a licença → guardar o link da prova → acrescentar em `FONTES` → rodar `npm run test:unit` → atualizar esta tabela.
