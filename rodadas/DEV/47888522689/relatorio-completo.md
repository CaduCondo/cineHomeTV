# ✅ Projeto CineHomeTV - DEV - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

07/12/2026 15:36 (Brasília) · commit [`1761b02`](https://github.com/CaduCondo/cineHomeTV/commit/1761b0262e88b1d496ee043e63989dfd2f96c393) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/47888522689)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 117 | 117 | 0 | 0 | 100,0% | 21min 18s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| 1ª rodada - Smoke | 11/11 passaram | 14,9s |
| 2ª rodada - Sanity (telas mexidas) | 20/20 passaram | 47,6s |
| 3ª rodada - Sistema completo | 86/86 passaram | 4min 03s |
| Produção (pós-publicação) | só roda depois que a main é publicada na Vercel | — |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O administrador importa a lista do provedor — 6/6

<details><summary>✅ Cliente não consegue abrir a importação de lista <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/lista.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_n%C3%A3o_consegue_abrir_a_importa%C3%A7%C3%A3o_de_lista/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Importar a demonstração leva à criação do perfil <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando toco em &quot;Usar demonstração&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Importar_a_demonstra%C3%A7%C3%A3o_leva_%C3%A0_cria%C3%A7%C3%A3o_do_perfil/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Novo perfil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Importar_a_demonstra%C3%A7%C3%A3o_leva_%C3%A0_cria%C3%A7%C3%A3o_do_perfil/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Novo perfil&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Importar a lista por link M3U <sub>· 1,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando escolho a aba &quot;Link M3U&quot;</li>
<li>E colo o link da lista M3U</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Importar_a_lista_por_link_M3U/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Importar com usuário e senha do provedor leva à criação do perfil <sub>· 1,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando preencho servidor, usuário &quot;test&quot; e senha &quot;123&quot;</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Importar_com_usu%C3%A1rio_e_senha_do_provedor_leva_%C3%A0_cria%C3%A7%C3%A3o_do_perfil/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Quem ainda não entrou cai na tela de entrar <sub>· 0,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que abri o app</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Quem_ainda_n%C3%A3o_entrou_cai_na_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Quem_ainda_n%C3%A3o_entrou_cai_na_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha errada do provedor mostra a mensagem e não importa <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando preencho servidor, usuário &quot;test&quot; e senha &quot;errada&quot;</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Senha_errada_do_provedor_mostra_a_mensagem_e_n%C3%A3o_importa/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;lista.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Senha_errada_do_provedor_mostra_a_mensagem_e_n%C3%A3o_importa/passo-05.jpg" width="640" alt="evidência: E estou na página &quot;lista.html&quot;"></details></li>
</ul>
</details>

### ✅ Perfis e a tela inicial — 3/3

<details><summary>✅ A home mostra as seções com a contagem da lista <sub>· 1,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;300 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_mostra_as_se%C3%A7%C3%B5es_com_a_contagem_da_lista/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;300 títulos&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;40 séries&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_mostra_as_se%C3%A7%C3%B5es_com_a_contagem_da_lista/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;40 séries&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;20 canais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_mostra_as_se%C3%A7%C3%B5es_com_a_contagem_da_lista/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;20 canais&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Criar o primeiro perfil abre a home com saudação <sub>· 1,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;TV ao Vivo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Criar_o_primeiro_perfil_abre_a_home_com_sauda%C3%A7%C3%A3o/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;TV ao Vivo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Criar_o_primeiro_perfil_abre_a_home_com_sauda%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Criar_o_primeiro_perfil_abre_a_home_com_sauda%C3%A7%C3%A3o/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Sem escolher perfil a home volta para a escolha de perfil <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li>E abro a página &quot;/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Sem_escolher_perfil_a_home_volta_para_a_escolha_de_perfil/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>

### ✅ Filmes, séries, busca e favoritos — 5/5

<details><summary>✅ A busca encontra o título pelo nome <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo 1 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_busca_encontra_o_t%C3%ADtulo_pelo_nome/passo-04.jpg" width="640" alt="evidência: Então vejo 1 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ A série mostra temporadas e episódios <sub>· 2,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Temporada 01&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_mostra_temporadas_e_epis%C3%B3dios/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Temporada 01&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 6 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_mostra_temporadas_e_epis%C3%B3dios/passo-05.jpg" width="640" alt="evidência: E vejo 6 episódios"></details></li>
<li>Quando escolho a temporada &quot;Temporada 02&quot;</li>
<li><details><summary>📷 <b>Então vejo 3 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_mostra_temporadas_e_epis%C3%B3dios/passo-07.jpg" width="640" alt="evidência: Então vejo 3 episódios"></details></li>
</ul>
</details>
<details><summary>✅ Favoritar um filme coloca ele em Favoritos <sub>· 1,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Favorito&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Nos favoritos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Favoritar_um_filme_coloca_ele_em_Favoritos/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Nos favoritos&quot;"></details></li>
<li>Quando abro a página &quot;/favoritos.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Título Único&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Favoritar_um_filme_coloca_ele_em_Favoritos/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Título Único&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filmes lista os pôsteres e a categoria muda a lista <sub>· 1,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Todos · 300 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Filmes_lista_os_p%C3%B4steres_e_a_categoria_muda_a_lista/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Todos · 300 títulos&quot;"></details></li>
<li>Quando escolho a categoria &quot;Drama&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Drama ·&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Filmes_lista_os_p%C3%B4steres_e_a_categoria_muda_a_lista/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Drama ·&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Filmes_lista_os_p%C3%B4steres_e_a_categoria_muda_a_lista/passo-06.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ TV ao Vivo lista os canais <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Todos · 20 canais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_ao_Vivo_lista_os_canais/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Todos · 20 canais&quot;"></details></li>
</ul>
</details>

### ✅ A demonstração — 4/4

<details><summary>✅ A home da demonstração mostra continuar assistindo e jogos de exemplo <sub>· 1,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Continuar assistindo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;Continuar assistindo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Últimas séries adicionadas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Últimas séries adicionadas&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Jogos do dia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Jogos do dia&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Atlético Norte&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Atlético Norte&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-07.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ A série da demonstração tem temporadas e episódios <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Terra da Máfia&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Temporada 02&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_da_demonstra%C3%A7%C3%A3o_tem_temporadas_e_epis%C3%B3dios/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Temporada 02&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 10 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_da_demonstra%C3%A7%C3%A3o_tem_temporadas_e_epis%C3%B3dios/passo-06.jpg" width="640" alt="evidência: E vejo 10 episódios"></details></li>
<li>Quando escolho a temporada &quot;Temporada 02&quot;</li>
<li><details><summary>📷 <b>Então vejo 9 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_da_demonstra%C3%A7%C3%A3o_tem_temporadas_e_epis%C3%B3dios/passo-08.jpg" width="640" alt="evidência: Então vejo 9 episódios"></details></li>
</ul>
</details>
<details><summary>✅ Filmes da demonstração têm várias categorias com vários títulos <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Ação&quot;</li>
<li><details><summary>📷 <b>Então vejo pelo menos 5 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Filmes_da_demonstra%C3%A7%C3%A3o_t%C3%AAm_v%C3%A1rias_categorias_com_v%C3%A1rios_t%C3%ADtulos/passo-04.jpg" width="640" alt="evidência: Então vejo pelo menos 5 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ Título de exemplo sem vídeo avisa em vez de quebrar <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;A Casa do Lago Seco&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;só uma vitrine de demonstração&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__T%C3%ADtulo_de_exemplo_sem_v%C3%ADdeo_avisa_em_vez_de_quebrar/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;só uma vitrine de demonstração&quot;"></details></li>
</ul>
</details>

### ✅ Login do app — 11/11

<details><summary>✅ A raiz do site leva às telas que ficam na pasta app <sub>· 0,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;app/entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_raiz_do_site_leva_%C3%A0s_telas_que_ficam_na_pasta_app/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;app/entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cinco erros seguidos bloqueiam por alguns minutos <sub>· 2,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;111111&quot; e a senha &quot;000000&quot;</li>
<li>E digito a senha &quot;000001&quot;</li>
<li>E digito a senha &quot;000002&quot;</li>
<li>E digito a senha &quot;000003&quot;</li>
<li>E digito a senha &quot;000004&quot;</li>
<li>E digito a senha &quot;222222&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Muitas tentativas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cinco_erros_seguidos_bloqueiam_por_alguns_minutos/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Muitas tentativas&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cinco_erros_seguidos_bloqueiam_por_alguns_minutos/passo-09.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente sai da conta e volta para entrar <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/contas.html&quot;</li>
<li>E toco em &quot;Sair da conta&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_sai_da_conta_e_volta_para_entrar/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Digitar pelo teclado da tela, como no controle remoto <sub>· 1,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando toco nas teclas &quot;111111&quot;</li>
<li>E toco no botão do teclado &quot;Próximo&quot;</li>
<li>E toco nas teclas &quot;222222&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Digitar_pelo_teclado_da_tela__como_no_controle_remoto/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Endereço antigo de uma tela continua funcionando <sub>· 0,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/entrar.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;app/entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Endere%C3%A7o_antigo_de_uma_tela_continua_funcionando/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;app/entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Entrar com usuário e senha certos leva à escolha de perfil <sub>· 1,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;111111&quot; e a senha &quot;222222&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Entrar_com_usu%C3%A1rio_e_senha_certos_leva_%C3%A0_escolha_de_perfil/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha responde igual para usuário que existe e que não existe <sub>· 0,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando toco em &quot;Esqueci minha senha&quot;</li>
<li>E peço a recuperação para o usuário &quot;999999&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Se houver um cadastro, enviamos um código&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_responde_igual_para_usu%C3%A1rio_que_existe_e_que_n%C3%A3o_ex/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Se houver um cadastro, enviamos um código&quot;"></details></li>
<li>Quando peço a recuperação para o usuário &quot;111111&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Se houver um cadastro, enviamos um código&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_responde_igual_para_usu%C3%A1rio_que_existe_e_que_n%C3%A3o_ex/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Se houver um cadastro, enviamos um código&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Plano vencido avisa depois de acertar a senha <sub>· 1,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;333333&quot; e a senha &quot;444444&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Seu plano venceu&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Plano_vencido_avisa_depois_de_acertar_a_senha/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Seu plano venceu&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha errada mostra a mensagem única <sub>· 1,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;111111&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Senha_errada_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Senha_errada_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tela do plano já em uso por outro aparelho <sub>· 1,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;555555&quot; e a senha &quot;666666&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;1 tela(s) ao mesmo tempo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tela_do_plano_j%C3%A1_em_uso_por_outro_aparelho/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;1 tela(s) ao mesmo tempo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Usuário que não existe mostra a MESMA mensagem <sub>· 1,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;999999&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_que_n%C3%A3o_existe_mostra_a_MESMA_mensagem/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;não existe&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_que_n%C3%A3o_existe_mostra_a_MESMA_mensagem/passo-04.jpg" width="640" alt="evidência: E não vejo o texto &quot;não existe&quot;"></details></li>
</ul>
</details>

### ✅ O administrador cria usuários com plano e telas — 8/8

<details><summary>✅ A home não tem o botão Criar usuário; o administrador o encontra no Perfil <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Criar usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_o_bot%C3%A3o_Criar_usu%C3%A1rio__o_administrador_o_encontra_no_Per/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Criar usuário&quot;"></details></li>
<li>Quando toco no meu perfil</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Criar usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_o_bot%C3%A3o_Criar_usu%C3%A1rio__o_administrador_o_encontra_no_Per/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Criar usuário&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente não vê o botão Criar usuário e não abre a tela <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Criar usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_n%C3%A3o_v%C3%AA_o_bot%C3%A3o_Criar_usu%C3%A1rio_e_n%C3%A3o_abre_a_tela/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Criar usuário&quot;"></details></li>
<li>Quando abro a página &quot;/criar-usuario.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_n%C3%A3o_v%C3%AA_o_bot%C3%A3o_Criar_usu%C3%A1rio_e_n%C3%A3o_abre_a_tela/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Criar usuário automático com plano e telas <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando escolho &quot;Criar usuário automaticamente&quot;</li>
<li>E escolho &quot;Mensal&quot;</li>
<li>E escolho &quot;2 Telas&quot;</li>
<li>E toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então o usuário criado tem 6 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Criar_usu%C3%A1rio_autom%C3%A1tico_com_plano_e_telas/passo-06.jpg" width="640" alt="evidência: Então o usuário criado tem 6 números"></details></li>
<li><details><summary>📷 <b>E a senha criada tem 6 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Criar_usu%C3%A1rio_autom%C3%A1tico_com_plano_e_telas/passo-07.jpg" width="640" alt="evidência: E a senha criada tem 6 números"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Compartilhar por WhatsApp&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Criar_usu%C3%A1rio_autom%C3%A1tico_com_plano_e_telas/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Compartilhar por WhatsApp&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Degustação não pede a quantidade de telas <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando escolho &quot;Criar usuário automaticamente&quot;</li>
<li>E escolho &quot;Degustação&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Quantas telas ao mesmo tempo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Degusta%C3%A7%C3%A3o_n%C3%A3o_pede_a_quantidade_de_telas/passo-04.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Quantas telas ao mesmo tempo&quot;"></details></li>
<li>Quando toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;1 tela(s)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Degusta%C3%A7%C3%A3o_n%C3%A3o_pede_a_quantidade_de_telas/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;1 tela(s)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O usuário criado consegue entrar <sub>· 2,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando escolho &quot;Criar usuário automaticamente&quot;</li>
<li>E escolho &quot;Anual&quot;</li>
<li>E escolho &quot;1 Tela&quot;</li>
<li>E toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então o usuário criado tem 6 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_usu%C3%A1rio_criado_consegue_entrar/passo-06.jpg" width="640" alt="evidência: Então o usuário criado tem 6 números"></details></li>
<li><details><summary>📷 <b>E a senha criada tem 6 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_usu%C3%A1rio_criado_consegue_entrar/passo-07.jpg" width="640" alt="evidência: E a senha criada tem 6 números"></details></li>
<li><details><summary>📷 <b>E o usuário criado consegue entrar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_usu%C3%A1rio_criado_consegue_entrar/passo-08.jpg" width="640" alt="evidência: E o usuário criado consegue entrar"></details></li>
</ul>
</details>
<details><summary>✅ Telefone colado com máscara e +55 vira usuário de 11 números <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando escolho &quot;Criar usuário manualmente&quot;</li>
<li>E colo o telefone &quot;+55 (11) 99999-8888&quot; no campo manual</li>
<li>E toco no botão do teclado &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Quanto tempo de acesso&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Telefone_colado_com_m%C3%A1scara_e__55_vira_usu%C3%A1rio_de_11_n%C3%BAmeros/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Quanto tempo de acesso&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Usuário manual com 11 números segue e é criado <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando escolho &quot;Criar usuário manualmente&quot;</li>
<li>E digito o usuário &quot;11999998888&quot; no campo manual</li>
<li>E toco no botão do teclado &quot;Continuar&quot;</li>
<li>E escolho &quot;Semestral&quot;</li>
<li>E escolho &quot;3 Telas&quot;</li>
<li>E toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;11999998888&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_manual_com_11_n%C3%BAmeros_segue_e_%C3%A9_criado/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;11999998888&quot;"></details></li>
<li><details><summary>📷 <b>E a senha criada tem 6 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_manual_com_11_n%C3%BAmeros_segue_e_%C3%A9_criado/passo-09.jpg" width="640" alt="evidência: E a senha criada tem 6 números"></details></li>
</ul>
</details>
<details><summary>✅ Usuário manual com menos de 11 números é recusado <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando escolho &quot;Criar usuário manualmente&quot;</li>
<li>E digito o usuário &quot;123&quot; no campo manual</li>
<li>E toco no botão do teclado &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;11 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_manual_com_menos_de_11_n%C3%BAmeros_%C3%A9_recusado/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;11 números&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Quanto tempo de acesso&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_manual_com_menos_de_11_n%C3%BAmeros_%C3%A9_recusado/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Quanto tempo de acesso&quot;"></details></li>
</ul>
</details>

### ✅ Home nova — 12/12

<details><summary>✅ A home destaca TV ao Vivo, Filmes e Séries <sub>· 1,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;TV ao Vivo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_destaca_TV_ao_Vivo__Filmes_e_S%C3%A9ries/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;TV ao Vivo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Filmes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_destaca_TV_ao_Vivo__Filmes_e_S%C3%A9ries/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Filmes&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Séries&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_destaca_TV_ao_Vivo__Filmes_e_S%C3%A9ries/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Séries&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A home não tem barra de rolagem lateral <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_barra_de_rolagem_lateral/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E nenhum bloco tem barra de rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_barra_de_rolagem_lateral/passo-03.jpg" width="640" alt="evidência: E nenhum bloco tem barra de rolagem lateral"></details></li>
</ul>
</details>
<details><summary>✅ Administrador também vê Grátis e Degustação <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Degustação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Administrador_tamb%C3%A9m_v%C3%AA_Gr%C3%A1tis_e_Degusta%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Degustação&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Grátis&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Administrador_tamb%C3%A9m_v%C3%AA_Gr%C3%A1tis_e_Degusta%C3%A7%C3%A3o/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Grátis&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente vê o plano atual e só os planos para contratar <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Plano da conta&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Plano da conta&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Planos disponíveis&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Planos disponíveis&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Trimestral&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Trimestral&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Degustação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Degustação&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Grátis&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;Grátis&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Contratar com plano ativo empilha para depois do atual <sub>· 1,1s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li>E escolho &quot;Anual&quot;</li>
<li>E escolho &quot;1 Tela&quot;</li>
<li>E toco em &quot;Contratar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Próximos planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Contratar_com_plano_ativo_empilha_para_depois_do_atual/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Próximos planos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Detalhe e demais telas também não têm barra de rolagem lateral <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Terra da Máfia&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Temporada 02&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Detalhe_e_demais_telas_tamb%C3%A9m_n%C3%A3o_t%C3%AAm_barra_de_rolagem_lateral/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Temporada 02&quot;"></details></li>
<li><details><summary>📷 <b>E nenhum bloco tem barra de rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Detalhe_e_demais_telas_tamb%C3%A9m_n%C3%A3o_t%C3%AAm_barra_de_rolagem_lateral/passo-06.jpg" width="640" alt="evidência: E nenhum bloco tem barra de rolagem lateral"></details></li>
</ul>
</details>
<details><summary>✅ Jogo em andamento abre o canal <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no jogo em andamento</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Jogo_em_andamento_abre_o_canal/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Jogo que ainda não começou mostra o horário <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no jogo que ainda não começou</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;começa às&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Jogo_que_ainda_n%C3%A3o_come%C3%A7ou_mostra_o_hor%C3%A1rio/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;começa às&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Jogo_que_ainda_n%C3%A3o_come%C3%A7ou_mostra_o_hor%C3%A1rio/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O botão Perfil leva às opções do usuário <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no meu perfil</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfil.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfil.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Trocar perfil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Trocar perfil&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Configurações&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Configurações&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Ajustes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Ajustes&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Plano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Plano&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O carrossel avança de página <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 1</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_carrossel_avan%C3%A7a_de_p%C3%A1gina/passo-02.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 1"></details></li>
<li>Quando toco em Próximos no carrossel &quot;Últimos filmes adicionados&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_carrossel_avan%C3%A7a_de_p%C3%A1gina/passo-04.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2"></details></li>
</ul>
</details>
<details><summary>✅ Pagante de 4 telas vê o plano atual e o próximo de 2 telas na fila <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como pagante de 4 telas com o perfil &quot;Pagante&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Trimestral&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Trimestral&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;4 tela(s) ao mesmo tempo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;4 tela(s) ao mesmo tempo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Próximos planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Próximos planos&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;2 tela(s)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;2 tela(s)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Últimos filmes e séries mostram a etiqueta e a nota X,XX <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então vejo a etiqueta &quot;Filme&quot; em &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__%C3%9Altimos_filmes_e_s%C3%A9ries_mostram_a_etiqueta_e_a_nota_X_XX/passo-02.jpg" width="640" alt="evidência: Então vejo a etiqueta &quot;Filme&quot; em &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E vejo a etiqueta &quot;Série&quot; em &quot;Últimas séries adicionadas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__%C3%9Altimos_filmes_e_s%C3%A9ries_mostram_a_etiqueta_e_a_nota_X_XX/passo-03.jpg" width="640" alt="evidência: E vejo a etiqueta &quot;Série&quot; em &quot;Últimas séries adicionadas&quot;"></details></li>
<li><details><summary>📷 <b>E as notas de &quot;Últimos filmes adicionados&quot; estão no formato X,XX</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__%C3%9Altimos_filmes_e_s%C3%A9ries_mostram_a_etiqueta_e_a_nota_X_XX/passo-04.jpg" width="640" alt="evidência: E as notas de &quot;Últimos filmes adicionados&quot; estão no formato X,XX"></details></li>
</ul>
</details>

### ✅ O player toca filmes e canais ao vivo, avisa quando não dá e retoma de onde parou — 6/6

<details><summary>✅ Canal ao vivo (HLS) toca <sub>· 2,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco por &quot;Canal 1 HD&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Canal_ao_vivo__HLS__toca/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Canal_ao_vivo__HLS__toca/passo-06.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Canal fora do ar avisa em vez de ficar parado <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco por &quot;Canal Fora do Ar&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;fora do ar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Canal_fora_do_ar_avisa_em_vez_de_ficar_parado/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;fora do ar&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Tentar de novo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Canal_fora_do_ar_avisa_em_vez_de_ficar_parado/passo-06.jpg" width="640" alt="evidência: E vejo o botão &quot;Tentar de novo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Formato que o navegador não toca avisa e oferece tentar de novo <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Formato Estranho&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;formato que o aparelho não toca&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Formato_que_o_navegador_n%C3%A3o_toca_avisa_e_oferece_tentar_de_novo/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;formato que o aparelho não toca&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Tentar de novo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Formato_que_o_navegador_n%C3%A3o_toca_avisa_e_oferece_tentar_de_novo/passo-07.jpg" width="640" alt="evidência: E vejo o botão &quot;Tentar de novo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O filme toca e o tempo avança <sub>· 2,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_filme_toca_e_o_tempo_avan%C3%A7a/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_filme_toca_e_o_tempo_avan%C3%A7a/passo-07.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Trocar de canal com as setas <sub>· 4,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco por &quot;Canal 1 HD&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Trocar_de_canal_com_as_setas/passo-05.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li>Quando pressiono a seta &quot;ArrowDown&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;fora do ar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Trocar_de_canal_com_as_setas/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;fora do ar&quot;"></details></li>
<li>Quando pressiono a seta &quot;ArrowDown&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Trocar_de_canal_com_as_setas/passo-09.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Voltar ao filme retoma de onde parou <sub>· 4,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 3 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_ao_filme_retoma_de_onde_parou/passo-06.jpg" width="640" alt="evidência: Então o vídeo está tocando há 3 segundos"></details></li>
<li>Quando mexo o mouse</li>
<li>E toco em &quot;Voltar&quot;</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Continuar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_ao_filme_retoma_de_onde_parou/passo-09.jpg" width="640" alt="evidência: Então vejo o botão &quot;Continuar&quot;"></details></li>
<li>Quando toco em &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então o vídeo retomou em 2.5 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_ao_filme_retoma_de_onde_parou/passo-11.jpg" width="640" alt="evidência: Então o vídeo retomou em 2.5 segundos"></details></li>
</ul>
</details>

### ✅ O app se encaixa em qualquer tamanho de tela — 12/12

<details><summary>✅ Celular deitado (844x390) — nada passa da largura <sub>· 10,9s (▲ +2,2s (+25%)) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 844x390</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Celular em pé (390x844) — nada passa da largura <sub>· 10,6s (▲ +1,4s (+15%)) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Celular pequeno em pé (360x740) — nada passa da largura <sub>· 10,9s (▲ +2,2s (+25%)) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 360x740</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Na TV 4K o conteúdo ocupa a tela toda <sub>· 1,8s (▼ -0,7s (-28%)) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 3840x2160</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então o conteúdo ocupa a largura toda da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Na_TV_4K_o_conte%C3%BAdo_ocupa_a_tela_toda/passo-03.jpg" width="640" alt="evidência: Então o conteúdo ocupa a largura toda da tela"></details></li>
</ul>
</details>
<details><summary>✅ Na TV Full HD as categorias ficam ao lado e a grade tem 5 colunas <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1920x1080</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Categorias ·&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Na_TV_Full_HD_as_categorias_ficam_ao_lado_e_a_grade_tem_5_colunas/passo-04.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Categorias ·&quot;"></details></li>
<li><details><summary>📷 <b>E a grade mostra 5 colunas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Na_TV_Full_HD_as_categorias_ficam_ao_lado_e_a_grade_tem_5_colunas/passo-05.jpg" width="640" alt="evidência: E a grade mostra 5 colunas"></details></li>
</ul>
</details>
<details><summary>✅ No celular as categorias viram um botão e a grade tem 2 colunas <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Categorias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_as_categorias_viram_um_bot%C3%A3o_e_a_grade_tem_2_colunas/passo-04.jpg" width="640" alt="evidência: Então vejo o botão &quot;Categorias&quot;"></details></li>
<li><details><summary>📷 <b>E a grade mostra 2 colunas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_as_categorias_viram_um_bot%C3%A3o_e_a_grade_tem_2_colunas/passo-05.jpg" width="640" alt="evidência: E a grade mostra 2 colunas"></details></li>
</ul>
</details>
<details><summary>✅ No celular o carrossel mostra poucos itens e desliza com o dedo <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; mostra 2 itens por vez</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_o_carrossel_mostra_poucos_itens_e_desliza_com_o_dedo/passo-03.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; mostra 2 itens por vez"></details></li>
<li><details><summary>📷 <b>E o carrossel &quot;Últimos filmes adicionados&quot; está na página 1</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_o_carrossel_mostra_poucos_itens_e_desliza_com_o_dedo/passo-04.jpg" width="640" alt="evidência: E o carrossel &quot;Últimos filmes adicionados&quot; está na página 1"></details></li>
<li>Quando deslizo o dedo no carrossel &quot;Últimos filmes adicionados&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_o_carrossel_mostra_poucos_itens_e_desliza_com_o_dedo/passo-06.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2"></details></li>
</ul>
</details>
<details><summary>✅ No celular o texto fica legível <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>Quando entro com o usuário &quot;111111&quot; e a senha &quot;222222&quot;</li>
<li>E crio o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_o_texto_fica_leg%C3%ADvel/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
<li><details><summary>📷 <b>E o texto não é menor que 12 pixels</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_o_texto_fica_leg%C3%ADvel/passo-05.jpg" width="640" alt="evidência: E o texto não é menor que 12 pixels"></details></li>
</ul>
</details>
<details><summary>✅ TV 4K (3840x2160) — nada passa da largura <sub>· 13,4s (▲ +4,3s (+47%)) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 3840x2160</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ TV 720p (1280x720) — nada passa da largura <sub>· 10,9s (▲ +2,3s (+27%)) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1280x720</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ TV Full HD (1920x1080) — nada passa da largura <sub>· 11,4s (▲ +2,6s (+30%)) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1920x1080</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Tablet em pé (768x1024) — nada passa da largura <sub>· 11,1s (▲ +2,4s (+28%)) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 768x1024</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>

### ✅ Listagens de Filmes/Séries — 8/8

<details><summary>✅ A busca procura a palavra em qualquer parte do nome <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;asam&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_busca_procura_a_palavra_em_qualquer_parte_do_nome/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Casamento por Engano&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 1 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_busca_procura_a_palavra_em_qualquer_parte_do_nome/passo-05.jpg" width="640" alt="evidência: E vejo 1 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ A busca só filtra a partir da terceira letra <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Ca&quot;</li>
<li><details><summary>📷 <b>Então vejo pelo menos 10 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_busca_s%C3%B3_filtra_a_partir_da_terceira_letra/passo-04.jpg" width="640" alt="evidência: Então vejo pelo menos 10 pôsteres"></details></li>
<li>Quando busco por &quot;Cas&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_busca_s%C3%B3_filtra_a_partir_da_terceira_letra/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Casamento por Engano&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Dunkirk&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_busca_s%C3%B3_filtra_a_partir_da_terceira_letra/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;Dunkirk&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A tela mostra o título em maiúsculas e o combo de ordenação <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;FILMES&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_tela_mostra_o_t%C3%ADtulo_em_mai%C3%BAsculas_e_o_combo_de_ordena%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;FILMES&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Ordenar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_tela_mostra_o_t%C3%ADtulo_em_mai%C3%BAsculas_e_o_combo_de_ordena%C3%A7%C3%A3o/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Ordenar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O combo ordena de A até Z e de Z até A <sub>· 1,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li><details><summary>📷 <b>Então os títulos estão em ordem za</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_combo_ordena_de_A_at%C3%A9_Z_e_de_Z_at%C3%A9_A/passo-04.jpg" width="640" alt="evidência: Então os títulos estão em ordem za"></details></li>
<li>Quando escolho a ordem &quot;De A até Z&quot;</li>
<li><details><summary>📷 <b>Então os títulos estão em ordem az</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_combo_ordena_de_A_at%C3%A9_Z_e_de_Z_at%C3%A9_A/passo-06.jpg" width="640" alt="evidência: Então os títulos estão em ordem az"></details></li>
</ul>
</details>
<details><summary>✅ O menu não tem barra de rolagem própria <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li><details><summary>📷 <b>Então o menu não tem barra de rolagem própria</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_menu_n%C3%A3o_tem_barra_de_rolagem_pr%C3%B3pria/passo-03.jpg" width="640" alt="evidência: Então o menu não tem barra de rolagem própria"></details></li>
</ul>
</details>
<details><summary>✅ O menu tem a ordem pedida e a contagem em cada botão <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o menu segue a ordem pedida</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_menu_tem_a_ordem_pedida_e_a_contagem_em_cada_bot%C3%A3o/passo-03.jpg" width="640" alt="evidência: Então o menu segue a ordem pedida"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Todos (&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_menu_tem_a_ordem_pedida_e_a_contagem_em_cada_bot%C3%A3o/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Todos (&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O título do carrossel de filmes da home leva aos adicionados recentemente <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando toco no título &quot;Últimos filmes adicionados&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_filmes_da_home_leva_aos_adicionados_recentemen/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E o botão selecionado do menu é &quot;Adicionados recentemente&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_filmes_da_home_leva_aos_adicionados_recentemen/passo-04.jpg" width="640" alt="evidência: E o botão selecionado do menu é &quot;Adicionados recentemente&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O título do carrossel de séries da home leva aos adicionados recentemente <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando toco no título &quot;Últimas séries adicionadas&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;series.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_s%C3%A9ries_da_home_leva_aos_adicionados_recentemen/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;series.html&quot;"></details></li>
<li><details><summary>📷 <b>E o botão selecionado do menu é &quot;Adicionados recentemente&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_s%C3%A9ries_da_home_leva_aos_adicionados_recentemen/passo-04.jpg" width="640" alt="evidência: E o botão selecionado do menu é &quot;Adicionados recentemente&quot;"></details></li>
</ul>
</details>

### ✅ Ao voltar de um título, a lista reaparece com o mesmo filtro, busca, ordem e altura da rolagem — 3/3

<details><summary>✅ Entrar na lista pelo Início começa do topo, sem filtro guardado <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li>E abro a página &quot;/home.html&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então a ordem escolhida continua &quot;az&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Entrar_na_lista_pelo_In%C3%ADcio_come%C3%A7a_do_topo__sem_filtro_guardado/passo-06.jpg" width="640" alt="evidência: Então a ordem escolhida continua &quot;az&quot;"></details></li>
<li><details><summary>📷 <b>E a lista está na mesma altura de 0 pixels</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Entrar_na_lista_pelo_In%C3%ADcio_come%C3%A7a_do_topo__sem_filtro_guardado/passo-07.jpg" width="640" alt="evidência: E a lista está na mesma altura de 0 pixels"></details></li>
</ul>
</details>
<details><summary>✅ Voltar do título devolve a lista na mesma altura, com a mesma ordem e categoria <sub>· 2,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li>E rolo a lista até 700 pixels</li>
<li>E abro o pôster que estiver visível na tela</li>
<li><details><summary>📷 <b>Então estou na página &quot;detalhe.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;detalhe.html&quot;"></details></li>
<li>Quando volto da tela do título para a lista</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-08.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E a lista está na mesma altura de 700 pixels</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-09.jpg" width="640" alt="evidência: E a lista está na mesma altura de 700 pixels"></details></li>
<li><details><summary>📷 <b>E a ordem escolhida continua &quot;za&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-10.jpg" width="640" alt="evidência: E a ordem escolhida continua &quot;za&quot;"></details></li>
<li><details><summary>📷 <b>E o botão selecionado do menu é &quot;Todos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-11.jpg" width="640" alt="evidência: E o botão selecionado do menu é &quot;Todos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Voltar do título mantém a busca digitada <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Cas&quot;</li>
<li>E abro o primeiro título</li>
<li>E volto da tela do título para a lista</li>
<li><details><summary>📷 <b>Então o campo de busca continua com &quot;Cas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_mant%C3%A9m_a_busca_digitada/passo-06.jpg" width="640" alt="evidência: Então o campo de busca continua com &quot;Cas&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_mant%C3%A9m_a_busca_digitada/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Casamento por Engano&quot;"></details></li>
</ul>
</details>

### ✅ Tela Configurações — 7/7

<details><summary>✅ A caixa Atualizar automaticamente guarda a escolha <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/versao.html&quot;</li>
<li>E marco a caixa &quot;#auto&quot;</li>
<li>E abro a página &quot;/configuracoes.html&quot;</li>
<li>E abro a página &quot;/versao.html&quot;</li>
<li><details><summary>📷 <b>Então a caixa &quot;#auto&quot; está marcada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__A_caixa_Atualizar_automaticamente_guarda_a_escolha/passo-06.jpg" width="640" alt="evidência: Então a caixa &quot;#auto&quot; está marcada"></details></li>
</ul>
</details>
<details><summary>✅ Havendo versão mais nova aparece o botão Atualizar <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/versao.html?versaoRemota=9.9.9&quot;</li>
<li>E toco em &quot;Verificar versão&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Nova versão disponível: 9.9.9&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Havendo_vers%C3%A3o_mais_nova_aparece_o_bot%C3%A3o_Atualizar/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Nova versão disponível: 9.9.9&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Atualizar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Havendo_vers%C3%A3o_mais_nova_aparece_o_bot%C3%A3o_Atualizar/passo-05.jpg" width="640" alt="evidência: E vejo o botão &quot;Atualizar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Minhas informações do administrador não tem vencimento <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li>Quando abro a página &quot;/minhas-informacoes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Sem vencimento&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_do_administrador_n%C3%A3o_tem_vencimento/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Sem vencimento&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Administrador&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_do_administrador_n%C3%A3o_tem_vencimento/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Administrador&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Minhas informações do pagante de 4 telas mostra o próximo plano <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como pagante de 4 telas com o perfil &quot;Pagante&quot;</li>
<li>Quando abro a página &quot;/minhas-informacoes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Trimestral&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_do_pagante_de_4_telas_mostra_o_pr%C3%B3ximo_plano/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Trimestral&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Próximos planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_do_pagante_de_4_telas_mostra_o_pr%C3%B3ximo_plano/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Próximos planos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Minhas informações mostra ativação, expiração e plano do cliente <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/minhas-informacoes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Mensal&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_cliente/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Mensal&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Data de ativação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_cliente/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Data de ativação&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Data de expiração&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_cliente/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Data de expiração&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Sem vencimento&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_cliente/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Sem vencimento&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perfil leva à tela Configurações com os cinco botões <sub>· 1,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no meu perfil</li>
<li>E toco em &quot;Configurações&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;configuracoes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_cinco_bot%C3%B5es/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;configuracoes.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Linguagem do sistema&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_cinco_bot%C3%B5es/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Linguagem do sistema&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Mensagens&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_cinco_bot%C3%B5es/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Mensagens&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Versão do sistema&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_cinco_bot%C3%B5es/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Versão do sistema&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Minhas informações&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_cinco_bot%C3%B5es/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Minhas informações&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_cinco_bot%C3%B5es/passo-09.jpg" width="640" alt="evidência: E vejo o texto &quot;Planos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Versão do sistema mostra a versão e confirma que está atualizada <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/versao.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;VERSÃO INSTALADA&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_mostra_a_vers%C3%A3o_e_confirma_que_est%C3%A1_atualizada/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;VERSÃO INSTALADA&quot;"></details></li>
<li>Quando toco em &quot;Verificar versão&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;versão mais recente&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_mostra_a_vers%C3%A3o_e_confirma_que_est%C3%A1_atualizada/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;versão mais recente&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Nova versão disponível&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_mostra_a_vers%C3%A3o_e_confirma_que_est%C3%A1_atualizada/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Nova versão disponível&quot;"></details></li>
</ul>
</details>

### ✅ Login de verdade pelo Firebase e criar usuário pela função do servidor — 4/4

<details><summary>✅ Administrador cria usuário chamando a função do servidor com o seu token <sub>· 1,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;010101&quot; e a senha &quot;123456&quot;</li>
<li>E estou na página &quot;perfis.html&quot;</li>
<li>E abro a página &quot;/criar-usuario.html&quot;</li>
<li>E escolho &quot;Criar usuário automaticamente&quot;</li>
<li>E escolho &quot;Mensal&quot;</li>
<li>E escolho &quot;2 Telas&quot;</li>
<li>E toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então o usuário criado tem 6 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Administrador_cria_usu%C3%A1rio_chamando_a_fun%C3%A7%C3%A3o_do_servidor_com_o_seu_toke/passo-09.jpg" width="640" alt="evidência: Então o usuário criado tem 6 números"></details></li>
<li><details><summary>📷 <b>E a senha criada tem 6 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Administrador_cria_usu%C3%A1rio_chamando_a_fun%C3%A7%C3%A3o_do_servidor_com_o_seu_toke/passo-10.jpg" width="640" alt="evidência: E a senha criada tem 6 números"></details></li>
<li><details><summary>📷 <b>E a função do servidor recebeu o token do administrador</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Administrador_cria_usu%C3%A1rio_chamando_a_fun%C3%A7%C3%A3o_do_servidor_com_o_seu_toke/passo-11.jpg" width="640" alt="evidência: E a função do servidor recebeu o token do administrador"></details></li>
</ul>
</details>
<details><summary>✅ Entrar pelo Firebase leva à escolha de perfil <sub>· 1,1s (▼ -0,6s (-34%)) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;111111&quot; e a senha &quot;222222&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Entrar_pelo_Firebase_leva_%C3%A0_escolha_de_perfil/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No login de verdade a tela não mostra as contas de exemplo <sub>· 0,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Modo de teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_login_de_verdade_a_tela_n%C3%A3o_mostra_as_contas_de_exemplo/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Modo de teste&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha errada no Firebase mostra a mensagem única <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;111111&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Senha_errada_no_Firebase_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Senha_errada_no_Firebase_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

### ✅ TV ao Vivo com prévia do canal em foco e &quot;Canais vistos recentemente&quot; — 5/5

<details><summary>✅ Apertar OK com a prévia tocando abre o canal em tela cheia <sub>· 4,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então a prévia está tocando &quot;Canal 1 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Apertar_OK_com_a_pr%C3%A9via_tocando_abre_o_canal_em_tela_cheia/passo-04.jpg" width="640" alt="evidência: Então a prévia está tocando &quot;Canal 1 HD&quot; sem som"></details></li>
<li>Quando pressiono a seta &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Apertar_OK_com_a_pr%C3%A9via_tocando_abre_o_canal_em_tela_cheia/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Apertar_OK_com_a_pr%C3%A9via_tocando_abre_o_canal_em_tela_cheia/passo-07.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Canais vistos recentemente mostra os 3 últimos, do mais recente para o mais antigo <sub>· 6,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E assisti aos canais &quot;Canal 1 HD&quot;, &quot;Canal 3 HD&quot; e &quot;Canal 4 HD&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria &quot;Canais vistos recentemente&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Canais vistos recentemente (3)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Canais_vistos_recentemente_mostra_os_3_%C3%BAltimos__do_mais_recente_para_o_/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Canais vistos recentemente (3)&quot;"></details></li>
<li><details><summary>📷 <b>E os canais aparecem nesta ordem: &quot;Canal 4 HD&quot;, &quot;Canal 3 HD&quot; e &quot;Canal 1 HD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Canais_vistos_recentemente_mostra_os_3_%C3%BAltimos__do_mais_recente_para_o_/passo-06.jpg" width="640" alt="evidência: E os canais aparecem nesta ordem: &quot;Canal 4 HD&quot;, &quot;Canal 3 HD&quot; e &quot;Canal 1 HD&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Canal fora do ar avisa dentro da prévia <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco por &quot;Fora do Ar&quot;</li>
<li>E paro o foco no canal &quot;Canal Fora do Ar&quot;</li>
<li><details><summary>📷 <b>Então a prévia avisa &quot;fora do ar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Canal_fora_do_ar_avisa_dentro_da_pr%C3%A9via/passo-05.jpg" width="640" alt="evidência: Então a prévia avisa &quot;fora do ar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular a prévia se encaixa sem barra de rolagem lateral <sub>· 4,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então a prévia está tocando &quot;Canal 1 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_se_encaixa_sem_barra_de_rolagem_lateral/passo-05.jpg" width="640" alt="evidência: Então a prévia está tocando &quot;Canal 1 HD&quot; sem som"></details></li>
<li><details><summary>📷 <b>E a grade mostra 2 colunas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_se_encaixa_sem_barra_de_rolagem_lateral/passo-06.jpg" width="640" alt="evidência: E a grade mostra 2 colunas"></details></li>
<li><details><summary>📷 <b>E percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_se_encaixa_sem_barra_de_rolagem_lateral/passo-07-01.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_se_encaixa_sem_barra_de_rolagem_lateral/passo-07.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Parar o foco num canal toca a prévia sem som <sub>· 3,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então a prévia está tocando &quot;Canal 1 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Parar_o_foco_num_canal_toca_a_pr%C3%A9via_sem_som/passo-04.jpg" width="640" alt="evidência: Então a prévia está tocando &quot;Canal 1 HD&quot; sem som"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Aperte OK para assistir&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Parar_o_foco_num_canal_toca_a_pr%C3%A9via_sem_som/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Aperte OK para assistir&quot;"></details></li>
<li><details><summary>📷 <b>E a grade mostra 4 colunas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Parar_o_foco_num_canal_toca_a_pr%C3%A9via_sem_som/passo-06.jpg" width="640" alt="evidência: E a grade mostra 4 colunas"></details></li>
</ul>
</details>

### ✅ No player da série, botão Próximo episódio e contagem automática no fim — 6/6

<details><summary>✅ Cancelar a contagem deixa o episódio terminar sem pular <sub>· 9,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 1 da temporada 1</li>
<li>Quando pulo o vídeo para faltar 6 segundos</li>
<li>E toco em &quot;Cancelar&quot;</li>
<li><details><summary>📷 <b>Então não há contagem do próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cancelar_a_contagem_deixa_o_epis%C3%B3dio_terminar_sem_pular/passo-06.jpg" width="640" alt="evidência: Então não há contagem do próximo episódio"></details></li>
<li>Quando o vídeo termina</li>
<li><details><summary>📷 <b>Então o player mostra &quot;T1 E1&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cancelar_a_contagem_deixa_o_epis%C3%B3dio_terminar_sem_pular/passo-08.jpg" width="640" alt="evidência: Então o player mostra &quot;T1 E1&quot;"></details></li>
<li><details><summary>📷 <b>E não há contagem do próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Cancelar_a_contagem_deixa_o_epis%C3%B3dio_terminar_sem_pular/passo-09.jpg" width="640" alt="evidência: E não há contagem do próximo episódio"></details></li>
</ul>
</details>
<details><summary>✅ Filme não tem botão Próximo episódio <sub>· 4,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Filme_n%C3%A3o_tem_bot%C3%A3o_Pr%C3%B3ximo_epis%C3%B3dio/passo-06.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li><details><summary>📷 <b>E não há botão Próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Filme_n%C3%A3o_tem_bot%C3%A3o_Pr%C3%B3ximo_epis%C3%B3dio/passo-07.jpg" width="640" alt="evidência: E não há botão Próximo episódio"></details></li>
</ul>
</details>
<details><summary>✅ No último episódio da série não há próximo nem contagem <sub>· 11,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 3 da temporada 2</li>
<li><details><summary>📷 <b>Então não há botão Próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_s%C3%A9rie_n%C3%A3o_h%C3%A1_pr%C3%B3ximo_nem_contagem/passo-04.jpg" width="640" alt="evidência: Então não há botão Próximo episódio"></details></li>
<li>Quando pulo o vídeo para faltar 6 segundos</li>
<li>E o vídeo termina</li>
<li><details><summary>📷 <b>Então o player mostra &quot;T2 E3&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_s%C3%A9rie_n%C3%A3o_h%C3%A1_pr%C3%B3ximo_nem_contagem/passo-07.jpg" width="640" alt="evidência: Então o player mostra &quot;T2 E3&quot;"></details></li>
<li><details><summary>📷 <b>E não há contagem do próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_s%C3%A9rie_n%C3%A3o_h%C3%A1_pr%C3%B3ximo_nem_contagem/passo-08.jpg" width="640" alt="evidência: E não há contagem do próximo episódio"></details></li>
</ul>
</details>
<details><summary>✅ No último episódio da temporada, Próximo episódio passa para a temporada seguinte <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 6 da temporada 1</li>
<li>Quando toco em Próximo episódio</li>
<li><details><summary>📷 <b>Então o player mostra &quot;T2 E1&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_temporada__Pr%C3%B3ximo_epis%C3%B3dio_passa_para_a_temporad/passo-05.jpg" width="640" alt="evidência: Então o player mostra &quot;T2 E1&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perto do fim aparece a contagem e o próximo começa sozinho <sub>· 7,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 1 da temporada 1</li>
<li>Quando pulo o vídeo para faltar 6 segundos</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Próximo episódio em&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perto_do_fim_aparece_a_contagem_e_o_pr%C3%B3ximo_come%C3%A7a_sozinho/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Próximo episódio em&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Cancelar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perto_do_fim_aparece_a_contagem_e_o_pr%C3%B3ximo_come%C3%A7a_sozinho/passo-06.jpg" width="640" alt="evidência: E vejo o botão &quot;Cancelar&quot;"></details></li>
<li><details><summary>📷 <b>E o player mostra &quot;T1 E2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Perto_do_fim_aparece_a_contagem_e_o_pr%C3%B3ximo_come%C3%A7a_sozinho/passo-07.jpg" width="640" alt="evidência: E o player mostra &quot;T1 E2&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Próximo episódio começa o episódio seguinte <sub>· 2,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 1 da temporada 1</li>
<li>Quando toco em Próximo episódio</li>
<li><details><summary>📷 <b>Então o player mostra &quot;T1 E2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Pr%C3%B3ximo_epis%C3%B3dio_come%C3%A7a_o_epis%C3%B3dio_seguinte/passo-05.jpg" width="640" alt="evidência: Então o player mostra &quot;T1 E2&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Pr%C3%B3ximo_epis%C3%B3dio_come%C3%A7a_o_epis%C3%B3dio_seguinte/passo-06.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>

### ✅ Na barra do player, atalho Episódios — 5/5

<details><summary>✅ Episódios mostra a lista da temporada com o episódio atual destacado <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li>Quando toco em Episódios na barra do player</li>
<li><details><summary>📷 <b>Então vejo 6 episódios no painel</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Epis%C3%B3dios_mostra_a_lista_da_temporada_com_o_epis%C3%B3dio_atual_destacado/passo-05.jpg" width="640" alt="evidência: Então vejo 6 episódios no painel"></details></li>
<li><details><summary>📷 <b>E o episódio destacado é &quot;E2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Epis%C3%B3dios_mostra_a_lista_da_temporada_com_o_epis%C3%B3dio_atual_destacado/passo-06.jpg" width="640" alt="evidência: E o episódio destacado é &quot;E2&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Escolher outro episódio no painel começa sem voltar para o detalhe <sub>· 2,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li>Quando toco em Episódios na barra do player</li>
<li>E escolho o episódio &quot;E4&quot; no painel</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Escolher_outro_epis%C3%B3dio_no_painel_come%C3%A7a_sem_voltar_para_o_detalhe/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o player mostra &quot;T1 E4&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Escolher_outro_epis%C3%B3dio_no_painel_come%C3%A7a_sem_voltar_para_o_detalhe/passo-07.jpg" width="640" alt="evidência: E o player mostra &quot;T1 E4&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Escolher_outro_epis%C3%B3dio_no_painel_come%C3%A7a_sem_voltar_para_o_detalhe/passo-08.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ No celular a barra do player e a lista de episódios cabem na tela <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li>Quando toco em Episódios na barra do player</li>
<li><details><summary>📷 <b>Então vejo 6 episódios no painel</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_a_barra_do_player_e_a_lista_de_epis%C3%B3dios_cabem_na_tela/passo-06.jpg" width="640" alt="evidência: Então vejo 6 episódios no painel"></details></li>
<li><details><summary>📷 <b>E percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_a_barra_do_player_e_a_lista_de_epis%C3%B3dios_cabem_na_tela/passo-07-01.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_a_barra_do_player_e_a_lista_de_epis%C3%B3dios_cabem_na_tela/passo-07.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Recarregar um canal ao vivo reabre o canal <sub>· 3,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco por &quot;Canal 1 HD&quot;</li>
<li>E abro o primeiro título</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o vídeo está em 0 segundos</li>
<li>E toco em Recarregar na barra do player</li>
<li><details><summary>📷 <b>Então o vídeo recarrega e volta a tocar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Recarregar_um_canal_ao_vivo_reabre_o_canal/passo-08.jpg" width="640" alt="evidência: Então o vídeo recarrega e volta a tocar"></details></li>
</ul>
</details>
<details><summary>✅ Recarregar volta o vídeo do mesmo ponto <sub>· 3,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o vídeo está em 15 segundos</li>
<li>E toco em Recarregar na barra do player</li>
<li><details><summary>📷 <b>Então o vídeo recarrega e volta a tocar de 15 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Recarregar_volta_o_v%C3%ADdeo_do_mesmo_ponto/passo-09.jpg" width="640" alt="evidência: Então o vídeo recarrega e volta a tocar de 15 segundos"></details></li>
</ul>
</details>

### ✅ Botão Assistir trailer no detalhe — 3/3

<details><summary>✅ Título com trailer mostra o botão e o trailer abre em tela cheia <sub>· 1,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Assistir trailer&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__T%C3%ADtulo_com_trailer_mostra_o_bot%C3%A3o_e_o_trailer_abre_em_tela_cheia/passo-05.jpg" width="640" alt="evidência: Então vejo o botão &quot;Assistir trailer&quot;"></details></li>
<li>Quando toco em &quot;Assistir trailer&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;trailer.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__T%C3%ADtulo_com_trailer_mostra_o_bot%C3%A3o_e_o_trailer_abre_em_tela_cheia/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;trailer.html&quot;"></details></li>
<li><details><summary>📷 <b>E o trailer do YouTube &quot;aqz-KE-bpKQ&quot; está em tela cheia</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__T%C3%ADtulo_com_trailer_mostra_o_bot%C3%A3o_e_o_trailer_abre_em_tela_cheia/passo-08.jpg" width="640" alt="evidência: E o trailer do YouTube &quot;aqz-KE-bpKQ&quot; está em tela cheia"></details></li>
</ul>
</details>
<details><summary>✅ Título sem trailer não mostra o botão <sub>· 5,4s (▲ +1,4s (+35%)) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Formato Estranho&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Sinopse do filme vinda do provedor&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__T%C3%ADtulo_sem_trailer_n%C3%A3o_mostra_o_bot%C3%A3o/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Sinopse do filme vinda do provedor&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o botão &quot;Assistir trailer&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__T%C3%ADtulo_sem_trailer_n%C3%A3o_mostra_o_bot%C3%A3o/passo-06.jpg" width="640" alt="evidência: E não vejo o botão &quot;Assistir trailer&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Voltar do trailer retorna ao detalhe <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir trailer&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;trailer.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_trailer_retorna_ao_detalhe/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;trailer.html&quot;"></details></li>
<li>Quando pressiono a seta &quot;Escape&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;detalhe.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_trailer_retorna_ao_detalhe/passo-08.jpg" width="640" alt="evidência: Então estou na página &quot;detalhe.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Assistir trailer&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Voltar_do_trailer_retorna_ao_detalhe/passo-09.jpg" width="640" alt="evidência: E vejo o botão &quot;Assistir trailer&quot;"></details></li>
</ul>
</details>

### ✅ Teclado na tela para buscar com o controle remoto — 5/5

<details><summary>✅ Apagar tira a última letra e Limpar esvazia o campo <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li>E digito no teclado da tela as teclas c, a, s, a</li>
<li>E toco na tecla &quot;Apagar&quot;</li>
<li><details><summary>📷 <b>Então o campo de busca mostra &quot;cas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Apagar_tira_a_%C3%BAltima_letra_e_Limpar_esvazia_o_campo/passo-06.jpg" width="640" alt="evidência: Então o campo de busca mostra &quot;cas&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Apagar_tira_a_%C3%BAltima_letra_e_Limpar_esvazia_o_campo/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Casamento por Engano&quot;"></details></li>
<li>Quando toco na tecla &quot;Limpar&quot;</li>
<li><details><summary>📷 <b>Então o campo de busca está vazio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Apagar_tira_a_%C3%BAltima_letra_e_Limpar_esvazia_o_campo/passo-09.jpg" width="640" alt="evidência: Então o campo de busca está vazio"></details></li>
</ul>
</details>
<details><summary>✅ Digitar &quot;ação&quot; com acento e cedilha <sub>· 1,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li>E digito no teclado da tela as teclas a, ç, Acentos, ã, Letras, o</li>
<li><details><summary>📷 <b>Então o campo de busca mostra &quot;ação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Digitar__a%C3%A7%C3%A3o__com_acento_e_cedilha/passo-05.jpg" width="640" alt="evidência: Então o campo de busca mostra &quot;ação&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esc fecha o teclado e o texto fica <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li>E digito no teclado da tela as teclas c, a, s</li>
<li>E pressiono a seta &quot;Escape&quot;</li>
<li><details><summary>📷 <b>Então o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Esc_fecha_o_teclado_e_o_texto_fica/passo-06.jpg" width="640" alt="evidência: Então o teclado na tela está fechado"></details></li>
<li><details><summary>📷 <b>E o campo de busca mostra &quot;cas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Esc_fecha_o_teclado_e_o_texto_fica/passo-07.jpg" width="640" alt="evidência: E o campo de busca mostra &quot;cas&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Esc_fecha_o_teclado_e_o_texto_fica/passo-08.jpg" width="640" alt="evidência: E estou na página &quot;filmes.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV o foco na busca abre o teclado e as setas andam pelas teclas <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li><details><summary>📷 <b>Então o teclado na tela está aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Na_TV_o_foco_na_busca_abre_o_teclado_e_as_setas_andam_pelas_teclas/passo-04.jpg" width="640" alt="evidência: Então o teclado na tela está aberto"></details></li>
<li>Quando pressiono a seta &quot;ArrowDown&quot;</li>
<li><details><summary>📷 <b>Então a tecla em foco é &quot;a&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Na_TV_o_foco_na_busca_abre_o_teclado_e_as_setas_andam_pelas_teclas/passo-06.jpg" width="640" alt="evidência: Então a tecla em foco é &quot;a&quot;"></details></li>
<li>Quando pressiono a seta &quot;ArrowRight&quot;</li>
<li><details><summary>📷 <b>Então a tecla em foco é &quot;b&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Na_TV_o_foco_na_busca_abre_o_teclado_e_as_setas_andam_pelas_teclas/passo-08.jpg" width="640" alt="evidência: Então a tecla em foco é &quot;b&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular o campo usa o teclado do próprio aparelho <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E toco no campo de busca</li>
<li><details><summary>📷 <b>Então o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__No_celular_o_campo_usa_o_teclado_do_pr%C3%B3prio_aparelho/passo-05.jpg" width="640" alt="evidência: Então o teclado na tela está fechado"></details></li>
</ul>
</details>

### ✅ O site publicado está no ar e protegido — 4/4

<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 0,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/47888522689/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`b585645`](https://github.com/CaduCondo/cineHomeTV/commit/b5856456c4f9d3301d5f42d7d47f5f8df441c635) Relatório completo em lista: título -> passos BDD -> foto do passo de conferência; histórico em commit único (não cresce para sempre)
- [`2cdc7c6`](https://github.com/CaduCondo/cineHomeTV/commit/2cdc7c6c3a360f986bf2882768fca5195b604f55) Evidência no passo de validação: foto logo depois de cada Então/E, com o item conferido em destaque e a prova escrita na foto (lição do Cad…
