# ✅ Projeto CineHomeTV - DEV - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

02/01/2027 03:40 (Brasília) · commit [`87920c3`](https://github.com/CaduCondo/cineHomeTV/commit/87920c3b46f33391a7a5f2222c7731c433ffb778) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/53256725093)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 467 | 467 | 0 | 0 | 100,0% | 46min 19s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| 1ª rodada - Smoke | 14/14 passaram | 31,7s |
| 2ª rodada - Sanity (telas mexidas) | 86/86 passaram | 5min 04s |
| 3ª rodada - Sistema completo | 367/367 passaram | 16min 11s |
| Produção (pós-publicação) | só roda depois que a main é publicada na Vercel | — |

## Tempo de cada etapa (hoje × média das rodadas guardadas)
| Etapa | Hoje | Média | Diferença |
|---|---|---|---|
| Testes de lógica (unit) | 11,0s | 13,0s | ▼ -2,0s (-15%) |
| Regras de segurança do banco (emulador) | 54,0s | 55,2s | ▼ -1,2s (-2%) |
| Desempenho, carga e estresse (servidor local) | 38,0s | 31,2s | ▲ +6,8s (+22%) |
| Smoke + Sanity (primeiro portão, até 5 min) | 6min 35s | 6min 44s | ▼ -8,8s (-2%) |
| Regressão (BDD, todo o resto) | 17min 03s | 17min 52s | ▼ -49,2s (-5%) |

## Desempenho: Atenção
4 pedindo atenção.

| Medida | Agora | Limite | Antes (mediana) | Situação |
|---|---|---|---|---|
| 🟢 Abrir Entrar | 30 ms | 400 ms | 24 ms | dentro do esperado |
| 🟢 Peso de Entrar | 209 kb | 400 kb | 206 kb | dentro do esperado |
| 🟢 Abrir Home | 27 ms | 400 ms | 21 ms | dentro do esperado |
| 🟢 Peso de Home | 215 kb | 400 kb | 213 kb | dentro do esperado |
| 🟢 Abrir Filmes | 27 ms | 400 ms | 20 ms | dentro do esperado |
| 🟢 Peso de Filmes | 229 kb | 400 kb | 227 kb | dentro do esperado |
| 🟢 Abrir TV ao Vivo | 30 ms | 400 ms | 21 ms | dentro do esperado |
| 🟠 Peso de TV ao Vivo | 345 kb | 400 kb | 342 kb | Já usa 86% do limite. |
| 🟢 Abrir Filme/Série | 31 ms | 400 ms | 24 ms | dentro do esperado |
| 🟠 Peso de Filme/Série | 379 kb | 400 kb | 376 kb | Já usa 95% do limite. |
| 🟢 Abrir Player | 34 ms | 400 ms | 24 ms | dentro do esperado |
| 🟠 Peso de Player | 379 kb | 400 kb | 377 kb | Já usa 95% do limite. |
| 🟢 Erros com 1 usuário | 0 erros | 0 erros | — | dentro do esperado |
| 🟢 10 usuários ao mesmo tempo | 240 ms | 2500 ms | 162 ms | dentro do esperado |
| 🟢 Erros com 10 usuários | 0 erros | 0 erros | — | dentro do esperado |
| 🟠 25 usuários ao mesmo tempo | 564 ms | 2500 ms | 362 ms | Ficou 56% pior que nas rodadas anteriores (362 ms). |
| 🟢 Erros com 25 usuários | 0 erros | 0 erros | — | dentro do esperado |
| 🟢 100 usuários ao mesmo tempo | 2951 ms | 10000 ms | 2336 ms | dentro do esperado |
| 🟢 Erros com 100 usuários | 0 erros | 0 erros | — | dentro do esperado |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O administrador importa a lista do provedor — 14/14

<details><summary>✅ Cliente com plano abre a importação para cadastrar a PRÓPRIA lista (decisão de 02/jan/2027) <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/lista.html?trocar=1&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;lista.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_com_plano_abre_a_importa%C3%A7%C3%A3o_para_cadastrar_a_PR%C3%93PRIA_lista__dec/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;lista.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente sem plano não consegue abrir a importação de lista <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511933333333&quot; e a senha &quot;Teste@444&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_sem_plano_n%C3%A3o_consegue_abrir_a_importa%C3%A7%C3%A3o_de_lista/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li>Quando abro a página &quot;/lista.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_sem_plano_n%C3%A3o_consegue_abrir_a_importa%C3%A7%C3%A3o_de_lista/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Colar a mensagem do provedor preenche tudo sozinho <sub>· 2,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando colo a mensagem que o provedor mandou com usuário &quot;test&quot; e senha &quot;123&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Encontrei: usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colar_a_mensagem_do_provedor_preenche_tudo_sozinho/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Encontrei: usuário&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;vence em 31/12/2099&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colar_a_mensagem_do_provedor_preenche_tudo_sozinho/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;vence em 31/12/2099&quot;"></details></li>
<li><details><summary>📷 <b>E toco em &quot;Importar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colar_a_mensagem_do_provedor_preenche_tudo_sozinho/passo-05.jpg" width="640" alt="evidência: E toco em &quot;Importar&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colar_a_mensagem_do_provedor_preenche_tudo_sozinho/passo-06.jpg" width="640" alt="evidência: E estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Falha do provedor numa parte do catálogo aparece como aviso <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando preencho servidor, usuário &quot;serie-quebra&quot; e senha &quot;123&quot;</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Não consegui baixar as séries&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Falha_do_provedor_numa_parte_do_cat%C3%A1logo_aparece_como_aviso/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Não consegui baixar as séries&quot;"></details></li>
<li>✔️ <b>E toco em &quot;Continuar&quot;</b></li>
<li><details><summary>📷 <b>E estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Falha_do_provedor_numa_parte_do_cat%C3%A1logo_aparece_como_aviso/passo-06.jpg" width="640" alt="evidência: E estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Importar a demonstração leva à criação do perfil <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando toco em &quot;Usar demonstração&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Importar_a_demonstra%C3%A7%C3%A3o_leva_%C3%A0_cria%C3%A7%C3%A3o_do_perfil/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Novo perfil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Importar_a_demonstra%C3%A7%C3%A3o_leva_%C3%A0_cria%C3%A7%C3%A3o_do_perfil/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Novo perfil&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Importar a lista por link M3U <sub>· 1,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando escolho a aba &quot;Link M3U&quot;</li>
<li>E colo o link da lista M3U</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Importar_a_lista_por_link_M3U/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Importar com usuário e senha do provedor leva à criação do perfil <sub>· 1,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando preencho servidor, usuário &quot;test&quot; e senha &quot;123&quot;</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Importar_com_usu%C3%A1rio_e_senha_do_provedor_leva_%C3%A0_cria%C3%A7%C3%A3o_do_perfil/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Lista perto de vencer avisa o administrador na Home <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista &quot;vence-logo&quot; e o perfil &quot;Admin&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;A lista do provedor vence em&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Lista_perto_de_vencer_avisa_o_administrador_na_Home/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;A lista do provedor vence em&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Atualizar lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Lista_perto_de_vencer_avisa_o_administrador_na_Home/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Atualizar lista&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Mensagem sem dados não importa <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando preencho a mensagem com &quot;oi, tudo bem?&quot;</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Não achei usuário, senha e servidor&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mensagem_sem_dados_n%C3%A3o_importa/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Não achei usuário, senha e servidor&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Quem ainda não entrou cai na tela de entrar <sub>· 0,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que abri o app</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quem_ainda_n%C3%A3o_entrou_cai_na_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quem_ainda_n%C3%A3o_entrou_cai_na_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha errada do provedor mostra a mensagem e não importa <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando preencho servidor, usuário &quot;test&quot; e senha &quot;errada&quot;</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_do_provedor_mostra_a_mensagem_e_n%C3%A3o_importa/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;lista.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_do_provedor_mostra_a_mensagem_e_n%C3%A3o_importa/passo-05.jpg" width="640" alt="evidência: E estou na página &quot;lista.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Servidor principal fora do ar usa o link alternativo <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando escolho a aba &quot;Link M3U&quot;</li>
<li>E colo o link de um servidor fora do ar e depois o link alternativo do provedor</li>
<li>E toco em &quot;Importar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Servidor_principal_fora_do_ar_usa_o_link_alternativo/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Testar a conexão com a senha errada avisa <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando colo a mensagem que o provedor mandou com usuário &quot;test&quot; e senha &quot;errada&quot;</li>
<li>E toco em &quot;Testar conexão&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Testar_a_conex%C3%A3o_com_a_senha_errada_avisa/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Testar a conexão confere os dados sem importar <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de importar a lista</li>
<li>Quando colo a mensagem que o provedor mandou com usuário &quot;test&quot; e senha &quot;123&quot;</li>
<li>E toco em &quot;Testar conexão&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Conexão OK&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Testar_a_conex%C3%A3o_confere_os_dados_sem_importar/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Conexão OK&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;situação: Ativa&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Testar_a_conex%C3%A3o_confere_os_dados_sem_importar/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;situação: Ativa&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;lista.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Testar_a_conex%C3%A3o_confere_os_dados_sem_importar/passo-06.jpg" width="640" alt="evidência: E estou na página &quot;lista.html&quot;"></details></li>
</ul>
</details>

### ✅ Perfis e a tela inicial — 9/9

<details><summary>✅ A fotinho escolhida aparece no perfil (#248) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li>E toco no lápis do perfil &quot;CaDu&quot;</li>
<li>E troco a fotinho para &quot;Robô&quot; e a cor para &quot;roxo&quot;</li>
<li>E toco exatamente em &quot;Salvar&quot;</li>
<li><details><summary>📷 <b>Então vejo o perfil &quot;CaDu&quot; com a fotinho &quot;🤖&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_fotinho_escolhida_aparece_no_perfil___248_/passo-06.jpg" width="640" alt="evidência: Então vejo o perfil &quot;CaDu&quot; com a fotinho &quot;🤖&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o perfil &quot;CaDu&quot; com a cor &quot;roxo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_fotinho_escolhida_aparece_no_perfil___248_/passo-07.jpg" width="640" alt="evidência: E vejo o perfil &quot;CaDu&quot; com a cor &quot;roxo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Criar o primeiro perfil abre a home com saudação <sub>· 2,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;TV ao Vivo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_o_primeiro_perfil_abre_a_home_com_sauda%C3%A7%C3%A3o/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;TV ao Vivo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_o_primeiro_perfil_abre_a_home_com_sauda%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_o_primeiro_perfil_abre_a_home_com_sauda%C3%A7%C3%A3o/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Criar perfil oferece 10 cores e bastante fotinhos (#247 #249) <sub>· 2,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html?novo=1&quot;</li>
<li><details><summary>📷 <b>Então vejo 10 cores para escolher</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_perfil_oferece_10_cores_e_bastante_fotinhos___247__249_/passo-03.jpg" width="640" alt="evidência: Então vejo 10 cores para escolher"></details></li>
<li><details><summary>📷 <b>E vejo pelo menos 40 fotinhos para escolher</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_perfil_oferece_10_cores_e_bastante_fotinhos___247__249_/passo-04.jpg" width="640" alt="evidência: E vejo pelo menos 40 fotinhos para escolher"></details></li>
</ul>
</details>
<details><summary>✅ Editar um perfil para o nome de outro também é recusado <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li>E toco no botão Novo perfil</li>
<li>E preencho o nome do perfil com &quot;Ana&quot;</li>
<li>E toco exatamente em &quot;Salvar&quot;</li>
<li>E abro a página &quot;/perfis.html&quot;</li>
<li>E toco no lápis do perfil &quot;Ana&quot;</li>
<li>E preencho o nome do perfil com &quot;CaDu&quot;</li>
<li>E toco exatamente em &quot;Salvar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Já existe um perfil com esse nome&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Editar_um_perfil_para_o_nome_de_outro_tamb%C3%A9m_%C3%A9_recusado/passo-10.jpg" width="640" alt="evidência: Então vejo o texto &quot;Já existe um perfil com esse nome&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular os perfis também ficam centralizados e sem rolagem lateral <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li><details><summary>📷 <b>Então os perfis estão centralizados na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_os_perfis_tamb%C3%A9m_ficam_centralizados_e_sem_rolagem_lateral/passo-04.jpg" width="640" alt="evidência: Então os perfis estão centralizados na tela"></details></li>
<li><details><summary>📷 <b>E nenhum bloco tem barra de rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_os_perfis_tamb%C3%A9m_ficam_centralizados_e_sem_rolagem_lateral/passo-05.jpg" width="640" alt="evidência: E nenhum bloco tem barra de rolagem lateral"></details></li>
</ul>
</details>
<details><summary>✅ Não deixa dois perfis com o mesmo nome <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li>E toco no botão Novo perfil</li>
<li>E preencho o nome do perfil com &quot;cadu&quot;</li>
<li>E toco exatamente em &quot;Salvar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Já existe um perfil com esse nome&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__N%C3%A3o_deixa_dois_perfis_com_o_mesmo_nome/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Já existe um perfil com esse nome&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__N%C3%A3o_deixa_dois_perfis_com_o_mesmo_nome/passo-07.jpg" width="640" alt="evidência: E estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O lápis abaixo do perfil abre a edição de nome, cor e fotinho <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li>E toco no lápis do perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Editar perfil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_l%C3%A1pis_abaixo_do_perfil_abre_a_edi%C3%A7%C3%A3o_de_nome__cor_e_fotinho/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Editar perfil&quot;"></details></li>
<li><details><summary>📷 <b>E o campo do nome mostra &quot;CaDu&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_l%C3%A1pis_abaixo_do_perfil_abre_a_edi%C3%A7%C3%A3o_de_nome__cor_e_fotinho/passo-05.jpg" width="640" alt="evidência: E o campo do nome mostra &quot;CaDu&quot;"></details></li>
<li><details><summary>📷 <b>E vejo a escolha de cor</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_l%C3%A1pis_abaixo_do_perfil_abre_a_edi%C3%A7%C3%A3o_de_nome__cor_e_fotinho/passo-06.jpg" width="640" alt="evidência: E vejo a escolha de cor"></details></li>
<li>Quando troco o nome para &quot;Cadu Pai&quot; e a cor para &quot;accent&quot;</li>
<li>E toco exatamente em &quot;Salvar&quot;</li>
<li><details><summary>📷 <b>Então vejo o perfil &quot;Cadu Pai&quot; com a cor &quot;accent&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_l%C3%A1pis_abaixo_do_perfil_abre_a_edi%C3%A7%C3%A3o_de_nome__cor_e_fotinho/passo-09.jpg" width="640" alt="evidência: Então vejo o perfil &quot;Cadu Pai&quot; com a cor &quot;accent&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sem escolher perfil a home volta para a escolha de perfil <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li>E abro a página &quot;/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_escolher_perfil_a_home_volta_para_a_escolha_de_perfil/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tela de perfis centralizada, com Novo perfil à direita dos perfis <sub>· 2,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfis.html&quot;</li>
<li><details><summary>📷 <b>Então os perfis estão centralizados na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tela_de_perfis_centralizada__com_Novo_perfil_%C3%A0_direita_dos_perfis/passo-03.jpg" width="640" alt="evidência: Então os perfis estão centralizados na tela"></details></li>
<li><details><summary>📷 <b>E o botão &quot;Novo perfil&quot; fica à direita dos perfis</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tela_de_perfis_centralizada__com_Novo_perfil_%C3%A0_direita_dos_perfis/passo-04.jpg" width="640" alt="evidência: E o botão &quot;Novo perfil&quot; fica à direita dos perfis"></details></li>
</ul>
</details>

### ✅ Filmes, séries, busca e Minha lista — 7/7

<details><summary>✅ A busca encontra o título pelo nome <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo 1 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_encontra_o_t%C3%ADtulo_pelo_nome/passo-04.jpg" width="640" alt="evidência: Então vejo 1 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ A série mostra temporadas e episódios <sub>· 3,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Temporada 1&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_mostra_temporadas_e_epis%C3%B3dios/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Temporada 1&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 6 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_mostra_temporadas_e_epis%C3%B3dios/passo-05.jpg" width="640" alt="evidência: E vejo 6 episódios"></details></li>
<li>Quando escolho a temporada &quot;Temporada 2&quot;</li>
<li><details><summary>📷 <b>Então vejo 3 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_mostra_temporadas_e_epis%C3%B3dios/passo-07.jpg" width="640" alt="evidência: Então vejo 3 episódios"></details></li>
</ul>
</details>
<details><summary>✅ Add Lista vira Remover da Lista e o filme aparece na Minha lista de Filmes <sub>· 3,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Add Lista&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Remover da Lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_o_filme_aparece_na_Minha_lista_de_Fil/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Remover da Lista&quot;"></details></li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Minha Lista de Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Título Único&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_o_filme_aparece_na_Minha_lista_de_Fil/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Título Único&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Minha Lista de Filmes (1)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_o_filme_aparece_na_Minha_lista_de_Fil/passo-10.jpg" width="640" alt="evidência: E vejo o texto &quot;Minha Lista de Filmes (1)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filmes lista os pôsteres e a categoria muda a lista <sub>· 2,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Todos · 299 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes_lista_os_p%C3%B4steres_e_a_categoria_muda_a_lista/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Todos · 299 títulos&quot;"></details></li>
<li>Quando escolho a categoria &quot;Gênero&quot;</li>
<li>E escolho a categoria &quot;Drama/Romance&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Drama/Romance ·&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes_lista_os_p%C3%B4steres_e_a_categoria_muda_a_lista/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Drama/Romance ·&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes_lista_os_p%C3%B4steres_e_a_categoria_muda_a_lista/passo-07.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O filme da Minha lista não aparece na Minha lista de Séries <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Add Lista&quot;</li>
<li>Quando abro a página &quot;/series.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Minha Lista de Séries (0)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_filme_da_Minha_lista_n%C3%A3o_aparece_na_Minha_lista_de_S%C3%A9ries/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Minha Lista de Séries (0)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Remover da Lista tira o filme da Minha lista <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Add Lista&quot;</li>
<li>E toco em &quot;Remover da Lista&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Add Lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Remover_da_Lista_tira_o_filme_da_Minha_lista/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Add Lista&quot;"></details></li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Minha Lista de Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Sua lista está vazia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Remover_da_Lista_tira_o_filme_da_Minha_lista/passo-10.jpg" width="640" alt="evidência: Então vejo o texto &quot;Sua lista está vazia&quot;"></details></li>
</ul>
</details>
<details><summary>✅ TV ao Vivo lista os canais <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Todos · 30 canais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_ao_Vivo_lista_os_canais/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Todos · 30 canais&quot;"></details></li>
</ul>
</details>

### ✅ A demonstração — 4/4

<details><summary>✅ A home da demonstração mostra continuar assistindo e jogos de exemplo <sub>· 2,1s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Continuar assistindo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;Continuar assistindo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Últimas séries adicionadas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Últimas séries adicionadas&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Jogos do dia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Jogos do dia&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Atlético Norte&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Atlético Norte&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_da_demonstra%C3%A7%C3%A3o_mostra_continuar_assistindo_e_jogos_de_exemplo/passo-07.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ A série da demonstração tem temporadas e episódios <sub>· 3,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Terra da Máfia&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Temporada 2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_da_demonstra%C3%A7%C3%A3o_tem_temporadas_e_epis%C3%B3dios/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Temporada 2&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 9 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_da_demonstra%C3%A7%C3%A3o_tem_temporadas_e_epis%C3%B3dios/passo-06.jpg" width="640" alt="evidência: E vejo 9 episódios"></details></li>
<li>Quando escolho a temporada &quot;Temporada 1&quot;</li>
<li><details><summary>📷 <b>Então vejo 10 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_da_demonstra%C3%A7%C3%A3o_tem_temporadas_e_epis%C3%B3dios/passo-08.jpg" width="640" alt="evidência: Então vejo 10 episódios"></details></li>
</ul>
</details>
<details><summary>✅ Filmes da demonstração têm várias categorias com vários títulos <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li>E escolho a categoria &quot;Ação&quot;</li>
<li><details><summary>📷 <b>Então vejo pelo menos 5 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes_da_demonstra%C3%A7%C3%A3o_t%C3%AAm_v%C3%A1rias_categorias_com_v%C3%A1rios_t%C3%ADtulos/passo-05.jpg" width="640" alt="evidência: Então vejo pelo menos 5 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ Título de exemplo sem vídeo avisa em vez de quebrar <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;A Casa do Lago Seco&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;só uma vitrine de demonstração&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__T%C3%ADtulo_de_exemplo_sem_v%C3%ADdeo_avisa_em_vez_de_quebrar/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;só uma vitrine de demonstração&quot;"></details></li>
</ul>
</details>

### ✅ Login do app — 28/28

<details><summary>✅ A raiz do site leva às telas que ficam na pasta app <sub>· 0,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;app/entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_raiz_do_site_leva_%C3%A0s_telas_que_ficam_na_pasta_app/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;app/entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A senha aceita letras maiúsculas, minúsculas, números e símbolos, até 10 caracteres <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E digito a senha &quot;Ab@1234567XYZ&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Senha&quot; mostra &quot;Ab@1234567&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_senha_aceita_letras_mai%C3%BAsculas__min%C3%BAsculas__n%C3%BAmeros_e_s%C3%ADmbolos__at%C3%A9_1/passo-04.jpg" width="640" alt="evidência: Então o campo &quot;Senha&quot; mostra &quot;Ab@1234567&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A tela de entrar tem o botão Entrar (#233) <sub>· 1,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Entrar&quot; na tela de entrar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_de_entrar_tem_o_bot%C3%A3o_Entrar___233_/passo-02.jpg" width="640" alt="evidência: Então vejo o botão &quot;Entrar&quot; na tela de entrar"></details></li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito a senha &quot;Teste@222&quot;</li>
<li>E toco em &quot;Entrar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_de_entrar_tem_o_bot%C3%A3o_Entrar___233_/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Ao completar os 13 números do usuário o cursor vai sozinho para a Senha <sub>· 2,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando toco no campo &quot;Usuário&quot; da tela de entrar</li>
<li>E digito o usuário &quot;5511911111111&quot;</li>
<li>E digito a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Usuário&quot; mostra &quot;5511911111111&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ao_completar_os_13_n%C3%BAmeros_do_usu%C3%A1rio_o_cursor_vai_sozinho_para_a_Senha/passo-05.jpg" width="640" alt="evidência: Então o campo &quot;Usuário&quot; mostra &quot;5511911111111&quot;"></details></li>
<li><details><summary>📷 <b>E o campo &quot;Senha&quot; mostra &quot;Teste@222&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ao_completar_os_13_n%C3%BAmeros_do_usu%C3%A1rio_o_cursor_vai_sozinho_para_a_Senha/passo-06.jpg" width="640" alt="evidência: E o campo &quot;Senha&quot; mostra &quot;Teste@222&quot;"></details></li>
<li><details><summary>📷 <b>E os números entram no campo &quot;Senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ao_completar_os_13_n%C3%BAmeros_do_usu%C3%A1rio_o_cursor_vai_sozinho_para_a_Senha/passo-07.jpg" width="640" alt="evidência: E os números entram no campo &quot;Senha&quot;"></details></li>
<li><details><summary>📷 <b>E continuo na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ao_completar_os_13_n%C3%BAmeros_do_usu%C3%A1rio_o_cursor_vai_sozinho_para_a_Senha/passo-08.jpg" width="640" alt="evidência: E continuo na página &quot;entrar.html&quot;"></details></li>
<li>Quando aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ao_completar_os_13_n%C3%BAmeros_do_usu%C3%A1rio_o_cursor_vai_sozinho_para_a_Senha/passo-10.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Ao entrar, campos e botão travam e o loading fica dentro do botão (#235) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando clico em Entrar na tela e confiro que nada se mexe</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ao_entrar__campos_e_bot%C3%A3o_travam_e_o_loading_fica_dentro_do_bot%C3%A3o___235/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cinco erros seguidos bloqueiam por alguns minutos <sub>· 3,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Zz@00000&quot;</li>
<li>E digito a senha &quot;Zz@00001&quot; e aperto Enter</li>
<li>E digito a senha &quot;Zz@00002&quot; e aperto Enter</li>
<li>E digito a senha &quot;Zz@00003&quot; e aperto Enter</li>
<li>E digito a senha &quot;Zz@00004&quot; e aperto Enter</li>
<li>E digito a senha &quot;Teste@222&quot; e aperto Enter</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Muitas tentativas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cinco_erros_seguidos_bloqueiam_por_alguns_minutos/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Muitas tentativas&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cinco_erros_seguidos_bloqueiam_por_alguns_minutos/passo-09.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente sai da conta e volta para entrar <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li>E toco em &quot;Sair da conta&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_sai_da_conta_e_volta_para_entrar/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Digitar a senha certa não entra sozinho; só entra com Enter <sub>· 2,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E digito a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então continuo na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar_a_senha_certa_n%C3%A3o_entra_sozinho__s%C3%B3_entra_com_Enter/passo-04.jpg" width="640" alt="evidência: Então continuo na página &quot;entrar.html&quot;"></details></li>
<li>Quando aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar_a_senha_certa_n%C3%A3o_entra_sozinho__s%C3%B3_entra_com_Enter/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Endereço antigo de uma tela continua funcionando <sub>· 0,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/entrar.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;app/entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Endere%C3%A7o_antigo_de_uma_tela_continua_funcionando/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;app/entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Entrar com usuário e senha certos leva à escolha de perfil <sub>· 1,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Entrar_com_usu%C3%A1rio_e_senha_certos_leva_%C3%A0_escolha_de_perfil/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha responde igual para usuário que existe e que não existe <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando toco em &quot;Esqueci minha senha&quot;</li>
<li>E peço a recuperação para &quot;5599999999999&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Se houver um cadastro com e-mail, enviamos um código&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_responde_igual_para_usu%C3%A1rio_que_existe_e_que_n%C3%A3o_ex/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Se houver um cadastro com e-mail, enviamos um código&quot;"></details></li>
<li>Quando peço a recuperação para &quot;5511911111111&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Se houver um cadastro com e-mail, enviamos um código&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_responde_igual_para_usu%C3%A1rio_que_existe_e_que_n%C3%A3o_ex/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Se houver um cadastro com e-mail, enviamos um código&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV, o teclado flutuante abre por cima ao tocar no campo e some ao entrar <sub>· 4,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então o teclado embutido da tela de entrar não existe</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-02.jpg" width="640" alt="evidência: Então o teclado embutido da tela de entrar não existe"></details></li>
<li><details><summary>📷 <b>E o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-03.jpg" width="640" alt="evidência: E o teclado na tela está fechado"></details></li>
<li>Quando toco no campo &quot;Usuário&quot; da tela de entrar</li>
<li><details><summary>📷 <b>Então o teclado na tela está aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-05.jpg" width="640" alt="evidência: Então o teclado na tela está aberto"></details></li>
<li><details><summary>📷 <b>E o teclado aparece flutuando por cima da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-06.jpg" width="640" alt="evidência: E o teclado aparece flutuando por cima da tela"></details></li>
<li>Quando toco nas teclas &quot;5511911111111&quot;</li>
<li><details><summary>📷 <b>Então os números entram no campo &quot;Senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-08.jpg" width="640" alt="evidência: Então os números entram no campo &quot;Senha&quot;"></details></li>
<li><details><summary>📷 <b>E o teclado na tela está aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-09.jpg" width="640" alt="evidência: E o teclado na tela está aberto"></details></li>
<li>Quando toco nas teclas &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então continuo na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-11.jpg" width="640" alt="evidência: Então continuo na página &quot;entrar.html&quot;"></details></li>
<li>Quando toco no botão do teclado &quot;Entrar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_abre_por_cima_ao_tocar_no_campo_e_some_ao_en/passo-13.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular ou computador não há teclado na tela, só o do aparelho <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num computador</li>
<li>E que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então o teclado embutido da tela de entrar não existe</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_ou_computador_n%C3%A3o_h%C3%A1_teclado_na_tela__s%C3%B3_o_do_aparelho/passo-03.jpg" width="640" alt="evidência: Então o teclado embutido da tela de entrar não existe"></details></li>
<li><details><summary>📷 <b>E o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_ou_computador_n%C3%A3o_h%C3%A1_teclado_na_tela__s%C3%B3_o_do_aparelho/passo-04.jpg" width="640" alt="evidência: E o teclado na tela está fechado"></details></li>
<li>Quando toco no campo &quot;Usuário&quot; da tela de entrar</li>
<li><details><summary>📷 <b>Então o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_ou_computador_n%C3%A3o_h%C3%A1_teclado_na_tela__s%C3%B3_o_do_aparelho/passo-06.jpg" width="640" alt="evidência: Então o teclado na tela está fechado"></details></li>
</ul>
</details>
<details><summary>✅ O Enter no Usuário leva o foco junto para a Senha <sub>· 0,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>E o foco do controle está no campo &quot;Usuário&quot;</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então os números entram no campo &quot;Senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_Enter_no_Usu%C3%A1rio_leva_o_foco_junto_para_a_Senha/passo-05.jpg" width="640" alt="evidência: Então os números entram no campo &quot;Senha&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O aviso de deslogado leva ao login <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com o usuário &quot;5511955555555&quot; e a senha &quot;Teste@666&quot; conferindo a cada 0,3 segundo</li>
<li>Quando outro aparelho entra com o usuário &quot;5511955555555&quot; e a senha &quot;Teste@666&quot;</li>
<li>E toco no botão &quot;Login&quot; do aviso</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_aviso_de_deslogado_leva_ao_login/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O campo Usuário aceita só números e no máximo 13 <sub>· 0,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando digito o usuário &quot;55abc11911111111999&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Usuário&quot; mostra &quot;5511911111111&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_campo_Usu%C3%A1rio_aceita_s%C3%B3_n%C3%BAmeros_e_no_m%C3%A1ximo_13/passo-03.jpg" width="640" alt="evidência: Então o campo &quot;Usuário&quot; mostra &quot;5511911111111&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O teclado numérico tem 5 teclas por linha (#238) <sub>· 0,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando toco no campo &quot;Usuário&quot; da tela de entrar</li>
<li><details><summary>📷 <b>Então o teclado numérico tem 5 teclas por linha</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_teclado_num%C3%A9rico_tem_5_teclas_por_linha___238_/passo-03.jpg" width="640" alt="evidência: Então o teclado numérico tem 5 teclas por linha"></details></li>
</ul>
</details>
<details><summary>✅ O texto de exemplo some quando o foco entra no campo (#234) <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então o texto de exemplo do campo &quot;Senha&quot; aparece</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_texto_de_exemplo_some_quando_o_foco_entra_no_campo___234_/passo-02.jpg" width="640" alt="evidência: Então o texto de exemplo do campo &quot;Senha&quot; aparece"></details></li>
<li><details><summary>📷 <b>E o texto de exemplo do campo &quot;Usuário&quot; não aparece</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_texto_de_exemplo_some_quando_o_foco_entra_no_campo___234_/passo-03.jpg" width="640" alt="evidência: E o texto de exemplo do campo &quot;Usuário&quot; não aparece"></details></li>
</ul>
</details>
<details><summary>✅ Plano de 1 tela: quem estava logado vê o aviso quando outro aparelho entra <sub>· 1,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com o usuário &quot;5511955555555&quot; e a senha &quot;Teste@666&quot; conferindo a cada 0,3 segundo</li>
<li>Quando outro aparelho entra com o usuário &quot;5511955555555&quot; e a senha &quot;Teste@666&quot;</li>
<li><details><summary>📷 <b>Então vejo o aviso de que fui deslogado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Plano_de_1_tela__quem_estava_logado_v%C3%AA_o_aviso_quando_outro_aparelho_en/passo-03.jpg" width="640" alt="evidência: Então vejo o aviso de que fui deslogado"></details></li>
<li><details><summary>📷 <b>E o aviso tem os botões &quot;Login&quot; e &quot;Fechar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Plano_de_1_tela__quem_estava_logado_v%C3%AA_o_aviso_quando_outro_aparelho_en/passo-04.jpg" width="640" alt="evidência: E o aviso tem os botões &quot;Login&quot; e &quot;Fechar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Plano de 2 telas: o segundo aparelho não derruba o primeiro <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot; conferindo a cada 0,3 segundo</li>
<li>Quando outro aparelho entra com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li>E espero 1 segundo</li>
<li><details><summary>📷 <b>Então não vejo o aviso de que fui deslogado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Plano_de_2_telas__o_segundo_aparelho_n%C3%A3o_derruba_o_primeiro/passo-04.jpg" width="640" alt="evidência: Então não vejo o aviso de que fui deslogado"></details></li>
</ul>
</details>
<details><summary>✅ Plano vencido entra como sem plano (só conteúdo grátis), depois de acertar a senha (#359) <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511933333333&quot; e a senha &quot;Teste@444&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Plano_vencido_entra_como_sem_plano__s%C3%B3_conte%C3%BAdo_gr%C3%A1tis___depois_de_acer/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E o catálogo deste aparelho é só o conteúdo grátis</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Plano_vencido_entra_como_sem_plano__s%C3%B3_conte%C3%BAdo_gr%C3%A1tis___depois_de_acer/passo-04.jpg" width="640" alt="evidência: E o catálogo deste aparelho é só o conteúdo grátis"></details></li>
</ul>
</details>
<details><summary>✅ Senha antiga de 6 números ou curta demais não entra <sub>· 1,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Ab@1&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_antiga_de_6_n%C3%BAmeros_ou_curta_demais_n%C3%A3o_entra/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha errada mostra a mensagem única <sub>· 1,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Zz@00000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Shift+Tab volta para o usuário e os números voltam a ir para ele <sub>· 1,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando digito o usuário &quot;55119111&quot;</li>
<li>E aperto a tecla &quot;Tab&quot;</li>
<li>E aperto a tecla &quot;Shift+Tab&quot;</li>
<li>E digito o usuário &quot;111&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Usuário&quot; mostra &quot;55119111111&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Shift_Tab_volta_para_o_usu%C3%A1rio_e_os_n%C3%BAmeros_voltam_a_ir_para_ele/passo-06.jpg" width="640" alt="evidência: Então o campo &quot;Usuário&quot; mostra &quot;55119111111&quot;"></details></li>
<li><details><summary>📷 <b>E o campo &quot;Senha&quot; mostra &quot;&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Shift_Tab_volta_para_o_usu%C3%A1rio_e_os_n%C3%BAmeros_voltam_a_ir_para_ele/passo-07.jpg" width="640" alt="evidência: E o campo &quot;Senha&quot; mostra &quot;&quot;"></details></li>
<li><details><summary>📷 <b>E os números entram no campo &quot;Usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Shift_Tab_volta_para_o_usu%C3%A1rio_e_os_n%C3%BAmeros_voltam_a_ir_para_ele/passo-08.jpg" width="640" alt="evidência: E os números entram no campo &quot;Usuário&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tab do usuário para a senha leva os números para a senha <sub>· 1,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E aperto a tecla &quot;Tab&quot;</li>
<li>E digito a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Usuário&quot; mostra &quot;5511911111111&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tab_do_usu%C3%A1rio_para_a_senha_leva_os_n%C3%BAmeros_para_a_senha/passo-05.jpg" width="640" alt="evidência: Então o campo &quot;Usuário&quot; mostra &quot;5511911111111&quot;"></details></li>
<li><details><summary>📷 <b>E o campo &quot;Senha&quot; mostra &quot;Teste@222&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tab_do_usu%C3%A1rio_para_a_senha_leva_os_n%C3%BAmeros_para_a_senha/passo-06.jpg" width="640" alt="evidência: E o campo &quot;Senha&quot; mostra &quot;Teste@222&quot;"></details></li>
<li><details><summary>📷 <b>E os números entram no campo &quot;Senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tab_do_usu%C3%A1rio_para_a_senha_leva_os_n%C3%BAmeros_para_a_senha/passo-07.jpg" width="640" alt="evidência: E os números entram no campo &quot;Senha&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tela do plano já em uso por outro aparelho: o novo entra <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511955555555&quot; e a senha &quot;Teste@666&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tela_do_plano_j%C3%A1_em_uso_por_outro_aparelho__o_novo_entra/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Usuário com menos de 13 números não chega ao servidor e mostra a mensagem única <sub>· 1,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511&quot; e a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_com_menos_de_13_n%C3%BAmeros_n%C3%A3o_chega_ao_servidor_e_mostra_a_mensag/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_com_menos_de_13_n%C3%BAmeros_n%C3%A3o_chega_ao_servidor_e_mostra_a_mensag/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Usuário que não existe mostra a MESMA mensagem <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5599999999999&quot; e a senha &quot;Zz@00000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_que_n%C3%A3o_existe_mostra_a_MESMA_mensagem/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;não existe&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_que_n%C3%A3o_existe_mostra_a_MESMA_mensagem/passo-04.jpg" width="640" alt="evidência: E não vejo o texto &quot;não existe&quot;"></details></li>
</ul>
</details>

### ✅ O administrador cria usuários com plano e telas — 12/12

<details><summary>✅ A home não tem o botão Criar usuário; o administrador o encontra no Perfil <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Criar usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_o_bot%C3%A3o_Criar_usu%C3%A1rio__o_administrador_o_encontra_no_Per/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Criar usuário&quot;"></details></li>
<li>Quando toco no meu perfil</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Criar usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_o_bot%C3%A3o_Criar_usu%C3%A1rio__o_administrador_o_encontra_no_Per/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Criar usuário&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente não vê o botão Criar usuário e não abre a tela <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Criar usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_n%C3%A3o_v%C3%AA_o_bot%C3%A3o_Criar_usu%C3%A1rio_e_n%C3%A3o_abre_a_tela/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Criar usuário&quot;"></details></li>
<li>Quando abro a página &quot;/criar-usuario.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_n%C3%A3o_v%C3%AA_o_bot%C3%A3o_Criar_usu%C3%A1rio_e_n%C3%A3o_abre_a_tela/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Criar usuário com o celular, plano e telas <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando digito o usuário &quot;5511999998888&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li>E escolho &quot;Mensal&quot;</li>
<li>E escolho &quot;2 Telas&quot;</li>
<li>E toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;5511999998888&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_usu%C3%A1rio_com_o_celular__plano_e_telas/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;5511999998888&quot;"></details></li>
<li><details><summary>📷 <b>E o usuário criado tem 13 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_usu%C3%A1rio_com_o_celular__plano_e_telas/passo-08.jpg" width="640" alt="evidência: E o usuário criado tem 13 números"></details></li>
<li><details><summary>📷 <b>E a senha criada cumpre a regra da senha</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_usu%C3%A1rio_com_o_celular__plano_e_telas/passo-09.jpg" width="640" alt="evidência: E a senha criada cumpre a regra da senha"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Compartilhar por WhatsApp&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Criar_usu%C3%A1rio_com_o_celular__plano_e_telas/passo-10.jpg" width="640" alt="evidência: E vejo o texto &quot;Compartilhar por WhatsApp&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Degustação não pede a quantidade de telas <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando digito o usuário &quot;5511999996666&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li>E escolho &quot;Degustação&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Quantas telas ao mesmo tempo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Degusta%C3%A7%C3%A3o_n%C3%A3o_pede_a_quantidade_de_telas/passo-05.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Quantas telas ao mesmo tempo&quot;"></details></li>
<li>Quando toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;1 tela(s)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Degusta%C3%A7%C3%A3o_n%C3%A3o_pede_a_quantidade_de_telas/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;1 tela(s)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV, o usuário usa o teclado flutuante padrão e não há teclado embutido <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li><details><summary>📷 <b>Então o teclado embutido da tela de entrar não existe</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_usu%C3%A1rio_usa_o_teclado_flutuante_padr%C3%A3o_e_n%C3%A3o_h%C3%A1_teclado_embuti/passo-02.jpg" width="640" alt="evidência: Então o teclado embutido da tela de entrar não existe"></details></li>
<li><details><summary>📷 <b>E o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_usu%C3%A1rio_usa_o_teclado_flutuante_padr%C3%A3o_e_n%C3%A3o_h%C3%A1_teclado_embuti/passo-03.jpg" width="640" alt="evidência: E o teclado na tela está fechado"></details></li>
<li>Quando toco no campo &quot;Usuário (13 números: 55 + DDD + celular)&quot; da tela de entrar</li>
<li><details><summary>📷 <b>Então o teclado na tela está aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_usu%C3%A1rio_usa_o_teclado_flutuante_padr%C3%A3o_e_n%C3%A3o_h%C3%A1_teclado_embuti/passo-05.jpg" width="640" alt="evidência: Então o teclado na tela está aberto"></details></li>
<li><details><summary>📷 <b>E o teclado aparece flutuando por cima da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_usu%C3%A1rio_usa_o_teclado_flutuante_padr%C3%A3o_e_n%C3%A3o_h%C3%A1_teclado_embuti/passo-06.jpg" width="640" alt="evidência: E o teclado aparece flutuando por cima da tela"></details></li>
<li>Quando toco nas teclas &quot;5511999998888&quot;</li>
<li>E toco no botão do teclado &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Quanto tempo de acesso&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_usu%C3%A1rio_usa_o_teclado_flutuante_padr%C3%A3o_e_n%C3%A3o_h%C3%A1_teclado_embuti/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Quanto tempo de acesso&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No computador não há teclado na tela ao criar usuário <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num computador</li>
<li>E que estou na tela de criar usuário</li>
<li><details><summary>📷 <b>Então o teclado embutido da tela de entrar não existe</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_computador_n%C3%A3o_h%C3%A1_teclado_na_tela_ao_criar_usu%C3%A1rio/passo-03.jpg" width="640" alt="evidência: Então o teclado embutido da tela de entrar não existe"></details></li>
<li><details><summary>📷 <b>E o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_computador_n%C3%A3o_h%C3%A1_teclado_na_tela_ao_criar_usu%C3%A1rio/passo-04.jpg" width="640" alt="evidência: E o teclado na tela está fechado"></details></li>
</ul>
</details>
<details><summary>✅ Não existe mais criar usuário automático (o usuário é sempre o celular) <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Criar usuário automaticamente&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__N%C3%A3o_existe_mais_criar_usu%C3%A1rio_autom%C3%A1tico__o_usu%C3%A1rio_%C3%A9_sempre_o_celular_/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Criar usuário automaticamente&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Qual o celular do cliente?&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__N%C3%A3o_existe_mais_criar_usu%C3%A1rio_autom%C3%A1tico__o_usu%C3%A1rio_%C3%A9_sempre_o_celular_/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Qual o celular do cliente?&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O usuário criado consegue entrar <sub>· 3,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando digito o usuário &quot;5511999997777&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li>E escolho &quot;Anual&quot;</li>
<li>E escolho &quot;1 Tela&quot;</li>
<li>E toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então o usuário criado tem 13 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_usu%C3%A1rio_criado_consegue_entrar/passo-07.jpg" width="640" alt="evidência: Então o usuário criado tem 13 números"></details></li>
<li><details><summary>📷 <b>E a senha criada cumpre a regra da senha</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_usu%C3%A1rio_criado_consegue_entrar/passo-08.jpg" width="640" alt="evidência: E a senha criada cumpre a regra da senha"></details></li>
<li><details><summary>📷 <b>E o usuário criado consegue entrar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_usu%C3%A1rio_criado_consegue_entrar/passo-09.jpg" width="640" alt="evidência: E o usuário criado consegue entrar"></details></li>
</ul>
</details>
<details><summary>✅ Telefone colado com máscara e +55 vira usuário de 13 números <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando colo o telefone &quot;+55 (11) 99999-8888&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Quanto tempo de acesso&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Telefone_colado_com_m%C3%A1scara_e__55_vira_usu%C3%A1rio_de_13_n%C3%BAmeros/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Quanto tempo de acesso&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Telefone colado com máscara, sem o 55, vira usuário de 13 números <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando colo o telefone &quot;(11) 99999-8888&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Quanto tempo de acesso&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Telefone_colado_com_m%C3%A1scara__sem_o_55__vira_usu%C3%A1rio_de_13_n%C3%BAmeros/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Quanto tempo de acesso&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Usuário com menos de 13 números é recusado <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando digito o usuário &quot;123&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;13 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_com_menos_de_13_n%C3%BAmeros_%C3%A9_recusado/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;13 números&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Quanto tempo de acesso&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_com_menos_de_13_n%C3%BAmeros_%C3%A9_recusado/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Quanto tempo de acesso&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Usuário de 11 números (celular sem o 55) é recusado ao digitar, sem o telefone colado <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar usuário</li>
<li>Quando digito o usuário &quot;11999998888&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;13 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_de_11_n%C3%BAmeros__celular_sem_o_55__%C3%A9_recusado_ao_digitar__sem_o_t/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;13 números&quot;"></details></li>
</ul>
</details>

### ✅ Home nova — 12/12

<details><summary>✅ A home destaca TV ao Vivo, Filmes e Séries <sub>· 1,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;TV ao Vivo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_destaca_TV_ao_Vivo__Filmes_e_S%C3%A9ries/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;TV ao Vivo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Filmes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_destaca_TV_ao_Vivo__Filmes_e_S%C3%A9ries/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Filmes&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Séries&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_destaca_TV_ao_Vivo__Filmes_e_S%C3%A9ries/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Séries&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A home não tem barra de rolagem lateral <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_barra_de_rolagem_lateral/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E nenhum bloco tem barra de rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_home_n%C3%A3o_tem_barra_de_rolagem_lateral/passo-03.jpg" width="640" alt="evidência: E nenhum bloco tem barra de rolagem lateral"></details></li>
</ul>
</details>
<details><summary>✅ Administrador também vê Grátis e Degustação <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Degustação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Administrador_tamb%C3%A9m_v%C3%AA_Gr%C3%A1tis_e_Degusta%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Degustação&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Grátis&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Administrador_tamb%C3%A9m_v%C3%AA_Gr%C3%A1tis_e_Degusta%C3%A7%C3%A3o/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Grátis&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente escolhe plano e telas e vê o preço da tabela, sem ativar nada sozinho <sub>· 2,0s (novo) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li>E escolho &quot;Anual&quot;</li>
<li>E escolho &quot;2 Telas&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;R$ 494,99&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_escolhe_plano_e_telas_e_v%C3%AA_o_pre%C3%A7o_da_tabela__sem_ativar_nada_s/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;R$ 494,99&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;não fornece canais, filmes nem séries&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_escolhe_plano_e_telas_e_v%C3%AA_o_pre%C3%A7o_da_tabela__sem_ativar_nada_s/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;não fornece canais, filmes nem séries&quot;"></details></li>
<li>Quando toco em &quot;Pedir este plano&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Pedido pendente: plano Anual, 2 tela(s), R$ 494,99&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_escolhe_plano_e_telas_e_v%C3%AA_o_pre%C3%A7o_da_tabela__sem_ativar_nada_s/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Pedido pendente: plano Anual, 2 tela(s), R$ 494,99&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Próximos planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_escolhe_plano_e_telas_e_v%C3%AA_o_pre%C3%A7o_da_tabela__sem_ativar_nada_s/passo-09.jpg" width="640" alt="evidência: E não vejo o texto &quot;Próximos planos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente vê o plano atual e só os planos para contratar <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Plano da conta&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Plano da conta&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Planos disponíveis&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Planos disponíveis&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Trimestral&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Trimestral&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Degustação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Degustação&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Grátis&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_v%C3%AA_o_plano_atual_e_s%C3%B3_os_planos_para_contratar/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;Grátis&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Detalhe e demais telas também não têm barra de rolagem lateral <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Terra da Máfia&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Temporada 2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Detalhe_e_demais_telas_tamb%C3%A9m_n%C3%A3o_t%C3%AAm_barra_de_rolagem_lateral/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Temporada 2&quot;"></details></li>
<li><details><summary>📷 <b>E nenhum bloco tem barra de rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Detalhe_e_demais_telas_tamb%C3%A9m_n%C3%A3o_t%C3%AAm_barra_de_rolagem_lateral/passo-06.jpg" width="640" alt="evidência: E nenhum bloco tem barra de rolagem lateral"></details></li>
</ul>
</details>
<details><summary>✅ Jogo em andamento abre o canal <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no jogo em andamento</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_em_andamento_abre_o_canal/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Jogo que ainda não começou mostra o horário <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no jogo que ainda não começou</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;começa às&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_que_ainda_n%C3%A3o_come%C3%A7ou_mostra_o_hor%C3%A1rio/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;começa às&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_que_ainda_n%C3%A3o_come%C3%A7ou_mostra_o_hor%C3%A1rio/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O botão Perfil leva às opções do usuário <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no meu perfil</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfil.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfil.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Trocar perfil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Trocar perfil&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Minhas informações&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Minhas informações&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Data de expiração&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Data de expiração&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Conteúdo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Conteúdo&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Ajustes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Perfil_leva_%C3%A0s_op%C3%A7%C3%B5es_do_usu%C3%A1rio/passo-08.jpg" width="640" alt="evidência: E não vejo o texto &quot;Ajustes&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O carrossel avança de página <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 1</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_carrossel_avan%C3%A7a_de_p%C3%A1gina/passo-02.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 1"></details></li>
<li>Quando toco em Próximos no carrossel &quot;Últimos filmes adicionados&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_carrossel_avan%C3%A7a_de_p%C3%A1gina/passo-04.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2"></details></li>
</ul>
</details>
<details><summary>✅ Pagante de 4 telas vê o plano atual e o próximo de 2 telas na fila <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como pagante de 4 telas com o perfil &quot;Pagante&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Trimestral&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Trimestral&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;4 tela(s) ao mesmo tempo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;4 tela(s) ao mesmo tempo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Próximos planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Próximos planos&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;2 tela(s)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Pagante_de_4_telas_v%C3%AA_o_plano_atual_e_o_pr%C3%B3ximo_de_2_telas_na_fila/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;2 tela(s)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Últimos filmes e séries mostram a etiqueta e a nota X,XX <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então vejo a etiqueta &quot;Filme&quot; em &quot;Últimos filmes adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__%C3%9Altimos_filmes_e_s%C3%A9ries_mostram_a_etiqueta_e_a_nota_X_XX/passo-02.jpg" width="640" alt="evidência: Então vejo a etiqueta &quot;Filme&quot; em &quot;Últimos filmes adicionados&quot;"></details></li>
<li><details><summary>📷 <b>E vejo a etiqueta &quot;Série&quot; em &quot;Últimas séries adicionadas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__%C3%9Altimos_filmes_e_s%C3%A9ries_mostram_a_etiqueta_e_a_nota_X_XX/passo-03.jpg" width="640" alt="evidência: E vejo a etiqueta &quot;Série&quot; em &quot;Últimas séries adicionadas&quot;"></details></li>
<li><details><summary>📷 <b>E as notas de &quot;Últimos filmes adicionados&quot; estão no formato X,XX</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__%C3%9Altimos_filmes_e_s%C3%A9ries_mostram_a_etiqueta_e_a_nota_X_XX/passo-04.jpg" width="640" alt="evidência: E as notas de &quot;Últimos filmes adicionados&quot; estão no formato X,XX"></details></li>
</ul>
</details>

### ✅ O player toca filmes e canais ao vivo, avisa quando não dá e retoma de onde parou — 11/11

<details><summary>✅ Canal ao vivo (HLS) toca <sub>· 3,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco o canal &quot;Canal 1 HD&quot;</li>
<li>E abro o primeiro canal</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_ao_vivo__HLS__toca/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_ao_vivo__HLS__toca/passo-06.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Canal fora do ar avisa em vez de ficar parado <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco o canal &quot;Canal Fora do Ar&quot;</li>
<li>E abro o primeiro canal</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;fora do ar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_fora_do_ar_avisa_em_vez_de_ficar_parado/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;fora do ar&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Tentar de novo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_fora_do_ar_avisa_em_vez_de_ficar_parado/passo-06.jpg" width="640" alt="evidência: E vejo o botão &quot;Tentar de novo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Canal que virou o aviso de &quot;serviço expirado&quot; explica que a lista venceu <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista &quot;vence-agora&quot; e o perfil &quot;Admin&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;A assinatura da lista do provedor venceu&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_que_virou_o_aviso_de__servi%C3%A7o_expirado__explica_que_a_lista_vence/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;A assinatura da lista do provedor venceu&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Atualizar lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_que_virou_o_aviso_de__servi%C3%A7o_expirado__explica_que_a_lista_vence/passo-05.jpg" width="640" alt="evidência: E vejo o botão &quot;Atualizar lista&quot;"></details></li>
<li>Quando toco em &quot;Atualizar lista&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;lista.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_que_virou_o_aviso_de__servi%C3%A7o_expirado__explica_que_a_lista_vence/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;lista.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filme 4K que o aparelho não toca oferece a versão comum <sub>· 3,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Morro Teste 4K&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Este vídeo é 4K/HDR&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_4K_que_o_aparelho_n%C3%A3o_toca_oferece_a_vers%C3%A3o_comum/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Este vídeo é 4K/HDR&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Assistir outra versão: Morro Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_4K_que_o_aparelho_n%C3%A3o_toca_oferece_a_vers%C3%A3o_comum/passo-07.jpg" width="640" alt="evidência: E vejo o botão &quot;Assistir outra versão: Morro Teste&quot;"></details></li>
<li>Quando toco em &quot;Assistir outra versão: Morro Teste&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_4K_que_o_aparelho_n%C3%A3o_toca_oferece_a_vers%C3%A3o_comum/passo-09.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Filme recusado porque a lista venceu diz o motivo certo <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista &quot;vence-agora&quot; e o perfil &quot;Admin&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;A assinatura da lista do provedor venceu&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_recusado_porque_a_lista_venceu_diz_o_motivo_certo/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;A assinatura da lista do provedor venceu&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;formato que o aparelho não toca&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_recusado_porque_a_lista_venceu_diz_o_motivo_certo/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;formato que o aparelho não toca&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Formato que o navegador não toca avisa e oferece tentar de novo <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Formato Estranho&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;formato que o aparelho não toca&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Formato_que_o_navegador_n%C3%A3o_toca_avisa_e_oferece_tentar_de_novo/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;formato que o aparelho não toca&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Tentar de novo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Formato_que_o_navegador_n%C3%A3o_toca_avisa_e_oferece_tentar_de_novo/passo-07.jpg" width="640" alt="evidência: E vejo o botão &quot;Tentar de novo&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo parou de carregar e o botão fica centralizado embaixo da mensagem</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Formato_que_o_navegador_n%C3%A3o_toca_avisa_e_oferece_tentar_de_novo/passo-08.jpg" width="640" alt="evidência: E o vídeo parou de carregar e o botão fica centralizado embaixo da mensagem"></details></li>
</ul>
</details>
<details><summary>✅ Lista renovada no provedor toca mesmo com a data antiga guardada no app <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a assinatura da lista venceu no provedor</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Lista_renovada_no_provedor_toca_mesmo_com_a_data_antiga_guardada_no_app/passo-05.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;A assinatura da lista do provedor venceu&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Lista_renovada_no_provedor_toca_mesmo_com_a_data_antiga_guardada_no_app/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;A assinatura da lista do provedor venceu&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O filme toca e o tempo avança <sub>· 4,1s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_filme_toca_e_o_tempo_avan%C3%A7a/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_filme_toca_e_o_tempo_avan%C3%A7a/passo-07.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Provedor que recusa o vídeo mostra o motivo certo <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Filme Recusado&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;O provedor da lista recusou este vídeo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Provedor_que_recusa_o_v%C3%ADdeo_mostra_o_motivo_certo/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;O provedor da lista recusou este vídeo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Tentar de novo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Provedor_que_recusa_o_v%C3%ADdeo_mostra_o_motivo_certo/passo-07.jpg" width="640" alt="evidência: E vejo o botão &quot;Tentar de novo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Trocar de canal com as setas para o lado <sub>· 4,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E escolho a categoria de canais &quot;Abertos&quot;</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_de_canal_com_as_setas_para_o_lado/passo-05.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li>Quando pressiono a seta &quot;ArrowRight&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;fora do ar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_de_canal_com_as_setas_para_o_lado/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;fora do ar&quot;"></details></li>
<li>Quando pressiono a seta &quot;ArrowRight&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_de_canal_com_as_setas_para_o_lado/passo-09.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Voltar ao filme retoma de onde parou <sub>· 6,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 3 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_ao_filme_retoma_de_onde_parou/passo-06.jpg" width="640" alt="evidência: Então o vídeo está tocando há 3 segundos"></details></li>
<li>Quando toco em Voltar no player</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Continuar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_ao_filme_retoma_de_onde_parou/passo-08.jpg" width="640" alt="evidência: Então vejo o botão &quot;Continuar&quot;"></details></li>
<li>Quando toco em &quot;Continuar&quot;</li>
<li><details><summary>📷 <b>Então o vídeo retomou em 2.5 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_ao_filme_retoma_de_onde_parou/passo-10.jpg" width="640" alt="evidência: Então o vídeo retomou em 2.5 segundos"></details></li>
</ul>
</details>

### ✅ O app se encaixa em qualquer tamanho de tela — 22/22

<details><summary>✅ Celular (390x844) — botões e links da Home e da lista têm alvo de toque de 44 pixels (#442) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então todos os botões e links têm 44 pixels ou mais</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular__390x844____bot%C3%B5es_e_links_da_Home_e_da_lista_t%C3%AAm_alvo_de_toque/passo-03-01.jpg" width="640" alt="evidência: Então todos os botões e links têm 44 pixels ou mais"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular__390x844____bot%C3%B5es_e_links_da_Home_e_da_lista_t%C3%AAm_alvo_de_toque/passo-03.jpg" width="640" alt="evidência: Então todos os botões e links têm 44 pixels ou mais"></details></li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então todos os botões e links têm 44 pixels ou mais</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular__390x844____bot%C3%B5es_e_links_da_Home_e_da_lista_t%C3%AAm_alvo_de_toque/passo-05-01.jpg" width="640" alt="evidência: Então todos os botões e links têm 44 pixels ou mais"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular__390x844____bot%C3%B5es_e_links_da_Home_e_da_lista_t%C3%AAm_alvo_de_toque/passo-05.jpg" width="640" alt="evidência: Então todos os botões e links têm 44 pixels ou mais"></details></li>
</ul>
</details>
<details><summary>✅ Celular deitado (844x390) — nada passa da largura <sub>· 13,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 844x390</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-17.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-18.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-19.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-20.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02-21.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Celular deitado (844x390) — os 13 números do usuário cabem no campo <sub>· 0,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 844x390</li>
<li>E que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então o usuário de 13 números cabe inteiro no campo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_deitado__844x390____os_13_n%C3%BAmeros_do_usu%C3%A1rio_cabem_no_campo/passo-03.jpg" width="640" alt="evidência: Então o usuário de 13 números cabe inteiro no campo"></details></li>
</ul>
</details>
<details><summary>✅ Celular em pé (390x844) — nada passa da largura <sub>· 14,4s (▲ +0,8s (+6%)) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-17.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-18.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-19.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-20.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02-21.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_em_p%C3%A9__390x844____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Celular pequeno (360x740) — Séries e Filmes não cortam busca, ordenar nem filtros (#442) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 360x740</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li><details><summary>📷 <b>Então nenhum item passa da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno__360x740____S%C3%A9ries_e_Filmes_n%C3%A3o_cortam_busca__ordenar_n/passo-04-01.jpg" width="640" alt="evidência: Então nenhum item passa da tela"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno__360x740____S%C3%A9ries_e_Filmes_n%C3%A3o_cortam_busca__ordenar_n/passo-04.jpg" width="640" alt="evidência: Então nenhum item passa da tela"></details></li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então nenhum item passa da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno__360x740____S%C3%A9ries_e_Filmes_n%C3%A3o_cortam_busca__ordenar_n/passo-06-01.jpg" width="640" alt="evidência: Então nenhum item passa da tela"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno__360x740____S%C3%A9ries_e_Filmes_n%C3%A3o_cortam_busca__ordenar_n/passo-06.jpg" width="640" alt="evidência: Então nenhum item passa da tela"></details></li>
</ul>
</details>
<details><summary>✅ Celular pequeno (360x740) — TV ao Vivo não corta os botões de dia (#442) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 360x740</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li><details><summary>📷 <b>Então nenhum item passa da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno__360x740____TV_ao_Vivo_n%C3%A3o_corta_os_bot%C3%B5es_de_dia___442/passo-04-01.jpg" width="640" alt="evidência: Então nenhum item passa da tela"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno__360x740____TV_ao_Vivo_n%C3%A3o_corta_os_bot%C3%B5es_de_dia___442/passo-04.jpg" width="640" alt="evidência: Então nenhum item passa da tela"></details></li>
</ul>
</details>
<details><summary>✅ Celular pequeno (360x740) — os 13 números do usuário cabem no campo <sub>· 0,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 360x740</li>
<li>E que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então o usuário de 13 números cabe inteiro no campo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno__360x740____os_13_n%C3%BAmeros_do_usu%C3%A1rio_cabem_no_campo/passo-03.jpg" width="640" alt="evidência: Então o usuário de 13 números cabe inteiro no campo"></details></li>
</ul>
</details>
<details><summary>✅ Celular pequeno em pé (360x740) — nada passa da largura <sub>· 13,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 360x740</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-17.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-18.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-19.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-20.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02-21.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Celular_pequeno_em_p%C3%A9__360x740____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Computador (1280x720) — os 13 números do usuário cabem no campo <sub>· 0,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num computador</li>
<li>E que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então o usuário de 13 números cabe inteiro no campo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Computador__1280x720____os_13_n%C3%BAmeros_do_usu%C3%A1rio_cabem_no_campo/passo-03.jpg" width="640" alt="evidência: Então o usuário de 13 números cabe inteiro no campo"></details></li>
</ul>
</details>
<details><summary>✅ Janela baixa (DevTools aberto) continua com o desenho de TV e o menu de categorias à esquerda (#378) <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1400x490</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então o regime da tela é &quot;tv&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Janela_baixa__DevTools_aberto__continua_com_o_desenho_de_TV_e_o_menu_de/passo-04.jpg" width="640" alt="evidência: Então o regime da tela é &quot;tv&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Últimos adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Janela_baixa__DevTools_aberto__continua_com_o_desenho_de_TV_e_o_menu_de/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Últimos adicionados&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV 4K o conteúdo ocupa a tela toda <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 3840x2160</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então o conteúdo ocupa a largura toda da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_4K_o_conte%C3%BAdo_ocupa_a_tela_toda/passo-03.jpg" width="640" alt="evidência: Então o conteúdo ocupa a largura toda da tela"></details></li>
</ul>
</details>
<details><summary>✅ Na TV Full HD as categorias ficam ao lado e a grade tem 5 colunas <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1920x1080</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>✔️ <b>Então não vejo o texto &quot;Categorias ·&quot;</b></li>
<li><details><summary>📷 <b>E a grade mostra 5 colunas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_Full_HD_as_categorias_ficam_ao_lado_e_a_grade_tem_5_colunas/passo-05.jpg" width="640" alt="evidência: E a grade mostra 5 colunas"></details></li>
</ul>
</details>
<details><summary>✅ No celular as categorias viram um botão e a grade tem 2 colunas <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Categorias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_as_categorias_viram_um_bot%C3%A3o_e_a_grade_tem_2_colunas/passo-04.jpg" width="640" alt="evidência: Então vejo o botão &quot;Categorias&quot;"></details></li>
<li><details><summary>📷 <b>E a grade mostra 2 colunas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_as_categorias_viram_um_bot%C3%A3o_e_a_grade_tem_2_colunas/passo-05.jpg" width="640" alt="evidência: E a grade mostra 2 colunas"></details></li>
</ul>
</details>
<details><summary>✅ No celular o carrossel mostra poucos itens e desliza com o dedo <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; mostra 2 itens por vez</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_carrossel_mostra_poucos_itens_e_desliza_com_o_dedo/passo-03.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; mostra 2 itens por vez"></details></li>
<li><details><summary>📷 <b>E o carrossel &quot;Últimos filmes adicionados&quot; está na página 1</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_carrossel_mostra_poucos_itens_e_desliza_com_o_dedo/passo-04.jpg" width="640" alt="evidência: E o carrossel &quot;Últimos filmes adicionados&quot; está na página 1"></details></li>
<li>Quando deslizo o dedo no carrossel &quot;Últimos filmes adicionados&quot;</li>
<li><details><summary>📷 <b>Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_carrossel_mostra_poucos_itens_e_desliza_com_o_dedo/passo-06.jpg" width="640" alt="evidência: Então o carrossel &quot;Últimos filmes adicionados&quot; está na página 2"></details></li>
</ul>
</details>
<details><summary>✅ No celular o texto fica legível <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li>E crio o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_texto_fica_leg%C3%ADvel/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
<li><details><summary>📷 <b>E o texto não é menor que 12 pixels</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_texto_fica_leg%C3%ADvel/passo-05.jpg" width="640" alt="evidência: E o texto não é menor que 12 pixels"></details></li>
</ul>
</details>
<details><summary>✅ TV 4K (3840x2160) — nada passa da largura <sub>· 15,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 3840x2160</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-17.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-18.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-19.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-20.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02-21.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_4K__3840x2160____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ TV 720p (1280x720) — nada passa da largura <sub>· 13,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1280x720</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-17.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-18.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-19.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-20.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02-21.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_720p__1280x720____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ TV Full HD (1920x1080) — nada passa da largura <sub>· 13,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1920x1080</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-17.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-18.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-19.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-20.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02-21.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ TV Full HD (1920x1080) — os 13 números do usuário cabem no campo <sub>· 0,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1920x1080</li>
<li>E que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então o usuário de 13 números cabe inteiro no campo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__TV_Full_HD__1920x1080____os_13_n%C3%BAmeros_do_usu%C3%A1rio_cabem_no_campo/passo-03.jpg" width="640" alt="evidência: Então o usuário de 13 números cabe inteiro no campo"></details></li>
</ul>
</details>
<details><summary>✅ Tablet (768x1024) — botões e links têm alvo de toque de 44 pixels (#442) <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 768x1024</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então todos os botões e links têm 44 pixels ou mais</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet__768x1024____bot%C3%B5es_e_links_t%C3%AAm_alvo_de_toque_de_44_pixels___442/passo-03-01.jpg" width="640" alt="evidência: Então todos os botões e links têm 44 pixels ou mais"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet__768x1024____bot%C3%B5es_e_links_t%C3%AAm_alvo_de_toque_de_44_pixels___442/passo-03.jpg" width="640" alt="evidência: Então todos os botões e links têm 44 pixels ou mais"></details></li>
</ul>
</details>
<details><summary>✅ Tablet em pé (768x1024) — nada passa da largura <sub>· 13,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num aparelho de 768x1024</li>
<li><details><summary>📷 <b>Então percorro todas as telas e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-01.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-03.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-04.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-05.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-06.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-07.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-08.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-09.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-10.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-11.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-12.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-13.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-14.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-15.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-16.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-17.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-18.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-19.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-20.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02-21.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tablet_em_p%C3%A9__768x1024____nada_passa_da_largura/passo-02.jpg" width="640" alt="evidência: Então percorro todas as telas e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Trocar o computador por um celular sem recarregar refaz o layout (#442) <sub>· 3,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou num aparelho de 1280x720</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E a tela vira um aparelho de 440x956</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Categorias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_o_computador_por_um_celular_sem_recarregar_refaz_o_layout___442_/passo-05.jpg" width="640" alt="evidência: Então vejo o botão &quot;Categorias&quot;"></details></li>
<li><details><summary>📷 <b>E a grade mostra 2 colunas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_o_computador_por_um_celular_sem_recarregar_refaz_o_layout___442_/passo-06.jpg" width="640" alt="evidência: E a grade mostra 2 colunas"></details></li>
<li><details><summary>📷 <b>E nenhum item passa da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_o_computador_por_um_celular_sem_recarregar_refaz_o_layout___442_/passo-07-01.jpg" width="640" alt="evidência: E nenhum item passa da tela"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_o_computador_por_um_celular_sem_recarregar_refaz_o_layout___442_/passo-07.jpg" width="640" alt="evidência: E nenhum item passa da tela"></details></li>
</ul>
</details>

### ✅ Listagens de Filmes/Séries — 18/18

<details><summary>✅ A busca procura a palavra em qualquer parte do nome <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;asam&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_procura_a_palavra_em_qualquer_parte_do_nome/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Casamento por Engano&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 1 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_procura_a_palavra_em_qualquer_parte_do_nome/passo-05.jpg" width="640" alt="evidência: E vejo 1 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ A busca só filtra a partir da terceira letra <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Ca&quot;</li>
<li><details><summary>📷 <b>Então vejo pelo menos 10 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_s%C3%B3_filtra_a_partir_da_terceira_letra/passo-04.jpg" width="640" alt="evidência: Então vejo pelo menos 10 pôsteres"></details></li>
<li>Quando busco por &quot;Cas&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_s%C3%B3_filtra_a_partir_da_terceira_letra/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Casamento por Engano&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Dunkirk&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_s%C3%B3_filtra_a_partir_da_terceira_letra/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;Dunkirk&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A tela mostra o título em maiúsculas e o combo de ordenação <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;FILMES&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_mostra_o_t%C3%ADtulo_em_mai%C3%BAsculas_e_o_combo_de_ordena%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;FILMES&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Ordenar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_mostra_o_t%C3%ADtulo_em_mai%C3%BAsculas_e_o_combo_de_ordena%C3%A7%C3%A3o/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Ordenar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Em Todos aparecem os filtros Ano de lançamento e Nota; País só quando há dados (#192, #209) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Todos&quot;</li>
<li><details><summary>📷 <b>Então vejo os filtros &quot;Ano de lançamento, Nota&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Todos_aparecem_os_filtros_Ano_de_lan%C3%A7amento_e_Nota__Pa%C3%ADs_s%C3%B3_quando_h/passo-04.jpg" width="640" alt="evidência: Então vejo os filtros &quot;Ano de lançamento, Nota&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Ainda sem país&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Todos_aparecem_os_filtros_Ano_de_lan%C3%A7amento_e_Nota__Pa%C3%ADs_s%C3%B3_quando_h/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Ainda sem país&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Fora de Todos os filtros não aparecem <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Últimos adicionados&quot;</li>
<li><details><summary>📷 <b>Então não vejo os filtros</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Fora_de_Todos_os_filtros_n%C3%A3o_aparecem/passo-04.jpg" width="640" alt="evidência: Então não vejo os filtros"></details></li>
</ul>
</details>
<details><summary>✅ Gênero abre a lista fixa de gêneros do Cadu <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li><details><summary>📷 <b>Então o menu mostra os gêneros do Cadu dentro de Gênero</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__G%C3%AAnero_abre_a_lista_fixa_de_g%C3%AAneros_do_Cadu/passo-04.jpg" width="640" alt="evidência: Então o menu mostra os gêneros do Cadu dentro de Gênero"></details></li>
</ul>
</details>
<details><summary>✅ No celular o resumo abre abaixo da capa, cabe na tela e o Fechar tem 44 px (#399) <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E clico na capa de &quot;Casamento por Engano&quot;</li>
<li><details><summary>📷 <b>Então vejo o resumo de &quot;Casamento por Engano&quot; logo abaixo da capa</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_resumo_abre_abaixo_da_capa__cabe_na_tela_e_o_Fechar_tem_44/passo-05.jpg" width="640" alt="evidência: Então vejo o resumo de &quot;Casamento por Engano&quot; logo abaixo da capa"></details></li>
<li><details><summary>📷 <b>E o resumo cabe na tela do celular</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_resumo_abre_abaixo_da_capa__cabe_na_tela_e_o_Fechar_tem_44/passo-06.jpg" width="640" alt="evidência: E o resumo cabe na tela do celular"></details></li>
</ul>
</details>
<details><summary>✅ O botão Gênero mostra os filmes do gênero escolhido (o combo de Gênero saiu, #192) <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li>E escolho a categoria &quot;Drama/Romance&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;A Margem do Rio&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_G%C3%AAnero_mostra_os_filmes_do_g%C3%AAnero_escolhido__o_combo_de_G%C3%AAnero_/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;A Margem do Rio&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Silêncio de Inverno&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_G%C3%AAnero_mostra_os_filmes_do_g%C3%AAnero_escolhido__o_combo_de_G%C3%AAnero_/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Silêncio de Inverno&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O botão Streaming › Netflix mostra só os títulos daquele streaming (#187) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Streaming&quot;</li>
<li>E escolho a categoria &quot;Netflix&quot;</li>
<li><details><summary>📷 <b>Então vejo 3 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Streaming___Netflix_mostra_s%C3%B3_os_t%C3%ADtulos_daquele_streaming___18/passo-05.jpg" width="640" alt="evidência: Então vejo 3 pôsteres"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Noites de Vidro&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_Streaming___Netflix_mostra_s%C3%B3_os_t%C3%ADtulos_daquele_streaming___18/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Noites de Vidro&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O combo ordena de A até Z e de Z até A <sub>· 2,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li><details><summary>📷 <b>Então os títulos estão em ordem za</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_combo_ordena_de_A_at%C3%A9_Z_e_de_Z_at%C3%A9_A/passo-04.jpg" width="640" alt="evidência: Então os títulos estão em ordem za"></details></li>
<li>Quando escolho a ordem &quot;De A até Z&quot;</li>
<li><details><summary>📷 <b>Então os títulos estão em ordem az</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_combo_ordena_de_A_at%C3%A9_Z_e_de_Z_at%C3%A9_A/passo-06.jpg" width="640" alt="evidência: Então os títulos estão em ordem az"></details></li>
</ul>
</details>
<details><summary>✅ O menu de Filmes tem a ordem pedida e a contagem em cada botão <sub>· 2,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o menu de Filmes segue a ordem pedida</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_de_Filmes_tem_a_ordem_pedida_e_a_contagem_em_cada_bot%C3%A3o/passo-03.jpg" width="640" alt="evidência: Então o menu de Filmes segue a ordem pedida"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Todos (&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_de_Filmes_tem_a_ordem_pedida_e_a_contagem_em_cada_bot%C3%A3o/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Todos (&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O menu de Séries tem Minha Lista de Séries e Gênero <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li><details><summary>📷 <b>Então o menu de Séries segue a ordem pedida</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_de_S%C3%A9ries_tem_Minha_Lista_de_S%C3%A9ries_e_G%C3%AAnero/passo-03.jpg" width="640" alt="evidência: Então o menu de Séries segue a ordem pedida"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Nos Cinemas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_de_S%C3%A9ries_tem_Minha_Lista_de_S%C3%A9ries_e_G%C3%AAnero/passo-04.jpg" width="640" alt="evidência: E não vejo o texto &quot;Nos Cinemas&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O menu não tem barra de rolagem própria <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li><details><summary>📷 <b>Então o menu não tem barra de rolagem própria</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_n%C3%A3o_tem_barra_de_rolagem_pr%C3%B3pria/passo-03.jpg" width="640" alt="evidência: Então o menu não tem barra de rolagem própria"></details></li>
</ul>
</details>
<details><summary>✅ O resumo fecha ao trocar de categoria ou pelo botão Fechar (#399) <sub>· 3,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E clico na capa de &quot;Casamento por Engano&quot;</li>
<li><details><summary>📷 <b>Então vejo o resumo de &quot;Casamento por Engano&quot; logo abaixo da capa</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_resumo_fecha_ao_trocar_de_categoria_ou_pelo_bot%C3%A3o_Fechar___399_/passo-04.jpg" width="640" alt="evidência: Então vejo o resumo de &quot;Casamento por Engano&quot; logo abaixo da capa"></details></li>
<li>Quando fecho o resumo</li>
<li><details><summary>📷 <b>Então não vejo o resumo do título</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_resumo_fecha_ao_trocar_de_categoria_ou_pelo_bot%C3%A3o_Fechar___399_/passo-06.jpg" width="640" alt="evidência: Então não vejo o resumo do título"></details></li>
<li>Quando clico na capa de &quot;Casamento por Engano&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li><details><summary>📷 <b>Então não vejo o resumo do título</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_resumo_fecha_ao_trocar_de_categoria_ou_pelo_bot%C3%A3o_Fechar___399_/passo-09.jpg" width="640" alt="evidência: Então não vejo o resumo do título"></details></li>
</ul>
</details>
<details><summary>✅ O título do carrossel de filmes da home leva aos adicionados recentemente <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando toco no título &quot;Últimos filmes adicionados&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_filmes_da_home_leva_aos_adicionados_recentemen/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E o botão selecionado do menu é &quot;Últimos adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_filmes_da_home_leva_aos_adicionados_recentemen/passo-04.jpg" width="640" alt="evidência: E o botão selecionado do menu é &quot;Últimos adicionados&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O título do carrossel de séries da home leva aos adicionados recentemente <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando toco no título &quot;Últimas séries adicionadas&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;series.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_s%C3%A9ries_da_home_leva_aos_adicionados_recentemen/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;series.html&quot;"></details></li>
<li><details><summary>📷 <b>E o botão selecionado do menu é &quot;Últimos adicionados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_t%C3%ADtulo_do_carrossel_de_s%C3%A9ries_da_home_leva_aos_adicionados_recentemen/passo-04.jpg" width="640" alt="evidência: E o botão selecionado do menu é &quot;Últimos adicionados&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Segurar a capa põe o filme na Minha Lista de Filmes e mostra o coração <sub>· 4,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E seguro a capa &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a capa &quot;Título Único&quot; mostra o coração</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Segurar_a_capa_p%C3%B5e_o_filme_na_Minha_Lista_de_Filmes_e_mostra_o_cora%C3%A7%C3%A3o/passo-05.jpg" width="640" alt="evidência: Então a capa &quot;Título Único&quot; mostra o coração"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Minha Lista de Filmes (1)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Segurar_a_capa_p%C3%B5e_o_filme_na_Minha_Lista_de_Filmes_e_mostra_o_cora%C3%A7%C3%A3o/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Minha Lista de Filmes (1)&quot;"></details></li>
<li>Quando seguro a capa &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a capa &quot;Título Único&quot; não mostra o coração</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Segurar_a_capa_p%C3%B5e_o_filme_na_Minha_Lista_de_Filmes_e_mostra_o_cora%C3%A7%C3%A3o/passo-08.jpg" width="640" alt="evidência: Então a capa &quot;Título Único&quot; não mostra o coração"></details></li>
</ul>
</details>
<details><summary>✅ Um clique na capa abre o resumo logo abaixo; o segundo clique abre a página (#399) <sub>· 2,1s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E clico na capa de &quot;Casamento por Engano&quot;</li>
<li><details><summary>📷 <b>Então vejo o resumo de &quot;Casamento por Engano&quot; logo abaixo da capa</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Um_clique_na_capa_abre_o_resumo_logo_abaixo__o_segundo_clique_abre_a_p%C3%A1/passo-04.jpg" width="640" alt="evidência: Então vejo o resumo de &quot;Casamento por Engano&quot; logo abaixo da capa"></details></li>
<li>Quando clico na capa de &quot;Casamento por Engano&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;detalhe.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Um_clique_na_capa_abre_o_resumo_logo_abaixo__o_segundo_clique_abre_a_p%C3%A1/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;detalhe.html&quot;"></details></li>
</ul>
</details>

### ✅ Ao voltar de um título, a lista reaparece com o mesmo filtro, busca, ordem e altura da rolagem — 3/3

<details><summary>✅ Entrar na lista pelo Início começa do topo, sem filtro guardado <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li>E abro a página &quot;/home.html&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então a ordem escolhida continua &quot;az&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Entrar_na_lista_pelo_In%C3%ADcio_come%C3%A7a_do_topo__sem_filtro_guardado/passo-06.jpg" width="640" alt="evidência: Então a ordem escolhida continua &quot;az&quot;"></details></li>
<li><details><summary>📷 <b>E a lista está na mesma altura de 0 pixels</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Entrar_na_lista_pelo_In%C3%ADcio_come%C3%A7a_do_topo__sem_filtro_guardado/passo-07.jpg" width="640" alt="evidência: E a lista está na mesma altura de 0 pixels"></details></li>
</ul>
</details>
<details><summary>✅ Voltar do título devolve a lista na mesma altura, com a mesma ordem e categoria <sub>· 3,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li>E rolo a lista até 700 pixels</li>
<li>E abro o pôster que estiver visível na tela</li>
<li><details><summary>📷 <b>Então estou na página &quot;detalhe.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;detalhe.html&quot;"></details></li>
<li>Quando volto da tela do título para a lista</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-08.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E a lista está na mesma altura de 700 pixels</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-09.jpg" width="640" alt="evidência: E a lista está na mesma altura de 700 pixels"></details></li>
<li><details><summary>📷 <b>E a ordem escolhida continua &quot;za&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-10.jpg" width="640" alt="evidência: E a ordem escolhida continua &quot;za&quot;"></details></li>
<li><details><summary>📷 <b>E o botão selecionado do menu é &quot;Todos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_devolve_a_lista_na_mesma_altura__com_a_mesma_ordem_e_c/passo-11.jpg" width="640" alt="evidência: E o botão selecionado do menu é &quot;Todos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Voltar do título mantém a busca digitada <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Cas&quot;</li>
<li>E abro o primeiro título</li>
<li>E volto da tela do título para a lista</li>
<li><details><summary>📷 <b>Então o campo de busca continua com &quot;Cas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_mant%C3%A9m_a_busca_digitada/passo-06.jpg" width="640" alt="evidência: Então o campo de busca continua com &quot;Cas&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_t%C3%ADtulo_mant%C3%A9m_a_busca_digitada/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Casamento por Engano&quot;"></details></li>
</ul>
</details>

### ✅ Tela Configurações — 8/8

<details><summary>✅ A caixa Atualizar automaticamente guarda a escolha <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Versão do sistema&quot;</li>
<li>E marco a caixa &quot;#auto&quot;</li>
<li>E abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Versão do sistema&quot;</li>
<li><details><summary>📷 <b>Então a caixa &quot;#auto&quot; está marcada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_caixa_Atualizar_automaticamente_guarda_a_escolha/passo-07.jpg" width="640" alt="evidência: Então a caixa &quot;#auto&quot; está marcada"></details></li>
</ul>
</details>
<details><summary>✅ Dados deste aparelho oferece exportar e importar o backup (#350) <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Dados deste aparelho&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;ficam só neste aparelho&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dados_deste_aparelho_oferece_exportar_e_importar_o_backup___350_/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;ficam só neste aparelho&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Exportar meus dados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dados_deste_aparelho_oferece_exportar_e_importar_o_backup___350_/passo-05.jpg" width="640" alt="evidência: E vejo o botão &quot;Exportar meus dados&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Importar backup&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dados_deste_aparelho_oferece_exportar_e_importar_o_backup___350_/passo-06.jpg" width="640" alt="evidência: E vejo o botão &quot;Importar backup&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Havendo versão mais nova aparece o botão Atualizar <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html?versaoRemota=9.9.9&quot;</li>
<li>E toco em &quot;Versão do sistema&quot;</li>
<li>E toco em &quot;Verificar versão&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Nova versão disponível: 9.9.9&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Havendo_vers%C3%A3o_mais_nova_aparece_o_bot%C3%A3o_Atualizar/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Nova versão disponível: 9.9.9&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Atualizar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Havendo_vers%C3%A3o_mais_nova_aparece_o_bot%C3%A3o_Atualizar/passo-06.jpg" width="640" alt="evidência: E vejo o botão &quot;Atualizar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perfil (Minhas informações) do administrador não tem vencimento <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;Admin&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Sem vencimento&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__do_administrador_n%C3%A3o_tem_vencimento/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Sem vencimento&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Administrador&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__do_administrador_n%C3%A3o_tem_vencimento/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Administrador&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perfil (Minhas informações) do pagante de 4 telas mostra o próximo plano <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como pagante de 4 telas com o perfil &quot;Pagante&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Trimestral&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__do_pagante_de_4_telas_mostra_o_pr%C3%B3ximo_plan/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Trimestral&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Próximos planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__do_pagante_de_4_telas_mostra_o_pr%C3%B3ximo_plan/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Próximos planos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perfil (Minhas informações) mostra ativação, expiração e plano do cliente <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Mensal&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_clien/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Mensal&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Data de ativação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_clien/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Data de ativação&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Data de expiração&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_clien/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Data de expiração&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Sem vencimento&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil__Minhas_informa%C3%A7%C3%B5es__mostra_ativa%C3%A7%C3%A3o__expira%C3%A7%C3%A3o_e_plano_do_clien/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Sem vencimento&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perfil leva à tela Configurações com os botões simplificados <sub>· 2,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando toco no meu perfil</li>
<li>E abro Configurações pelo menu do Perfil</li>
<li><details><summary>📷 <b>Então estou na página &quot;configuracoes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;configuracoes.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Linguagem do sistema&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Linguagem do sistema&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Mensagens&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Mensagens&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Versão do sistema&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Versão do sistema&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Dados deste aparelho&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Dados deste aparelho&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Ajustes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-09.jpg" width="640" alt="evidência: E vejo o texto &quot;Ajustes&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Plano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-10.jpg" width="640" alt="evidência: E vejo o texto &quot;Plano&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Minhas informações&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-11.jpg" width="640" alt="evidência: E não vejo o texto &quot;Minhas informações&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Categorias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-12.jpg" width="640" alt="evidência: E vejo o texto &quot;Categorias&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Apresentação de dados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-13.jpg" width="640" alt="evidência: E vejo o texto &quot;Apresentação de dados&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Teclado na tela&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_leva_%C3%A0_tela_Configura%C3%A7%C3%B5es_com_os_bot%C3%B5es_simplificados/passo-14.jpg" width="640" alt="evidência: E não vejo o texto &quot;Teclado na tela&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Versão do sistema mostra a versão e confirma que está atualizada <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Versão do sistema&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;VERSÃO INSTALADA&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_mostra_a_vers%C3%A3o_e_confirma_que_est%C3%A1_atualizada/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;VERSÃO INSTALADA&quot;"></details></li>
<li>Quando toco em &quot;Verificar versão&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;versão mais recente&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_mostra_a_vers%C3%A3o_e_confirma_que_est%C3%A1_atualizada/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;versão mais recente&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Nova versão disponível&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_mostra_a_vers%C3%A3o_e_confirma_que_est%C3%A1_atualizada/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;Nova versão disponível&quot;"></details></li>
</ul>
</details>

### ✅ Login de verdade pelo Firebase e criar usuário pela função do servidor — 4/4

<details><summary>✅ Administrador cria usuário chamando a função do servidor com o seu token <sub>· 2,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511982069969&quot; e a senha &quot;Teste@123&quot;</li>
<li>E estou na página &quot;perfis.html&quot;</li>
<li>E abro a página &quot;/criar-usuario.html&quot;</li>
<li>E digito o usuário &quot;5511999995555&quot; no campo manual</li>
<li>E toco em &quot;Continuar&quot;</li>
<li>E escolho &quot;Mensal&quot;</li>
<li>E escolho &quot;2 Telas&quot;</li>
<li>E toco exatamente em &quot;Criar usuário&quot;</li>
<li><details><summary>📷 <b>Então o usuário criado tem 13 números</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Administrador_cria_usu%C3%A1rio_chamando_a_fun%C3%A7%C3%A3o_do_servidor_com_o_seu_toke/passo-10.jpg" width="640" alt="evidência: Então o usuário criado tem 13 números"></details></li>
<li><details><summary>📷 <b>E a senha criada cumpre a regra da senha</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Administrador_cria_usu%C3%A1rio_chamando_a_fun%C3%A7%C3%A3o_do_servidor_com_o_seu_toke/passo-11.jpg" width="640" alt="evidência: E a senha criada cumpre a regra da senha"></details></li>
<li><details><summary>📷 <b>E a função do servidor recebeu o token do administrador</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Administrador_cria_usu%C3%A1rio_chamando_a_fun%C3%A7%C3%A3o_do_servidor_com_o_seu_toke/passo-12.jpg" width="640" alt="evidência: E a função do servidor recebeu o token do administrador"></details></li>
</ul>
</details>
<details><summary>✅ Entrar pelo Firebase leva à escolha de perfil <sub>· 1,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Entrar_pelo_Firebase_leva_%C3%A0_escolha_de_perfil/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No login de verdade a tela não mostra as contas de exemplo <sub>· 0,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Modo de teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_login_de_verdade_a_tela_n%C3%A3o_mostra_as_contas_de_exemplo/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Modo de teste&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha errada no Firebase mostra a mensagem única <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Zz@00000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_no_Firebase_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_no_Firebase_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

### ✅ TV ao Vivo com prévia do canal em foco e &quot;Canais vistos recentemente&quot; — 5/5

<details><summary>✅ Apertar OK com a prévia tocando abre o canal em tela cheia <sub>· 4,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então a prévia está tocando &quot;Canal 1 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apertar_OK_com_a_pr%C3%A9via_tocando_abre_o_canal_em_tela_cheia/passo-04.jpg" width="640" alt="evidência: Então a prévia está tocando &quot;Canal 1 HD&quot; sem som"></details></li>
<li>Quando pressiono a seta &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apertar_OK_com_a_pr%C3%A9via_tocando_abre_o_canal_em_tela_cheia/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apertar_OK_com_a_pr%C3%A9via_tocando_abre_o_canal_em_tela_cheia/passo-07.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Assistidos recentemente mostra os 3 últimos, do mais recente para o mais antigo <sub>· 8,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E assisti aos canais &quot;Canal 1 HD&quot;, &quot;Canal 3 HD&quot; e &quot;Canal 4 HD&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria &quot;Assistidos recentemente&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Assistidos recentemente · 3 canais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Assistidos_recentemente_mostra_os_3_%C3%BAltimos__do_mais_recente_para_o_mai/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Assistidos recentemente · 3 canais&quot;"></details></li>
<li><details><summary>📷 <b>E os canais aparecem nesta ordem: &quot;Canal 4 HD&quot;, &quot;Canal 3 HD&quot; e &quot;Canal 1 HD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Assistidos_recentemente_mostra_os_3_%C3%BAltimos__do_mais_recente_para_o_mai/passo-06.jpg" width="640" alt="evidência: E os canais aparecem nesta ordem: &quot;Canal 4 HD&quot;, &quot;Canal 3 HD&quot; e &quot;Canal 1 HD&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Canal fora do ar avisa dentro da prévia <sub>· 2,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco o canal &quot;Fora do Ar&quot;</li>
<li>E paro o foco no canal &quot;Canal Fora do Ar&quot;</li>
<li><details><summary>📷 <b>Então a prévia avisa &quot;fora do ar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_fora_do_ar_avisa_dentro_da_pr%C3%A9via/passo-05.jpg" width="640" alt="evidência: Então a prévia avisa &quot;fora do ar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular a prévia se encaixa sem barra de rolagem lateral <sub>· 4,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então a prévia está tocando &quot;Canal 1 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_se_encaixa_sem_barra_de_rolagem_lateral/passo-05.jpg" width="640" alt="evidência: Então a prévia está tocando &quot;Canal 1 HD&quot; sem som"></details></li>
<li><details><summary>📷 <b>E percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_se_encaixa_sem_barra_de_rolagem_lateral/passo-06-01.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_se_encaixa_sem_barra_de_rolagem_lateral/passo-06.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Parar o foco num canal toca a prévia sem som <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então a prévia está tocando &quot;Canal 1 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Parar_o_foco_num_canal_toca_a_pr%C3%A9via_sem_som/passo-04.jpg" width="640" alt="evidência: Então a prévia está tocando &quot;Canal 1 HD&quot; sem som"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;de novo no canal para tela cheia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Parar_o_foco_num_canal_toca_a_pr%C3%A9via_sem_som/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;de novo no canal para tela cheia&quot;"></details></li>
</ul>
</details>

### ✅ No player da série, botão Próximo episódio e contagem automática no fim — 7/7

<details><summary>✅ Cancelar a contagem deixa o episódio terminar sem pular <sub>· 9,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 1 da temporada 1</li>
<li>Quando pulo o vídeo para faltar 6 segundos</li>
<li>E toco em &quot;Cancelar&quot;</li>
<li><details><summary>📷 <b>Então não há contagem do próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cancelar_a_contagem_deixa_o_epis%C3%B3dio_terminar_sem_pular/passo-06.jpg" width="640" alt="evidência: Então não há contagem do próximo episódio"></details></li>
<li>Quando o vídeo termina</li>
<li><details><summary>📷 <b>Então o player mostra &quot;S01E01&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cancelar_a_contagem_deixa_o_epis%C3%B3dio_terminar_sem_pular/passo-08.jpg" width="640" alt="evidência: Então o player mostra &quot;S01E01&quot;"></details></li>
<li><details><summary>📷 <b>E não há contagem do próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cancelar_a_contagem_deixa_o_epis%C3%B3dio_terminar_sem_pular/passo-09.jpg" width="640" alt="evidência: E não há contagem do próximo episódio"></details></li>
</ul>
</details>
<details><summary>✅ Filme não tem botão Próximo episódio <sub>· 5,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_n%C3%A3o_tem_bot%C3%A3o_Pr%C3%B3ximo_epis%C3%B3dio/passo-06.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li><details><summary>📷 <b>E não há botão Próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_n%C3%A3o_tem_bot%C3%A3o_Pr%C3%B3ximo_epis%C3%B3dio/passo-07.jpg" width="640" alt="evidência: E não há botão Próximo episódio"></details></li>
</ul>
</details>
<details><summary>✅ No último episódio da série não há próximo nem contagem <sub>· 11,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 3 da temporada 2</li>
<li><details><summary>📷 <b>Então não há botão Próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_s%C3%A9rie_n%C3%A3o_h%C3%A1_pr%C3%B3ximo_nem_contagem/passo-04.jpg" width="640" alt="evidência: Então não há botão Próximo episódio"></details></li>
<li>Quando pulo o vídeo para faltar 6 segundos</li>
<li>E o vídeo termina</li>
<li><details><summary>📷 <b>Então o player mostra &quot;S02E03&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_s%C3%A9rie_n%C3%A3o_h%C3%A1_pr%C3%B3ximo_nem_contagem/passo-07.jpg" width="640" alt="evidência: Então o player mostra &quot;S02E03&quot;"></details></li>
<li><details><summary>📷 <b>E não há contagem do próximo episódio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_s%C3%A9rie_n%C3%A3o_h%C3%A1_pr%C3%B3ximo_nem_contagem/passo-08.jpg" width="640" alt="evidência: E não há contagem do próximo episódio"></details></li>
</ul>
</details>
<details><summary>✅ No último episódio da temporada, Próximo episódio passa para a temporada seguinte <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 6 da temporada 1</li>
<li>Quando toco em Próximo episódio</li>
<li><details><summary>📷 <b>Então o player mostra &quot;S02E01&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_%C3%BAltimo_epis%C3%B3dio_da_temporada__Pr%C3%B3ximo_epis%C3%B3dio_passa_para_a_temporad/passo-05.jpg" width="640" alt="evidência: Então o player mostra &quot;S02E01&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Nos créditos aparece o cartão com a cena do próximo episódio e o botão começa ele na hora <sub>· 3,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 1 da temporada 1</li>
<li>Quando pulo o vídeo para faltar 8 segundos</li>
<li><details><summary>📷 <b>Então aparece no canto o cartão do próximo episódio &quot;S01E02&quot; com a cena dele</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nos_cr%C3%A9ditos_aparece_o_cart%C3%A3o_com_a_cena_do_pr%C3%B3ximo_epis%C3%B3dio_e_o_bot%C3%A3o_/passo-05.jpg" width="640" alt="evidência: Então aparece no canto o cartão do próximo episódio &quot;S01E02&quot; com a cena dele"></details></li>
<li>Quando toco em Próximo episódio no cartão</li>
<li><details><summary>📷 <b>Então o player mostra &quot;S01E02&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nos_cr%C3%A9ditos_aparece_o_cart%C3%A3o_com_a_cena_do_pr%C3%B3ximo_epis%C3%B3dio_e_o_bot%C3%A3o_/passo-07.jpg" width="640" alt="evidência: Então o player mostra &quot;S01E02&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nos_cr%C3%A9ditos_aparece_o_cart%C3%A3o_com_a_cena_do_pr%C3%B3ximo_epis%C3%B3dio_e_o_bot%C3%A3o_/passo-08.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Perto do fim aparece a contagem e o próximo começa sozinho <sub>· 8,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 1 da temporada 1</li>
<li>Quando pulo o vídeo para faltar 6 segundos</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Próximo episódio em&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perto_do_fim_aparece_a_contagem_e_o_pr%C3%B3ximo_come%C3%A7a_sozinho/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Próximo episódio em&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Cancelar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perto_do_fim_aparece_a_contagem_e_o_pr%C3%B3ximo_come%C3%A7a_sozinho/passo-06.jpg" width="640" alt="evidência: E vejo o botão &quot;Cancelar&quot;"></details></li>
<li><details><summary>📷 <b>E o player mostra &quot;S01E02&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perto_do_fim_aparece_a_contagem_e_o_pr%C3%B3ximo_come%C3%A7a_sozinho/passo-07.jpg" width="640" alt="evidência: E o player mostra &quot;S01E02&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Próximo episódio começa o episódio seguinte <sub>· 4,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 1 da temporada 1</li>
<li>Quando toco em Próximo episódio</li>
<li><details><summary>📷 <b>Então o player mostra &quot;S01E02&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Pr%C3%B3ximo_epis%C3%B3dio_come%C3%A7a_o_epis%C3%B3dio_seguinte/passo-05.jpg" width="640" alt="evidência: Então o player mostra &quot;S01E02&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Pr%C3%B3ximo_epis%C3%B3dio_come%C3%A7a_o_epis%C3%B3dio_seguinte/passo-06.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>

### ✅ Atalho Episódios no rodapé do player — 5/5

<details><summary>✅ Episódios mostra a lista da temporada com o episódio atual destacado <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li>Quando toco em Episódios na barra do player</li>
<li><details><summary>📷 <b>Então vejo 6 episódios no painel</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Epis%C3%B3dios_mostra_a_lista_da_temporada_com_o_epis%C3%B3dio_atual_destacado/passo-05.jpg" width="640" alt="evidência: Então vejo 6 episódios no painel"></details></li>
<li><details><summary>📷 <b>E o episódio destacado é &quot;E2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Epis%C3%B3dios_mostra_a_lista_da_temporada_com_o_epis%C3%B3dio_atual_destacado/passo-06.jpg" width="640" alt="evidência: E o episódio destacado é &quot;E2&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Escolher outro episódio no painel começa sem voltar para o detalhe <sub>· 4,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li>Quando toco em Episódios na barra do player</li>
<li>E escolho o episódio &quot;E4&quot; no painel</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escolher_outro_epis%C3%B3dio_no_painel_come%C3%A7a_sem_voltar_para_o_detalhe/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o player mostra &quot;S01E04&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escolher_outro_epis%C3%B3dio_no_painel_come%C3%A7a_sem_voltar_para_o_detalhe/passo-07.jpg" width="640" alt="evidência: E o player mostra &quot;S01E04&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escolher_outro_epis%C3%B3dio_no_painel_come%C3%A7a_sem_voltar_para_o_detalhe/passo-08.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ No celular a barra do player e a lista de episódios cabem na tela <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li>Quando toco em Episódios na barra do player</li>
<li><details><summary>📷 <b>Então vejo 6 episódios no painel</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_barra_do_player_e_a_lista_de_epis%C3%B3dios_cabem_na_tela/passo-06.jpg" width="640" alt="evidência: Então vejo 6 episódios no painel"></details></li>
<li><details><summary>📷 <b>E percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_barra_do_player_e_a_lista_de_epis%C3%B3dios_cabem_na_tela/passo-07-01.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_barra_do_player_e_a_lista_de_epis%C3%B3dios_cabem_na_tela/passo-07.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Recarregar (em Reportar &gt; Travando ou carregando) volta o vídeo do mesmo ponto <sub>· 4,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o vídeo está em 15 segundos</li>
<li>E toco em Recarregar no Reportar</li>
<li><details><summary>📷 <b>Então o vídeo recarrega e volta a tocar de 15 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Recarregar__em_Reportar___Travando_ou_carregando__volta_o_v%C3%ADdeo_do_mesm/passo-09.jpg" width="640" alt="evidência: Então o vídeo recarrega e volta a tocar de 15 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Recarregar um canal ao vivo reabre o canal <sub>· 3,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E busco o canal &quot;Canal 1 HD&quot;</li>
<li>E abro o primeiro canal</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o vídeo está em 0 segundos</li>
<li>E toco em Recarregar na barra do player</li>
<li><details><summary>📷 <b>Então o vídeo recarrega e volta a tocar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Recarregar_um_canal_ao_vivo_reabre_o_canal/passo-08.jpg" width="640" alt="evidência: Então o vídeo recarrega e volta a tocar"></details></li>
</ul>
</details>

### ✅ Botão Assistir trailer no detalhe — 3/3

<details><summary>✅ Título com trailer mostra o botão e o trailer abre em tela cheia <sub>· 3,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Assistir trailer&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__T%C3%ADtulo_com_trailer_mostra_o_bot%C3%A3o_e_o_trailer_abre_em_tela_cheia/passo-05.jpg" width="640" alt="evidência: Então vejo o botão &quot;Assistir trailer&quot;"></details></li>
<li>Quando toco em &quot;Assistir trailer&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;trailer.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__T%C3%ADtulo_com_trailer_mostra_o_bot%C3%A3o_e_o_trailer_abre_em_tela_cheia/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;trailer.html&quot;"></details></li>
<li><details><summary>📷 <b>E o trailer do YouTube &quot;aqz-KE-bpKQ&quot; está em tela cheia</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__T%C3%ADtulo_com_trailer_mostra_o_bot%C3%A3o_e_o_trailer_abre_em_tela_cheia/passo-08.jpg" width="640" alt="evidência: E o trailer do YouTube &quot;aqz-KE-bpKQ&quot; está em tela cheia"></details></li>
</ul>
</details>
<details><summary>✅ Título sem trailer não mostra o botão <sub>· 6,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Formato Estranho&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Sinopse do filme vinda do provedor&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__T%C3%ADtulo_sem_trailer_n%C3%A3o_mostra_o_bot%C3%A3o/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Sinopse do filme vinda do provedor&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o botão &quot;Assistir trailer&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__T%C3%ADtulo_sem_trailer_n%C3%A3o_mostra_o_bot%C3%A3o/passo-06.jpg" width="640" alt="evidência: E não vejo o botão &quot;Assistir trailer&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Voltar do trailer retorna ao detalhe <sub>· 3,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir trailer&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;trailer.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_trailer_retorna_ao_detalhe/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;trailer.html&quot;"></details></li>
<li>Quando pressiono a seta &quot;Escape&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;detalhe.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_trailer_retorna_ao_detalhe/passo-08.jpg" width="640" alt="evidência: Então estou na página &quot;detalhe.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Assistir trailer&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_do_trailer_retorna_ao_detalhe/passo-09.jpg" width="640" alt="evidência: E vejo o botão &quot;Assistir trailer&quot;"></details></li>
</ul>
</details>

### ✅ Teclado na tela para buscar com o controle remoto — 6/6

<details><summary>✅ Apagar tira a última letra e Limpar esvazia o campo <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li>E digito no teclado da tela as teclas c, a, s, a</li>
<li>E toco na tecla &quot;Apagar&quot;</li>
<li><details><summary>📷 <b>Então o campo de busca mostra &quot;cas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_tira_a_%C3%BAltima_letra_e_Limpar_esvazia_o_campo/passo-06.jpg" width="640" alt="evidência: Então o campo de busca mostra &quot;cas&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Casamento por Engano&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_tira_a_%C3%BAltima_letra_e_Limpar_esvazia_o_campo/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Casamento por Engano&quot;"></details></li>
<li>Quando toco na tecla &quot;Limpar&quot;</li>
<li><details><summary>📷 <b>Então o campo de busca está vazio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_tira_a_%C3%BAltima_letra_e_Limpar_esvazia_o_campo/passo-09.jpg" width="640" alt="evidência: Então o campo de busca está vazio"></details></li>
</ul>
</details>
<details><summary>✅ Digitar &quot;ação&quot; com acento e cedilha <sub>· 2,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li>E digito no teclado da tela as teclas a, ç, Acentos, ã, Letras, o</li>
<li><details><summary>📷 <b>Então o campo de busca mostra &quot;ação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar__a%C3%A7%C3%A3o__com_acento_e_cedilha/passo-05.jpg" width="640" alt="evidência: Então o campo de busca mostra &quot;ação&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esc fecha o teclado e o texto fica <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li>E digito no teclado da tela as teclas c, a, s</li>
<li>E pressiono a seta &quot;Escape&quot;</li>
<li><details><summary>📷 <b>Então o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_o_teclado_e_o_texto_fica/passo-06.jpg" width="640" alt="evidência: Então o teclado na tela está fechado"></details></li>
<li><details><summary>📷 <b>E o campo de busca mostra &quot;cas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_o_teclado_e_o_texto_fica/passo-07.jpg" width="640" alt="evidência: E o campo de busca mostra &quot;cas&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_o_teclado_e_o_texto_fica/passo-08.jpg" width="640" alt="evidência: E estou na página &quot;filmes.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV o foco na busca abre o teclado e as setas andam pelas teclas <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li><details><summary>📷 <b>Então o teclado na tela está aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_o_foco_na_busca_abre_o_teclado_e_as_setas_andam_pelas_teclas/passo-04.jpg" width="640" alt="evidência: Então o teclado na tela está aberto"></details></li>
<li>Quando pressiono a seta &quot;ArrowDown&quot;</li>
<li><details><summary>📷 <b>Então a tecla em foco é &quot;a&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_o_foco_na_busca_abre_o_teclado_e_as_setas_andam_pelas_teclas/passo-06.jpg" width="640" alt="evidência: Então a tecla em foco é &quot;a&quot;"></details></li>
<li>Quando pressiono a seta &quot;ArrowRight&quot;</li>
<li><details><summary>📷 <b>Então a tecla em foco é &quot;b&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_o_foco_na_busca_abre_o_teclado_e_as_setas_andam_pelas_teclas/passo-08.jpg" width="640" alt="evidência: Então a tecla em foco é &quot;b&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular o campo usa o teclado do próprio aparelho <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E toco no campo de busca</li>
<li><details><summary>📷 <b>Então o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_campo_usa_o_teclado_do_pr%C3%B3prio_aparelho/passo-05.jpg" width="640" alt="evidência: Então o teclado na tela está fechado"></details></li>
</ul>
</details>
<details><summary>✅ No computador, mesmo com a janela grande, o campo usa o teclado de verdade <sub>· 2,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou num computador de 1920x1080</li>
<li>E que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>Quando o foco entra no campo de busca</li>
<li><details><summary>📷 <b>Então o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_computador__mesmo_com_a_janela_grande__o_campo_usa_o_teclado_de_verd/passo-05.jpg" width="640" alt="evidência: Então o teclado na tela está fechado"></details></li>
</ul>
</details>

### ✅ O site publicado está no ar e protegido — 4/4

<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 0,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

### ✅ Painel do administrador em endereço próprio — 18/18

<details><summary>✅ A lista guardada pelo administrador volta nos aparelhos dele, mas o cliente NÃO a recebe <sub>· 3,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que o administrador publicou a lista de teste para todos</li>
<li>E vejo o texto &quot;299 filmes&quot;</li>
<li>Quando abro outro aparelho sem lista</li>
<li>E entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_lista_guardada_pelo_administrador_volta_nos_aparelhos_dele__mas_o_cli/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E a lista deste aparelho não tem filmes do administrador</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_lista_guardada_pelo_administrador_volta_nos_aparelhos_dele__mas_o_cli/passo-06.jpg" width="640" alt="evidência: E a lista deste aparelho não tem filmes do administrador"></details></li>
</ul>
</details>
<details><summary>✅ Assinaturas perto de vencer aparecem na lista de cobrança <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou em Pagamentos no painel do administrador</li>
<li><details><summary>📷 <b>Então o usuário &quot;5511911111111&quot; aparece na lista de vencimentos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Assinaturas_perto_de_vencer_aparecem_na_lista_de_cobran%C3%A7a/passo-02.jpg" width="640" alt="evidência: Então o usuário &quot;5511911111111&quot; aparece na lista de vencimentos"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Vencidos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Assinaturas_perto_de_vencer_aparecem_na_lista_de_cobran%C3%A7a/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Vencidos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Baixa com valor inválido ou para o administrador é recusada com mensagem clara <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou em Pagamentos no painel do administrador</li>
<li>Quando dou baixa ao usuário &quot;5511933333333&quot; de &quot;abc&quot; no plano &quot;Mensal&quot; pago por &quot;Pix&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Digite o valor recebido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Baixa_com_valor_inv%C3%A1lido_ou_para_o_administrador_%C3%A9_recusada_com_mensage/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Digite o valor recebido&quot;"></details></li>
<li>Quando dou baixa ao usuário &quot;5511982069969&quot; de &quot;49,90&quot; no plano &quot;Mensal&quot; pago por &quot;Pix&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;O administrador não tem plano a pagar.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Baixa_com_valor_inv%C3%A1lido_ou_para_o_administrador_%C3%A9_recusada_com_mensage/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;O administrador não tem plano a pagar.&quot;"></details></li>
<li><details><summary>📷 <b>E o indicador &quot;receitaMes&quot; mostra R$ 0,00</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Baixa_com_valor_inv%C3%A1lido_ou_para_o_administrador_%C3%A9_recusada_com_mensage/passo-06.jpg" width="640" alt="evidência: E o indicador &quot;receitaMes&quot; mostra R$ 0,00"></details></li>
</ul>
</details>
<details><summary>✅ Bloquear um cliente pede confirmação e ele não entra mais <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou no painel do administrador</li>
<li>Quando toco em &quot;Bloquear&quot; no usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Confirmar bloqueio&quot; no usuário &quot;5511911111111&quot;</li>
<li><details><summary>📷 <b>Então o usuário &quot;5511911111111&quot; aparece como &quot;Bloqueado&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Bloquear_um_cliente_pede_confirma%C3%A7%C3%A3o_e_ele_n%C3%A3o_entra_mais/passo-04.jpg" width="640" alt="evidência: Então o usuário &quot;5511911111111&quot; aparece como &quot;Bloqueado&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Usuário 5511911111111 bloqueado.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Bloquear_um_cliente_pede_confirma%C3%A7%C3%A3o_e_ele_n%C3%A3o_entra_mais/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Usuário 5511911111111 bloqueado.&quot;"></details></li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li>E toco exatamente em &quot;Sair da conta&quot;</li>
<li>E entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Bloquear_um_cliente_pede_confirma%C3%A7%C3%A3o_e_ele_n%C3%A3o_entra_mais/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Buscar e filtrar usuários <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou no painel do administrador</li>
<li>Quando escolho &quot;Vencidos&quot;</li>
<li><details><summary>📷 <b>Então o usuário &quot;5511933333333&quot; aparece como &quot;Vencido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Buscar_e_filtrar_usu%C3%A1rios/passo-03.jpg" width="640" alt="evidência: Então o usuário &quot;5511933333333&quot; aparece como &quot;Vencido&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;5511911111111&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Buscar_e_filtrar_usu%C3%A1rios/passo-04.jpg" width="640" alt="evidência: E não vejo o texto &quot;5511911111111&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cliente não entra no painel <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente</li>
<li>Quando abro a página &quot;/admin.html&quot;</li>
<li><details><summary>📷 <b>Então sou mandado embora da página &quot;admin.html&quot; sem ver dados de usuários</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cliente_n%C3%A3o_entra_no_painel/passo-03.jpg" width="640" alt="evidência: Então sou mandado embora da página &quot;admin.html&quot; sem ver dados de usuários"></details></li>
</ul>
</details>
<details><summary>✅ Dar baixa num usuário vencido renova o plano do app e entra na receita do mês <sub>· 1,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou em Pagamentos no painel do administrador</li>
<li>Quando dou baixa ao usuário &quot;5511933333333&quot; de &quot;49,90&quot; no plano &quot;Mensal&quot; pago por &quot;Pix&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Baixa registrada: 5511933333333&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dar_baixa_num_usu%C3%A1rio_vencido_renova_o_plano_do_app_e_entra_na_receita_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Baixa registrada: 5511933333333&quot;"></details></li>
<li><details><summary>📷 <b>E o indicador &quot;receitaMes&quot; mostra R$ 49,90</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dar_baixa_num_usu%C3%A1rio_vencido_renova_o_plano_do_app_e_entra_na_receita_/passo-04.jpg" width="640" alt="evidência: E o indicador &quot;receitaMes&quot; mostra R$ 49,90"></details></li>
<li>Quando escolho &quot;Usuários&quot;</li>
<li><details><summary>📷 <b>Então o usuário &quot;5511933333333&quot; aparece como &quot;Ativo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dar_baixa_num_usu%C3%A1rio_vencido_renova_o_plano_do_app_e_entra_na_receita_/passo-06.jpg" width="640" alt="evidência: Então o usuário &quot;5511933333333&quot; aparece como &quot;Ativo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Estornar uma baixa tira da receita e devolve o usuário a Vencido <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou em Pagamentos no painel do administrador</li>
<li>Quando dou baixa ao usuário &quot;5511933333333&quot; de &quot;49,90&quot; no plano &quot;Mensal&quot; pago por &quot;Pix&quot;</li>
<li>E toco em &quot;Estornar&quot; no pagamento do usuário &quot;5511933333333&quot;</li>
<li>E toco em &quot;Confirmar estorno&quot; no pagamento do usuário &quot;5511933333333&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;estornado&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Estornar_uma_baixa_tira_da_receita_e_devolve_o_usu%C3%A1rio_a_Vencido/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;estornado&quot;"></details></li>
<li><details><summary>📷 <b>E o indicador &quot;receitaMes&quot; mostra R$ 0,00</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Estornar_uma_baixa_tira_da_receita_e_devolve_o_usu%C3%A1rio_a_Vencido/passo-06.jpg" width="640" alt="evidência: E o indicador &quot;receitaMes&quot; mostra R$ 0,00"></details></li>
<li>Quando escolho &quot;Usuários&quot;</li>
<li><details><summary>📷 <b>Então o usuário &quot;5511933333333&quot; aparece como &quot;Vencido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Estornar_uma_baixa_tira_da_receita_e_devolve_o_usu%C3%A1rio_a_Vencido/passo-08.jpg" width="640" alt="evidência: Então o usuário &quot;5511933333333&quot; aparece como &quot;Vencido&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Liberar um cliente bloqueado <sub>· 1,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou no painel do administrador</li>
<li>Quando toco em &quot;Bloquear&quot; no usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Confirmar bloqueio&quot; no usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Liberar&quot; no usuário &quot;5511911111111&quot;</li>
<li><details><summary>📷 <b>Então o usuário &quot;5511911111111&quot; aparece como &quot;Ativo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Liberar_um_cliente_bloqueado/passo-05.jpg" width="640" alt="evidência: Então o usuário &quot;5511911111111&quot; aparece como &quot;Ativo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Usuário 5511911111111 liberado.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Liberar_um_cliente_bloqueado/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Usuário 5511911111111 liberado.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O administrador abre o painel pelo endereço próprio e vê os usuários <sub>· 1,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou no painel do administrador</li>
<li><details><summary>📷 <b>Então o usuário &quot;5511911111111&quot; aparece como &quot;Ativo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_abre_o_painel_pelo_endere%C3%A7o_pr%C3%B3prio_e_v%C3%AA_os_usu%C3%A1rios/passo-02.jpg" width="640" alt="evidência: Então o usuário &quot;5511911111111&quot; aparece como &quot;Ativo&quot;"></details></li>
<li><details><summary>📷 <b>E o usuário &quot;5511933333333&quot; aparece como &quot;Vencido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_abre_o_painel_pelo_endere%C3%A7o_pr%C3%B3prio_e_v%C3%AA_os_usu%C3%A1rios/passo-03.jpg" width="640" alt="evidência: E o usuário &quot;5511933333333&quot; aparece como &quot;Vencido&quot;"></details></li>
<li><details><summary>📷 <b>E o usuário &quot;5511982069969&quot; aparece como &quot;Administrador&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_abre_o_painel_pelo_endere%C3%A7o_pr%C3%B3prio_e_v%C3%AA_os_usu%C3%A1rios/passo-04.jpg" width="640" alt="evidência: E o usuário &quot;5511982069969&quot; aparece como &quot;Administrador&quot;"></details></li>
<li><details><summary>📷 <b>E o usuário &quot;5511982069969&quot; não tem o botão &quot;Bloquear&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_abre_o_painel_pelo_endere%C3%A7o_pr%C3%B3prio_e_v%C3%AA_os_usu%C3%A1rios/passo-05.jpg" width="640" alt="evidência: E o usuário &quot;5511982069969&quot; não tem o botão &quot;Bloquear&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O administrador confere a programação dos canais da lista (issue #305) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;Admin&quot;</li>
<li>Quando abro a página &quot;/admin.html&quot;</li>
<li>E escolho &quot;Minha lista&quot;</li>
<li>E toco em &quot;Conferir programação&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;canais testados têm programa&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_confere_a_programa%C3%A7%C3%A3o_dos_canais_da_lista__issue__305_/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;canais testados têm programa&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Este aparelho usa o banco: DEV (cinehometv-dev)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_confere_a_programa%C3%A7%C3%A3o_dos_canais_da_lista__issue__305_/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Este aparelho usa o banco: DEV (cinehometv-dev)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O administrador escolhe as Indicações da Semana e elas aparecem na TV ao Vivo (#126) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;Admin&quot;</li>
<li>Quando abro a página &quot;/admin.html&quot;</li>
<li>E escolho &quot;Indicações da Semana&quot;</li>
<li>E escrevo as indicações &quot;Canal 1 HD&quot;</li>
<li>E toco em &quot;Salvar indicações&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Indicações salvas: 1 canal(is).&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_escolhe_as_Indica%C3%A7%C3%B5es_da_Semana_e_elas_aparecem_na_TV_a/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Indicações salvas: 1 canal(is).&quot;"></details></li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Indicações da Semana&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais mostra só &quot;Canal 1 HD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_escolhe_as_Indica%C3%A7%C3%B5es_da_Semana_e_elas_aparecem_na_TV_a/passo-09.jpg" width="640" alt="evidência: Então a coluna de canais mostra só &quot;Canal 1 HD&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O pedido do cliente chega ao painel e a baixa já vem preenchida com o preço da tabela <sub>· 2,8s (novo) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li>E escolho &quot;Semestral&quot;</li>
<li>E escolho &quot;3 Telas&quot;</li>
<li>E toco em &quot;Pedir este plano&quot;</li>
<li>E abro a página &quot;/perfil.html&quot;</li>
<li>E toco exatamente em &quot;Sair da conta&quot;</li>
<li>E entro com o usuário &quot;5511982069969&quot; e a senha &quot;Teste@123&quot;</li>
<li>E abro a página &quot;/admin.html&quot;</li>
<li>E escolho &quot;Pagamentos&quot;</li>
<li><details><summary>📷 <b>Então o pedido do usuário &quot;5511911111111&quot; aparece na lista de pedidos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_pedido_do_cliente_chega_ao_painel_e_a_baixa_j%C3%A1_vem_preenchida_com_o_p/passo-11.jpg" width="640" alt="evidência: Então o pedido do usuário &quot;5511911111111&quot; aparece na lista de pedidos"></details></li>
<li>Quando toco em &quot;Dar baixa&quot; no pedido do usuário &quot;5511911111111&quot;</li>
<li><details><summary>📷 <b>Então o campo de valor da baixa mostra &quot;381,99&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_pedido_do_cliente_chega_ao_painel_e_a_baixa_j%C3%A1_vem_preenchida_com_o_p/passo-13.jpg" width="640" alt="evidência: Então o campo de valor da baixa mostra &quot;381,99&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O valor da baixa já vem da tabela de preços e continua editável <sub>· 1,7s (novo) · Regressão</sub></summary>

<ul>
<li>Dado que estou em Pagamentos no painel do administrador</li>
<li><details><summary>📷 <b>Então o campo de valor da baixa mostra &quot;29,99&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_valor_da_baixa_j%C3%A1_vem_da_tabela_de_pre%C3%A7os_e_continua_edit%C3%A1vel/passo-02.jpg" width="640" alt="evidência: Então o campo de valor da baixa mostra &quot;29,99&quot;"></details></li>
<li>Quando escolho &quot;Anual&quot;</li>
<li>E escolho &quot;3 telas&quot;</li>
<li><details><summary>📷 <b>Então o campo de valor da baixa mostra &quot;674,99&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_valor_da_baixa_j%C3%A1_vem_da_tabela_de_pre%C3%A7os_e_continua_edit%C3%A1vel/passo-05.jpg" width="640" alt="evidência: Então o campo de valor da baixa mostra &quot;674,99&quot;"></details></li>
<li>Quando dou baixa ao usuário &quot;5511933333333&quot; de &quot;600,00&quot; no plano &quot;Anual&quot; pago por &quot;Pix&quot;</li>
<li><details><summary>📷 <b>Então o indicador &quot;receitaMes&quot; mostra R$ 600,00</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_valor_da_baixa_j%C3%A1_vem_da_tabela_de_pre%C3%A7os_e_continua_edit%C3%A1vel/passo-07.jpg" width="640" alt="evidência: Então o indicador &quot;receitaMes&quot; mostra R$ 600,00"></details></li>
</ul>
</details>
<details><summary>✅ Relatórios mostram os totais dos usuários <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou no painel do administrador</li>
<li>Quando escolho &quot;Relatórios&quot;</li>
<li><details><summary>📷 <b>Então o indicador &quot;total&quot; mostra 5</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Relat%C3%B3rios_mostram_os_totais_dos_usu%C3%A1rios/passo-03.jpg" width="640" alt="evidência: Então o indicador &quot;total&quot; mostra 5"></details></li>
<li><details><summary>📷 <b>E o indicador &quot;ativos&quot; mostra 3</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Relat%C3%B3rios_mostram_os_totais_dos_usu%C3%A1rios/passo-04.jpg" width="640" alt="evidência: E o indicador &quot;ativos&quot; mostra 3"></details></li>
<li><details><summary>📷 <b>E o indicador &quot;vencidos&quot; mostra 1</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Relat%C3%B3rios_mostram_os_totais_dos_usu%C3%A1rios/passo-05.jpg" width="640" alt="evidência: E o indicador &quot;vencidos&quot; mostra 1"></details></li>
<li><details><summary>📷 <b>E o indicador &quot;bloqueados&quot; mostra 0</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Relat%C3%B3rios_mostram_os_totais_dos_usu%C3%A1rios/passo-06.jpg" width="640" alt="evidência: E o indicador &quot;bloqueados&quot; mostra 0"></details></li>
</ul>
</details>
<details><summary>✅ Saúde do sistema destaca a piora de desempenho com alerta e a medida em Atenção <sub>· 1,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na Saúde do sistema com o histórico do CI &quot;indice-ci-atencao.json&quot;</li>
<li><details><summary>📷 <b>Então vejo o alerta de nível &quot;atencao&quot; com o texto &quot;DEV: desempenho em atenção&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_destaca_a_piora_de_desempenho_com_alerta_e_a_medida_em/passo-02.jpg" width="640" alt="evidência: Então vejo o alerta de nível &quot;atencao&quot; com o texto &quot;DEV: desempenho em atenção&quot;"></details></li>
<li><details><summary>📷 <b>E a medida &quot;carga-25&quot; está em &quot;atencao&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_destaca_a_piora_de_desempenho_com_alerta_e_a_medida_em/passo-03.jpg" width="640" alt="evidência: E a medida &quot;carga-25&quot; está em &quot;atencao&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;122% pior&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_destaca_a_piora_de_desempenho_com_alerta_e_a_medida_em/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;122% pior&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Tudo certo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_destaca_a_piora_de_desempenho_com_alerta_e_a_medida_em/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Tudo certo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Saúde do sistema mostra o CI de DEV e PROD e o desempenho bom sem alertas <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na Saúde do sistema com o histórico do CI &quot;indice-ci-bom.json&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Tudo certo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_mostra_o_CI_de_DEV_e_PROD_e_o_desempenho_bom_sem_alert/passo-02.jpg" width="640" alt="evidência: Então vejo o texto &quot;Tudo certo&quot;"></details></li>
<li><details><summary>📷 <b>E o cartão &quot;DEV&quot; do CI mostra &quot;Passou&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_mostra_o_CI_de_DEV_e_PROD_e_o_desempenho_bom_sem_alert/passo-03.jpg" width="640" alt="evidência: E o cartão &quot;DEV&quot; do CI mostra &quot;Passou&quot;"></details></li>
<li><details><summary>📷 <b>E o cartão &quot;PROD&quot; do CI mostra &quot;não medido em produção&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_mostra_o_CI_de_DEV_e_PROD_e_o_desempenho_bom_sem_alert/passo-04.jpg" width="640" alt="evidência: E o cartão &quot;PROD&quot; do CI mostra &quot;não medido em produção&quot;"></details></li>
<li><details><summary>📷 <b>E a medida &quot;carga-25&quot; está em &quot;bom&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sa%C3%BAde_do_sistema_mostra_o_CI_de_DEV_e_PROD_e_o_desempenho_bom_sem_alert/passo-05.jpg" width="640" alt="evidência: E a medida &quot;carga-25&quot; está em &quot;bom&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sem lista publicada o cliente entra na demonstração <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_lista_publicada_o_cliente_entra_na_demonstra%C3%A7%C3%A3o/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Novo perfil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_lista_publicada_o_cliente_entra_na_demonstra%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Novo perfil&quot;"></details></li>
</ul>
</details>

### ✅ TV ao Vivo em colunas — 31/31

<details><summary>✅ 1º clique no canal abre a prévia e o 2º clique no mesmo canal abre em tela cheia <sub>· 3,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E clico uma vez no canal &quot;Canal 3 HD&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;tv.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__1%C2%BA_clique_no_canal_abre_a_pr%C3%A9via_e_o_2%C2%BA_clique_no_mesmo_canal_abre_em_t/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;tv.html&quot;"></details></li>
<li><details><summary>📷 <b>E a prévia está tocando &quot;Canal 3 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__1%C2%BA_clique_no_canal_abre_a_pr%C3%A9via_e_o_2%C2%BA_clique_no_mesmo_canal_abre_em_t/passo-05.jpg" width="640" alt="evidência: E a prévia está tocando &quot;Canal 3 HD&quot; sem som"></details></li>
<li>Quando clico uma vez no canal &quot;Canal 3 HD&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__1%C2%BA_clique_no_canal_abre_a_pr%C3%A9via_e_o_2%C2%BA_clique_no_mesmo_canal_abre_em_t/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A busca da coluna de canais só procura dentro da categoria escolhida <sub>· 3,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Esportes&quot;</li>
<li>E busco &quot;esporte&quot; na coluna de canais</li>
<li><details><summary>📷 <b>Então a coluna de canais mostra só &quot;Esporte Max&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_da_coluna_de_canais_s%C3%B3_procura_dentro_da_categoria_escolhida/passo-05.jpg" width="640" alt="evidência: Então a coluna de canais mostra só &quot;Esporte Max&quot;"></details></li>
<li>Quando busco &quot;fora do ar&quot; na coluna de canais</li>
<li><details><summary>📷 <b>Então a coluna de canais está vazia com o aviso &quot;Nenhum canal com esse nome nesta categoria.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_da_coluna_de_canais_s%C3%B3_procura_dentro_da_categoria_escolhida/passo-07.jpg" width="640" alt="evidência: Então a coluna de canais está vazia com o aviso &quot;Nenhum canal com esse nome nesta categoria.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A busca da coluna de categorias só procura categorias <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E busco &quot;espor&quot; na coluna de categorias</li>
<li><details><summary>📷 <b>Então a coluna de categorias mostra só &quot;Esportes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_da_coluna_de_categorias_s%C3%B3_procura_categorias/passo-04.jpg" width="640" alt="evidência: Então a coluna de categorias mostra só &quot;Esportes&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A linha do canal mostra a barrinha colorida de quanto do programa de agora já passou (#127) <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então a linha do canal &quot;Canal 1 HD&quot; tem a barrinha colorida de progresso</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_linha_do_canal_mostra_a_barrinha_colorida_de_quanto_do_programa_de_ag/passo-03.jpg" width="640" alt="evidência: Então a linha do canal &quot;Canal 1 HD&quot; tem a barrinha colorida de progresso"></details></li>
</ul>
</details>
<details><summary>✅ A linha do canal mostra o programa que está passando agora <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então a linha do canal &quot;Canal 1 HD&quot; mostra o programa de agora &quot;Programa de agora&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_linha_do_canal_mostra_o_programa_que_est%C3%A1_passando_agora/passo-03.jpg" width="640" alt="evidência: Então a linha do canal &quot;Canal 1 HD&quot; mostra o programa de agora &quot;Programa de agora&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A lista mostra antes do clique quais canais guardam programas que já passaram (#393) <sub>· 3,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então a linha do canal &quot;Canal 1 HD&quot; mostra o selo &quot;⏪ 3d&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_lista_mostra_antes_do_clique_quais_canais_guardam_programas_que_j%C3%A1_pa/passo-03.jpg" width="640" alt="evidência: Então a linha do canal &quot;Canal 1 HD&quot; mostra o selo &quot;⏪ 3d&quot;"></details></li>
<li><details><summary>📷 <b>E a linha do canal &quot;Canal 3 HD&quot; não mostra selo de gravação</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_lista_mostra_antes_do_clique_quais_canais_guardam_programas_que_j%C3%A1_pa/passo-04.jpg" width="640" alt="evidência: E a linha do canal &quot;Canal 3 HD&quot; não mostra selo de gravação"></details></li>
<li>Quando paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Você pode assistir programas dos últimos 3 dias.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_lista_mostra_antes_do_clique_quais_canais_guardam_programas_que_j%C3%A1_pa/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Você pode assistir programas dos últimos 3 dias.&quot;"></details></li>
<li>Quando paro o foco no canal &quot;Canal 3 HD&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Este canal não guarda programas que já passaram.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_lista_mostra_antes_do_clique_quais_canais_guardam_programas_que_j%C3%A1_pa/passo-08.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Este canal não guarda programas que já passaram.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A programação tem abas de data e o canal mostra horário e programa (#173) <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 3 HD&quot;</li>
<li><details><summary>📷 <b>Então a linha do canal &quot;Canal 3 HD&quot; mostra horário &quot;às&quot; e o nome do programa</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_programa%C3%A7%C3%A3o_tem_abas_de_data_e_o_canal_mostra_hor%C3%A1rio_e_programa___17/passo-04.jpg" width="640" alt="evidência: Então a linha do canal &quot;Canal 3 HD&quot; mostra horário &quot;às&quot; e o nome do programa"></details></li>
<li><details><summary>📷 <b>E a programação tem a aba de hoje marcada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_programa%C3%A7%C3%A3o_tem_abas_de_data_e_o_canal_mostra_hor%C3%A1rio_e_programa___17/passo-05.jpg" width="640" alt="evidência: E a programação tem a aba de hoje marcada"></details></li>
</ul>
</details>
<details><summary>✅ A qualidade que não abre desce sozinha para a próxima <sub>· 4,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E busco &quot;max&quot; na coluna de canais</li>
<li>E abro o canal &quot;Esporte Max&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_qualidade_que_n%C3%A3o_abre_desce_sozinha_para_a_pr%C3%B3xima/passo-05.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li><details><summary>📷 <b>E o botão Qualidade mostra &quot;Automática · FHD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_qualidade_que_n%C3%A3o_abre_desce_sozinha_para_a_pr%C3%B3xima/passo-06.jpg" width="640" alt="evidência: E o botão Qualidade mostra &quot;Automática · FHD&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Barra de ícones do canal e o botão Programação <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E pressiono a seta &quot;ArrowDown&quot;</li>
<li><details><summary>📷 <b>Então os ícones da barra do player são &quot;Canais, Programação, Favorito, Filmes, Séries, Buscar, Faixa de legenda, Faixa de áudio, Diagnóstico&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Barra_de_%C3%ADcones_do_canal_e_o_bot%C3%A3o_Programa%C3%A7%C3%A3o/passo-06.jpg" width="640" alt="evidência: Então os ícones da barra do player são &quot;Canais, Programação, Favorito, Filmes, Séries, Buscar, Faixa de legenda, Faixa de áudio, Diagnóstico&quot;"></details></li>
<li>Quando toco no ícone &quot;Programação&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Programação · Canal 1 HD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Barra_de_%C3%ADcones_do_canal_e_o_bot%C3%A3o_Programa%C3%A7%C3%A3o/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Programação · Canal 1 HD&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Barra de ícones no topo da TV ao Vivo <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Ordenar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Barra_de_%C3%ADcones_no_topo_da_TV_ao_Vivo/passo-03.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Ordenar&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o botão Início</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Barra_de_%C3%ADcones_no_topo_da_TV_ao_Vivo/passo-04.jpg" width="640" alt="evidência: E não vejo o botão Início"></details></li>
<li><details><summary>📷 <b>E o menu lateral tem &quot;Início, TV ao Vivo, Filmes, Séries, Kids, Esportes, Perfil, Configurações, Sair&quot; e não há barra no topo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Barra_de_%C3%ADcones_no_topo_da_TV_ao_Vivo/passo-05.jpg" width="640" alt="evidência: E o menu lateral tem &quot;Início, TV ao Vivo, Filmes, Séries, Kids, Esportes, Perfil, Configurações, Sair&quot; e não há barra no topo"></details></li>
</ul>
</details>
<details><summary>✅ Canais repetidos em SD, HD, FHD e 4K aparecem uma vez só <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E busco &quot;max&quot; na coluna de canais</li>
<li><details><summary>📷 <b>Então a coluna de canais mostra só &quot;Esporte Max&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canais_repetidos_em_SD__HD__FHD_e_4K_aparecem_uma_vez_s%C3%B3/passo-04.jpg" width="640" alt="evidência: Então a coluna de canais mostra só &quot;Esporte Max&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Canal que não guarda gravação avisa em vez de abrir <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 3 HD&quot;</li>
<li>E escolho um programa que já passou</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Programa indisponível&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_que_n%C3%A3o_guarda_grava%C3%A7%C3%A3o_avisa_em_vez_de_abrir/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Programa indisponível&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Canal que não guarda programas passados diz &quot;Sem gravação&quot; já na lista (#394) <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 3 HD&quot;</li>
<li>E espero a programação completa</li>
<li>E toco em &quot;Dia anterior&quot; no controle de data</li>
<li><details><summary>📷 <b>Então o programa &quot;Programa de ontem&quot; mostra a etiqueta &quot;Sem gravação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_que_n%C3%A3o_guarda_programas_passados_diz__Sem_grava%C3%A7%C3%A3o__j%C3%A1_na_lista_/passo-06.jpg" width="640" alt="evidência: Então o programa &quot;Programa de ontem&quot; mostra a etiqueta &quot;Sem gravação&quot;"></details></li>
<li>Quando escolho o programa &quot;Programa de ontem&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;não guarda gravação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_que_n%C3%A3o_guarda_programas_passados_diz__Sem_grava%C3%A7%C3%A3o__j%C3%A1_na_lista_/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;não guarda gravação&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Clicar fora da camada da Programação fecha e a TV continua tocando (#347) <sub>· 3,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E pressiono a seta &quot;ArrowDown&quot;</li>
<li>E toco no ícone &quot;Programação&quot;</li>
<li><details><summary>📷 <b>Então a camada da programação está aberta</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Clicar_fora_da_camada_da_Programa%C3%A7%C3%A3o_fecha_e_a_TV_continua_tocando___34/passo-07.jpg" width="640" alt="evidência: Então a camada da programação está aberta"></details></li>
<li>Quando clico fora da camada da programação</li>
<li><details><summary>📷 <b>Então a camada da programação está fechada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Clicar_fora_da_camada_da_Programa%C3%A7%C3%A3o_fecha_e_a_TV_continua_tocando___34/passo-09.jpg" width="640" alt="evidência: Então a camada da programação está fechada"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Clicar_fora_da_camada_da_Programa%C3%A7%C3%A3o_fecha_e_a_TV_continua_tocando___34/passo-10.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Colunas sobre o canal têm fundo transparente e o 1º clique só abre a prévia, o 2º abre em tela cheia (#405) <sub>· 6,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 3 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então o fundo das colunas deixa ver o canal que está tocando</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colunas_sobre_o_canal_t%C3%AAm_fundo_transparente_e_o_1%C2%BA_clique_s%C3%B3_abre_a_pr/passo-06.jpg" width="640" alt="evidência: Então o fundo das colunas deixa ver o canal que está tocando"></details></li>
<li>Quando clico uma vez no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então a prévia está tocando &quot;Canal 1 HD&quot; sem som</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colunas_sobre_o_canal_t%C3%AAm_fundo_transparente_e_o_1%C2%BA_clique_s%C3%B3_abre_a_pr/passo-08.jpg" width="640" alt="evidência: Então a prévia está tocando &quot;Canal 1 HD&quot; sem som"></details></li>
<li><details><summary>📷 <b>E as colunas de canais estão abertas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colunas_sobre_o_canal_t%C3%AAm_fundo_transparente_e_o_1%C2%BA_clique_s%C3%B3_abre_a_pr/passo-09.jpg" width="640" alt="evidência: E as colunas de canais estão abertas"></details></li>
<li>Quando clico uma vez no canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então as colunas de canais estão fechadas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colunas_sobre_o_canal_t%C3%AAm_fundo_transparente_e_o_1%C2%BA_clique_s%C3%B3_abre_a_pr/passo-11.jpg" width="640" alt="evidência: Então as colunas de canais estão fechadas"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Colunas_sobre_o_canal_t%C3%AAm_fundo_transparente_e_o_1%C2%BA_clique_s%C3%B3_abre_a_pr/passo-12.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Esc com a lista de canais aberta fecha só a lista e continua no canal (#438) <sub>· 3,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 3 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então as colunas de canais estão abertas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_com_a_lista_de_canais_aberta_fecha_s%C3%B3_a_lista_e_continua_no_canal__/passo-06.jpg" width="640" alt="evidência: Então as colunas de canais estão abertas"></details></li>
<li>Quando aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então as colunas de canais estão fechadas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_com_a_lista_de_canais_aberta_fecha_s%C3%B3_a_lista_e_continua_no_canal__/passo-08.jpg" width="640" alt="evidência: Então as colunas de canais estão fechadas"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_com_a_lista_de_canais_aberta_fecha_s%C3%B3_a_lista_e_continua_no_canal__/passo-09.jpg" width="640" alt="evidência: E estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_com_a_lista_de_canais_aberta_fecha_s%C3%B3_a_lista_e_continua_no_canal__/passo-10.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Esc e o botão ✕ também fecham a camada da Programação (#347) <sub>· 3,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E pressiono a seta &quot;ArrowDown&quot;</li>
<li>E toco no ícone &quot;Programação&quot;</li>
<li><details><summary>📷 <b>Então a camada da programação está aberta</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_e_o_bot%C3%A3o___tamb%C3%A9m_fecham_a_camada_da_Programa%C3%A7%C3%A3o___347_/passo-07.jpg" width="640" alt="evidência: Então a camada da programação está aberta"></details></li>
<li>Quando aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então a camada da programação está fechada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_e_o_bot%C3%A3o___tamb%C3%A9m_fecham_a_camada_da_Programa%C3%A7%C3%A3o___347_/passo-09.jpg" width="640" alt="evidência: Então a camada da programação está fechada"></details></li>
<li>Quando pressiono a seta &quot;ArrowDown&quot;</li>
<li><details><summary>📷 <b>Então os ícones da barra do player são &quot;Canais, Programação, Favorito, Filmes, Séries, Buscar, Faixa de legenda, Faixa de áudio, Diagnóstico&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_e_o_bot%C3%A3o___tamb%C3%A9m_fecham_a_camada_da_Programa%C3%A7%C3%A3o___347_/passo-11.jpg" width="640" alt="evidência: Então os ícones da barra do player são &quot;Canais, Programação, Favorito, Filmes, Séries, Buscar, Faixa de legenda, Faixa de áudio, Diagnóstico&quot;"></details></li>
<li>Quando toco no ícone &quot;Programação&quot;</li>
<li>E toco no botão &quot;Fechar a programação&quot;</li>
<li><details><summary>📷 <b>Então a camada da programação está fechada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_e_o_bot%C3%A3o___tamb%C3%A9m_fecham_a_camada_da_Programa%C3%A7%C3%A3o___347_/passo-14.jpg" width="640" alt="evidência: Então a camada da programação está fechada"></details></li>
</ul>
</details>
<details><summary>✅ Escolher a qualidade na mão <sub>· 4,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E busco &quot;max&quot; na coluna de canais</li>
<li>E abro o canal &quot;Esporte Max&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E pressiono a seta &quot;ArrowDown&quot;</li>
<li>E toco no ícone &quot;Automática&quot;</li>
<li>E escolho &quot;HD&quot; no menu do player</li>
<li><details><summary>📷 <b>Então o botão Qualidade mostra &quot;HD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escolher_a_qualidade_na_m%C3%A3o/passo-09.jpg" width="640" alt="evidência: Então o botão Qualidade mostra &quot;HD&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escolher_a_qualidade_na_m%C3%A3o/passo-10.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Eventos do Dia mostra os canais de &quot;Jogos do Dia&quot; do provedor (#126) <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Eventos do Dia&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais mostra só &quot;Jogo Da Rodada&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Eventos_do_Dia_mostra_os_canais_de__Jogos_do_Dia__do_provedor___126_/passo-04.jpg" width="640" alt="evidência: Então a coluna de canais mostra só &quot;Jogo Da Rodada&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Indicações da Semana sem escolha do administrador avisa em vez de ficar vazia (#126) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Indicações da Semana&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;O administrador ainda não escolheu as indicações da semana.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Indica%C3%A7%C3%B5es_da_Semana_sem_escolha_do_administrador_avisa_em_vez_de_ficar/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;O administrador ainda não escolheu as indicações da semana.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular, segurar o dedo no canal favorita sem abrir o canal <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E seguro o canal &quot;Canal 4 HD&quot; com o dedo</li>
<li><details><summary>📷 <b>Então o canal &quot;Canal 4 HD&quot; mostra o coração</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular__segurar_o_dedo_no_canal_favorita_sem_abrir_o_canal/passo-05.jpg" width="640" alt="evidência: Então o canal &quot;Canal 4 HD&quot; mostra o coração"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;tv.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular__segurar_o_dedo_no_canal_favorita_sem_abrir_o_canal/passo-06.jpg" width="640" alt="evidência: E estou na página &quot;tv.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O controle de data mostra um dia por vez, com setas, e não uma fileira de datas (#346) <sub>· 3,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 3 HD&quot;</li>
<li><details><summary>📷 <b>Então a programação mostra um dia só, &quot;Hoje&quot;, com poucos botões</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_controle_de_data_mostra_um_dia_por_vez__com_setas__e_n%C3%A3o_uma_fileira_/passo-04.jpg" width="640" alt="evidência: Então a programação mostra um dia só, &quot;Hoje&quot;, com poucos botões"></details></li>
<li>Quando espero a programação completa</li>
<li>E toco em &quot;Próximo dia&quot; no controle de data</li>
<li><details><summary>📷 <b>Então o controle de data mostra &quot;Amanhã&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_controle_de_data_mostra_um_dia_por_vez__com_setas__e_n%C3%A3o_uma_fileira_/passo-07.jpg" width="640" alt="evidência: Então o controle de data mostra &quot;Amanhã&quot;"></details></li>
<li><details><summary>📷 <b>E a lista de programas mostra &quot;Programa de amanhã&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_controle_de_data_mostra_um_dia_por_vez__com_setas__e_n%C3%A3o_uma_fileira_/passo-08.jpg" width="640" alt="evidência: E a lista de programas mostra &quot;Programa de amanhã&quot;"></details></li>
<li>Quando toco em &quot;Dia anterior&quot; no controle de data</li>
<li><details><summary>📷 <b>Então o controle de data mostra &quot;Hoje&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_controle_de_data_mostra_um_dia_por_vez__com_setas__e_n%C3%A3o_uma_fileira_/passo-10.jpg" width="640" alt="evidência: Então o controle de data mostra &quot;Hoje&quot;"></details></li>
<li>Quando toco em &quot;Dia anterior&quot; no controle de data</li>
<li><details><summary>📷 <b>Então o controle de data mostra &quot;Ontem&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_controle_de_data_mostra_um_dia_por_vez__com_setas__e_n%C3%A3o_uma_fileira_/passo-12.jpg" width="640" alt="evidência: Então o controle de data mostra &quot;Ontem&quot;"></details></li>
<li><details><summary>📷 <b>E a lista de programas mostra &quot;Programa de ontem&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_controle_de_data_mostra_um_dia_por_vez__com_setas__e_n%C3%A3o_uma_fileira_/passo-13.jpg" width="640" alt="evidência: E a lista de programas mostra &quot;Programa de ontem&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O ícone Canais da barra do canal abre as categorias e canais com fundo transparente (#428) <sub>· 3,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E pressiono a seta &quot;ArrowDown&quot;</li>
<li>E toco no ícone &quot;Canais&quot;</li>
<li><details><summary>📷 <b>Então as colunas de canais estão abertas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_%C3%ADcone_Canais_da_barra_do_canal_abre_as_categorias_e_canais_com_fundo_/passo-07.jpg" width="640" alt="evidência: Então as colunas de canais estão abertas"></details></li>
<li><details><summary>📷 <b>E o fundo das colunas deixa ver o canal que está tocando</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_%C3%ADcone_Canais_da_barra_do_canal_abre_as_categorias_e_canais_com_fundo_/passo-08.jpg" width="640" alt="evidência: E o fundo das colunas deixa ver o canal que está tocando"></details></li>
</ul>
</details>
<details><summary>✅ OK no canal mostra as informações e as opções em vez de pausar <sub>· 3,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E pressiono a seta &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Programa de agora&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__OK_no_canal_mostra_as_informa%C3%A7%C3%B5es_e_as_op%C3%A7%C3%B5es_em_vez_de_pausar/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Programa de agora&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Faixa de legenda&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__OK_no_canal_mostra_as_informa%C3%A7%C3%B5es_e_as_op%C3%A7%C3%B5es_em_vez_de_pausar/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Faixa de legenda&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Faixa de áudio&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__OK_no_canal_mostra_as_informa%C3%A7%C3%B5es_e_as_op%C3%A7%C3%B5es_em_vez_de_pausar/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Faixa de áudio&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__OK_no_canal_mostra_as_informa%C3%A7%C3%B5es_e_as_op%C3%A7%C3%B5es_em_vez_de_pausar/passo-09.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Os prefixos &quot;24 Horas -&quot; e &quot;Canais -&quot; não aparecem: ficam só &quot;Animes&quot; e &quot;Argentina&quot; nos grupos (#125) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;24 Horas&quot;</li>
<li><details><summary>📷 <b>Então a coluna de categorias tem &quot;⏰ Animes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_prefixos__24_Horas____e__Canais____n%C3%A3o_aparecem__ficam_s%C3%B3__Animes__e/passo-04.jpg" width="640" alt="evidência: Então a coluna de categorias tem &quot;⏰ Animes&quot;"></details></li>
<li>Quando escolho a categoria de canais &quot;Outros Países&quot;</li>
<li><details><summary>📷 <b>Então a coluna de categorias tem &quot;▶ Argentina&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_prefixos__24_Horas____e__Canais____n%C3%A3o_aparecem__ficam_s%C3%B3__Animes__e/passo-06.jpg" width="640" alt="evidência: Então a coluna de categorias tem &quot;▶ Argentina&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;24 Horas - Animes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_prefixos__24_Horas____e__Canais____n%C3%A3o_aparecem__ficam_s%C3%B3__Animes__e/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;24 Horas - Animes&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Canais - Argentina&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_prefixos__24_Horas____e__Canais____n%C3%A3o_aparecem__ficam_s%C3%B3__Animes__e/passo-08.jpg" width="640" alt="evidência: E não vejo o texto &quot;Canais - Argentina&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Programa de dias atrás: dentro do limite toca, fora do limite avisa antes e depois do clique (#394) <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li>E espero a programação completa</li>
<li>E toco em &quot;Dia anterior&quot; no controle de data</li>
<li><details><summary>📷 <b>Então o programa &quot;Programa de ontem&quot; mostra a etiqueta &quot;▶ Assistir gravado&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_de_dias_atr%C3%A1s__dentro_do_limite_toca__fora_do_limite_avisa_ant/passo-06.jpg" width="640" alt="evidência: Então o programa &quot;Programa de ontem&quot; mostra a etiqueta &quot;▶ Assistir gravado&quot;"></details></li>
<li>Quando toco em &quot;Dia anterior&quot; no controle de data</li>
<li><details><summary>📷 <b>Então o programa &quot;Programa de 5 dias atrás&quot; mostra a etiqueta &quot;Fora do limite (3 dias)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_de_dias_atr%C3%A1s__dentro_do_limite_toca__fora_do_limite_avisa_ant/passo-08.jpg" width="640" alt="evidência: Então o programa &quot;Programa de 5 dias atrás&quot; mostra a etiqueta &quot;Fora do limite (3 dias)&quot;"></details></li>
<li>Quando escolho o programa &quot;Programa de 5 dias atrás&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;este canal guarda só os últimos 3 dias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_de_dias_atr%C3%A1s__dentro_do_limite_toca__fora_do_limite_avisa_ant/passo-10.jpg" width="640" alt="evidência: Então vejo o texto &quot;este canal guarda só os últimos 3 dias&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Programa que já passou abre a gravação <sub>· 3,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 1 HD&quot;</li>
<li>E escolho um programa que já passou</li>
<li><details><summary>📷 <b>Então o player está tocando uma gravação</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_que_j%C3%A1_passou_abre_a_grava%C3%A7%C3%A3o/passo-05.jpg" width="640" alt="evidência: Então o player está tocando uma gravação"></details></li>
</ul>
</details>
<details><summary>✅ Programa que vai começar vira lembrete e avisa na hora com Acessar canal e Fechar <sub>· 4,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E paro o foco no canal &quot;Canal 3 HD&quot;</li>
<li>E escolho um programa que ainda vai começar</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Lembrete marcado&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_que_vai_come%C3%A7ar_vira_lembrete_e_avisa_na_hora_com_Acessar_cana/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Lembrete marcado&quot;"></details></li>
<li>Quando chega o horário do programa</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Chegou a hora!&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_que_vai_come%C3%A7ar_vira_lembrete_e_avisa_na_hora_com_Acessar_cana/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Chegou a hora!&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Acessar canal&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_que_vai_come%C3%A7ar_vira_lembrete_e_avisa_na_hora_com_Acessar_cana/passo-08.jpg" width="640" alt="evidência: E vejo o botão &quot;Acessar canal&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o botão &quot;Fechar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_que_vai_come%C3%A7ar_vira_lembrete_e_avisa_na_hora_com_Acessar_cana/passo-09.jpg" width="640" alt="evidência: E vejo o botão &quot;Fechar&quot;"></details></li>
<li>Quando toco em &quot;Acessar canal&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_que_vai_come%C3%A7ar_vira_lembrete_e_avisa_na_hora_com_Acessar_cana/passo-11.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Programa_que_vai_come%C3%A7ar_vira_lembrete_e_avisa_na_hora_com_Acessar_cana/passo-12.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Segurar OK no canal favorita e segurar de novo desfavorita <sub>· 6,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E seguro o canal &quot;Canal 3 HD&quot;</li>
<li><details><summary>📷 <b>Então o canal &quot;Canal 3 HD&quot; mostra o coração</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Segurar_OK_no_canal_favorita_e_segurar_de_novo_desfavorita/passo-04.jpg" width="640" alt="evidência: Então o canal &quot;Canal 3 HD&quot; mostra o coração"></details></li>
<li>Quando escolho a categoria de canais &quot;Favoritos&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais mostra só &quot;Canal 3 HD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Segurar_OK_no_canal_favorita_e_segurar_de_novo_desfavorita/passo-06.jpg" width="640" alt="evidência: Então a coluna de canais mostra só &quot;Canal 3 HD&quot;"></details></li>
<li>Quando seguro o canal &quot;Canal 3 HD&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais está vazia com o aviso &quot;Nenhum favorito ainda&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Segurar_OK_no_canal_favorita_e_segurar_de_novo_desfavorita/passo-08.jpg" width="640" alt="evidência: Então a coluna de canais está vazia com o aviso &quot;Nenhum favorito ainda&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Só os canais que aparecem na tela pedem o programa de agora, e recarregar usa o guardado (#348) <sub>· 4,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então só os canais que aparecem na tela pedem o programa de agora</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%B3_os_canais_que_aparecem_na_tela_pedem_o_programa_de_agora__e_recarreg/passo-03.jpg" width="640" alt="evidência: Então só os canais que aparecem na tela pedem o programa de agora"></details></li>
<li>Quando recarrego a tela</li>
<li><details><summary>📷 <b>Então o programa de agora vem do guardado sem perguntar de novo ao provedor</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%B3_os_canais_que_aparecem_na_tela_pedem_o_programa_de_agora__e_recarreg/passo-05.jpg" width="640" alt="evidência: Então o programa de agora vem do guardado sem perguntar de novo ao provedor"></details></li>
</ul>
</details>
<details><summary>✅ Voltar dentro do canal abre a lista no canal e na categoria em que eu estava <sub>· 6,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Abertos&quot;</li>
<li>E abro o canal &quot;Canal 3 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então as colunas abrem por cima do vídeo com &quot;Abertos&quot; e &quot;Canal 3 HD&quot; selecionados</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_dentro_do_canal_abre_a_lista_no_canal_e_na_categoria_em_que_eu_e/passo-07.jpg" width="640" alt="evidência: Então as colunas abrem por cima do vídeo com &quot;Abertos&quot; e &quot;Canal 3 HD&quot; selecionados"></details></li>
<li>Quando abro o canal &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então as colunas de canais estão fechadas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_dentro_do_canal_abre_a_lista_no_canal_e_na_categoria_em_que_eu_e/passo-09.jpg" width="640" alt="evidência: Então as colunas de canais estão fechadas"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Voltar_dentro_do_canal_abre_a_lista_no_canal_e_na_categoria_em_que_eu_e/passo-10.jpg" width="640" alt="evidência: E o vídeo está tocando há 1 segundos"></details></li>
</ul>
</details>

### ✅ Categorias limpas e &quot;Adultos&quot; — 5/5

<details><summary>✅ Categoria que não é conteúdo some da TV ao Vivo <sub>· 2,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então a coluna de categorias não tem &quot;AREA DO CLIENTE&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categoria_que_n%C3%A3o_%C3%A9_conte%C3%BAdo_some_da_TV_ao_Vivo/passo-03.jpg" width="640" alt="evidência: Então a coluna de categorias não tem &quot;AREA DO CLIENTE&quot;"></details></li>
<li><details><summary>📷 <b>E a coluna de categorias tem &quot;Adultos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categoria_que_n%C3%A3o_%C3%A9_conte%C3%BAdo_some_da_TV_ao_Vivo/passo-04.jpg" width="640" alt="evidência: E a coluna de categorias tem &quot;Adultos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Categorias com o mesmo começo ficam juntas, com subcategorias <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então a coluna de categorias tem &quot;Regionais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_com_o_mesmo_come%C3%A7o_ficam_juntas__com_subcategorias/passo-03.jpg" width="640" alt="evidência: Então a coluna de categorias tem &quot;Regionais&quot;"></details></li>
<li><details><summary>📷 <b>E a coluna de categorias não tem &quot;Capitais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_com_o_mesmo_come%C3%A7o_ficam_juntas__com_subcategorias/passo-04.jpg" width="640" alt="evidência: E a coluna de categorias não tem &quot;Capitais&quot;"></details></li>
<li>Quando escolho a categoria de canais &quot;Regionais&quot;</li>
<li><details><summary>📷 <b>Então a coluna de categorias tem &quot;Capitais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_com_o_mesmo_come%C3%A7o_ficam_juntas__com_subcategorias/passo-06.jpg" width="640" alt="evidência: Então a coluna de categorias tem &quot;Capitais&quot;"></details></li>
<li><details><summary>📷 <b>E a coluna de categorias tem &quot;Sudeste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_com_o_mesmo_come%C3%A7o_ficam_juntas__com_subcategorias/passo-07.jpg" width="640" alt="evidência: E a coluna de categorias tem &quot;Sudeste&quot;"></details></li>
<li><details><summary>📷 <b>E a coluna de canais tem &quot;Regional Capital&quot; e &quot;Regional Sudeste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_com_o_mesmo_come%C3%A7o_ficam_juntas__com_subcategorias/passo-08.jpg" width="640" alt="evidência: E a coluna de canais tem &quot;Regional Capital&quot; e &quot;Regional Sudeste&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Conteúdo adulto fica só em Adultos, com as subcategorias do XXX (depois da senha) <sub>· 3,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Todos&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais não tem &quot;Noite A Um&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Conte%C3%BAdo_adulto_fica_s%C3%B3_em_Adultos__com_as_subcategorias_do_XXX__depois/passo-04.jpg" width="640" alt="evidência: Então a coluna de canais não tem &quot;Noite A Um&quot;"></details></li>
<li>Quando escolho a categoria de canais &quot;Adultos&quot;</li>
<li>E digito a senha de bloqueio &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então a coluna de categorias tem &quot;⛔ Noite A&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Conte%C3%BAdo_adulto_fica_s%C3%B3_em_Adultos__com_as_subcategorias_do_XXX__depois/passo-07.jpg" width="640" alt="evidência: Então a coluna de categorias tem &quot;⛔ Noite A&quot;"></details></li>
<li><details><summary>📷 <b>E a coluna de categorias tem &quot;⛔ Noite B&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Conte%C3%BAdo_adulto_fica_s%C3%B3_em_Adultos__com_as_subcategorias_do_XXX__depois/passo-08.jpg" width="640" alt="evidência: E a coluna de categorias tem &quot;⛔ Noite B&quot;"></details></li>
<li><details><summary>📷 <b>E a coluna de canais tem &quot;Noite A Um&quot; e &quot;Noite B Um&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Conte%C3%BAdo_adulto_fica_s%C3%B3_em_Adultos__com_as_subcategorias_do_XXX__depois/passo-09.jpg" width="640" alt="evidência: E a coluna de canais tem &quot;Noite A Um&quot; e &quot;Noite B Um&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filme adulto não aparece em Todos nem na Home, só na categoria Adultos (depois da senha) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Filme Adulto Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_adulto_n%C3%A3o_aparece_em_Todos_nem_na_Home__s%C3%B3_na_categoria_Adultos_/passo-02.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Filme Adulto Teste&quot;"></details></li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Todos&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Todos · 299 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_adulto_n%C3%A3o_aparece_em_Todos_nem_na_Home__s%C3%B3_na_categoria_Adultos_/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Todos · 299 títulos&quot;"></details></li>
<li>Quando escolho a categoria &quot;Adultos&quot;</li>
<li>E digito a senha de bloqueio &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Filme Adulto Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_adulto_n%C3%A3o_aparece_em_Todos_nem_na_Home__s%C3%B3_na_categoria_Adultos_/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Filme Adulto Teste&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O administrador esconde uma categoria e ela some da TV ao Vivo <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando marco a categoria &quot;Notícias&quot; como &quot;Esconder&quot; em Categorias da lista</li>
<li>E abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então a coluna de categorias não tem &quot;Notícias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_esconde_uma_categoria_e_ela_some_da_TV_ao_Vivo/passo-04.jpg" width="640" alt="evidência: Então a coluna de categorias não tem &quot;Notícias&quot;"></details></li>
<li>Quando marco a categoria &quot;Notícias&quot; como &quot;Automático&quot; em Categorias da lista</li>
<li>E abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então a coluna de categorias tem &quot;Notícias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_esconde_uma_categoria_e_ela_some_da_TV_ao_Vivo/passo-07.jpg" width="640" alt="evidência: Então a coluna de categorias tem &quot;Notícias&quot;"></details></li>
</ul>
</details>

### ✅ Player de filmes e séries igual ao de referência do Cadu — 14/14

<details><summary>✅ Apertar a seta várias vezes soma no tempo e a prévia mostra a cena de lá <sub>· 4,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o vídeo está em 1 segundos</li>
<li>E pressiono a seta &quot;ArrowRight&quot;</li>
<li>E pressiono a seta &quot;ArrowRight&quot;</li>
<li><details><summary>📷 <b>Então a prévia da cena aparece em &quot;00:21&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apertar_a_seta_v%C3%A1rias_vezes_soma_no_tempo_e_a_pr%C3%A9via_mostra_a_cena_de_l/passo-10.jpg" width="640" alt="evidência: Então a prévia da cena aparece em &quot;00:21&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo andou para depois de 20 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apertar_a_seta_v%C3%A1rias_vezes_soma_no_tempo_e_a_pr%C3%A9via_mostra_a_cena_de_l/passo-11.jpg" width="640" alt="evidência: E o vídeo andou para depois de 20 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Buscar legenda na internet liga a legenda escolhida sobre o vídeo (issue #392) <sub>· 3,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a internet tem legendas de teste &quot;achou&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto &quot;Configurações&quot; no player</li>
<li>E escolho &quot;Buscar legendas na internet&quot; nas configurações</li>
<li><details><summary>📷 <b>Então a seção &quot;Legendas da internet&quot; tem a opção &quot;Português (Brasil) · Rls&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Buscar_legenda_na_internet_liga_a_legenda_escolhida_sobre_o_v%C3%ADdeo__issu/passo-10.jpg" width="640" alt="evidência: Então a seção &quot;Legendas da internet&quot; tem a opção &quot;Português (Brasil) · Rls&quot;"></details></li>
<li>Quando escolho &quot;Português (Brasil) · Rls&quot; nas configurações</li>
<li><details><summary>📷 <b>Então a legenda da internet está ligada no vídeo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Buscar_legenda_na_internet_liga_a_legenda_escolhida_sobre_o_v%C3%ADdeo__issu/passo-12.jpg" width="640" alt="evidência: Então a legenda da internet está ligada no vídeo"></details></li>
</ul>
</details>
<details><summary>✅ Configurações mostram as faixas e o estilo da legenda <sub>· 3,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto &quot;Configurações&quot; no player</li>
<li><details><summary>📷 <b>Então as configurações têm as seções &quot;Faixas de vídeo,Faixas de áudio,Faixas de legendas,Legendas da internet,Configurações de legendas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_mostram_as_faixas_e_o_estilo_da_legenda/passo-08.jpg" width="640" alt="evidência: Então as configurações têm as seções &quot;Faixas de vídeo,Faixas de áudio,Faixas de legendas,Legendas da internet,Configurações de legendas&quot;"></details></li>
<li><details><summary>📷 <b>E a seção &quot;Faixas de legendas&quot; tem a opção &quot;Desativar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_mostram_as_faixas_e_o_estilo_da_legenda/passo-09.jpg" width="640" alt="evidência: E a seção &quot;Faixas de legendas&quot; tem a opção &quot;Desativar&quot;"></details></li>
<li><details><summary>📷 <b>E a seção &quot;Faixas de áudio&quot; tem a opção &quot;Desativar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_mostram_as_faixas_e_o_estilo_da_legenda/passo-10.jpg" width="640" alt="evidência: E a seção &quot;Faixas de áudio&quot; tem a opção &quot;Desativar&quot;"></details></li>
<li>Quando escolho &quot;Grande&quot; nas configurações</li>
<li><details><summary>📷 <b>Então a legenda fica com &quot;font-size: 130%&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_mostram_as_faixas_e_o_estilo_da_legenda/passo-12.jpg" width="640" alt="evidência: Então a legenda fica com &quot;font-size: 130%&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Denúncia de direitos autorais pede quem é o dono <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E aperto &quot;Reportar&quot; no player</li>
<li>E escolho a categoria &quot;Direitos autorais&quot; no report</li>
<li>E toco em &quot;Denunciar direitos autorais&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Conte quem é o dono dos direitos e como falar com ele.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Den%C3%BAncia_de_direitos_autorais_pede_quem_%C3%A9_o_dono/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Conte quem é o dono dos direitos e como falar com ele.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Enviar o report sem marcar nada avisa o que falta <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E aperto &quot;Reportar&quot; no player</li>
<li>E escolho a categoria &quot;Áudio e vídeo&quot; no report</li>
<li>E toco em &quot;Enviar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Marque pelo menos uma opção ou escreva o que aconteceu.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Enviar_o_report_sem_marcar_nada_avisa_o_que_falta/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Marque pelo menos uma opção ou escreva o que aconteceu.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filme não tem Episódios nem Próximo episódio <sub>· 7,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_n%C3%A3o_tem_Epis%C3%B3dios_nem_Pr%C3%B3ximo_epis%C3%B3dio/passo-06.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li><details><summary>📷 <b>E os botões do topo do player são &quot;reportar,reiniciar,configuracoes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_n%C3%A3o_tem_Epis%C3%B3dios_nem_Pr%C3%B3ximo_epis%C3%B3dio/passo-07.jpg" width="640" alt="evidência: E os botões do topo do player são &quot;reportar,reiniciar,configuracoes&quot;"></details></li>
<li><details><summary>📷 <b>E os botões do rodape do player são &quot;proporcao,velocidade&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_n%C3%A3o_tem_Epis%C3%B3dios_nem_Pr%C3%B3ximo_epis%C3%B3dio/passo-08.jpg" width="640" alt="evidência: E os botões do rodape do player são &quot;proporcao,velocidade&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Mudar a velocidade para 1,5x <sub>· 4,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto &quot;Velocidade&quot; no player</li>
<li>E escolho &quot;1,5x&quot; no menu</li>
<li><details><summary>📷 <b>Então o vídeo está na velocidade 1.5</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mudar_a_velocidade_para_1_5x/passo-09.jpg" width="640" alt="evidência: Então o vídeo está na velocidade 1.5"></details></li>
<li><details><summary>📷 <b>E o botão &quot;velocidade&quot; do player mostra &quot;Velocidade: 1,5x&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mudar_a_velocidade_para_1_5x/passo-10.jpg" width="640" alt="evidência: E o botão &quot;velocidade&quot; do player mostra &quot;Velocidade: 1,5x&quot;"></details></li>
</ul>
</details>
<details><summary>✅ No celular o player, o Reportar e as Configurações cabem na tela <sub>· 4,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li><details><summary>📷 <b>Então percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_player__o_Reportar_e_as_Configura%C3%A7%C3%B5es_cabem_na_tela/passo-05-01.jpg" width="640" alt="evidência: Então percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_player__o_Reportar_e_as_Configura%C3%A7%C3%B5es_cabem_na_tela/passo-05.jpg" width="640" alt="evidência: Então percorro a tela e nada passa da largura"></details></li>
<li>Quando aperto &quot;Reportar&quot; no player</li>
<li><details><summary>📷 <b>Então percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_player__o_Reportar_e_as_Configura%C3%A7%C3%B5es_cabem_na_tela/passo-07-01.jpg" width="640" alt="evidência: Então percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_player__o_Reportar_e_as_Configura%C3%A7%C3%B5es_cabem_na_tela/passo-07.jpg" width="640" alt="evidência: Então percorro a tela e nada passa da largura"></details></li>
<li>Quando pressiono a seta &quot;Escape&quot;</li>
<li>E aperto &quot;Configurações&quot; no player</li>
<li><details><summary>📷 <b>Então percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_player__o_Reportar_e_as_Configura%C3%A7%C3%B5es_cabem_na_tela/passo-10-01.jpg" width="640" alt="evidência: Então percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_player__o_Reportar_e_as_Configura%C3%A7%C3%B5es_cabem_na_tela/passo-10.jpg" width="640" alt="evidência: Então percorro a tela e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ Quando o limite diário de legendas acaba, a pessoa lê o aviso (issue #392) <sub>· 3,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a internet tem legendas de teste &quot;cota&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto &quot;Configurações&quot; no player</li>
<li>E escolho &quot;Buscar legendas na internet&quot; nas configurações</li>
<li>E escolho &quot;Inglês · Rls&quot; nas configurações</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;limite de legendas da internet de hoje&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quando_o_limite_di%C3%A1rio_de_legendas_acaba__a_pessoa_l%C3%AA_o_aviso__issue__3/passo-11.jpg" width="640" alt="evidência: Então vejo o texto &quot;limite de legendas da internet de hoje&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Reiniciar volta o vídeo ao começo <sub>· 4,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o vídeo está em 15 segundos</li>
<li>E aperto &quot;Reiniciar&quot; no player</li>
<li><details><summary>📷 <b>Então o vídeo volta para o começo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reiniciar_volta_o_v%C3%ADdeo_ao_come%C3%A7o/passo-09.jpg" width="640" alt="evidência: Então o vídeo volta para o começo"></details></li>
</ul>
</details>
<details><summary>✅ Reportar um problema de legenda manda categoria, opção, título e momento <sub>· 4,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o envio do report está sendo observado</li>
<li>Quando aperto &quot;Reportar&quot; no player</li>
<li>E escolho a categoria &quot;Legendas&quot; no report</li>
<li>E marco &quot;A legenda não acompanha o áudio&quot; no report</li>
<li>E escrevo &quot;Atrasa uns 2 segundos&quot; nos detalhes do report</li>
<li>E toco em &quot;Enviar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Obrigado! Seu report foi enviado&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reportar_um_problema_de_legenda_manda_categoria__op%C3%A7%C3%A3o__t%C3%ADtulo_e_moment/passo-11.jpg" width="640" alt="evidência: Então vejo o texto &quot;Obrigado! Seu report foi enviado&quot;"></details></li>
<li><details><summary>📷 <b>E o report enviado contém &quot;[Report do player] Legendas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reportar_um_problema_de_legenda_manda_categoria__op%C3%A7%C3%A3o__t%C3%ADtulo_e_moment/passo-12.jpg" width="640" alt="evidência: E o report enviado contém &quot;[Report do player] Legendas&quot;"></details></li>
<li><details><summary>📷 <b>E o report enviado contém &quot;- A legenda não acompanha o áudio&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reportar_um_problema_de_legenda_manda_categoria__op%C3%A7%C3%A3o__t%C3%ADtulo_e_moment/passo-13.jpg" width="640" alt="evidência: E o report enviado contém &quot;- A legenda não acompanha o áudio&quot;"></details></li>
<li><details><summary>📷 <b>E o report enviado contém &quot;S01E02&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reportar_um_problema_de_legenda_manda_categoria__op%C3%A7%C3%A3o__t%C3%ADtulo_e_moment/passo-14.jpg" width="640" alt="evidência: E o report enviado contém &quot;S01E02&quot;"></details></li>
<li><details><summary>📷 <b>E o report enviado contém &quot;Momento do vídeo:&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reportar_um_problema_de_legenda_manda_categoria__op%C3%A7%C3%A3o__t%C3%ADtulo_e_moment/passo-15.jpg" width="640" alt="evidência: E o report enviado contém &quot;Momento do vídeo:&quot;"></details></li>
<li><details><summary>📷 <b>E o report enviado contém &quot;Detalhes: Atrasa uns 2 segundos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reportar_um_problema_de_legenda_manda_categoria__op%C3%A7%C3%A3o__t%C3%ADtulo_e_moment/passo-16.jpg" width="640" alt="evidência: E o report enviado contém &quot;Detalhes: Atrasa uns 2 segundos&quot;"></details></li>
<li><details><summary>📷 <b>E o report enviado não contém &quot;http&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reportar_um_problema_de_legenda_manda_categoria__op%C3%A7%C3%A3o__t%C3%ADtulo_e_moment/passo-17.jpg" width="640" alt="evidência: E o report enviado não contém &quot;http&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Seta para a direita mostra a prévia da cena e adianta 10 segundos <sub>· 4,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E o vídeo está em 1 segundos</li>
<li>E pressiono a seta &quot;ArrowRight&quot;</li>
<li><details><summary>📷 <b>Então a prévia da cena aparece em &quot;00:11&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Seta_para_a_direita_mostra_a_pr%C3%A9via_da_cena_e_adianta_10_segundos/passo-09.jpg" width="640" alt="evidência: Então a prévia da cena aparece em &quot;00:11&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo andou para depois de 10 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Seta_para_a_direita_mostra_a_pr%C3%A9via_da_cena_e_adianta_10_segundos/passo-10.jpg" width="640" alt="evidência: E o vídeo andou para depois de 10 segundos"></details></li>
</ul>
</details>
<details><summary>✅ Série mostra o código do episódio e todos os botões <sub>· 6,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a primeira série</li>
<li>E abro o episódio 2 da temporada 1</li>
<li><details><summary>📷 <b>Então o player mostra &quot;S01E02&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_mostra_o_c%C3%B3digo_do_epis%C3%B3dio_e_todos_os_bot%C3%B5es/passo-04.jpg" width="640" alt="evidência: Então o player mostra &quot;S01E02&quot;"></details></li>
<li><details><summary>📷 <b>E os botões do topo do player são &quot;reportar,reiniciar,configuracoes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_mostra_o_c%C3%B3digo_do_epis%C3%B3dio_e_todos_os_bot%C3%B5es/passo-05.jpg" width="640" alt="evidência: E os botões do topo do player são &quot;reportar,reiniciar,configuracoes&quot;"></details></li>
<li><details><summary>📷 <b>E os botões do rodape do player são &quot;episodios,proporcao,velocidade,proximo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_mostra_o_c%C3%B3digo_do_epis%C3%B3dio_e_todos_os_bot%C3%B5es/passo-06.jpg" width="640" alt="evidência: E os botões do rodape do player são &quot;episodios,proporcao,velocidade,proximo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Trocar a proporção da tela e ela continua no próximo vídeo <sub>· 4,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto &quot;Proporção da tela&quot; no player</li>
<li>E escolho &quot;4:3&quot; no menu</li>
<li><details><summary>📷 <b>Então a área do vídeo tem a proporção 4:3</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_a_propor%C3%A7%C3%A3o_da_tela_e_ela_continua_no_pr%C3%B3ximo_v%C3%ADdeo/passo-09.jpg" width="640" alt="evidência: Então a área do vídeo tem a proporção 4:3"></details></li>
<li><details><summary>📷 <b>E o botão &quot;proporcao&quot; do player mostra &quot;Proporção: 4:3&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_a_propor%C3%A7%C3%A3o_da_tela_e_ela_continua_no_pr%C3%B3ximo_v%C3%ADdeo/passo-10.jpg" width="640" alt="evidência: E o botão &quot;proporcao&quot; do player mostra &quot;Proporção: 4:3&quot;"></details></li>
<li>Quando abro o mesmo vídeo de novo</li>
<li><details><summary>📷 <b>Então a área do vídeo tem a proporção 4:3</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_a_propor%C3%A7%C3%A3o_da_tela_e_ela_continua_no_pr%C3%B3ximo_v%C3%ADdeo/passo-12.jpg" width="640" alt="evidência: Então a área do vídeo tem a proporção 4:3"></details></li>
</ul>
</details>

### ✅ Busca no topo, qualidade da imagem e continuar assistindo — 7/7

<details><summary>✅ A busca fica no topo, junto do Ordenar <sub>· 2,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então a busca fica na barra do topo, ao lado do Ordenar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_busca_fica_no_topo__junto_do_Ordenar/passo-03.jpg" width="640" alt="evidência: Então a busca fica na barra do topo, ao lado do Ordenar"></details></li>
</ul>
</details>
<details><summary>✅ A lista de canais volta no grupo de onde o canal foi assistido <sub>· 6,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E seguro o canal &quot;Canal 3 HD&quot;</li>
<li>E escolho a categoria de canais &quot;Favoritos&quot;</li>
<li>E abro o canal &quot;Canal 3 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto Voltar no controle</li>
<li>E escolho a categoria de canais &quot;Todos&quot;</li>
<li>E escolho a categoria de canais &quot;Abertos&quot;</li>
<li>E abro o canal &quot;Canal 3 HD&quot;</li>
<li>E aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então as colunas abrem por cima do vídeo com &quot;Favoritos&quot; e &quot;Canal 3 HD&quot; selecionados</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_lista_de_canais_volta_no_grupo_de_onde_o_canal_foi_assistido/passo-12.jpg" width="640" alt="evidência: Então as colunas abrem por cima do vídeo com &quot;Favoritos&quot; e &quot;Canal 3 HD&quot; selecionados"></details></li>
</ul>
</details>
<details><summary>✅ A qualidade escolhida em Configurações vale para o canal <sub>· 4,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E escolho &quot;HD&quot; em Configurações › Qualidade da imagem</li>
<li>Quando abro a TV ao Vivo</li>
<li>E busco &quot;max&quot; na coluna de canais</li>
<li>E abro o canal &quot;Esporte Max&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 1 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_qualidade_escolhida_em_Configura%C3%A7%C3%B5es_vale_para_o_canal/passo-06.jpg" width="640" alt="evidência: Então o vídeo está tocando há 1 segundos"></details></li>
<li><details><summary>📷 <b>E o botão Qualidade mostra &quot;HD&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_qualidade_escolhida_em_Configura%C3%A7%C3%B5es_vale_para_o_canal/passo-07.jpg" width="640" alt="evidência: E o botão Qualidade mostra &quot;HD&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filme assistido: volta no título, mostra a barrinha e continua de onde parou <sub>· 7,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E abro o primeiro título</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então o vídeo está tocando há 3 segundos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_assistido__volta_no_t%C3%ADtulo__mostra_a_barrinha_e_continua_de_onde_/passo-06.jpg" width="640" alt="evidência: Então o vídeo está tocando há 3 segundos"></details></li>
<li>Quando toco em Voltar no player</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Continuar de 0:0&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_assistido__volta_no_t%C3%ADtulo__mostra_a_barrinha_e_continua_de_onde_/passo-08.jpg" width="640" alt="evidência: Então vejo o botão &quot;Continuar de 0:0&quot;"></details></li>
<li><details><summary>📷 <b>E a prévia do título mostra a barrinha de quanto foi assistido</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_assistido__volta_no_t%C3%ADtulo__mostra_a_barrinha_e_continua_de_onde_/passo-09.jpg" width="640" alt="evidência: E a prévia do título mostra a barrinha de quanto foi assistido"></details></li>
<li>Quando toco na seta Voltar</li>
<li><details><summary>📷 <b>Então o título em foco é &quot;Título Único&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_assistido__volta_no_t%C3%ADtulo__mostra_a_barrinha_e_continua_de_onde_/passo-11.jpg" width="640" alt="evidência: Então o título em foco é &quot;Título Único&quot;"></details></li>
<li><details><summary>📷 <b>E a capa de &quot;Título Único&quot; tem a barrinha de quanto foi assistido</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_assistido__volta_no_t%C3%ADtulo__mostra_a_barrinha_e_continua_de_onde_/passo-12.jpg" width="640" alt="evidência: E a capa de &quot;Título Único&quot; tem a barrinha de quanto foi assistido"></details></li>
</ul>
</details>
<details><summary>✅ Filme em duas versões: a que não abre passa sozinha para a outra <sub>· 3,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Duas Versões&quot;</li>
<li>E abro o título &quot;Duas Versões&quot;</li>
<li>E toco em &quot;Assistir&quot;</li>
<li><details><summary>📷 <b>Então o player está tocando o arquivo &quot;1003.mp4&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_em_duas_vers%C3%B5es__a_que_n%C3%A3o_abre_passa_sozinha_para_a_outra/passo-06.jpg" width="640" alt="evidência: Então o player está tocando o arquivo &quot;1003.mp4&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV o teclado flutua por cima e não mexe na página <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>E guardo a posição do menu de categorias</li>
<li>Quando o foco entra no campo de busca</li>
<li><details><summary>📷 <b>Então o teclado aparece flutuando por cima da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_o_teclado_flutua_por_cima_e_n%C3%A3o_mexe_na_p%C3%A1gina/passo-05.jpg" width="640" alt="evidência: Então o teclado aparece flutuando por cima da tela"></details></li>
<li><details><summary>📷 <b>E o menu de categorias continua no mesmo lugar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_o_teclado_flutua_por_cima_e_n%C3%A3o_mexe_na_p%C3%A1gina/passo-06.jpg" width="640" alt="evidência: E o menu de categorias continua no mesmo lugar"></details></li>
</ul>
</details>
<details><summary>✅ No computador a busca usa o teclado do próprio aparelho <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num computador</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E o foco entra no campo de busca</li>
<li><details><summary>📷 <b>Então o teclado na tela está fechado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_computador_a_busca_usa_o_teclado_do_pr%C3%B3prio_aparelho/passo-05.jpg" width="640" alt="evidência: Então o teclado na tela está fechado"></details></li>
</ul>
</details>

### ✅ Senha de Bloqueio — 11/11

<details><summary>✅ A categoria Adultos da TV ao Vivo também pede a senha <sub>· 2,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Adultos&quot;</li>
<li><details><summary>📷 <b>Então aparece a tela pedindo a senha de bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_categoria_Adultos_da_TV_ao_Vivo_tamb%C3%A9m_pede_a_senha/passo-04.jpg" width="640" alt="evidência: Então aparece a tela pedindo a senha de bloqueio"></details></li>
<li>Quando digito a senha de bloqueio &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais tem &quot;Noite A Um&quot; e &quot;Noite B Um&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_categoria_Adultos_da_TV_ao_Vivo_tamb%C3%A9m_pede_a_senha/passo-06.jpg" width="640" alt="evidência: Então a coluna de canais tem &quot;Noite A Um&quot; e &quot;Noite B Um&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A categoria Adultos de Filmes pede a senha antes de mostrar os títulos <sub>· 2,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Adultos&quot;</li>
<li><details><summary>📷 <b>Então aparece a tela pedindo a senha de bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_categoria_Adultos_de_Filmes_pede_a_senha_antes_de_mostrar_os_t%C3%ADtulos/passo-04.jpg" width="640" alt="evidência: Então aparece a tela pedindo a senha de bloqueio"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Filme Adulto Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_categoria_Adultos_de_Filmes_pede_a_senha_antes_de_mostrar_os_t%C3%ADtulos/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Filme Adulto Teste&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A senha de Adultos abre numa modal que fecha sozinha quando a senha está certa (#375) <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Adultos&quot;</li>
<li><details><summary>📷 <b>Então a senha de bloqueio é uma modal por cima da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_senha_de_Adultos_abre_numa_modal_que_fecha_sozinha_quando_a_senha_est/passo-04.jpg" width="640" alt="evidência: Então a senha de bloqueio é uma modal por cima da tela"></details></li>
<li>Quando digito a senha de bloqueio &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então a tela de senha de bloqueio não aparece</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_senha_de_Adultos_abre_numa_modal_que_fecha_sozinha_quando_a_senha_est/passo-06.jpg" width="640" alt="evidência: Então a tela de senha de bloqueio não aparece"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Filme Adulto Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_senha_de_Adultos_abre_numa_modal_que_fecha_sozinha_quando_a_senha_est/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Filme Adulto Teste&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Bloquear outra categoria da TV ao Vivo passa a pedir a senha nela <sub>· 2,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando entrei em Senha de Bloqueio com a senha &quot;0000&quot;</li>
<li>E toco na categoria &quot;Notícias&quot; de &quot;TV ao Vivo&quot; em Senha de Bloqueio</li>
<li>E abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Notícias&quot;</li>
<li><details><summary>📷 <b>Então aparece a tela pedindo a senha de bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Bloquear_outra_categoria_da_TV_ao_Vivo_passa_a_pedir_a_senha_nela/passo-06.jpg" width="640" alt="evidência: Então aparece a tela pedindo a senha de bloqueio"></details></li>
</ul>
</details>
<details><summary>✅ Bloquear uma categoria de Filmes em Configurações passa a pedir a senha nela <sub>· 2,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando entrei em Senha de Bloqueio com a senha &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então a categoria &quot;Comédia&quot; de &quot;Filmes&quot; está liberada em Senha de Bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Bloquear_uma_categoria_de_Filmes_em_Configura%C3%A7%C3%B5es_passa_a_pedir_a_senha/passo-03.jpg" width="640" alt="evidência: Então a categoria &quot;Comédia&quot; de &quot;Filmes&quot; está liberada em Senha de Bloqueio"></details></li>
<li>Quando toco na categoria &quot;Comédia&quot; de &quot;Filmes&quot; em Senha de Bloqueio</li>
<li><details><summary>📷 <b>Então a categoria &quot;Comédia&quot; de &quot;Filmes&quot; está bloqueada em Senha de Bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Bloquear_uma_categoria_de_Filmes_em_Configura%C3%A7%C3%B5es_passa_a_pedir_a_senha/passo-05.jpg" width="640" alt="evidência: Então a categoria &quot;Comédia&quot; de &quot;Filmes&quot; está bloqueada em Senha de Bloqueio"></details></li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li>E escolho a categoria &quot;Comédia&quot;</li>
<li><details><summary>📷 <b>Então aparece a tela pedindo a senha de bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Bloquear_uma_categoria_de_Filmes_em_Configura%C3%A7%C3%B5es_passa_a_pedir_a_senha/passo-09.jpg" width="640" alt="evidência: Então aparece a tela pedindo a senha de bloqueio"></details></li>
</ul>
</details>
<details><summary>✅ Canal Adulto assistido não entra em Assistidos recentemente <sub>· 4,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Adultos&quot;</li>
<li>E digito a senha de bloqueio &quot;0000&quot;</li>
<li>E abro o canal &quot;Noite A Um&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E aperto Voltar no controle</li>
<li>E escolho a categoria de canais &quot;Assistidos recentemente&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Você ainda não assistiu nenhum canal.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_Adulto_assistido_n%C3%A3o_entra_em_Assistidos_recentemente/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Você ainda não assistiu nenhum canal.&quot;"></details></li>
<li><details><summary>📷 <b>E a coluna de canais não tem &quot;Noite A Um&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_Adulto_assistido_n%C3%A3o_entra_em_Assistidos_recentemente/passo-10.jpg" width="640" alt="evidência: E a coluna de canais não tem &quot;Noite A Um&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Com a senha padrão 0000 aparecem os títulos e as subcategorias de Adultos <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Adultos&quot;</li>
<li>E digito a senha de bloqueio &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Filme Adulto Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_a_senha_padr%C3%A3o_0000_aparecem_os_t%C3%ADtulos_e_as_subcategorias_de_Adult/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Filme Adulto Teste&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Filme LGBTQ Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_a_senha_padr%C3%A3o_0000_aparecem_os_t%C3%ADtulos_e_as_subcategorias_de_Adult/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Filme LGBTQ Teste&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Adultos LGBTQ+ (1)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_a_senha_padr%C3%A3o_0000_aparecem_os_t%C3%ADtulos_e_as_subcategorias_de_Adult/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Adultos LGBTQ+ (1)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esportes reúne os &quot;⚽ Canais - X&quot; sem repetir &quot;Canais -&quot;, e o canal ⛔ vai para Adultos <sub>· 3,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Esportes&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais tem &quot;ESPN Brasil&quot; e &quot;ESPN Brasil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esportes_re%C3%BAne_os____Canais___X__sem_repetir__Canais_____e_o_canal___va/passo-04.jpg" width="640" alt="evidência: Então a coluna de canais tem &quot;ESPN Brasil&quot; e &quot;ESPN Brasil&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Canais - ESPN&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esportes_re%C3%BAne_os____Canais___X__sem_repetir__Canais_____e_o_canal___va/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Canais - ESPN&quot;"></details></li>
<li>Quando escolho a categoria de canais &quot;Adultos&quot;</li>
<li>E digito a senha de bloqueio &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então a coluna de canais tem &quot;Noite C Um&quot; e &quot;Noite A Um&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esportes_re%C3%BAne_os____Canais___X__sem_repetir__Canais_____e_o_canal___va/passo-08.jpg" width="640" alt="evidência: Então a coluna de canais tem &quot;Noite C Um&quot; e &quot;Noite A Um&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Liberar Adultos da TV ao Vivo em Configurações faz a categoria abrir sem senha <sub>· 3,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando entrei em Senha de Bloqueio com a senha &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então a categoria &quot;Adultos&quot; de &quot;TV ao Vivo&quot; está bloqueada em Senha de Bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Liberar_Adultos_da_TV_ao_Vivo_em_Configura%C3%A7%C3%B5es_faz_a_categoria_abrir_se/passo-03.jpg" width="640" alt="evidência: Então a categoria &quot;Adultos&quot; de &quot;TV ao Vivo&quot; está bloqueada em Senha de Bloqueio"></details></li>
<li><details><summary>📷 <b>E a categoria &quot;Adultos&quot; de &quot;Filmes&quot; está bloqueada em Senha de Bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Liberar_Adultos_da_TV_ao_Vivo_em_Configura%C3%A7%C3%B5es_faz_a_categoria_abrir_se/passo-04.jpg" width="640" alt="evidência: E a categoria &quot;Adultos&quot; de &quot;Filmes&quot; está bloqueada em Senha de Bloqueio"></details></li>
<li>Quando toco na categoria &quot;Adultos&quot; de &quot;TV ao Vivo&quot; em Senha de Bloqueio</li>
<li><details><summary>📷 <b>Então a categoria &quot;Adultos&quot; de &quot;TV ao Vivo&quot; está liberada em Senha de Bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Liberar_Adultos_da_TV_ao_Vivo_em_Configura%C3%A7%C3%B5es_faz_a_categoria_abrir_se/passo-06.jpg" width="640" alt="evidência: Então a categoria &quot;Adultos&quot; de &quot;TV ao Vivo&quot; está liberada em Senha de Bloqueio"></details></li>
<li>Quando abro a TV ao Vivo</li>
<li>E escolho a categoria de canais &quot;Adultos&quot;</li>
<li><details><summary>📷 <b>Então a tela de senha de bloqueio não aparece</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Liberar_Adultos_da_TV_ao_Vivo_em_Configura%C3%A7%C3%B5es_faz_a_categoria_abrir_se/passo-09.jpg" width="640" alt="evidência: Então a tela de senha de bloqueio não aparece"></details></li>
<li><details><summary>📷 <b>E a coluna de canais tem &quot;Noite A Um&quot; e &quot;Noite B Um&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Liberar_Adultos_da_TV_ao_Vivo_em_Configura%C3%A7%C3%B5es_faz_a_categoria_abrir_se/passo-10.jpg" width="640" alt="evidência: E a coluna de canais tem &quot;Noite A Um&quot; e &quot;Noite B Um&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha errada não libera a categoria <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Adultos&quot;</li>
<li>E digito a senha de bloqueio &quot;1234&quot;</li>
<li><details><summary>📷 <b>Então vejo a mensagem da senha &quot;Senha incorreta&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_n%C3%A3o_libera_a_categoria/passo-05.jpg" width="640" alt="evidência: Então vejo a mensagem da senha &quot;Senha incorreta&quot;"></details></li>
<li><details><summary>📷 <b>E aparece a tela pedindo a senha de bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_errada_n%C3%A3o_libera_a_categoria/passo-06.jpg" width="640" alt="evidência: E aparece a tela pedindo a senha de bloqueio"></details></li>
</ul>
</details>
<details><summary>✅ Trocar a senha em Configurações: a 0000 deixa de abrir e a nova passa a abrir <sub>· 4,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando entrei em Senha de Bloqueio com a senha &quot;0000&quot;</li>
<li>E troco a senha de bloqueio para &quot;4321&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Senha trocada&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_a_senha_em_Configura%C3%A7%C3%B5es__a_0000_deixa_de_abrir_e_a_nova_passa_a/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Senha trocada&quot;"></details></li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Adultos&quot;</li>
<li>E digito a senha de bloqueio &quot;0000&quot;</li>
<li><details><summary>📷 <b>Então vejo a mensagem da senha &quot;Senha incorreta&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_a_senha_em_Configura%C3%A7%C3%B5es__a_0000_deixa_de_abrir_e_a_nova_passa_a/passo-08.jpg" width="640" alt="evidência: Então vejo a mensagem da senha &quot;Senha incorreta&quot;"></details></li>
<li>Quando digito a senha de bloqueio &quot;4321&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Filme Adulto Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Trocar_a_senha_em_Configura%C3%A7%C3%B5es__a_0000_deixa_de_abrir_e_a_nova_passa_a/passo-10.jpg" width="640" alt="evidência: Então vejo o texto &quot;Filme Adulto Teste&quot;"></details></li>
</ul>
</details>

### ✅ Tela da série — 11/11

<details><summary>✅ A nota do episódio fica no canto superior esquerdo da imagem <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então a nota do episódio 1 é &quot;7,10&quot; no canto superior esquerdo da imagem</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_nota_do_epis%C3%B3dio_fica_no_canto_superior_esquerdo_da_imagem/passo-03.jpg" width="640" alt="evidência: Então a nota do episódio 1 é &quot;7,10&quot; no canto superior esquerdo da imagem"></details></li>
<li><details><summary>📷 <b>E a nota do episódio 6 é &quot;7,60&quot; no canto superior esquerdo da imagem</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_nota_do_epis%C3%B3dio_fica_no_canto_superior_esquerdo_da_imagem/passo-04.jpg" width="640" alt="evidência: E a nota do episódio 6 é &quot;7,60&quot; no canto superior esquerdo da imagem"></details></li>
</ul>
</details>
<details><summary>✅ As temporadas aparecem em abas &quot;Temporada N&quot; e trocam os episódios <sub>· 3,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então vejo as abas &quot;Temporada 1, Temporada 2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__As_temporadas_aparecem_em_abas__Temporada_N__e_trocam_os_epis%C3%B3dios/passo-03.jpg" width="640" alt="evidência: Então vejo as abas &quot;Temporada 1, Temporada 2&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 6 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__As_temporadas_aparecem_em_abas__Temporada_N__e_trocam_os_epis%C3%B3dios/passo-04.jpg" width="640" alt="evidência: E vejo 6 episódios"></details></li>
<li>Quando escolho a temporada &quot;Temporada 2&quot;</li>
<li><details><summary>📷 <b>Então vejo 3 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__As_temporadas_aparecem_em_abas__Temporada_N__e_trocam_os_epis%C3%B3dios/passo-06.jpg" width="640" alt="evidência: Então vejo 3 episódios"></details></li>
<li><details><summary>📷 <b>E o episódio 1 mostra &quot;T02E01&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__As_temporadas_aparecem_em_abas__Temporada_N__e_trocam_os_epis%C3%B3dios/passo-07.jpg" width="640" alt="evidência: E o episódio 1 mostra &quot;T02E01&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cada episódio mostra o código TXXEXX, o nome e a descrição <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então o episódio 1 mostra &quot;T01E01&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_epis%C3%B3dio_mostra_o_c%C3%B3digo_TXXEXX__o_nome_e_a_descri%C3%A7%C3%A3o/passo-03.jpg" width="640" alt="evidência: Então o episódio 1 mostra &quot;T01E01&quot;"></details></li>
<li><details><summary>📷 <b>E o episódio 1 mostra &quot;Episódio 1&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_epis%C3%B3dio_mostra_o_c%C3%B3digo_TXXEXX__o_nome_e_a_descri%C3%A7%C3%A3o/passo-04.jpg" width="640" alt="evidência: E o episódio 1 mostra &quot;Episódio 1&quot;"></details></li>
<li><details><summary>📷 <b>E o episódio 1 mostra &quot;Resumo do episódio.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_epis%C3%B3dio_mostra_o_c%C3%B3digo_TXXEXX__o_nome_e_a_descri%C3%A7%C3%A3o/passo-05.jpg" width="640" alt="evidência: E o episódio 1 mostra &quot;Resumo do episódio.&quot;"></details></li>
<li><details><summary>📷 <b>E o episódio 6 mostra &quot;T01E06&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_epis%C3%B3dio_mostra_o_c%C3%B3digo_TXXEXX__o_nome_e_a_descri%C3%A7%C3%A3o/passo-06.jpg" width="640" alt="evidência: E o episódio 6 mostra &quot;T01E06&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Episódio sem nota no provedor não mostra selo de nota <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li>E escolho a temporada &quot;Temporada 2&quot;</li>
<li><details><summary>📷 <b>Então nenhum episódio mostra nota</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Epis%C3%B3dio_sem_nota_no_provedor_n%C3%A3o_mostra_selo_de_nota/passo-04.jpg" width="640" alt="evidência: Então nenhum episódio mostra nota"></details></li>
</ul>
</details>
<details><summary>✅ Muitas temporadas quebram para a linha de baixo, sem barra lateral <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Série Longa&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo 12 abas de temporada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Muitas_temporadas_quebram_para_a_linha_de_baixo__sem_barra_lateral/passo-05.jpg" width="640" alt="evidência: Então vejo 12 abas de temporada"></details></li>
<li><details><summary>📷 <b>E as abas ocupam mais de uma linha</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Muitas_temporadas_quebram_para_a_linha_de_baixo__sem_barra_lateral/passo-06.jpg" width="640" alt="evidência: E as abas ocupam mais de uma linha"></details></li>
<li><details><summary>📷 <b>E nenhum bloco tem barra de rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Muitas_temporadas_quebram_para_a_linha_de_baixo__sem_barra_lateral/passo-07.jpg" width="640" alt="evidência: E nenhum bloco tem barra de rolagem lateral"></details></li>
<li><details><summary>📷 <b>E percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Muitas_temporadas_quebram_para_a_linha_de_baixo__sem_barra_lateral/passo-08-01.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Muitas_temporadas_quebram_para_a_linha_de_baixo__sem_barra_lateral/passo-08.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"></details></li>
<li>Quando escolho a temporada &quot;Temporada 12&quot;</li>
<li><details><summary>📷 <b>Então o episódio 1 mostra &quot;T12E01&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Muitas_temporadas_quebram_para_a_linha_de_baixo__sem_barra_lateral/passo-10.jpg" width="640" alt="evidência: Então o episódio 1 mostra &quot;T12E01&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV as abas não têm o rótulo &quot;Temporadas:&quot; <sub>· 5,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então não vejo o rótulo das temporadas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV_as_abas_n%C3%A3o_t%C3%AAm_o_r%C3%B3tulo__Temporadas__/passo-03.jpg" width="640" alt="evidência: Então não vejo o rótulo das temporadas"></details></li>
</ul>
</details>
<details><summary>✅ No celular aparece &quot;Temporadas:&quot; e as abas mostram só o número <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então vejo o rótulo &quot;Temporadas:&quot; antes das abas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_aparece__Temporadas___e_as_abas_mostram_s%C3%B3_o_n%C3%BAmero/passo-04.jpg" width="640" alt="evidência: Então vejo o rótulo &quot;Temporadas:&quot; antes das abas"></details></li>
<li><details><summary>📷 <b>E vejo as abas &quot;1, 2&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_aparece__Temporadas___e_as_abas_mostram_s%C3%B3_o_n%C3%BAmero/passo-05.jpg" width="640" alt="evidência: E vejo as abas &quot;1, 2&quot;"></details></li>
<li><details><summary>📷 <b>E o episódio 1 mostra &quot;T01E01&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_aparece__Temporadas___e_as_abas_mostram_s%C3%B3_o_n%C3%BAmero/passo-06.jpg" width="640" alt="evidência: E o episódio 1 mostra &quot;T01E01&quot;"></details></li>
<li><details><summary>📷 <b>E a nota do episódio 1 é &quot;7,10&quot; no canto superior esquerdo da imagem</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_aparece__Temporadas___e_as_abas_mostram_s%C3%B3_o_n%C3%BAmero/passo-07.jpg" width="640" alt="evidência: E a nota do episódio 1 é &quot;7,10&quot; no canto superior esquerdo da imagem"></details></li>
<li><details><summary>📷 <b>E percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_aparece__Temporadas___e_as_abas_mostram_s%C3%B3_o_n%C3%BAmero/passo-08-01.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_aparece__Temporadas___e_as_abas_mostram_s%C3%B3_o_n%C3%BAmero/passo-08.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ No fim da série aparece &quot;Você também pode gostar:&quot; com séries do mesmo gênero, abaixo do último episódio <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então vejo as dicas &quot;Você também pode gostar:&quot; abaixo de &quot;.temporadas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_fim_da_s%C3%A9rie_aparece__Voc%C3%AA_tamb%C3%A9m_pode_gostar___com_s%C3%A9ries_do_mesmo_/passo-03.jpg" width="640" alt="evidência: Então vejo as dicas &quot;Você também pode gostar:&quot; abaixo de &quot;.temporadas&quot;"></details></li>
<li><details><summary>📷 <b>E as dicas não trazem o título aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_fim_da_s%C3%A9rie_aparece__Voc%C3%AA_tamb%C3%A9m_pode_gostar___com_s%C3%A9ries_do_mesmo_/passo-04.jpg" width="640" alt="evidência: E as dicas não trazem o título aberto"></details></li>
</ul>
</details>
<details><summary>✅ O elenco fica acima das temporadas com o personagem acima da foto <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Terra da Máfia&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então o elenco aparece acima das temporadas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_elenco_fica_acima_das_temporadas_com_o_personagem_acima_da_foto/passo-05.jpg" width="640" alt="evidência: Então o elenco aparece acima das temporadas"></details></li>
<li><details><summary>📷 <b>E o personagem &quot;Harry Da Souza&quot; aparece acima da foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_elenco_fica_acima_das_temporadas_com_o_personagem_acima_da_foto/passo-06.jpg" width="640" alt="evidência: E o personagem &quot;Harry Da Souza&quot; aparece acima da foto"></details></li>
</ul>
</details>
<details><summary>✅ O filme tem a mesma tela, sem temporadas, com &quot;Você também pode gostar:&quot; logo abaixo do elenco <sub>· 4,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo as dicas &quot;Você também pode gostar:&quot; abaixo de &quot;.elenco&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_filme_tem_a_mesma_tela__sem_temporadas__com__Voc%C3%AA_tamb%C3%A9m_pode_gostar_/passo-04.jpg" width="640" alt="evidência: Então vejo as dicas &quot;Você também pode gostar:&quot; abaixo de &quot;.elenco&quot;"></details></li>
<li><details><summary>📷 <b>E as dicas não trazem o título aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_filme_tem_a_mesma_tela__sem_temporadas__com__Voc%C3%AA_tamb%C3%A9m_pode_gostar_/passo-05.jpg" width="640" alt="evidência: E as dicas não trazem o título aberto"></details></li>
<li><details><summary>📷 <b>E vejo 0 episódios</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_filme_tem_a_mesma_tela__sem_temporadas__com__Voc%C3%AA_tamb%C3%A9m_pode_gostar_/passo-06.jpg" width="640" alt="evidência: E vejo 0 episódios"></details></li>
</ul>
</details>
<details><summary>✅ Série assistida: ao voltar à tela, o botão continua de onde parou, com o episódio (#169) <sub>· 5,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li>E toco em &quot;Assistir&quot;</li>
<li>E o vídeo está tocando há 3 segundos</li>
<li>E toco em Voltar no player</li>
<li><details><summary>📷 <b>Então vejo o botão &quot;Continuar de 0:0&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_assistida__ao_voltar_%C3%A0_tela__o_bot%C3%A3o_continua_de_onde_parou__com_/passo-06.jpg" width="640" alt="evidência: Então vejo o botão &quot;Continuar de 0:0&quot;"></details></li>
</ul>
</details>

### ✅ Seta Voltar no topo esquerdo de todas as telas — 7/7

<details><summary>✅ A seta volta tela por tela pelo caminho que o usuário fez <sub>· 3,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando toco no meu perfil</li>
<li>E abro Configurações pelo menu do Perfil</li>
<li>E toco em &quot;Plano&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;plano.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_seta_volta_tela_por_tela_pelo_caminho_que_o_usu%C3%A1rio_fez/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;plano.html&quot;"></details></li>
<li>Quando toco na seta Voltar</li>
<li><details><summary>📷 <b>Então estou na página &quot;configuracoes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_seta_volta_tela_por_tela_pelo_caminho_que_o_usu%C3%A1rio_fez/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;configuracoes.html&quot;"></details></li>
<li>Quando toco na seta Voltar</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfil.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_seta_volta_tela_por_tela_pelo_caminho_que_o_usu%C3%A1rio_fez/passo-09.jpg" width="640" alt="evidência: Então estou na página &quot;perfil.html&quot;"></details></li>
<li>Quando toco na seta Voltar</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_seta_volta_tela_por_tela_pelo_caminho_que_o_usu%C3%A1rio_fez/passo-11.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A tecla Voltar do controle faz o mesmo que a seta e não sai da Home <sub>· 3,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E aperto a tecla Voltar do controle</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tecla_Voltar_do_controle_faz_o_mesmo_que_a_seta_e_n%C3%A3o_sai_da_Home/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
<li>Quando aperto a tecla Voltar do controle</li>
<li><details><summary>📷 <b>Então continuo na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tecla_Voltar_do_controle_faz_o_mesmo_que_a_seta_e_n%C3%A3o_sai_da_Home/passo-06.jpg" width="640" alt="evidência: Então continuo na página &quot;home.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Home e Entrar não têm seta Voltar <sub>· 2,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li><details><summary>📷 <b>Então não vejo a seta Voltar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Home_e_Entrar_n%C3%A3o_t%C3%AAm_seta_Voltar/passo-02.jpg" width="640" alt="evidência: Então não vejo a seta Voltar"></details></li>
<li>Quando entro com o usuário &quot;5511982069969&quot; e a senha &quot;Teste@123&quot;</li>
<li>E estou na página &quot;perfis.html&quot;</li>
<li><details><summary>📷 <b>Então não vejo a seta Voltar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Home_e_Entrar_n%C3%A3o_t%C3%AAm_seta_Voltar/passo-05.jpg" width="640" alt="evidência: Então não vejo a seta Voltar"></details></li>
<li>Quando crio o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Home_e_Entrar_n%C3%A3o_t%C3%AAm_seta_Voltar/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo a seta Voltar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Home_e_Entrar_n%C3%A3o_t%C3%AAm_seta_Voltar/passo-08.jpg" width="640" alt="evidência: E não vejo a seta Voltar"></details></li>
</ul>
</details>
<details><summary>✅ No celular a seta tem tamanho de toque e nada passa da largura <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;detalhe.html?t=movie&amp;id=d1&quot;</li>
<li><details><summary>📷 <b>Então a seta Voltar tem pelo menos 44 pixels</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_seta_tem_tamanho_de_toque_e_nada_passa_da_largura/passo-04.jpg" width="640" alt="evidência: Então a seta Voltar tem pelo menos 44 pixels"></details></li>
<li><details><summary>📷 <b>E nada passa da largura nesta tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_seta_tem_tamanho_de_toque_e_nada_passa_da_largura/passo-05-01.jpg" width="640" alt="evidência: E nada passa da largura nesta tela"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_seta_tem_tamanho_de_toque_e_nada_passa_da_largura/passo-05.jpg" width="640" alt="evidência: E nada passa da largura nesta tela"></details></li>
</ul>
</details>
<details><summary>✅ No controle remoto a seta recebe o foco e o OK volta <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;detalhe.html?t=series&amp;id=sd1&quot;</li>
<li>E vejo a seta Voltar no topo esquerdo</li>
<li>E levo o foco para a seta Voltar</li>
<li><details><summary>📷 <b>Então a seta Voltar está com o foco</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_controle_remoto_a_seta_recebe_o_foco_e_o_OK_volta/passo-05.jpg" width="640" alt="evidência: Então a seta Voltar está com o foco"></details></li>
<li>Quando pressiono a seta &quot;ArrowRight&quot;</li>
<li><details><summary>📷 <b>Então a seta Voltar não está mais com o foco</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_controle_remoto_a_seta_recebe_o_foco_e_o_OK_volta/passo-07.jpg" width="640" alt="evidência: Então a seta Voltar não está mais com o foco"></details></li>
<li>Quando levo o foco para a seta Voltar</li>
<li>E pressiono a seta &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;series.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_controle_remoto_a_seta_recebe_o_foco_e_o_OK_volta/passo-10.jpg" width="640" alt="evidência: Então estou na página &quot;series.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tela aberta direto (sem tela anterior) volta para a tela mãe <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro direto a tela &quot;/versao.html&quot;</li>
<li>E toco na seta Voltar</li>
<li><details><summary>📷 <b>Então estou na página &quot;configuracoes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tela_aberta_direto__sem_tela_anterior__volta_para_a_tela_m%C3%A3e/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;configuracoes.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Todas as telas têm a seta Voltar no topo esquerdo <sub>· 15,5s (▲ +0,7s (+4%)) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então todas as telas têm a seta Voltar no topo esquerdo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-01.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-02.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-03.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-04.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-05.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-06.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-07.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-08.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-09.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-10.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-11.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-12.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-13.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-14.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02-15.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo/passo-02.jpg" width="640" alt="evidência: Então todas as telas têm a seta Voltar no topo esquerdo"></details></li>
</ul>
</details>

### ✅ Tela do filme/série refeita e página do ator — 27/27

<details><summary>✅ &quot;Você também pode gostar:&quot; sempre aberto e passa com dois dedos no touchpad <sub>· 3,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Você também pode gostar:&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio___Voc%C3%AA_tamb%C3%A9m_pode_gostar___sempre_aberto_e_passa_com_dois_dedos_no_touc/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Você também pode gostar:&quot;"></details></li>
<li><details><summary>📷 <b>E passo o carrossel &quot;.dicas&quot; com dois dedos no touchpad</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio___Voc%C3%AA_tamb%C3%A9m_pode_gostar___sempre_aberto_e_passa_com_dois_dedos_no_touc/passo-04.jpg" width="640" alt="evidência: E passo o carrossel &quot;.dicas&quot; com dois dedos no touchpad"></details></li>
</ul>
</details>
<details><summary>✅ &quot;Você também pode gostar:&quot; tem capas um pouco maiores que antes: 7 por vez na TV (#290) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então o carrossel do bloco &quot;.dicas&quot; mostra 7 capas por vez</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio___Voc%C3%AA_tamb%C3%A9m_pode_gostar___tem_capas_um_pouco_maiores_que_antes__7_por_/passo-03.jpg" width="640" alt="evidência: Então o carrossel do bloco &quot;.dicas&quot; mostra 7 capas por vez"></details></li>
</ul>
</details>
<details><summary>✅ A prévia fica à direita e toca na própria tela com um clique <sub>· 3,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a prévia fica à direita das informações, pronta para tocar</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_pr%C3%A9via_fica_%C3%A0_direita_e_toca_na_pr%C3%B3pria_tela_com_um_clique/passo-03.jpg" width="640" alt="evidência: Então a prévia fica à direita das informações, pronta para tocar"></details></li>
<li>Quando toco na prévia</li>
<li><details><summary>📷 <b>Então a prévia está tocando na própria tela do filme</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_pr%C3%A9via_fica_%C3%A0_direita_e_toca_na_pr%C3%B3pria_tela_com_um_clique/passo-05.jpg" width="640" alt="evidência: Então a prévia está tocando na própria tela do filme"></details></li>
<li>Quando toco na prévia</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_pr%C3%A9via_fica_%C3%A0_direita_e_toca_na_pr%C3%B3pria_tela_com_um_clique/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A tela do filme não inventa idiomas que a lista não informa (áudio e legenda, 31/dez/2026) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;A lista não informa os idiomas de cada título&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_do_filme_n%C3%A3o_inventa_idiomas_que_a_lista_n%C3%A3o_informa__%C3%A1udio_e_le/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;A lista não informa os idiomas de cada título&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Abaixo da prévia só o crédito, sem título repetido nem dica de toque (#201) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então abaixo da prévia há só o crédito com a imagem e um texto curto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Abaixo_da_pr%C3%A9via_s%C3%B3_o_cr%C3%A9dito__sem_t%C3%ADtulo_repetido_nem_dica_de_toque___/passo-03.jpg" width="640" alt="evidência: Então abaixo da prévia há só o crédito com a imagem e um texto curto"></details></li>
</ul>
</details>
<details><summary>✅ Add Lista vira Remover da Lista e não existem os botões Relacionadas, Ouvir e Favorito <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Add Lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_n%C3%A3o_existem_os_bot%C3%B5es_Relacionadas__O/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Add Lista&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Relacionadas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_n%C3%A3o_existem_os_bot%C3%B5es_Relacionadas__O/passo-04.jpg" width="640" alt="evidência: E não vejo o texto &quot;Relacionadas&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Ouvir&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_n%C3%A3o_existem_os_bot%C3%B5es_Relacionadas__O/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Ouvir&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Favorito&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_n%C3%A3o_existem_os_bot%C3%B5es_Relacionadas__O/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Favorito&quot;"></details></li>
<li>Quando toco em &quot;Add Lista&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Remover da Lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Add_Lista_vira_Remover_da_Lista_e_n%C3%A3o_existem_os_bot%C3%B5es_Relacionadas__O/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Remover da Lista&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Antes de dar nota a estrela do botão não é amarela (#204) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Dar nota&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Antes_de_dar_nota_a_estrela_do_bot%C3%A3o_n%C3%A3o_%C3%A9_amarela___204_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Dar nota&quot;"></details></li>
<li><details><summary>📷 <b>E a estrela do botão da nota não está amarela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Antes_de_dar_nota_a_estrela_do_bot%C3%A3o_n%C3%A3o_%C3%A9_amarela___204_/passo-04.jpg" width="640" alt="evidência: E a estrela do botão da nota não está amarela"></details></li>
</ul>
</details>
<details><summary>✅ Dar nota com 10 estrelas e o botão vira Minha nota <sub>· 3,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E dou nota 5 estrelas</li>
<li><details><summary>📷 <b>Então vejo 5 estrelas acesas de 10</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dar_nota_com_10_estrelas_e_o_bot%C3%A3o_vira_Minha_nota/passo-04.jpg" width="640" alt="evidência: Então vejo 5 estrelas acesas de 10"></details></li>
<li>Quando salvo a nota</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Minha nota: 5,00&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dar_nota_com_10_estrelas_e_o_bot%C3%A3o_vira_Minha_nota/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Minha nota: 5,00&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Dar nota&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dar_nota_com_10_estrelas_e_o_bot%C3%A3o_vira_Minha_nota/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;Dar nota&quot;"></details></li>
<li><details><summary>📷 <b>E a estrela do botão da nota está amarela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dar_nota_com_10_estrelas_e_o_bot%C3%A3o_vira_Minha_nota/passo-08.jpg" width="640" alt="evidência: E a estrela do botão da nota está amarela"></details></li>
</ul>
</details>
<details><summary>✅ Data no formato DD/MM/AAAA e gêneros viram botões <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então os botões embaixo do título trazem &quot;Data Lançamento: 05/10/1996, Ação, Drama&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Data_no_formato_DD_MM_AAAA_e_g%C3%AAneros_viram_bot%C3%B5es/passo-03.jpg" width="640" alt="evidência: Então os botões embaixo do título trazem &quot;Data Lançamento: 05/10/1996, Ação, Drama&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Elenco com o personagem acima da foto, o nome real do ator abaixo (#202) e a página do ator <sub>· 3,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o Wikidata conhece a atriz &quot;Ana Souza&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então no elenco, &quot;Ana Souza&quot; aparece abaixo da foto e o personagem acima</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-04.jpg" width="640" alt="evidência: Então no elenco, &quot;Ana Souza&quot; aparece abaixo da foto e o personagem acima"></details></li>
<li><details><summary>📷 <b>E a foto de &quot;Ana Souza&quot; aparece no elenco</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-05.jpg" width="640" alt="evidência: E a foto de &quot;Ana Souza&quot; aparece no elenco"></details></li>
<li>Quando toco no ator &quot;Ana Souza&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;ator.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-07.jpg" width="640" alt="evidência: Então estou na página &quot;ator.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Atriz brasileira de cinema e televisão.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Atriz brasileira de cinema e televisão.&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;07/03/1980&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-09.jpg" width="640" alt="evidência: E vejo o texto &quot;07/03/1980&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Rio de Janeiro, Brasil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-10.jpg" width="640" alt="evidência: E vejo o texto &quot;Rio de Janeiro, Brasil&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Nacionalidade: Brasil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-11.jpg" width="640" alt="evidência: E vejo o texto &quot;Nacionalidade: Brasil&quot;"></details></li>
<li><details><summary>📷 <b>E o bloco &quot;Filmes que Ana Souza participou:&quot; traz &quot;Título Único&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Elenco_com_o_personagem_acima_da_foto__o_nome_real_do_ator_abaixo___202/passo-12.jpg" width="640" alt="evidência: E o bloco &quot;Filmes que Ana Souza participou:&quot; traz &quot;Título Único&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Em Versão do sistema aparece o aviso do TMDB (#167) <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/versao.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Dados e imagens de filmes e séries: TMDB&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Vers%C3%A3o_do_sistema_aparece_o_aviso_do_TMDB___167_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Dados e imagens de filmes e séries: TMDB&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filmes › Gênero › Ação → título → ator → voltar duas vezes devolve a lista em Ação (#144) <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o Wikidata conhece a atriz &quot;Ana Souza&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li>E escolho a categoria &quot;Ação&quot;</li>
<li>E abro o pôster &quot;Título Único&quot; da lista que está na tela</li>
<li>E toco no ator &quot;Ana Souza&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;ator.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes___G%C3%AAnero___A%C3%A7%C3%A3o___t%C3%ADtulo___ator___voltar_duas_vezes_devolve_a_li/passo-08.jpg" width="640" alt="evidência: Então estou na página &quot;ator.html&quot;"></details></li>
<li>Quando aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então estou na página &quot;detalhe.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes___G%C3%AAnero___A%C3%A7%C3%A3o___t%C3%ADtulo___ator___voltar_duas_vezes_devolve_a_li/passo-10.jpg" width="640" alt="evidência: Então estou na página &quot;detalhe.html&quot;"></details></li>
<li>Quando aperto Voltar no controle</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes___G%C3%AAnero___A%C3%A7%C3%A3o___t%C3%ADtulo___ator___voltar_duas_vezes_devolve_a_li/passo-12.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E o botão selecionado do menu é &quot;Ação&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes___G%C3%AAnero___A%C3%A7%C3%A3o___t%C3%ADtulo___ator___voltar_duas_vezes_devolve_a_li/passo-13.jpg" width="640" alt="evidência: E o botão selecionado do menu é &quot;Ação&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Nenhuma tela tem o botão Ouvir (#158) <sub>· 5,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então não há botão Ouvir na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nenhuma_tela_tem_o_bot%C3%A3o_Ouvir___158_/passo-03.jpg" width="640" alt="evidência: Então não há botão Ouvir na tela"></details></li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então não há botão Ouvir na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nenhuma_tela_tem_o_bot%C3%A3o_Ouvir___158_/passo-05.jpg" width="640" alt="evidência: Então não há botão Ouvir na tela"></details></li>
<li>Quando abro a página &quot;/series.html&quot;</li>
<li><details><summary>📷 <b>Então não há botão Ouvir na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nenhuma_tela_tem_o_bot%C3%A3o_Ouvir___158_/passo-07.jpg" width="640" alt="evidência: Então não há botão Ouvir na tela"></details></li>
<li>Quando abro a página &quot;/tv.html&quot;</li>
<li><details><summary>📷 <b>Então não há botão Ouvir na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nenhuma_tela_tem_o_bot%C3%A3o_Ouvir___158_/passo-09.jpg" width="640" alt="evidência: Então não há botão Ouvir na tela"></details></li>
<li>Quando abro a página &quot;/home.html&quot;</li>
<li><details><summary>📷 <b>Então não há botão Ouvir na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nenhuma_tela_tem_o_bot%C3%A3o_Ouvir___158_/passo-11.jpg" width="640" alt="evidência: Então não há botão Ouvir na tela"></details></li>
</ul>
</details>
<details><summary>✅ No celular a prévia desce para baixo e nada passa da largura <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então não há barra no topo e a coluna ocupa a altura toda</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_desce_para_baixo_e_nada_passa_da_largura/passo-04.jpg" width="640" alt="evidência: Então não há barra no topo e a coluna ocupa a altura toda"></details></li>
<li><details><summary>📷 <b>E vejo a seta Voltar no topo esquerdo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_desce_para_baixo_e_nada_passa_da_largura/passo-05.jpg" width="640" alt="evidência: E vejo a seta Voltar no topo esquerdo"></details></li>
<li><details><summary>📷 <b>E percorro a tela e nada passa da largura</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_desce_para_baixo_e_nada_passa_da_largura/passo-06-01.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_pr%C3%A9via_desce_para_baixo_e_nada_passa_da_largura/passo-06.jpg" width="640" alt="evidência: E percorro a tela e nada passa da largura"></details></li>
</ul>
</details>
<details><summary>✅ O TMDB completa a ficha com o país e o personagem do elenco (#160) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Título Único&quot; é de &quot;Brasil e Portugal&quot; e que &quot;Ana Souza&quot; faz &quot;Dona Ana&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a ficha mostra &quot;País origem: Brasil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_TMDB_completa_a_ficha_com_o_pa%C3%ADs_e_o_personagem_do_elenco___160_/passo-04.jpg" width="640" alt="evidência: Então a ficha mostra &quot;País origem: Brasil&quot;"></details></li>
<li><details><summary>📷 <b>E a ficha mostra &quot;Portugal&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_TMDB_completa_a_ficha_com_o_pa%C3%ADs_e_o_personagem_do_elenco___160_/passo-05.jpg" width="640" alt="evidência: E a ficha mostra &quot;Portugal&quot;"></details></li>
<li><details><summary>📷 <b>E a ficha mostra &quot;Dona Ana&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_TMDB_completa_a_ficha_com_o_pa%C3%ADs_e_o_personagem_do_elenco___160_/passo-06.jpg" width="640" alt="evidência: E a ficha mostra &quot;Dona Ana&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O botão da nota mostra só o número X,XX, sem a palavra Nota (#200) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então o botão da nota embaixo do título mostra só o número X,XX</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_nota_mostra_s%C3%B3_o_n%C3%BAmero_X_XX__sem_a_palavra_Nota___200_/passo-03.jpg" width="640" alt="evidência: Então o botão da nota embaixo do título mostra só o número X,XX"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Nota IMDb&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_nota_mostra_s%C3%B3_o_n%C3%BAmero_X_XX__sem_a_palavra_Nota___200_/passo-04.jpg" width="640" alt="evidência: E não vejo o texto &quot;Nota IMDb&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O crédito ao TMDB e o símbolo do streaming aparecem bem pequenos abaixo da prévia (#167, #168) <sub>· 2,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Título Único&quot; está na &quot;Netflix&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então o símbolo da &quot;Netflix&quot; aparece bem pequeno abaixo da prévia</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_cr%C3%A9dito_ao_TMDB_e_o_s%C3%ADmbolo_do_streaming_aparecem_bem_pequenos_abaixo/passo-04.jpg" width="640" alt="evidência: Então o símbolo da &quot;Netflix&quot; aparece bem pequeno abaixo da prévia"></details></li>
<li><details><summary>📷 <b>E o crédito ao TMDB aparece abaixo da prévia</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_cr%C3%A9dito_ao_TMDB_e_o_s%C3%ADmbolo_do_streaming_aparecem_bem_pequenos_abaixo/passo-05.jpg" width="640" alt="evidência: E o crédito ao TMDB aparece abaixo da prévia"></details></li>
</ul>
</details>
<details><summary>✅ Os títulos &quot;Elenco&quot; e &quot;Você também pode gostar:&quot; têm letra menor que os outros títulos de seção (#291) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então os títulos &quot;Elenco&quot; e &quot;Você também pode gostar:&quot; têm letra de 22 px</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_t%C3%ADtulos__Elenco__e__Voc%C3%AA_tamb%C3%A9m_pode_gostar___t%C3%AAm_letra_menor_que_os/passo-03.jpg" width="640" alt="evidência: Então os títulos &quot;Elenco&quot; e &quot;Você também pode gostar:&quot; têm letra de 22 px"></details></li>
</ul>
</details>
<details><summary>✅ Página do ator com papel acima da capa, nota e data de lançamento sobre a imagem (TMDB) <sub>· 2,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o Wikidata conhece a atriz &quot;Ana Souza&quot;</li>
<li>E o TMDB conhece a atriz &quot;Ana Souza&quot; que faz &quot;Dona Lúcia&quot; em &quot;Título Único&quot; com nota &quot;8,10&quot; e data &quot;07/03/1996&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco no ator &quot;Ana Souza&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Nascimento: 22/11/1984&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_com_papel_acima_da_capa__nota_e_data_de_lan%C3%A7amento_sobre/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Nascimento: 22/11/1984&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Local: São Paulo, Brasil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_com_papel_acima_da_capa__nota_e_data_de_lan%C3%A7amento_sobre/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Local: São Paulo, Brasil&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Nacionalidade: Brasil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_com_papel_acima_da_capa__nota_e_data_de_lan%C3%A7amento_sobre/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Nacionalidade: Brasil&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;História da atriz vinda do TMDB.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_com_papel_acima_da_capa__nota_e_data_de_lan%C3%A7amento_sobre/passo-09.jpg" width="640" alt="evidência: E vejo o texto &quot;História da atriz vinda do TMDB.&quot;"></details></li>
<li><details><summary>📷 <b>E na capa de &quot;Título Único&quot; vejo o papel &quot;Dona Lúcia&quot; acima, a nota &quot;8,10&quot; e a data &quot;07/03/1996&quot; sobre a imagem</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_com_papel_acima_da_capa__nota_e_data_de_lan%C3%A7amento_sobre/passo-10.jpg" width="640" alt="evidência: E na capa de &quot;Título Único&quot; vejo o papel &quot;Dona Lúcia&quot; acima, a nota &quot;8,10&quot; e a data &quot;07/03/1996&quot; sobre a imagem"></details></li>
</ul>
</details>
<details><summary>✅ Página do ator sem internet para o Wikidata continua com os filmes da lista <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco no ator &quot;Bruno Lima&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Não foi possível buscar a foto e as informações agora&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_sem_internet_para_o_Wikidata_continua_com_os_filmes_da_l/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Não foi possível buscar a foto e as informações agora&quot;"></details></li>
<li><details><summary>📷 <b>E o bloco &quot;Filmes que Bruno Lima participou:&quot; traz &quot;Título Único&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_sem_internet_para_o_Wikidata_continua_com_os_filmes_da_l/passo-05.jpg" width="640" alt="evidência: E o bloco &quot;Filmes que Bruno Lima participou:&quot; traz &quot;Título Único&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sem dados do TMDB o crédito continua e nada quebra (#167) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então o crédito ao TMDB aparece abaixo da prévia</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_dados_do_TMDB_o_cr%C3%A9dito_continua_e_nada_quebra___167_/passo-03.jpg" width="640" alt="evidência: Então o crédito ao TMDB aparece abaixo da prévia"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_dados_do_TMDB_o_cr%C3%A9dito_continua_e_nada_quebra___167_/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tocar na data abre Todos filtrado pelo ano <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco no botão &quot;Data Lançamento: 05/10/1996&quot; embaixo do título</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_na_data_abre_Todos_filtrado_pelo_ano/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E a categoria escolhida no menu é &quot;Todos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_na_data_abre_Todos_filtrado_pelo_ano/passo-05.jpg" width="640" alt="evidência: E a categoria escolhida no menu é &quot;Todos&quot;"></details></li>
<li><details><summary>📷 <b>E o filtro &quot;Ano de lançamento&quot; está em &quot;1996&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_na_data_abre_Todos_filtrado_pelo_ano/passo-06.jpg" width="640" alt="evidência: E o filtro &quot;Ano de lançamento&quot; está em &quot;1996&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tocar na nota abre Todos filtrado pela nota <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco no botão da nota embaixo do título</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_na_nota_abre_Todos_filtrado_pela_nota/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E o filtro &quot;Nota&quot; mostra &quot;,00 ou mais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_na_nota_abre_Todos_filtrado_pela_nota/passo-05.jpg" width="640" alt="evidência: E o filtro &quot;Nota&quot; mostra &quot;,00 ou mais&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tocar no logo do streaming abaixo da prévia abre a lista filtrada (#403) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Filme Streaming 10&quot; está na &quot;Netflix&quot;</li>
<li>Quando abro o filme &quot;Filme Streaming 10&quot;</li>
<li>E toco no logo da &quot;Netflix&quot; abaixo da prévia</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_no_logo_do_streaming_abaixo_da_pr%C3%A9via_abre_a_lista_filtrada___403/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tocar no país de origem abre a lista filtrada pelo país (#401) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Título Único&quot; é de &quot;Brasil&quot; e que &quot;Ana Souza&quot; faz &quot;Dona Ana&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco no botão &quot;País origem: Brasil&quot; embaixo do título</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_no_pa%C3%ADs_de_origem_abre_a_lista_filtrada_pelo_pa%C3%ADs___401_/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E o filtro &quot;País&quot; mostra &quot;Brasil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_no_pa%C3%ADs_de_origem_abre_a_lista_filtrada_pelo_pa%C3%ADs___401_/passo-06.jpg" width="640" alt="evidência: E o filtro &quot;País&quot; mostra &quot;Brasil&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Tocar num gênero abre a listagem com aquele gênero escolhido no menu <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco no botão &quot;Drama&quot; embaixo do título</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_num_g%C3%AAnero_abre_a_listagem_com_aquele_g%C3%AAnero_escolhido_no_menu/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
<li><details><summary>📷 <b>E a categoria escolhida no menu é &quot;Drama/Romance&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_num_g%C3%AAnero_abre_a_listagem_com_aquele_g%C3%AAnero_escolhido_no_menu/passo-05.jpg" width="640" alt="evidência: E a categoria escolhida no menu é &quot;Drama/Romance&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Todas as telas têm a seta Voltar no topo esquerdo e a barra do topo <sub>· 13,6s (▲ +0,9s (+7%)) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E toco no botão Início</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
<li><details><summary>📷 <b>E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-01.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-02.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-03.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-04.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-05.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-06.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-07.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-08.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-09.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-10.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-11.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05-12.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_t%C3%AAm_a_seta_Voltar_no_topo_esquerdo_e_a_barra_do_topo/passo-05.jpg" width="640" alt="evidência: E percorro as telas conferindo a seta Voltar e o Início: /filmes.html, /series.html, /tv.html, /detalhe.html?t=movie&amp;id=1000, /ator.html?nome=Ana%20Souza, /favoritos.html, /perfil.html, /configuracoes.html, /versao.html, /plano.html, /senha-bloqueio.html, /preferencia.html?o=qualidade"></details></li>
</ul>
</details>

### ✅ Barra do topo e Home da rodada de 20/dez/2026 — 9/9

<details><summary>✅ A tela da série mantém o topo com Séries marcado (#205) <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então o botão destacado da barra é &quot;Séries&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_da_s%C3%A9rie_mant%C3%A9m_o_topo_com_S%C3%A9ries_marcado___205_/passo-03.jpg" width="640" alt="evidência: Então o botão destacado da barra é &quot;Séries&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A tela do filme mantém o topo com Filmes marcado (#205) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então o botão destacado da barra é &quot;Filmes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_do_filme_mant%C3%A9m_o_topo_com_Filmes_marcado___205_/passo-03.jpg" width="640" alt="evidência: Então o botão destacado da barra é &quot;Filmes&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Em Perfil e Configurações só o ícone da própria tela fica destacado (#182) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li><details><summary>📷 <b>Então o botão destacado da barra é &quot;Configurações&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Perfil_e_Configura%C3%A7%C3%B5es_s%C3%B3_o_%C3%ADcone_da_pr%C3%B3pria_tela_fica_destacado___1/passo-03.jpg" width="640" alt="evidência: Então o botão destacado da barra é &quot;Configurações&quot;"></details></li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li><details><summary>📷 <b>Então o botão destacado da barra é &quot;Perfil&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Perfil_e_Configura%C3%A7%C3%B5es_s%C3%B3_o_%C3%ADcone_da_pr%C3%B3pria_tela_fica_destacado___1/passo-05.jpg" width="640" alt="evidência: Então o botão destacado da barra é &quot;Perfil&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Em TV ao Vivo e em Séries só o botão da própria página fica destacado (#182) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/tv.html&quot;</li>
<li><details><summary>📷 <b>Então o botão destacado da barra é &quot;TV ao Vivo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_TV_ao_Vivo_e_em_S%C3%A9ries_s%C3%B3_o_bot%C3%A3o_da_pr%C3%B3pria_p%C3%A1gina_fica_destacado__/passo-03.jpg" width="640" alt="evidência: Então o botão destacado da barra é &quot;TV ao Vivo&quot;"></details></li>
<li>Quando abro a página &quot;/series.html&quot;</li>
<li><details><summary>📷 <b>Então o botão destacado da barra é &quot;Séries&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_TV_ao_Vivo_e_em_S%C3%A9ries_s%C3%B3_o_bot%C3%A3o_da_pr%C3%B3pria_p%C3%A1gina_fica_destacado__/passo-05.jpg" width="640" alt="evidência: Então o botão destacado da barra é &quot;Séries&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O botão da página atual tem sempre o mesmo destaque em TV ao Vivo, Filmes e Séries (#182) <sub>· 3,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então o botão destacado da barra é &quot;Filmes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_p%C3%A1gina_atual_tem_sempre_o_mesmo_destaque_em_TV_ao_Vivo__Film/passo-03.jpg" width="640" alt="evidência: Então o botão destacado da barra é &quot;Filmes&quot;"></details></li>
<li><details><summary>📷 <b>E o destaque tem contraste suficiente</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_p%C3%A1gina_atual_tem_sempre_o_mesmo_destaque_em_TV_ao_Vivo__Film/passo-04.jpg" width="640" alt="evidência: E o destaque tem contraste suficiente"></details></li>
<li><details><summary>📷 <b>E o destaque da página atual é igual em: /tv.html, /filmes.html, /series.html</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_p%C3%A1gina_atual_tem_sempre_o_mesmo_destaque_em_TV_ao_Vivo__Film/passo-05-01.jpg" width="640" alt="evidência: E o destaque da página atual é igual em: /tv.html, /filmes.html, /series.html"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_p%C3%A1gina_atual_tem_sempre_o_mesmo_destaque_em_TV_ao_Vivo__Film/passo-05-02.jpg" width="640" alt="evidência: E o destaque da página atual é igual em: /tv.html, /filmes.html, /series.html"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_p%C3%A1gina_atual_tem_sempre_o_mesmo_destaque_em_TV_ao_Vivo__Film/passo-05-03.jpg" width="640" alt="evidência: E o destaque da página atual é igual em: /tv.html, /filmes.html, /series.html"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_da_p%C3%A1gina_atual_tem_sempre_o_mesmo_destaque_em_TV_ao_Vivo__Film/passo-05.jpg" width="640" alt="evidência: E o destaque da página atual é igual em: /tv.html, /filmes.html, /series.html"></details></li>
</ul>
</details>
<details><summary>✅ Os carrosséis de filmes e de séries ficam próximos e separados (#181) <sub>· 2,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/home.html&quot;</li>
<li><details><summary>📷 <b>Então atalhos e carrosséis ficam próximos e separados</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_carross%C3%A9is_de_filmes_e_de_s%C3%A9ries_ficam_pr%C3%B3ximos_e_separados___181_/passo-03.jpg" width="640" alt="evidência: Então atalhos e carrosséis ficam próximos e separados"></details></li>
</ul>
</details>
<details><summary>✅ Sair na barra da Home pede confirmação, como na coluna <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/home.html&quot;</li>
<li>E toco em Sair no menu lateral</li>
<li><details><summary>📷 <b>Então vejo o alerta &quot;Deseja sair?&quot; com o ícone de Sair habilitado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sair_na_barra_da_Home_pede_confirma%C3%A7%C3%A3o__como_na_coluna/passo-04.jpg" width="640" alt="evidência: Então vejo o alerta &quot;Deseja sair?&quot; com o ícone de Sair habilitado"></details></li>
<li>Quando toco em &quot;Sim, sair&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sair_na_barra_da_Home_pede_confirma%C3%A7%C3%A3o__como_na_coluna/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Telas de dentro do app sem seção própria não destacam nenhum ícone (#182) <sub>· 3,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/plano.html&quot;</li>
<li><details><summary>📷 <b>Então nenhum botão da barra está destacado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Telas_de_dentro_do_app_sem_se%C3%A7%C3%A3o_pr%C3%B3pria_n%C3%A3o_destacam_nenhum_%C3%ADcone___18/passo-03.jpg" width="640" alt="evidência: Então nenhum botão da barra está destacado"></details></li>
</ul>
</details>
<details><summary>✅ Todas as telas de dentro do app têm o menu lateral e nenhuma tem barra no topo <sub>· 5,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-01.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-02.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-03.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-04.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-05.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-06.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-07.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-08.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-09.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-10.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-11.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02-12.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Todas_as_telas_de_dentro_do_app_t%C3%AAm_o_menu_lateral_e_nenhuma_tem_barra_/passo-02.jpg" width="640" alt="evidência: Então todas as telas têm o menu lateral e nenhuma tem barra no topo: /perfil.html, /configuracoes.html, /favoritos.html, /plano.html, /versao.html, /preferencia.html, /categorias.html, /exibir-categorias.html, /apresentacao-dados.html, /senha-bloqueio.html, /embreve.html, /ator.html?id=Q1"></details></li>
</ul>
</details>

### ✅ Menu e filtros de Filmes e Séries da rodada de 20/dez/2026 — 22/22

<details><summary>✅ A coluna da esquerda tem busca de categoria e o bloco da direita tem busca por título e Ordenar (#184) <sub>· 2,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então a busca por título e o Ordenar ficam no bloco dos filmes</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_coluna_da_esquerda_tem_busca_de_categoria_e_o_bloco_da_direita_tem_bu/passo-03.jpg" width="640" alt="evidência: Então a busca por título e o Ordenar ficam no bloco dos filmes"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Buscar por categoria&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_coluna_da_esquerda_tem_busca_de_categoria_e_o_bloco_da_direita_tem_bu/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Buscar por categoria&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Buscar por título&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_coluna_da_esquerda_tem_busca_de_categoria_e_o_bloco_da_direita_tem_bu/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Buscar por título&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Ano e Nota combinados mostram só o que atende aos dois (#192) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Todos&quot;</li>
<li>E escolho no filtro &quot;Nota&quot; a opção &quot;9,00 ou mais&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Todos ·&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ano_e_Nota_combinados_mostram_s%C3%B3_o_que_atende_aos_dois___192_/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Todos ·&quot;"></details></li>
<li><details><summary>📷 <b>E as notas das capas estão no formato X,XX</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Ano_e_Nota_combinados_mostram_s%C3%B3_o_que_atende_aos_dois___192_/passo-06.jpg" width="640" alt="evidência: E as notas das capas estão no formato X,XX"></details></li>
</ul>
</details>
<details><summary>✅ Clicar de novo no botão-mãe recolhe os subbotões (#187) <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li><details><summary>📷 <b>Então o botão &quot;Gênero&quot; está fechado com a seta para baixo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Clicar_de_novo_no_bot%C3%A3o_m%C3%A3e_recolhe_os_subbot%C3%B5es___187_/passo-05.jpg" width="640" alt="evidência: Então o botão &quot;Gênero&quot; está fechado com a seta para baixo"></details></li>
<li><details><summary>📷 <b>E o menu não tem &quot;Comédia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Clicar_de_novo_no_bot%C3%A3o_m%C3%A3e_recolhe_os_subbot%C3%B5es___187_/passo-06.jpg" width="640" alt="evidência: E o menu não tem &quot;Comédia&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Clicar em um gênero mostra só os filmes dele (#187) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Gênero&quot;</li>
<li>E escolho a categoria &quot;Comédia&quot;</li>
<li><details><summary>📷 <b>Então o botão selecionado do menu é &quot;Comédia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Clicar_em_um_g%C3%AAnero_mostra_s%C3%B3_os_filmes_dele___187_/passo-05.jpg" width="640" alt="evidência: Então o botão selecionado do menu é &quot;Comédia&quot;"></details></li>
<li><details><summary>📷 <b>E o botão &quot;Gênero&quot; está aberto com a seta para cima</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Clicar_em_um_g%C3%AAnero_mostra_s%C3%B3_os_filmes_dele___187_/passo-06.jpg" width="640" alt="evidência: E o botão &quot;Gênero&quot; está aberto com a seta para cima"></details></li>
</ul>
</details>
<details><summary>✅ Continuar assistindo só traz o que foi começado e ainda não terminou (#185) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E que comecei a assistir o filme 1000 até 10%</li>
<li>E que comecei a assistir o filme 1005 até 98%</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Continuar assistindo&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Continuar assistindo (1)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Continuar_assistindo_s%C3%B3_traz_o_que_foi_come%C3%A7ado_e_ainda_n%C3%A3o_terminou___/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Continuar assistindo (1)&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 1 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Continuar_assistindo_s%C3%B3_traz_o_que_foi_come%C3%A7ado_e_ainda_n%C3%A3o_terminou___/passo-07.jpg" width="640" alt="evidência: E vejo 1 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ Depois que o TMDB conta os dados de um filme, aparecem os filtros País, Classificação, Duração e Idioma (#208) <sub>· 3,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Título Único&quot; é do país &quot;Brasil&quot;, classificação &quot;16&quot;, com 100 minutos e idioma &quot;pt&quot;</li>
<li>E abro o filme &quot;Título Único&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Todos&quot;</li>
<li><details><summary>📷 <b>Então os combos da lista são &quot;Ano de lançamento, Nota, País, Classificação, Duração, Idioma original&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_que_o_TMDB_conta_os_dados_de_um_filme__aparecem_os_filtros_Pa%C3%ADs_/passo-06.jpg" width="640" alt="evidência: Então os combos da lista são &quot;Ano de lançamento, Nota, País, Classificação, Duração, Idioma original&quot;"></details></li>
<li><details><summary>📷 <b>E escolho no filtro &quot;Classificação&quot; a opção &quot;16 anos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_que_o_TMDB_conta_os_dados_de_um_filme__aparecem_os_filtros_Pa%C3%ADs_/passo-07.jpg" width="640" alt="evidência: E escolho no filtro &quot;Classificação&quot; a opção &quot;16 anos&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Todos · 1 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_que_o_TMDB_conta_os_dados_de_um_filme__aparecem_os_filtros_Pa%C3%ADs_/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Todos · 1 títulos&quot;"></details></li>
<li><details><summary>📷 <b>E escolho no filtro &quot;Idioma original&quot; a opção &quot;Português&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_que_o_TMDB_conta_os_dados_de_um_filme__aparecem_os_filtros_Pa%C3%ADs_/passo-09.jpg" width="640" alt="evidência: E escolho no filtro &quot;Idioma original&quot; a opção &quot;Português&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Todos · 1 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_que_o_TMDB_conta_os_dados_de_um_filme__aparecem_os_filtros_Pa%C3%ADs_/passo-10.jpg" width="640" alt="evidência: E vejo o texto &quot;Todos · 1 títulos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Digitar 3 letras no campo de categoria deixa só as categorias que combinam (#184) <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco a categoria &quot;co&quot;</li>
<li><details><summary>📷 <b>Então o menu tem &quot;Todos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar_3_letras_no_campo_de_categoria_deixa_s%C3%B3_as_categorias_que_combi/passo-04.jpg" width="640" alt="evidência: Então o menu tem &quot;Todos&quot;"></details></li>
<li>Quando busco a categoria &quot;com&quot;</li>
<li><details><summary>📷 <b>Então o menu mostra só &quot;Comédia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar_3_letras_no_campo_de_categoria_deixa_s%C3%B3_as_categorias_que_combi/passo-06.jpg" width="640" alt="evidência: Então o menu mostra só &quot;Comédia&quot;"></details></li>
<li>Quando busco a categoria &quot;zzz&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Nenhuma categoria com esse nome&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar_3_letras_no_campo_de_categoria_deixa_s%C3%B3_as_categorias_que_combi/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Nenhuma categoria com esse nome&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Digitar 3 letras no campo de título deixa só os filmes com aquele título (#184) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Título Único&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar_3_letras_no_campo_de_t%C3%ADtulo_deixa_s%C3%B3_os_filmes_com_aquele_t%C3%ADtul/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Título Único&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 1 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Digitar_3_letras_no_campo_de_t%C3%ADtulo_deixa_s%C3%B3_os_filmes_com_aquele_t%C3%ADtul/passo-05.jpg" width="640" alt="evidência: E vejo 1 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ Em 1º de abril de 2027 o menu volta a ter só o ano atual (#186) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando hoje é 01/04/2027</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então os botões de ano do menu são &quot;2027&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_1%C2%BA_de_abril_de_2027_o_menu_volta_a_ter_s%C3%B3_o_ano_atual___186_/passo-04.jpg" width="640" alt="evidência: Então os botões de ano do menu são &quot;2027&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Em Todos os combos são só Ano de lançamento e Nota; País sem dados não aparece, sem aviso (#192, #209) <sub>· 2,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então os combos da lista são &quot;Ano de lançamento, Nota&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Todos_os_combos_s%C3%A3o_s%C3%B3_Ano_de_lan%C3%A7amento_e_Nota__Pa%C3%ADs_sem_dados_n%C3%A3o_/passo-03.jpg" width="640" alt="evidência: Então os combos da lista são &quot;Ano de lançamento, Nota&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Ainda sem país&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Todos_os_combos_s%C3%A3o_s%C3%B3_Ano_de_lan%C3%A7amento_e_Nota__Pa%C3%ADs_sem_dados_n%C3%A3o_/passo-04.jpg" width="640" alt="evidência: E não vejo o texto &quot;Ainda sem país&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Sem dados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_Todos_os_combos_s%C3%A3o_s%C3%B3_Ano_de_lan%C3%A7amento_e_Nota__Pa%C3%ADs_sem_dados_n%C3%A3o_/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Sem dados&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Em fevereiro de 2027 o menu tem 2027 e o ano anterior, 2026 (#186) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando hoje é 10/02/2027</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então os botões de ano do menu são &quot;2027, 2026&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Em_fevereiro_de_2027_o_menu_tem_2027_e_o_ano_anterior__2026___186_/passo-04.jpg" width="640" alt="evidência: Então os botões de ano do menu são &quot;2027, 2026&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Escolher um filtro não encolhe os outros combos e eles continuam funcionando (25/dez) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Todos&quot;</li>
<li>E guardo as opções do filtro &quot;Ano de lançamento&quot;</li>
<li>E escolho no filtro &quot;Nota&quot; a opção &quot;9,00 ou mais&quot;</li>
<li><details><summary>📷 <b>Então o filtro &quot;Ano de lançamento&quot; continua com as mesmas opções</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escolher_um_filtro_n%C3%A3o_encolhe_os_outros_combos_e_eles_continuam_funcio/passo-06.jpg" width="640" alt="evidência: Então o filtro &quot;Ano de lançamento&quot; continua com as mesmas opções"></details></li>
<li><details><summary>📷 <b>E limpo os filtros e o botão some</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escolher_um_filtro_n%C3%A3o_encolhe_os_outros_combos_e_eles_continuam_funcio/passo-07.jpg" width="640" alt="evidência: E limpo os filtros e o botão some"></details></li>
</ul>
</details>
<details><summary>✅ Gênero abre os subbotões com a seta para cima e só mostra gêneros que têm filme (#187) <sub>· 3,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o botão &quot;Gênero&quot; está fechado com a seta para baixo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__G%C3%AAnero_abre_os_subbot%C3%B5es_com_a_seta_para_cima_e_s%C3%B3_mostra_g%C3%AAneros_que_t/passo-03.jpg" width="640" alt="evidência: Então o botão &quot;Gênero&quot; está fechado com a seta para baixo"></details></li>
<li>Quando escolho a categoria &quot;Gênero&quot;</li>
<li><details><summary>📷 <b>Então o botão &quot;Gênero&quot; está aberto com a seta para cima</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__G%C3%AAnero_abre_os_subbot%C3%B5es_com_a_seta_para_cima_e_s%C3%B3_mostra_g%C3%AAneros_que_t/passo-05.jpg" width="640" alt="evidência: Então o botão &quot;Gênero&quot; está aberto com a seta para cima"></details></li>
<li><details><summary>📷 <b>E os subbotões de &quot;Gênero&quot; aparecem recuados com o símbolo de entrada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__G%C3%AAnero_abre_os_subbot%C3%B5es_com_a_seta_para_cima_e_s%C3%B3_mostra_g%C3%AAneros_que_t/passo-06.jpg" width="640" alt="evidência: E os subbotões de &quot;Gênero&quot; aparecem recuados com o símbolo de entrada"></details></li>
<li><details><summary>📷 <b>E o menu não tem &quot;Faroeste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__G%C3%AAnero_abre_os_subbot%C3%B5es_com_a_seta_para_cima_e_s%C3%B3_mostra_g%C3%AAneros_que_t/passo-07.jpg" width="640" alt="evidência: E o menu não tem &quot;Faroeste&quot;"></details></li>
<li><details><summary>📷 <b>E o menu mostra os gêneros do Cadu dentro de Gênero</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__G%C3%AAnero_abre_os_subbot%C3%B5es_com_a_seta_para_cima_e_s%C3%B3_mostra_g%C3%AAneros_que_t/passo-08.jpg" width="640" alt="evidência: E o menu mostra os gêneros do Cadu dentro de Gênero"></details></li>
</ul>
</details>
<details><summary>✅ Hoje é 20/12/2026 e o menu tem só o botão 2026 (#186) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando hoje é 20/12/2026</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então os botões de ano do menu são &quot;2026&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Hoje_%C3%A9_20_12_2026_e_o_menu_tem_s%C3%B3_o_bot%C3%A3o_2026___186_/passo-04.jpg" width="640" alt="evidência: Então os botões de ano do menu são &quot;2026&quot;"></details></li>
<li><details><summary>📷 <b>E o menu mostra, nesta ordem, &quot;Minhas notas, Continuar assistindo, Minha Lista de Filmes, Últimos adicionados, 2026, Todos, Gênero&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Hoje_%C3%A9_20_12_2026_e_o_menu_tem_s%C3%B3_o_bot%C3%A3o_2026___186_/passo-05.jpg" width="640" alt="evidência: E o menu mostra, nesta ordem, &quot;Minhas notas, Continuar assistindo, Minha Lista de Filmes, Últimos adicionados, 2026, Todos, Gênero&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Menu de Filmes e de Séries segue o tamanho do maior botão, sem sobra (#395) <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o menu de categorias segue o tamanho do maior botão</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Menu_de_Filmes_e_de_S%C3%A9ries_segue_o_tamanho_do_maior_bot%C3%A3o__sem_sobra___/passo-03.jpg" width="640" alt="evidência: Então o menu de categorias segue o tamanho do maior botão"></details></li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li><details><summary>📷 <b>Então o menu de categorias segue o tamanho do maior botão</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Menu_de_Filmes_e_de_S%C3%A9ries_segue_o_tamanho_do_maior_bot%C3%A3o__sem_sobra___/passo-05.jpg" width="640" alt="evidência: Então o menu de categorias segue o tamanho do maior botão"></details></li>
</ul>
</details>
<details><summary>✅ Minhas notas fica no topo do menu e lista os filmes que o perfil avaliou (#207) <sub>· 3,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E dou nota 5 estrelas</li>
<li>E salvo a nota</li>
<li>E abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Minhas notas&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Minhas notas (1)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Minhas_notas_fica_no_topo_do_menu_e_lista_os_filmes_que_o_perfil_avalio/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Minhas notas (1)&quot;"></details></li>
<li><details><summary>📷 <b>E vejo 1 pôsteres</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Minhas_notas_fica_no_topo_do_menu_e_lista_os_filmes_que_o_perfil_avalio/passo-08.jpg" width="640" alt="evidência: E vejo 1 pôsteres"></details></li>
</ul>
</details>
<details><summary>✅ Minhas notas sem nenhuma avaliação mostra o aviso (#207) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Minhas notas&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Minhas notas (0)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Minhas_notas_sem_nenhuma_avalia%C3%A7%C3%A3o_mostra_o_aviso___207_/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Minhas notas (0)&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Você ainda não deu nota a nenhum título&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Minhas_notas_sem_nenhuma_avalia%C3%A7%C3%A3o_mostra_o_aviso___207_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Você ainda não deu nota a nenhum título&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O botão do ano mostra só os filmes daquele ano (#186) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando hoje é 20/12/2026</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;2026&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;2026 · 2 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bot%C3%A3o_do_ano_mostra_s%C3%B3_os_filmes_daquele_ano___186_/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;2026 · 2 títulos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O combo Ordenar reorganiza a lista exibida (#184) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a ordem &quot;De Z até A&quot;</li>
<li><details><summary>📷 <b>Então os títulos estão em ordem za</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_combo_Ordenar_reorganiza_a_lista_exibida___184_/passo-04.jpg" width="640" alt="evidência: Então os títulos estão em ordem za"></details></li>
</ul>
</details>
<details><summary>✅ O menu de Filmes tem Minhas notas, Continuar assistindo, Minha Lista, Últimos adicionados e Todos, nesta ordem (#185) <sub>· 2,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o menu de Filmes segue a ordem pedida</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_de_Filmes_tem_Minhas_notas__Continuar_assistindo__Minha_Lista__%C3%9A/passo-03.jpg" width="640" alt="evidência: Então o menu de Filmes segue a ordem pedida"></details></li>
</ul>
</details>
<details><summary>✅ Streaming expande só com as plataformas que têm filmes e mostra os filmes delas (#187) <sub>· 3,5s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Streaming&quot;</li>
<li><details><summary>📷 <b>Então o botão &quot;Streaming&quot; está aberto com a seta para cima</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Streaming_expande_s%C3%B3_com_as_plataformas_que_t%C3%AAm_filmes_e_mostra_os_film/passo-04.jpg" width="640" alt="evidência: Então o botão &quot;Streaming&quot; está aberto com a seta para cima"></details></li>
<li><details><summary>📷 <b>E os subbotões de &quot;Streaming&quot; aparecem recuados com o símbolo de entrada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Streaming_expande_s%C3%B3_com_as_plataformas_que_t%C3%AAm_filmes_e_mostra_os_film/passo-05.jpg" width="640" alt="evidência: E os subbotões de &quot;Streaming&quot; aparecem recuados com o símbolo de entrada"></details></li>
<li><details><summary>📷 <b>E o menu tem &quot;Netflix&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Streaming_expande_s%C3%B3_com_as_plataformas_que_t%C3%AAm_filmes_e_mostra_os_film/passo-06.jpg" width="640" alt="evidência: E o menu tem &quot;Netflix&quot;"></details></li>
<li><details><summary>📷 <b>E o menu tem &quot;Disney+&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Streaming_expande_s%C3%B3_com_as_plataformas_que_t%C3%AAm_filmes_e_mostra_os_film/passo-07.jpg" width="640" alt="evidência: E o menu tem &quot;Disney+&quot;"></details></li>
<li><details><summary>📷 <b>E o menu não tem &quot;Globoplay&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Streaming_expande_s%C3%B3_com_as_plataformas_que_t%C3%AAm_filmes_e_mostra_os_film/passo-08.jpg" width="640" alt="evidência: E o menu não tem &quot;Globoplay&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Streaming · 3 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Streaming_expande_s%C3%B3_com_as_plataformas_que_t%C3%AAm_filmes_e_mostra_os_film/passo-09.jpg" width="640" alt="evidência: E vejo o texto &quot;Streaming · 3 títulos&quot;"></details></li>
<li>Quando escolho a categoria &quot;Disney+&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Disney+ · 1 títulos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Streaming_expande_s%C3%B3_com_as_plataformas_que_t%C3%AAm_filmes_e_mostra_os_film/passo-11.jpg" width="640" alt="evidência: Então vejo o texto &quot;Disney+ · 1 títulos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Últimos adicionados nunca passa de 100 filmes (#185) <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o botão &quot;Últimos adicionados&quot; não passa de 100 títulos</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__%C3%9Altimos_adicionados_nunca_passa_de_100_filmes___185_/passo-03.jpg" width="640" alt="evidência: Então o botão &quot;Últimos adicionados&quot; não passa de 100 títulos"></details></li>
<li><details><summary>📷 <b>E o botão &quot;Todos&quot; mostra uma contagem de pelo menos 200</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__%C3%9Altimos_adicionados_nunca_passa_de_100_filmes___185_/passo-04.jpg" width="640" alt="evidência: E o botão &quot;Todos&quot; mostra uma contagem de pelo menos 200"></details></li>
</ul>
</details>

### ✅ Adultos escondidos por opção e nota nas capas — 6/6

<details><summary>✅ A tela de Mostrar Adultos só abre com a senha (#189) <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/senha-bloqueio.html&quot;</li>
<li><details><summary>📷 <b>Então aparece a tela pedindo a senha de bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_de_Mostrar_Adultos_s%C3%B3_abre_com_a_senha___189_/passo-03.jpg" width="640" alt="evidência: Então aparece a tela pedindo a senha de bloqueio"></details></li>
</ul>
</details>
<details><summary>✅ Com &quot;Mostrar Adultos em Filmes&quot; desligado a categoria Adultos some do menu (#189) <sub>· 3,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando entrei em Senha de Bloqueio com a senha &quot;0000&quot;</li>
<li>E desligo &quot;Mostrar Adultos em Filmes&quot;</li>
<li>E abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Adultos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com__Mostrar_Adultos_em_Filmes__desligado_a_categoria_Adultos_some_do_m/passo-05.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Adultos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Com &quot;Mostrar Adultos em TV ao Vivo&quot; desligado os canais adultos não aparecem (#189) <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando entrei em Senha de Bloqueio com a senha &quot;0000&quot;</li>
<li>E desligo &quot;Mostrar Adultos em TV ao Vivo&quot;</li>
<li>E abro a TV ao Vivo</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Adultos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com__Mostrar_Adultos_em_TV_ao_Vivo__desligado_os_canais_adultos_n%C3%A3o_apa/passo-05.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Adultos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Nota nos banners pode ser desligada em Apresentação de dados (#191, #261) <sub>· 3,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo notas nas capas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nota_nos_banners_pode_ser_desligada_em_Apresenta%C3%A7%C3%A3o_de_dados___191___26/passo-03.jpg" width="640" alt="evidência: Então vejo notas nas capas"></details></li>
<li><details><summary>📷 <b>E as notas das capas estão no formato X,XX</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nota_nos_banners_pode_ser_desligada_em_Apresenta%C3%A7%C3%A3o_de_dados___191___26/passo-04.jpg" width="640" alt="evidência: E as notas das capas estão no formato X,XX"></details></li>
<li>Quando desmarco a caixa &quot;nota&quot; em Configurações › Apresentação de dados</li>
<li>E abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo 0 notas nas capas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nota_nos_banners_pode_ser_desligada_em_Apresenta%C3%A7%C3%A3o_de_dados___191___26/passo-07.jpg" width="640" alt="evidência: Então vejo 0 notas nas capas"></details></li>
</ul>
</details>
<details><summary>✅ Nota nos banners religada volta a aparecer (#191) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando desmarco a caixa &quot;nota&quot; em Configurações › Apresentação de dados</li>
<li>E marco a caixa &quot;nota&quot; em Configurações › Apresentação de dados</li>
<li>E abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo notas nas capas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nota_nos_banners_religada_volta_a_aparecer___191_/passo-05.jpg" width="640" alt="evidência: Então vejo notas nas capas"></details></li>
</ul>
</details>
<details><summary>✅ Religar &quot;Mostrar Adultos em Filmes&quot; traz a categoria de volta, ainda com a senha (#188) <sub>· 3,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando entrei em Senha de Bloqueio com a senha &quot;0000&quot;</li>
<li>E desligo &quot;Mostrar Adultos em Filmes&quot;</li>
<li>E ligo &quot;Mostrar Adultos em Filmes&quot;</li>
<li>E abro a página &quot;/filmes.html&quot;</li>
<li>E escolho a categoria &quot;Adultos&quot;</li>
<li><details><summary>📷 <b>Então aparece a tela pedindo a senha de bloqueio</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Religar__Mostrar_Adultos_em_Filmes__traz_a_categoria_de_volta__ainda_co/passo-07.jpg" width="640" alt="evidência: Então aparece a tela pedindo a senha de bloqueio"></details></li>
</ul>
</details>

### ✅ Tela do filme e da série — 12/12

<details><summary>✅ A foto promocional do TMDB vira o fundo da tela do filme (#193) <sub>· 3,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB tem a foto promocional escuro de &quot;Título Único&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a foto promocional aparece como fundo da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_foto_promocional_do_TMDB_vira_o_fundo_da_tela_do_filme___193_/passo-04.jpg" width="640" alt="evidência: Então a foto promocional aparece como fundo da tela"></details></li>
<li><details><summary>📷 <b>E o texto continua legível sobre a foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_foto_promocional_do_TMDB_vira_o_fundo_da_tela_do_filme___193_/passo-05.jpg" width="640" alt="evidência: E o texto continua legível sobre a foto"></details></li>
</ul>
</details>
<details><summary>✅ A série tem texto e vídeo em duas colunas, sem pôster ao lado da sinopse, com as temporadas abaixo (#255) <sub>· 2,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a primeira série</li>
<li><details><summary>📷 <b>Então vejo texto e vídeo em duas colunas, sem pôster ao lado da sinopse</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_tem_texto_e_v%C3%ADdeo_em_duas_colunas__sem_p%C3%B4ster_ao_lado_da_sinops/passo-03.jpg" width="640" alt="evidência: Então vejo texto e vídeo em duas colunas, sem pôster ao lado da sinopse"></details></li>
<li><details><summary>📷 <b>E temporadas e episódios continuam abaixo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_s%C3%A9rie_tem_texto_e_v%C3%ADdeo_em_duas_colunas__sem_p%C3%B4ster_ao_lado_da_sinops/passo-04.jpg" width="640" alt="evidência: E temporadas e episódios continuam abaixo"></details></li>
</ul>
</details>
<details><summary>✅ Com foto muito clara todo texto do topo e da ficha tem contraste mínimo de 4,5:1 (#199) <sub>· 5,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB tem a foto promocional claro de &quot;Título Único&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então todo texto do topo e da ficha tem contraste mínimo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_foto_muito_clara_todo_texto_do_topo_e_da_ficha_tem_contraste_m%C3%ADnimo/passo-04.jpg" width="640" alt="evidência: Então todo texto do topo e da ficha tem contraste mínimo"></details></li>
</ul>
</details>
<details><summary>✅ Dois toques seguidos abrem direto em tela cheia (#195) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco duas vezes seguidas na prévia</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Dois_toques_seguidos_abrem_direto_em_tela_cheia___195_/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Foto colorida e viva também mantém o contraste mínimo do texto (#199) <sub>· 5,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB tem a foto promocional colorido de &quot;Título Único&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então todo texto do topo e da ficha tem contraste mínimo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Foto_colorida_e_viva_tamb%C3%A9m_mant%C3%A9m_o_contraste_m%C3%ADnimo_do_texto___199_/passo-04.jpg" width="640" alt="evidência: Então todo texto do topo e da ficha tem contraste mínimo"></details></li>
</ul>
</details>
<details><summary>✅ Foto escura também mantém o contraste mínimo do texto (#199) <sub>· 5,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB tem a foto promocional escuro de &quot;Título Único&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então todo texto do topo e da ficha tem contraste mínimo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Foto_escura_tamb%C3%A9m_mant%C3%A9m_o_contraste_m%C3%ADnimo_do_texto___199_/passo-04.jpg" width="640" alt="evidência: Então todo texto do topo e da ficha tem contraste mínimo"></details></li>
</ul>
</details>
<details><summary>✅ Mesmo com foto muito clara o texto continua legível (#193) <sub>· 3,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB tem a foto promocional claro de &quot;Título Único&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a foto promocional aparece como fundo da tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mesmo_com_foto_muito_clara_o_texto_continua_leg%C3%ADvel___193_/passo-04.jpg" width="640" alt="evidência: Então a foto promocional aparece como fundo da tela"></details></li>
<li><details><summary>📷 <b>E o texto continua legível sobre a foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mesmo_com_foto_muito_clara_o_texto_continua_leg%C3%ADvel___193_/passo-05.jpg" width="640" alt="evidência: E o texto continua legível sobre a foto"></details></li>
</ul>
</details>
<details><summary>✅ No celular a série empilha texto e vídeo sem rolagem lateral (#255) <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li>E crio o perfil &quot;Ana&quot;</li>
<li>E abro a primeira série</li>
<li><details><summary>📷 <b>Então vejo as partes empilhadas sem rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_a_s%C3%A9rie_empilha_texto_e_v%C3%ADdeo_sem_rolagem_lateral___255_/passo-05.jpg" width="640" alt="evidência: Então vejo as partes empilhadas sem rolagem lateral"></details></li>
</ul>
</details>
<details><summary>✅ Nome de canal bagunçado vira um canal só, com as qualidades FHD, HD e SD (#190) <sub>· 2,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E busco &quot;max&quot; na coluna de canais</li>
<li><details><summary>📷 <b>Então a coluna de canais mostra só &quot;Esporte Max&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Nome_de_canal_bagun%C3%A7ado_vira_um_canal_s%C3%B3__com_as_qualidades_FHD__HD_e_S/passo-04.jpg" width="640" alt="evidência: Então a coluna de canais mostra só &quot;Esporte Max&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O filme não tem a foto lateral (#193) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então não existe a foto lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_filme_n%C3%A3o_tem_a_foto_lateral___193_/passo-03.jpg" width="640" alt="evidência: Então não existe a foto lateral"></details></li>
</ul>
</details>
<details><summary>✅ Primeiro toque toca, segundo toque abre em tela cheia (#195) <sub>· 3,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco na prévia</li>
<li><details><summary>📷 <b>Então a prévia está tocando na própria tela do filme</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Primeiro_toque_toca__segundo_toque_abre_em_tela_cheia___195_/passo-04.jpg" width="640" alt="evidência: Então a prévia está tocando na própria tela do filme"></details></li>
<li>Quando toco na prévia</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Primeiro_toque_toca__segundo_toque_abre_em_tela_cheia___195_/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sem foto promocional a tela usa o fundo padrão (#193) <sub>· 3,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a tela usa o fundo padrão</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_foto_promocional_a_tela_usa_o_fundo_padr%C3%A3o___193_/passo-03.jpg" width="640" alt="evidência: Então a tela usa o fundo padrão"></details></li>
</ul>
</details>

### ✅ Datas, elenco e episódio na tela do filme/série — 6/6

<details><summary>✅ A data completa da lista do provedor aparece, sem depender do TMDB (#286) <sub>· 2,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;A Origem&quot;</li>
<li><details><summary>📷 <b>Então o botão da data mostra &quot;16/07/2010&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_data_completa_da_lista_do_provedor_aparece__sem_depender_do_TMDB___28/passo-03.jpg" width="640" alt="evidência: Então o botão da data mostra &quot;16/07/2010&quot;"></details></li>
</ul>
</details>
<details><summary>✅ A data completa do TMDB aparece e leva à listagem filtrada pelo ano (#253) <sub>· 3,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Série Datada&quot; foi lançada em &quot;15/02/2022&quot;, a temporada 1 em &quot;15/02/2022&quot; e a temporada 2 em &quot;20/09/2022&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Série Datada&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então o botão da data mostra &quot;15/02/2022&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_data_completa_do_TMDB_aparece_e_leva_%C3%A0_listagem_filtrada_pelo_ano___2/passo-06.jpg" width="640" alt="evidência: Então o botão da data mostra &quot;15/02/2022&quot;"></details></li>
<li>Quando toco no botão &quot;Data Lançamento: 15/02/2022&quot; embaixo do título</li>
<li><details><summary>📷 <b>Então estou na página &quot;series.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_data_completa_do_TMDB_aparece_e_leva_%C3%A0_listagem_filtrada_pelo_ano___2/passo-08.jpg" width="640" alt="evidência: Então estou na página &quot;series.html&quot;"></details></li>
<li><details><summary>📷 <b>E o filtro &quot;Ano de lançamento&quot; está em &quot;2022&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_data_completa_do_TMDB_aparece_e_leva_%C3%A0_listagem_filtrada_pelo_ano___2/passo-09.jpg" width="640" alt="evidência: E o filtro &quot;Ano de lançamento&quot; está em &quot;2022&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cada temporada mostra a sua data e cada episódio mostra a dele (#254) <sub>· 3,6s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Série Datada&quot; foi lançada em &quot;15/02/2022&quot;, a temporada 1 em &quot;15/02/2022&quot; e a temporada 2 em &quot;20/09/2022&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Série Datada&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então a data da temporada é &quot;15/02/2022&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_temporada_mostra_a_sua_data_e_cada_epis%C3%B3dio_mostra_a_dele___254_/passo-06.jpg" width="640" alt="evidência: Então a data da temporada é &quot;15/02/2022&quot;"></details></li>
<li><details><summary>📷 <b>E o episódio 1 mostra &quot;10/03/2022&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_temporada_mostra_a_sua_data_e_cada_epis%C3%B3dio_mostra_a_dele___254_/passo-07.jpg" width="640" alt="evidência: E o episódio 1 mostra &quot;10/03/2022&quot;"></details></li>
<li>Quando escolho a temporada &quot;Temporada 2&quot;</li>
<li><details><summary>📷 <b>Então a data da temporada é &quot;20/09/2022&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_temporada_mostra_a_sua_data_e_cada_epis%C3%B3dio_mostra_a_dele___254_/passo-09.jpg" width="640" alt="evidência: Então a data da temporada é &quot;20/09/2022&quot;"></details></li>
<li><details><summary>📷 <b>E o episódio 1 mostra &quot;01/08/2023&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_temporada_mostra_a_sua_data_e_cada_epis%C3%B3dio_mostra_a_dele___254_/passo-10.jpg" width="640" alt="evidência: E o episódio 1 mostra &quot;01/08/2023&quot;"></details></li>
<li>Quando toco na data da temporada</li>
<li><details><summary>📷 <b>Então estou na página &quot;series.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_temporada_mostra_a_sua_data_e_cada_epis%C3%B3dio_mostra_a_dele___254_/passo-12.jpg" width="640" alt="evidência: Então estou na página &quot;series.html&quot;"></details></li>
<li><details><summary>📷 <b>E o filtro &quot;Ano de lançamento&quot; está em &quot;2022&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_temporada_mostra_a_sua_data_e_cada_epis%C3%B3dio_mostra_a_dele___254_/passo-13.jpg" width="640" alt="evidência: E o filtro &quot;Ano de lançamento&quot; está em &quot;2022&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O bloco Elenco continua na tela mesmo sem atores, acima de &quot;Você também pode gostar&quot; (#255) <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Série Sem Elenco&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Sem elenco nesta lista.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bloco_Elenco_continua_na_tela_mesmo_sem_atores__acima_de__Voc%C3%AA_tamb%C3%A9m/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;Sem elenco nesta lista.&quot;"></details></li>
<li><details><summary>📷 <b>E o bloco Elenco aparece acima de &quot;Você também pode gostar&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_bloco_Elenco_continua_na_tela_mesmo_sem_atores__acima_de__Voc%C3%AA_tamb%C3%A9m/passo-06.jpg" width="640" alt="evidência: E o bloco Elenco aparece acima de &quot;Você também pode gostar&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O elenco mostra o personagem acima da foto e o nome real do ator abaixo (#287) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;A Origem&quot;</li>
<li><details><summary>📷 <b>Então no elenco, &quot;Hugo Neves&quot; aparece abaixo da foto e o personagem acima</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_elenco_mostra_o_personagem_acima_da_foto_e_o_nome_real_do_ator_abaixo/passo-03.jpg" width="640" alt="evidência: Então no elenco, &quot;Hugo Neves&quot; aparece abaixo da foto e o personagem acima"></details></li>
<li><details><summary>📷 <b>E o personagem &quot;Seu Otávio&quot; aparece acima da foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_elenco_mostra_o_personagem_acima_da_foto_e_o_nome_real_do_ator_abaixo/passo-04.jpg" width="640" alt="evidência: E o personagem &quot;Seu Otávio&quot; aparece acima da foto"></details></li>
</ul>
</details>
<details><summary>✅ Tocar num episódio abre o player e o vídeo começa sozinho (#257) <sub>· 4,1s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Série Datada&quot;</li>
<li>E abro o primeiro título</li>
<li>E abro o episódio 2 da temporada 1</li>
<li><details><summary>📷 <b>Então estou na página &quot;player.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_num_epis%C3%B3dio_abre_o_player_e_o_v%C3%ADdeo_come%C3%A7a_sozinho___257_/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;player.html&quot;"></details></li>
<li><details><summary>📷 <b>E o vídeo está tocando</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Tocar_num_epis%C3%B3dio_abre_o_player_e_o_v%C3%ADdeo_come%C3%A7a_sozinho___257_/passo-07.jpg" width="640" alt="evidência: E o vídeo está tocando"></details></li>
</ul>
</details>

### ✅ Logomarca do streaming em filmes e séries — 4/4

<details><summary>✅ A capa da série da Max também não mostra a marca (#239, #429) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li><details><summary>📷 <b>Então a capa &quot;Série Streaming Max&quot; não mostra marca de streaming</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_capa_da_s%C3%A9rie_da_Max_tamb%C3%A9m_n%C3%A3o_mostra_a_marca___239___429_/passo-03.jpg" width="640" alt="evidência: Então a capa &quot;Série Streaming Max&quot; não mostra marca de streaming"></details></li>
</ul>
</details>
<details><summary>✅ A capa do filme da Netflix NÃO mostra a marca; ela vive só na tela do título (#237, #429) <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Streaming&quot;</li>
<li>E escolho a categoria &quot;Netflix&quot;</li>
<li><details><summary>📷 <b>Então a capa &quot;Noites de Vidro&quot; não mostra marca de streaming</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_capa_do_filme_da_Netflix_N%C3%83O_mostra_a_marca__ela_vive_s%C3%B3_na_tela_do_t/passo-05.jpg" width="640" alt="evidência: Então a capa &quot;Noites de Vidro&quot; não mostra marca de streaming"></details></li>
</ul>
</details>
<details><summary>✅ A tela do filme mostra a marca do streaming só abaixo da prévia (#237, #403) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Filme Streaming 10&quot;</li>
<li><details><summary>📷 <b>Então a tela do título mostra a marca do streaming &quot;netflix&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_do_filme_mostra_a_marca_do_streaming_s%C3%B3_abaixo_da_pr%C3%A9via___237__/passo-03.jpg" width="640" alt="evidência: Então a tela do título mostra a marca do streaming &quot;netflix&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filme sem streaming não mostra marca (#237) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Todos&quot;</li>
<li><details><summary>📷 <b>Então a capa &quot;Silêncio de Inverno&quot; não mostra marca de streaming</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_sem_streaming_n%C3%A3o_mostra_marca___237_/passo-04.jpg" width="640" alt="evidência: Então a capa &quot;Silêncio de Inverno&quot; não mostra marca de streaming"></details></li>
</ul>
</details>

### ✅ Menu lateral de ícones em TV ao Vivo, Filmes e Séries — 12/12

<details><summary>✅ A linha da borda do menu aberto fica rente ao texto (#255) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;tv.html&quot;</li>
<li><details><summary>📷 <b>Então a linha da borda do menu aberto fica rente ao fim do texto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_linha_da_borda_do_menu_aberto_fica_rente_ao_texto___255_/passo-03.jpg" width="640" alt="evidência: Então a linha da borda do menu aberto fica rente ao fim do texto"></details></li>
</ul>
</details>
<details><summary>✅ Apontar para a coluna abre os nomes por cima sem empurrar a página <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li>E anoto a posição do conteúdo da página</li>
<li>E aponto o mouse para o menu lateral</li>
<li><details><summary>📷 <b>Então o menu lateral mostra o nome de cada ícone</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apontar_para_a_coluna_abre_os_nomes_por_cima_sem_empurrar_a_p%C3%A1gina/passo-05.jpg" width="640" alt="evidência: Então o menu lateral mostra o nome de cada ícone"></details></li>
<li><details><summary>📷 <b>E o conteúdo da página não se mexeu</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apontar_para_a_coluna_abre_os_nomes_por_cima_sem_empurrar_a_p%C3%A1gina/passo-06.jpg" width="640" alt="evidência: E o conteúdo da página não se mexeu"></details></li>
</ul>
</details>
<details><summary>✅ Chegar com a seta (foco) também abre a coluna <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li>E levo o foco para o menu lateral</li>
<li><details><summary>📷 <b>Então o menu lateral mostra o nome de cada ícone</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Chegar_com_a_seta__foco__tamb%C3%A9m_abre_a_coluna/passo-04.jpg" width="640" alt="evidência: Então o menu lateral mostra o nome de cada ícone"></details></li>
</ul>
</details>
<details><summary>✅ Fechada, a coluna mostra o logo minimalista; aberta, mostra o logo completo <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o logo minimalista no topo da coluna fechada</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Fechada__a_coluna_mostra_o_logo_minimalista__aberta__mostra_o_logo_comp/passo-03.jpg" width="640" alt="evidência: Então vejo o logo minimalista no topo da coluna fechada"></details></li>
<li>Quando aponto o mouse para o menu lateral</li>
<li><details><summary>📷 <b>Então ao abrir a coluna o logo minimalista some e aparece o logo completo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Fechada__a_coluna_mostra_o_logo_minimalista__aberta__mostra_o_logo_comp/passo-05.jpg" width="640" alt="evidência: Então ao abrir a coluna o logo minimalista some e aparece o logo completo"></details></li>
</ul>
</details>
<details><summary>✅ Filmes mostra a coluna de ícones fechada à esquerda <sub>· 1,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o menu lateral fechado com os 9 ícones</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filmes_mostra_a_coluna_de_%C3%ADcones_fechada_%C3%A0_esquerda/passo-03.jpg" width="640" alt="evidência: Então vejo o menu lateral fechado com os 9 ícones"></details></li>
</ul>
</details>
<details><summary>✅ O menu lateral continua na página do ator (#254) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;ator.html?n=Tom%20Hardy&quot;</li>
<li><details><summary>📷 <b>Então não há barra no topo e a coluna ocupa a altura toda</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_continua_na_p%C3%A1gina_do_ator___254_/passo-03.jpg" width="640" alt="evidência: Então não há barra no topo e a coluna ocupa a altura toda"></details></li>
<li><details><summary>📷 <b>E o menu lateral tem &quot;Início, TV ao Vivo, Filmes, Séries, Kids, Esportes, Perfil, Configurações, Sair&quot; e não há barra no topo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_continua_na_p%C3%A1gina_do_ator___254_/passo-04.jpg" width="640" alt="evidência: E o menu lateral tem &quot;Início, TV ao Vivo, Filmes, Séries, Kids, Esportes, Perfil, Configurações, Sair&quot; e não há barra no topo"></details></li>
</ul>
</details>
<details><summary>✅ O menu lateral continua na tela da série, com Séries azul (#254) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;detalhe.html?t=series&amp;id=sd1&quot;</li>
<li><details><summary>📷 <b>Então não há barra no topo e a coluna ocupa a altura toda</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_continua_na_tela_da_s%C3%A9rie__com_S%C3%A9ries_azul___254_/passo-03.jpg" width="640" alt="evidência: Então não há barra no topo e a coluna ocupa a altura toda"></details></li>
<li><details><summary>📷 <b>E só o ícone &quot;series&quot; do menu lateral está habilitado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_continua_na_tela_da_s%C3%A9rie__com_S%C3%A9ries_azul___254_/passo-04.jpg" width="640" alt="evidência: E só o ícone &quot;series&quot; do menu lateral está habilitado"></details></li>
</ul>
</details>
<details><summary>✅ O menu lateral continua na tela do filme, com Filmes azul (#254) <sub>· 1,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;detalhe.html?t=movie&amp;id=d1&quot;</li>
<li><details><summary>📷 <b>Então não há barra no topo e a coluna ocupa a altura toda</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_continua_na_tela_do_filme__com_Filmes_azul___254_/passo-03.jpg" width="640" alt="evidência: Então não há barra no topo e a coluna ocupa a altura toda"></details></li>
<li><details><summary>📷 <b>E só o ícone &quot;filmes&quot; do menu lateral está habilitado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_continua_na_tela_do_filme__com_Filmes_azul___254_/passo-04.jpg" width="640" alt="evidência: E só o ícone &quot;filmes&quot; do menu lateral está habilitado"></details></li>
</ul>
</details>
<details><summary>✅ Sair confirmado leva para a tela de entrar <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;series.html&quot;</li>
<li>E toco em Sair no menu lateral</li>
<li>E toco em &quot;Sim, sair&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sair_confirmado_leva_para_a_tela_de_entrar/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sair pede confirmação e Não mantém a pessoa na tela <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li>E toco em Sair no menu lateral</li>
<li><details><summary>📷 <b>Então vejo o alerta &quot;Deseja sair?&quot; com o ícone de Sair habilitado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sair_pede_confirma%C3%A7%C3%A3o_e_N%C3%A3o_mant%C3%A9m_a_pessoa_na_tela/passo-04.jpg" width="640" alt="evidência: Então vejo o alerta &quot;Deseja sair?&quot; com o ícone de Sair habilitado"></details></li>
<li>Quando toco em &quot;Não&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;filmes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sair_pede_confirma%C3%A7%C3%A3o_e_N%C3%A3o_mant%C3%A9m_a_pessoa_na_tela/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;filmes.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sem barra no topo: a coluna ocupa a altura toda (#253) <sub>· 2,2s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li><details><summary>📷 <b>Então não há barra no topo e a coluna ocupa a altura toda</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_barra_no_topo__a_coluna_ocupa_a_altura_toda___253_/passo-03.jpg" width="640" alt="evidência: Então não há barra no topo e a coluna ocupa a altura toda"></details></li>
<li><details><summary>📷 <b>E a coluna tem marca, Início, seções ao centro e Perfil, Configurações e Sair no rodapé</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_barra_no_topo__a_coluna_ocupa_a_altura_toda___253_/passo-04.jpg" width="640" alt="evidência: E a coluna tem marca, Início, seções ao centro e Perfil, Configurações e Sair no rodapé"></details></li>
</ul>
</details>
<details><summary>✅ Só o ícone da seção atual fica habilitado <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;series.html&quot;</li>
<li><details><summary>📷 <b>Então só o ícone &quot;series&quot; do menu lateral está habilitado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%B3_o_%C3%ADcone_da_se%C3%A7%C3%A3o_atual_fica_habilitado/passo-03.jpg" width="640" alt="evidência: Então só o ícone &quot;series&quot; do menu lateral está habilitado"></details></li>
<li>Quando abro a tela &quot;tv.html&quot;</li>
<li><details><summary>📷 <b>Então só o ícone &quot;tv&quot; do menu lateral está habilitado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%B3_o_%C3%ADcone_da_se%C3%A7%C3%A3o_atual_fica_habilitado/passo-05.jpg" width="640" alt="evidência: Então só o ícone &quot;tv&quot; do menu lateral está habilitado"></details></li>
</ul>
</details>

### ✅ Configurações simples — 10/10

<details><summary>✅ Apresentação de dados tem as caixas Nota e Data (#261) <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/apresentacao-dados.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Mostrar a nota sobre os banners&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apresenta%C3%A7%C3%A3o_de_dados_tem_as_caixas_Nota_e_Data___261_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Mostrar a nota sobre os banners&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Mostrar a data de lançamento sobre os banners&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apresenta%C3%A7%C3%A3o_de_dados_tem_as_caixas_Nota_e_Data___261_/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Mostrar a data de lançamento sobre os banners&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Categoria desmarcada em Filmes continua aparecendo em Séries (#258) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando desmarco a categoria &quot;Streaming&quot; de &quot;Filmes&quot; em Configurações › Categorias</li>
<li><details><summary>📷 <b>Então em Configurações › Categorias de &quot;Séries&quot; vejo a categoria &quot;Streaming&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categoria_desmarcada_em_Filmes_continua_aparecendo_em_S%C3%A9ries___258_/passo-03.jpg" width="640" alt="evidência: Então em Configurações › Categorias de &quot;Séries&quot; vejo a categoria &quot;Streaming&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Categoria desmarcada também some de Todos (#258) <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando desmarco a categoria &quot;Streaming&quot; de &quot;Filmes&quot; em Configurações › Categorias</li>
<li>E abro a página &quot;/home.html&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li>E escolho a categoria &quot;Todos&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Noites de Vidro&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categoria_desmarcada_tamb%C3%A9m_some_de_Todos___258_/passo-06.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Noites de Vidro&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Categorias lista as categorias de Filmes com caixa e o Adultos pede senha (#258) <sub>· 2,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li><details><summary>📷 <b>Então em Configurações › Categorias de &quot;Filmes&quot; vejo a categoria &quot;Streaming&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_lista_as_categorias_de_Filmes_com_caixa_e_o_Adultos_pede_sen/passo-02.jpg" width="640" alt="evidência: Então em Configurações › Categorias de &quot;Filmes&quot; vejo a categoria &quot;Streaming&quot;"></details></li>
<li><details><summary>📷 <b>E em Configurações › Categorias de &quot;Filmes&quot; vejo a categoria &quot;Adultos (pede a senha para mudar)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_lista_as_categorias_de_Filmes_com_caixa_e_o_Adultos_pede_sen/passo-03.jpg" width="640" alt="evidência: E em Configurações › Categorias de &quot;Filmes&quot; vejo a categoria &quot;Adultos (pede a senha para mudar)&quot;"></details></li>
<li><details><summary>📷 <b>E em Configurações › Categorias de &quot;TV ao Vivo&quot; vejo a categoria &quot;Adultos (pede a senha para mudar)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_lista_as_categorias_de_Filmes_com_caixa_e_o_Adultos_pede_sen/passo-04.jpg" width="640" alt="evidência: E em Configurações › Categorias de &quot;TV ao Vivo&quot; vejo a categoria &quot;Adultos (pede a senha para mudar)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Configurações não tem mais Teclado na tela nem Conta e lista, e passa a ter Ajustes (#260, #263, #278) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Teclado na tela&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_n%C3%A3o_tem_mais_Teclado_na_tela_nem_Conta_e_lista__e_passa_a/passo-03.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Teclado na tela&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Ajustes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_n%C3%A3o_tem_mais_Teclado_na_tela_nem_Conta_e_lista__e_passa_a/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Ajustes&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Conta e lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_n%C3%A3o_tem_mais_Teclado_na_tela_nem_Conta_e_lista__e_passa_a/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Conta e lista&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Nota nas capas&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_n%C3%A3o_tem_mais_Teclado_na_tela_nem_Conta_e_lista__e_passa_a/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Nota nas capas&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Apresentação de dados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_n%C3%A3o_tem_mais_Teclado_na_tela_nem_Conta_e_lista__e_passa_a/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Apresentação de dados&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Senha de Bloqueio&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Configura%C3%A7%C3%B5es_n%C3%A3o_tem_mais_Teclado_na_tela_nem_Conta_e_lista__e_passa_a/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Senha de Bloqueio&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Desmarcar a data em Apresentação de dados guarda a escolha por perfil (#261) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando desmarco a caixa &quot;data&quot; em Configurações › Apresentação de dados</li>
<li>E abro a página &quot;/filmes.html&quot;</li>
<li><details><summary>📷 <b>Então a página está com data-data &quot;off&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Desmarcar_a_data_em_Apresenta%C3%A7%C3%A3o_de_dados_guarda_a_escolha_por_perfil__/passo-04.jpg" width="640" alt="evidência: Então a página está com data-data &quot;off&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Desmarcar uma categoria de Filmes tira o botão dela do menu (#258) <sub>· 2,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando desmarco a categoria &quot;Streaming&quot; de &quot;Filmes&quot; em Configurações › Categorias</li>
<li>E abro a página &quot;/home.html&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o menu de categorias não tem o botão &quot;Streaming&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Desmarcar_uma_categoria_de_Filmes_tira_o_bot%C3%A3o_dela_do_menu___258_/passo-05.jpg" width="640" alt="evidência: Então o menu de categorias não tem o botão &quot;Streaming&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Marcar a categoria de novo traz o botão de volta (#258) <sub>· 2,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando desmarco a categoria &quot;Streaming&quot; de &quot;Filmes&quot; em Configurações › Categorias</li>
<li>E marco a categoria &quot;Streaming&quot; de &quot;Filmes&quot; em Configurações › Categorias</li>
<li>E abro a página &quot;/home.html&quot;</li>
<li>E abro a seção &quot;Filmes&quot;</li>
<li><details><summary>📷 <b>Então o menu de categorias tem o botão &quot;Streaming&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Marcar_a_categoria_de_novo_traz_o_bot%C3%A3o_de_volta___258_/passo-06.jpg" width="640" alt="evidência: Então o menu de categorias tem o botão &quot;Streaming&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perfil junta Minhas informações e Lista, sem botão Configurações (#277) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Minhas informações&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_junta_Minhas_informa%C3%A7%C3%B5es_e_Lista__sem_bot%C3%A3o_Configura%C3%A7%C3%B5es___277_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Minhas informações&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Conteúdo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_junta_Minhas_informa%C3%A7%C3%B5es_e_Lista__sem_bot%C3%A3o_Configura%C3%A7%C3%B5es___277_/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Conteúdo&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Código do aparelho&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_junta_Minhas_informa%C3%A7%C3%B5es_e_Lista__sem_bot%C3%A3o_Configura%C3%A7%C3%B5es___277_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Código do aparelho&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Idioma, versão, planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_junta_Minhas_informa%C3%A7%C3%B5es_e_Lista__sem_bot%C3%A3o_Configura%C3%A7%C3%B5es___277_/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Idioma, versão, planos&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Perfil mostra o usuário logado e não tem botão Planos (#262) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_mostra_o_usu%C3%A1rio_logado_e_n%C3%A3o_tem_bot%C3%A3o_Planos___262_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Data de expiração&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_mostra_o_usu%C3%A1rio_logado_e_n%C3%A3o_tem_bot%C3%A3o_Planos___262_/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Data de expiração&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Ver planos&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Perfil_mostra_o_usu%C3%A1rio_logado_e_n%C3%A3o_tem_bot%C3%A3o_Planos___262_/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Ver planos&quot;"></details></li>
</ul>
</details>

### ✅ Nota e data de lançamento sobre os banners de filmes e séries — 4/4

<details><summary>✅ Banner da série mostra a nota à esquerda e a data à direita, sem o ano embaixo do título <sub>· 2,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/series.html&quot;</li>
<li><details><summary>📷 <b>Então os banners mostram a nota à esquerda e a data à direita, sem o ano embaixo do título</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Banner_da_s%C3%A9rie_mostra_a_nota_%C3%A0_esquerda_e_a_data_%C3%A0_direita__sem_o_ano_/passo-03.jpg" width="640" alt="evidência: Então os banners mostram a nota à esquerda e a data à direita, sem o ano embaixo do título"></details></li>
<li><details><summary>📷 <b>E as datas dos banners estão no formato DD/MM/AAAA</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Banner_da_s%C3%A9rie_mostra_a_nota_%C3%A0_esquerda_e_a_data_%C3%A0_direita__sem_o_ano_/passo-04.jpg" width="640" alt="evidência: E as datas dos banners estão no formato DD/MM/AAAA"></details></li>
</ul>
</details>
<details><summary>✅ Com a data desligada nos dados do perfil, nenhum banner mostra a data <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/series.html&quot;</li>
<li>E desligo a data dos banners</li>
<li><details><summary>📷 <b>Então vejo 0 datas nos banners</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_a_data_desligada_nos_dados_do_perfil__nenhum_banner_mostra_a_data/passo-04.jpg" width="640" alt="evidência: Então vejo 0 datas nos banners"></details></li>
<li><details><summary>📷 <b>E vejo notas nas capas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_a_data_desligada_nos_dados_do_perfil__nenhum_banner_mostra_a_data/passo-05.jpg" width="640" alt="evidência: E vejo notas nas capas"></details></li>
</ul>
</details>
<details><summary>✅ Com a nota desligada nos dados do perfil, nenhum banner mostra a nota <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/series.html&quot;</li>
<li>E desligo a nota dos banners</li>
<li><details><summary>📷 <b>Então vejo 0 notas nas capas</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_a_nota_desligada_nos_dados_do_perfil__nenhum_banner_mostra_a_nota/passo-04.jpg" width="640" alt="evidência: Então vejo 0 notas nas capas"></details></li>
</ul>
</details>
<details><summary>✅ Filme na Minha Lista mostra o coração vermelho entre a nota e a data <sub>· 3,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Filmes&quot;</li>
<li>E busco por &quot;Título Único&quot;</li>
<li>E seguro a capa &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então a capa &quot;Título Único&quot; mostra o coração</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_na_Minha_Lista_mostra_o_cora%C3%A7%C3%A3o_vermelho_entre_a_nota_e_a_data/passo-05.jpg" width="640" alt="evidência: Então a capa &quot;Título Único&quot; mostra o coração"></details></li>
<li><details><summary>📷 <b>E o coração da capa fica entre a nota e a data</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_na_Minha_Lista_mostra_o_cora%C3%A7%C3%A3o_vermelho_entre_a_nota_e_a_data/passo-06.jpg" width="640" alt="evidência: E o coração da capa fica entre a nota e a data"></details></li>
</ul>
</details>

### ✅ Toda mensagem do app usa a caixa do app, nunca alert/confirm nativos do navegador — 4/4

<details><summary>✅ Apagar a lista com Sim leva para importar a lista <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como administrador</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li>E toco exatamente em &quot;Apagar a lista&quot;</li>
<li>E toco em &quot;Sim, apagar&quot; na caixa do app</li>
<li><details><summary>📷 <b>Então estou na página &quot;lista.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_a_lista_com_Sim_leva_para_importar_a_lista/passo-05.jpg" width="640" alt="evidência: Então estou na página &quot;lista.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Apagar a lista pergunta na caixa do app e Não mantém a lista <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como administrador</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li>E toco exatamente em &quot;Apagar a lista&quot;</li>
<li><details><summary>📷 <b>Então vejo a caixa do app dizendo &quot;Perfis e favoritos continuam salvos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_a_lista_pergunta_na_caixa_do_app_e_N%C3%A3o_mant%C3%A9m_a_lista/passo-04.jpg" width="640" alt="evidência: Então vejo a caixa do app dizendo &quot;Perfis e favoritos continuam salvos.&quot;"></details></li>
<li><details><summary>📷 <b>E nenhuma caixa nativa do navegador apareceu</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_a_lista_pergunta_na_caixa_do_app_e_N%C3%A3o_mant%C3%A9m_a_lista/passo-05.jpg" width="640" alt="evidência: E nenhuma caixa nativa do navegador apareceu"></details></li>
<li>Quando toco em &quot;Não&quot; na caixa do app</li>
<li><details><summary>📷 <b>Então não há caixa do app aberta</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_a_lista_pergunta_na_caixa_do_app_e_N%C3%A3o_mant%C3%A9m_a_lista/passo-07.jpg" width="640" alt="evidência: Então não há caixa do app aberta"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;perfil.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apagar_a_lista_pergunta_na_caixa_do_app_e_N%C3%A3o_mant%C3%A9m_a_lista/passo-08.jpg" width="640" alt="evidência: E estou na página &quot;perfil.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Canal de exemplo mostra o aviso do app com OK focado <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E toco no canal sem endereço &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então vejo a caixa do app dizendo &quot;Este é um canal de exemplo e não tem transmissão.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_de_exemplo_mostra_o_aviso_do_app_com_OK_focado/passo-04.jpg" width="640" alt="evidência: Então vejo a caixa do app dizendo &quot;Este é um canal de exemplo e não tem transmissão.&quot;"></details></li>
<li><details><summary>📷 <b>E nenhuma caixa nativa do navegador apareceu</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_de_exemplo_mostra_o_aviso_do_app_com_OK_focado/passo-05.jpg" width="640" alt="evidência: E nenhuma caixa nativa do navegador apareceu"></details></li>
<li>Quando toco em &quot;OK&quot; na caixa do app</li>
<li><details><summary>📷 <b>Então não há caixa do app aberta</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Canal_de_exemplo_mostra_o_aviso_do_app_com_OK_focado/passo-07.jpg" width="640" alt="evidência: Então não há caixa do app aberta"></details></li>
</ul>
</details>
<details><summary>✅ Esc fecha o aviso do canal de exemplo <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;TV ao Vivo&quot;</li>
<li>E toco no canal sem endereço &quot;Canal 1 HD&quot;</li>
<li><details><summary>📷 <b>Então vejo a caixa do app dizendo &quot;canal de exemplo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_o_aviso_do_canal_de_exemplo/passo-04.jpg" width="640" alt="evidência: Então vejo a caixa do app dizendo &quot;canal de exemplo&quot;"></details></li>
<li>Quando pressiono a seta &quot;Escape&quot;</li>
<li><details><summary>📷 <b>Então não há caixa do app aberta</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_o_aviso_do_canal_de_exemplo/passo-06.jpg" width="640" alt="evidência: Então não há caixa do app aberta"></details></li>
</ul>
</details>

### ✅ Cada botão de Configurações abre uma modal — 8/8

<details><summary>✅ A modal cabe na tela do celular (#293) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Categorias&quot;</li>
<li><details><summary>📷 <b>Então a modal cabe na tela</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_modal_cabe_na_tela_do_celular___293_/passo-05.jpg" width="640" alt="evidência: Então a modal cabe na tela"></details></li>
</ul>
</details>
<details><summary>✅ Apresentação de dados abre numa modal (#295) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Apresentação de dados&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Apresentação de dados&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apresenta%C3%A7%C3%A3o_de_dados_abre_numa_modal___295_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Apresentação de dados&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Mostrar a nota sobre os banners&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Apresenta%C3%A7%C3%A3o_de_dados_abre_numa_modal___295_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Mostrar a nota sobre os banners&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Categorias abre numa modal (#296) <sub>· 2,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Categorias&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Categorias&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_abre_numa_modal___296_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Categorias&quot;"></details></li>
<li>Quando toco em &quot;Filmes&quot; na modal</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Streaming&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Categorias_abre_numa_modal___296_/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Streaming&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esc fecha a modal e o foco volta ao botão (#293) <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Versão do sistema&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Versão do sistema&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_a_modal_e_o_foco_volta_ao_bot%C3%A3o___293_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Versão do sistema&quot;"></details></li>
<li>Quando aperto a tecla &quot;Escape&quot;</li>
<li><details><summary>📷 <b>Então não vejo nenhuma modal</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_a_modal_e_o_foco_volta_ao_bot%C3%A3o___293_/passo-06.jpg" width="640" alt="evidência: Então não vejo nenhuma modal"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;configuracoes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Esc_fecha_a_modal_e_o_foco_volta_ao_bot%C3%A3o___293_/passo-07.jpg" width="640" alt="evidência: E estou na página &quot;configuracoes.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Linguagem do sistema abre uma modal &quot;em breve&quot; (#299) <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Linguagem do sistema&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Linguagem do sistema&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Linguagem_do_sistema_abre_uma_modal__em_breve____299_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Linguagem do sistema&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;ainda vai ser desenhada&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Linguagem_do_sistema_abre_uma_modal__em_breve____299_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;ainda vai ser desenhada&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Qualidade da imagem abre numa modal e guarda a escolha (#294) <sub>· 2,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Qualidade da imagem&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Qualidade da imagem&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Qualidade_da_imagem_abre_numa_modal_e_guarda_a_escolha___294_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Qualidade da imagem&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;configuracoes.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Qualidade_da_imagem_abre_numa_modal_e_guarda_a_escolha___294_/passo-05.jpg" width="640" alt="evidência: E estou na página &quot;configuracoes.html&quot;"></details></li>
<li>Quando toco em &quot;Full HD&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Guardado&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Qualidade_da_imagem_abre_numa_modal_e_guarda_a_escolha___294_/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Guardado&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Senha de Bloqueio pede a senha dentro da modal e Voltar fecha (#297) <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Senha de Bloqueio&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Senha de Bloqueio&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_de_Bloqueio_pede_a_senha_dentro_da_modal_e_Voltar_fecha___297_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Senha de Bloqueio&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Digite a senha de bloqueio&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_de_Bloqueio_pede_a_senha_dentro_da_modal_e_Voltar_fecha___297_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Digite a senha de bloqueio&quot;"></details></li>
<li>Quando toco em &quot;Voltar&quot; na modal</li>
<li><details><summary>📷 <b>Então não vejo nenhuma modal</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_de_Bloqueio_pede_a_senha_dentro_da_modal_e_Voltar_fecha___297_/passo-07.jpg" width="640" alt="evidência: Então não vejo nenhuma modal"></details></li>
</ul>
</details>
<details><summary>✅ Versão do sistema abre numa modal (#298) <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Versão do sistema&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Versão do sistema&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_abre_numa_modal___298_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Versão do sistema&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;VERSÃO INSTALADA&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Vers%C3%A3o_do_sistema_abre_numa_modal___298_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;VERSÃO INSTALADA&quot;"></details></li>
</ul>
</details>

### ✅ Tela do filme/série rápida e arrumada — 5/5

<details><summary>✅ A data de lançamento vem escrita &quot;Data Lançamento:&quot; dentro do balão da data (#344) <sub>· 2,9s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Data Lançamento:&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_data_de_lan%C3%A7amento_vem_escrita__Data_Lan%C3%A7amento___dentro_do_bal%C3%A3o_da_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Data Lançamento:&quot;"></details></li>
<li><details><summary>📷 <b>E o botão da data mostra &quot;05/10/1996&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_data_de_lan%C3%A7amento_vem_escrita__Data_Lan%C3%A7amento___dentro_do_bal%C3%A3o_da_/passo-04.jpg" width="640" alt="evidência: E o botão da data mostra &quot;05/10/1996&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Com o provedor lento a tela abre na hora com o que a lista já tem (#340) <sub>· 7,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Série Lenta&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então título, fundo e &quot;Carregando sinopse…&quot; de &quot;Série Lenta&quot; aparecem antes dos detalhes do provedor</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_provedor_lento_a_tela_abre_na_hora_com_o_que_a_lista_j%C3%A1_tem___340/passo-05.jpg" width="640" alt="evidência: Então título, fundo e &quot;Carregando sinopse…&quot; de &quot;Série Lenta&quot; aparecem antes dos detalhes do provedor"></details></li>
<li><details><summary>📷 <b>E a sinopse &quot;Sinopse da série vinda do provedor.&quot; chega depois</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_provedor_lento_a_tela_abre_na_hora_com_o_que_a_lista_j%C3%A1_tem___340/passo-06.jpg" width="640" alt="evidência: E a sinopse &quot;Sinopse da série vinda do provedor.&quot; chega depois"></details></li>
</ul>
</details>
<details><summary>✅ Depois de dar a nota, &quot;Minha nota&quot; continua na mesma linha dos outros botões (#341) <sub>· 3,1s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li>E toco em &quot;Add Lista&quot;</li>
<li>E dou nota 6 estrelas</li>
<li>E salvo a nota</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Minha nota: 6,00&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_de_dar_a_nota___Minha_nota__continua_na_mesma_linha_dos_outros_b/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Minha nota: 6,00&quot;"></details></li>
<li><details><summary>📷 <b>E os botões de ação ficam todos na mesma linha</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_de_dar_a_nota___Minha_nota__continua_na_mesma_linha_dos_outros_b/passo-07.jpg" width="640" alt="evidência: E os botões de ação ficam todos na mesma linha"></details></li>
</ul>
</details>
<details><summary>✅ No celular o personagem tem o seu lugar e os espaços também são curtos (#343) <sub>· 2,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>E que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Título Único&quot; é de &quot;Brasil&quot; e que &quot;Ana Souza&quot; faz &quot;Capitã Lúcia&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então o personagem &quot;Capitã Lúcia&quot; aparece acima da foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_personagem_tem_o_seu_lugar_e_os_espa%C3%A7os_tamb%C3%A9m_s%C3%A3o_curtos_/passo-05.jpg" width="640" alt="evidência: Então o personagem &quot;Capitã Lúcia&quot; aparece acima da foto"></details></li>
<li><details><summary>📷 <b>E os espaços entre os blocos são curtos e o personagem tem o seu lugar acima da foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_personagem_tem_o_seu_lugar_e_os_espa%C3%A7os_tamb%C3%A9m_s%C3%A3o_curtos_/passo-06.jpg" width="640" alt="evidência: E os espaços entre os blocos são curtos e o personagem tem o seu lugar acima da foto"></details></li>
</ul>
</details>
<details><summary>✅ O personagem aparece acima da foto e os espaços entre os blocos são curtos (#342 #343) <sub>· 3,3s (▲ +0,7s (+25%)) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TMDB diz que &quot;Título Único&quot; é de &quot;Brasil&quot; e que &quot;Ana Souza&quot; faz &quot;Capitã Lúcia&quot;</li>
<li>Quando abro o filme &quot;Título Único&quot;</li>
<li><details><summary>📷 <b>Então o personagem &quot;Capitã Lúcia&quot; aparece acima da foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_personagem_aparece_acima_da_foto_e_os_espa%C3%A7os_entre_os_blocos_s%C3%A3o_cur/passo-04.jpg" width="640" alt="evidência: Então o personagem &quot;Capitã Lúcia&quot; aparece acima da foto"></details></li>
<li><details><summary>📷 <b>E os espaços entre os blocos são curtos e o personagem tem o seu lugar acima da foto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_personagem_aparece_acima_da_foto_e_os_espa%C3%A7os_entre_os_blocos_s%C3%A3o_cur/passo-05.jpg" width="640" alt="evidência: E os espaços entre os blocos são curtos e o personagem tem o seu lugar acima da foto"></details></li>
</ul>
</details>

### ✅ Área Kids — 2/2

<details><summary>✅ Kids é uma vitrine com destaque e fileiras de canais, filmes e séries infantis (#365) <sub>· 1,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;kids.html&quot;</li>
<li><details><summary>📷 <b>Então vejo no Kids o destaque e as fileiras de canais, filmes e séries</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Kids_%C3%A9_uma_vitrine_com_destaque_e_fileiras_de_canais__filmes_e_s%C3%A9ries_i/passo-03.jpg" width="640" alt="evidência: Então vejo no Kids o destaque e as fileiras de canais, filmes e séries"></details></li>
<li><details><summary>📷 <b>E na fileira &quot;live&quot; do Kids vejo só &quot;Mundo Kids, Desenhos 24h&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Kids_%C3%A9_uma_vitrine_com_destaque_e_fileiras_de_canais__filmes_e_s%C3%A9ries_i/passo-04.jpg" width="640" alt="evidência: E na fileira &quot;live&quot; do Kids vejo só &quot;Mundo Kids, Desenhos 24h&quot;"></details></li>
<li><details><summary>📷 <b>E na fileira &quot;movie&quot; do Kids vejo só &quot;Super Bichinhos, A Turma do Quintal, Big Buck Bunny, Elephant&#x27;s Dream, Sintel&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Kids_%C3%A9_uma_vitrine_com_destaque_e_fileiras_de_canais__filmes_e_s%C3%A9ries_i/passo-05.jpg" width="640" alt="evidência: E na fileira &quot;movie&quot; do Kids vejo só &quot;Super Bichinhos, A Turma do Quintal, Big Buck Bunny, Elephant&#x27;s Dream, Sintel&quot;"></details></li>
<li><details><summary>📷 <b>E na fileira &quot;series&quot; do Kids vejo só &quot;Amigos da Floresta, Pequenos Exploradores&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Kids_%C3%A9_uma_vitrine_com_destaque_e_fileiras_de_canais__filmes_e_s%C3%A9ries_i/passo-06.jpg" width="640" alt="evidência: E na fileira &quot;series&quot; do Kids vejo só &quot;Amigos da Floresta, Pequenos Exploradores&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O menu lateral tem o item Kids colorido <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo no menu lateral o item Kids colorido</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_tem_o_item_Kids_colorido/passo-03.jpg" width="640" alt="evidência: Então vejo no menu lateral o item Kids colorido"></details></li>
</ul>
</details>

### ✅ Sinopse, elenco, episódio e biografia vindos de outras fontes — 5/5

<details><summary>✅ Filme sem sinopse no provedor mostra a da Wikipédia, mesmo com &quot; - 2026&quot; no nome <sub>· 3,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a Wikipédia em &quot;pt&quot; conhece &quot;Filme Sem Sinopse&quot; e diz &quot;Filme Sem Sinopse é um filme documentário sobre um pintor.&quot;</li>
<li>Quando abro o filme &quot;Filme Sem Sinopse&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;é um filme documentário sobre um pintor.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_sem_sinopse_no_provedor_mostra_a_da_Wikip%C3%A9dia__mesmo_com_____2026/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;é um filme documentário sobre um pintor.&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Sem sinopse nesta lista.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filme_sem_sinopse_no_provedor_mostra_a_da_Wikip%C3%A9dia__mesmo_com_____2026/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Sem sinopse nesta lista.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Página do ator sem biografia no TMDB mostra a da Wikipédia <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a Wikipédia em &quot;pt&quot; conhece &quot;Ana Souza&quot; e diz &quot;Ana Souza é uma atriz brasileira de teatro e televisão.&quot;</li>
<li>Quando abro a página &quot;/ator.html?nome=Ana%20Souza&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;é uma atriz brasileira de teatro e televisão.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_sem_biografia_no_TMDB_mostra_a_da_Wikip%C3%A9dia/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;é uma atriz brasileira de teatro e televisão.&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Sem mais informações sobre esta pessoa.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_do_ator_sem_biografia_no_TMDB_mostra_a_da_Wikip%C3%A9dia/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Sem mais informações sobre esta pessoa.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Página homônima que não é de pessoa do meio artístico é ignorada <sub>· 1,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a Wikipédia em &quot;pt&quot; conhece &quot;Ana Souza&quot; e diz &quot;Ana Souza é um bairro da cidade de Lisboa.&quot;</li>
<li>Quando abro a página &quot;/ator.html?nome=Ana%20Souza&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Não foi possível buscar a foto e as informações agora&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_hom%C3%B4nima_que_n%C3%A3o_%C3%A9_de_pessoa_do_meio_art%C3%ADstico_%C3%A9_ignorada/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Não foi possível buscar a foto e as informações agora&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;bairro da cidade de Lisboa&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__P%C3%A1gina_hom%C3%B4nima_que_n%C3%A3o_%C3%A9_de_pessoa_do_meio_art%C3%ADstico_%C3%A9_ignorada/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;bairro da cidade de Lisboa&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sem nenhuma fonte, a tela continua dizendo que não há sinopse (sem travar nem dar erro) <sub>· 2,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro o filme &quot;Filme Sem Sinopse&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Sem sinopse nesta lista.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_nenhuma_fonte__a_tela_continua_dizendo_que_n%C3%A3o_h%C3%A1_sinopse__sem_trav/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Sem sinopse nesta lista.&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Sem elenco nesta lista.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_nenhuma_fonte__a_tela_continua_dizendo_que_n%C3%A3o_h%C3%A1_sinopse__sem_trav/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Sem elenco nesta lista.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Série sem elenco ganha o elenco com personagem e a sinopse do episódio vindos do TVmaze <sub>· 2,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E o TVmaze conhece a série &quot;Série Sem Elenco&quot; de 2019 com o ator &quot;Marina Lopes&quot; no papel de &quot;Lia&quot; e o episódio 1 dizendo &quot;Lia descobre o segredo da cidade.&quot;</li>
<li>Quando abro a seção &quot;Séries&quot;</li>
<li>E busco por &quot;Série Sem Elenco&quot;</li>
<li>E abro o primeiro título</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Marina Lopes&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_sem_elenco_ganha_o_elenco_com_personagem_e_a_sinopse_do_epis%C3%B3dio_/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Marina Lopes&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Lia&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_sem_elenco_ganha_o_elenco_com_personagem_e_a_sinopse_do_epis%C3%B3dio_/passo-07.jpg" width="640" alt="evidência: E vejo o texto &quot;Lia&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Lia descobre o segredo da cidade.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_sem_elenco_ganha_o_elenco_com_personagem_e_a_sinopse_do_epis%C3%B3dio_/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Lia descobre o segredo da cidade.&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Sem elenco nesta lista.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__S%C3%A9rie_sem_elenco_ganha_o_elenco_com_personagem_e_a_sinopse_do_epis%C3%B3dio_/passo-09.jpg" width="640" alt="evidência: E não vejo o texto &quot;Sem elenco nesta lista.&quot;"></details></li>
</ul>
</details>

### ✅ Esportes do dia — 10/10

<details><summary>✅ A Home mostra o bloco Jogos do dia com os jogos de verdade e leva à tela de Esportes <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;home.html&quot;</li>
<li><details><summary>📷 <b>Então o bloco Jogos do dia da Home mostra &quot;Lakers&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_Home_mostra_o_bloco_Jogos_do_dia_com_os_jogos_de_verdade_e_leva_%C3%A0_tel/passo-03.jpg" width="640" alt="evidência: Então o bloco Jogos do dia da Home mostra &quot;Lakers&quot;"></details></li>
<li><details><summary>📷 <b>E o bloco Jogos do dia da Home não tem o aviso &quot;Em breve&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_Home_mostra_o_bloco_Jogos_do_dia_com_os_jogos_de_verdade_e_leva_%C3%A0_tel/passo-04.jpg" width="640" alt="evidência: E o bloco Jogos do dia da Home não tem o aviso &quot;Em breve&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cada jogo aparece no seu esporte, com o fundo do seu esporte <sub>· 3,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li><details><summary>📷 <b>Então o jogo &quot;NBA: Lakers x Celtics&quot; está em &quot;basquete&quot; com fundo de basquete</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_jogo_aparece_no_seu_esporte__com_o_fundo_do_seu_esporte/passo-03.jpg" width="640" alt="evidência: Então o jogo &quot;NBA: Lakers x Celtics&quot; está em &quot;basquete&quot; com fundo de basquete"></details></li>
<li><details><summary>📷 <b>E o jogo &quot;NHL: Bruins x Rangers&quot; está em &quot;hoquei&quot; com fundo de hóquei</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_jogo_aparece_no_seu_esporte__com_o_fundo_do_seu_esporte/passo-04.jpg" width="640" alt="evidência: E o jogo &quot;NHL: Bruins x Rangers&quot; está em &quot;hoquei&quot; com fundo de hóquei"></details></li>
<li><details><summary>📷 <b>E o jogo &quot;Brasileirão: Flamengo x Palmeiras&quot; está em &quot;futebol&quot; com fundo de futebol</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_jogo_aparece_no_seu_esporte__com_o_fundo_do_seu_esporte/passo-05.jpg" width="640" alt="evidência: E o jogo &quot;Brasileirão: Flamengo x Palmeiras&quot; está em &quot;futebol&quot; com fundo de futebol"></details></li>
<li><details><summary>📷 <b>E o jogo &quot;Tigres x Leões&quot; está em &quot;outros&quot; com fundo de outros</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_jogo_aparece_no_seu_esporte__com_o_fundo_do_seu_esporte/passo-06.jpg" width="640" alt="evidência: E o jogo &quot;Tigres x Leões&quot; está em &quot;outros&quot; com fundo de outros"></details></li>
<li><details><summary>📷 <b>E não vejo o programa &quot;Mesa Redonda&quot; nos Esportes</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cada_jogo_aparece_no_seu_esporte__com_o_fundo_do_seu_esporte/passo-07.jpg" width="640" alt="evidência: E não vejo o programa &quot;Mesa Redonda&quot; nos Esportes"></details></li>
</ul>
</details>
<details><summary>✅ Escalação que ainda não saiu explica em vez de mostrar campo vazio <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a fonte de dados diz que a escalação de &quot;Flamengo&quot; x &quot;Palmeiras&quot; ainda não saiu</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li>E abro a escalação do jogo &quot;Flamengo x Palmeiras&quot;</li>
<li><details><summary>📷 <b>Então a escalação avisa &quot;ainda não saiu&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Escala%C3%A7%C3%A3o_que_ainda_n%C3%A3o_saiu_explica_em_vez_de_mostrar_campo_vazio/passo-05.jpg" width="640" alt="evidência: Então a escalação avisa &quot;ainda não saiu&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Filtrar por esporte mostra só os jogos dele <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li>E escolho o esporte &quot;hoquei&quot; em Esportes</li>
<li><details><summary>📷 <b>Então em Esportes vejo só os jogos &quot;NHL: Bruins x Rangers&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Filtrar_por_esporte_mostra_s%C3%B3_os_jogos_dele/passo-04.jpg" width="640" alt="evidência: Então em Esportes vejo só os jogos &quot;NHL: Bruins x Rangers&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Jogo de futebol com escalação publicada mostra o campo com os dois times <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a fonte de dados tem a escalação de &quot;Flamengo&quot; x &quot;Palmeiras&quot;</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li>E abro a escalação do jogo &quot;Flamengo x Palmeiras&quot;</li>
<li><details><summary>📷 <b>Então vejo o campo com 11 jogadores de &quot;Flamengo&quot; e 11 de &quot;Palmeiras&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_de_futebol_com_escala%C3%A7%C3%A3o_publicada_mostra_o_campo_com_os_dois_time/passo-05.jpg" width="640" alt="evidência: Então vejo o campo com 11 jogadores de &quot;Flamengo&quot; e 11 de &quot;Palmeiras&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Jogo que a fonte não conhece diz o motivo e ainda deixa ir ao canal <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a fonte de dados não conhece o jogo de &quot;Flamengo&quot; x &quot;Palmeiras&quot;</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li>E abro as informações do jogo &quot;Flamengo x Palmeiras&quot; na aba &quot;resumo&quot;</li>
<li><details><summary>📷 <b>Então as informações mostram &quot;Não encontrei este jogo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_que_a_fonte_n%C3%A3o_conhece_diz_o_motivo_e_ainda_deixa_ir_ao_canal/passo-05.jpg" width="640" alt="evidência: Então as informações mostram &quot;Não encontrei este jogo&quot;"></details></li>
<li><details><summary>📷 <b>E as informações mostram &quot;Ir para o canal&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_que_a_fonte_n%C3%A3o_conhece_diz_o_motivo_e_ainda_deixa_ir_ao_canal/passo-06.jpg" width="640" alt="evidência: E as informações mostram &quot;Ir para o canal&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Jogo que ainda não começou pode ser lembrado e tem o botão de ir ao canal <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li>E marco o lembrete do jogo &quot;Tigres x Leões&quot;</li>
<li><details><summary>📷 <b>Então o lembrete do jogo &quot;Tigres x Leões&quot; está marcado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_que_ainda_n%C3%A3o_come%C3%A7ou_pode_ser_lembrado_e_tem_o_bot%C3%A3o_de_ir_ao_can/passo-04.jpg" width="640" alt="evidência: Então o lembrete do jogo &quot;Tigres x Leões&quot; está marcado"></details></li>
<li><details><summary>📷 <b>E o jogo &quot;Tigres x Leões&quot; tem o botão de ir para o canal</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Jogo_que_ainda_n%C3%A3o_come%C3%A7ou_pode_ser_lembrado_e_tem_o_bot%C3%A3o_de_ir_ao_can/passo-05.jpg" width="640" alt="evidência: E o jogo &quot;Tigres x Leões&quot; tem o botão de ir para o canal"></details></li>
</ul>
</details>
<details><summary>✅ Mais informações mostra campeonato, estádio, árbitro, lances e estatísticas, e cabe na tela <sub>· 2,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>E a fonte de dados tem a escalação de &quot;Flamengo&quot; x &quot;Palmeiras&quot;</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li>E abro as informações do jogo &quot;Flamengo x Palmeiras&quot; na aba &quot;resumo&quot;</li>
<li><details><summary>📷 <b>Então as informações mostram &quot;Estádio Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mais_informa%C3%A7%C3%B5es_mostra_campeonato__est%C3%A1dio__%C3%A1rbitro__lances_e_estat%C3%ADst/passo-05.jpg" width="640" alt="evidência: Então as informações mostram &quot;Estádio Teste&quot;"></details></li>
<li><details><summary>📷 <b>E as informações mostram &quot;Árbitro Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mais_informa%C3%A7%C3%B5es_mostra_campeonato__est%C3%A1dio__%C3%A1rbitro__lances_e_estat%C3%ADst/passo-06.jpg" width="640" alt="evidência: E as informações mostram &quot;Árbitro Teste&quot;"></details></li>
<li>Quando abro as informações do jogo &quot;Flamengo x Palmeiras&quot; na aba &quot;lances&quot;</li>
<li><details><summary>📷 <b>Então as informações mostram &quot;Artilheiro Teste&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mais_informa%C3%A7%C3%B5es_mostra_campeonato__est%C3%A1dio__%C3%A1rbitro__lances_e_estat%C3%ADst/passo-08.jpg" width="640" alt="evidência: Então as informações mostram &quot;Artilheiro Teste&quot;"></details></li>
<li><details><summary>📷 <b>E as informações cabem na tela sem rolagem</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Mais_informa%C3%A7%C3%B5es_mostra_campeonato__est%C3%A1dio__%C3%A1rbitro__lances_e_estat%C3%ADst/passo-09.jpg" width="640" alt="evidência: E as informações cabem na tela sem rolagem"></details></li>
</ul>
</details>
<details><summary>✅ O menu lateral tem Esportes depois de Kids e leva à tela <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;filmes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo no menu lateral o item Esportes depois de Kids</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_menu_lateral_tem_Esportes_depois_de_Kids_e_leva_%C3%A0_tela/passo-03.jpg" width="640" alt="evidência: Então vejo no menu lateral o item Esportes depois de Kids"></details></li>
</ul>
</details>
<details><summary>✅ Os filtros de esporte ficam todos em uma linha <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;esportes.html&quot;</li>
<li><details><summary>📷 <b>Então os filtros de esporte ficam em uma linha</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_filtros_de_esporte_ficam_todos_em_uma_linha/passo-03.jpg" width="640" alt="evidência: Então os filtros de esporte ficam em uma linha"></details></li>
</ul>
</details>

### ✅ Home com o menu lateral e o banner de destaques — 3/3

<details><summary>✅ A Home carrega com a coluna lateral aberta e fecha no primeiro clique <sub>· 2,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;home.html&quot;</li>
<li><details><summary>📷 <b>Então vejo a coluna lateral aberta na Home, sem barra no topo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_Home_carrega_com_a_coluna_lateral_aberta_e_fecha_no_primeiro_clique/passo-03.jpg" width="640" alt="evidência: Então vejo a coluna lateral aberta na Home, sem barra no topo"></details></li>
<li>Quando clico num espaço vazio da página</li>
<li><details><summary>📷 <b>Então vejo a coluna lateral fechada na Home</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_Home_carrega_com_a_coluna_lateral_aberta_e_fecha_no_primeiro_clique/passo-05.jpg" width="640" alt="evidência: Então vejo a coluna lateral fechada na Home"></details></li>
<li>Quando aponto o mouse para a coluna lateral</li>
<li><details><summary>📷 <b>Então vejo a coluna lateral aberta de novo</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_Home_carrega_com_a_coluna_lateral_aberta_e_fecha_no_primeiro_clique/passo-07.jpg" width="640" alt="evidência: Então vejo a coluna lateral aberta de novo"></details></li>
</ul>
</details>
<details><summary>✅ No celular o banner cabe na largura <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou num celular de 390x844</li>
<li>Quando entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li>E crio o perfil &quot;Ana&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;home.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_banner_cabe_na_largura/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;home.html&quot;"></details></li>
<li><details><summary>📷 <b>E nenhum bloco tem barra de rolagem lateral</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__No_celular_o_banner_cabe_na_largura/passo-05.jpg" width="640" alt="evidência: E nenhum bloco tem barra de rolagem lateral"></details></li>
</ul>
</details>
<details><summary>✅ O banner de destaques aparece no topo da Home com o botão Assistir <sub>· 1,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei pela demonstração com o perfil &quot;CaDu&quot;</li>
<li>Quando abro a tela &quot;home.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o banner de destaques com título e botão Assistir</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_banner_de_destaques_aparece_no_topo_da_Home_com_o_bot%C3%A3o_Assistir/passo-03.jpg" width="640" alt="evidência: Então vejo o banner de destaques com título e botão Assistir"></details></li>
<li><details><summary>📷 <b>E o banner preenche o topo e a marca da coluna aparece inteira</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_banner_de_destaques_aparece_no_topo_da_Home_com_o_bot%C3%A3o_Assistir/passo-04.jpg" width="640" alt="evidência: E o banner preenche o topo e a marca da coluna aparece inteira"></details></li>
<li>Quando toco em Assistir no banner</li>
<li><details><summary>📷 <b>Então estou na página &quot;detalhe.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_banner_de_destaques_aparece_no_topo_da_Home_com_o_bot%C3%A3o_Assistir/passo-06.jpg" width="640" alt="evidência: Então estou na página &quot;detalhe.html&quot;"></details></li>
</ul>
</details>

### ✅ Novas opções de Configurações inspiradas em outro app — 11/11

<details><summary>✅ Cancelar a limpeza não apaga nada (#413) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Perfil e histórico&quot;</li>
<li>E toco em &quot;Limpar histórico&quot; na modal</li>
<li>E toco em &quot;Cancelar&quot; na modal</li>
<li><details><summary>📷 <b>Então não vejo o texto &quot;Histórico limpo.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cancelar_a_limpeza_n%C3%A3o_apaga_nada___413_/passo-06.jpg" width="640" alt="evidência: Então não vejo o texto &quot;Histórico limpo.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Diagnóstico do canal mostra resolução, buffer e travamentos sem endereço (#415) <sub>· 3,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a TV ao Vivo</li>
<li>E abro o canal &quot;Canal 1 HD&quot;</li>
<li>E o vídeo está tocando há 1 segundos</li>
<li>E pressiono a seta &quot;ArrowDown&quot;</li>
<li>E toco no ícone &quot;Diagnóstico&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Travamentos:&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Diagn%C3%B3stico_do_canal_mostra_resolu%C3%A7%C3%A3o__buffer_e_travamentos_sem_endere%C3%A7/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Travamentos:&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Buffer à frente:&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Diagn%C3%B3stico_do_canal_mostra_resolu%C3%A7%C3%A3o__buffer_e_travamentos_sem_endere%C3%A7/passo-08.jpg" width="640" alt="evidência: E vejo o texto &quot;Buffer à frente:&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;http&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Diagn%C3%B3stico_do_canal_mostra_resolu%C3%A7%C3%A3o__buffer_e_travamentos_sem_endere%C3%A7/passo-09.jpg" width="640" alt="evidência: E não vejo o texto &quot;http&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Limpar histórico pede confirmação e depois avisa que limpou (#413) <sub>· 2,3s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Perfil e histórico&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Perfil e histórico&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Limpar_hist%C3%B3rico_pede_confirma%C3%A7%C3%A3o_e_depois_avisa_que_limpou___413_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Perfil e histórico&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Minha Lista e suas notas continuam como estão&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Limpar_hist%C3%B3rico_pede_confirma%C3%A7%C3%A3o_e_depois_avisa_que_limpou___413_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Minha Lista e suas notas continuam como estão&quot;"></details></li>
<li>Quando toco em &quot;Limpar histórico&quot; na modal</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Não dá para desfazer&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Limpar_hist%C3%B3rico_pede_confirma%C3%A7%C3%A3o_e_depois_avisa_que_limpou___413_/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Não dá para desfazer&quot;"></details></li>
<li>Quando toco em &quot;Sim, apagar&quot; na modal</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Histórico limpo.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Limpar_hist%C3%B3rico_pede_confirma%C3%A7%C3%A3o_e_depois_avisa_que_limpou___413_/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Histórico limpo.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Minhas informações mostra a barra de validade do plano (#408) <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;A barra mostra os últimos 30 dias da validade.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Minhas_informa%C3%A7%C3%B5es_mostra_a_barra_de_validade_do_plano___408_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;A barra mostra os últimos 30 dias da validade.&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O administrador vê o resumo da lista sem usuário nem senha (#409) <sub>· 2,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Atualizar e conferir a lista&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_v%C3%AA_o_resumo_da_lista_sem_usu%C3%A1rio_nem_senha___409_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Lista&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Atualizar lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_v%C3%AA_o_resumo_da_lista_sem_usu%C3%A1rio_nem_senha___409_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Atualizar lista&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Usuário da lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_administrador_v%C3%AA_o_resumo_da_lista_sem_usu%C3%A1rio_nem_senha___409_/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Usuário da lista&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Os botões de Configurações mostram o estado de cada item (#416) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Buffer: Normal&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_bot%C3%B5es_de_Configura%C3%A7%C3%B5es_mostram_o_estado_de_cada_item___416_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Buffer: Normal&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Perfil: Ana&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_bot%C3%B5es_de_Configura%C3%A7%C3%B5es_mostram_o_estado_de_cada_item___416_/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Perfil: Ana&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Nota ligada&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_bot%C3%B5es_de_Configura%C3%A7%C3%B5es_mostram_o_estado_de_cada_item___416_/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Nota ligada&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Quem tem plano e o administrador veem a Lista em Configurações; sem plano não (#409, #359) <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Reprodução&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quem_tem_plano_e_o_administrador_veem_a_Lista_em_Configura%C3%A7%C3%B5es__sem_pla/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Reprodução&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Atualizar e conferir a lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quem_tem_plano_e_o_administrador_veem_a_Lista_em_Configura%C3%A7%C3%B5es__sem_pla/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;Atualizar e conferir a lista&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Reprodução guarda o tamanho do buffer (#410) <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Reprodução&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Reprodução&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reprodu%C3%A7%C3%A3o_guarda_o_tamanho_do_buffer___410_/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Reprodução&quot;"></details></li>
<li>Quando toco em &quot;Alto&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Guardado: buffer Alto&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reprodu%C3%A7%C3%A3o_guarda_o_tamanho_do_buffer___410_/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Guardado: buffer Alto&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Reprodução guarda o zoom do ao vivo e não mostra o formato quando o provedor não informa os dois (#412, #411) <sub>· 2,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei com a lista de teste e o perfil &quot;CaDu&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Reprodução&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Reprodução&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reprodu%C3%A7%C3%A3o_guarda_o_zoom_do_ao_vivo_e_n%C3%A3o_mostra_o_formato_quando_o_pro/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Reprodução&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Zoom do ao vivo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reprodu%C3%A7%C3%A3o_guarda_o_zoom_do_ao_vivo_e_n%C3%A3o_mostra_o_formato_quando_o_pro/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;Zoom do ao vivo&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Formato do ao vivo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reprodu%C3%A7%C3%A3o_guarda_o_zoom_do_ao_vivo_e_n%C3%A3o_mostra_o_formato_quando_o_pro/passo-06.jpg" width="640" alt="evidência: E não vejo o texto &quot;Formato do ao vivo&quot;"></details></li>
<li>Quando toco em &quot;120%&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Guardado: zoom 120%&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Reprodu%C3%A7%C3%A3o_guarda_o_zoom_do_ao_vivo_e_n%C3%A3o_mostra_o_formato_quando_o_pro/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Guardado: zoom 120%&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sem plano não vê a Lista em Configurações <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;5511933333333&quot; e a senha &quot;Teste@444&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_plano_n%C3%A3o_v%C3%AA_a_Lista_em_Configura%C3%A7%C3%B5es/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li>Quando crio o perfil &quot;Bia&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Reprodução&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_plano_n%C3%A3o_v%C3%AA_a_Lista_em_Configura%C3%A7%C3%B5es/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Reprodução&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Atualizar e conferir a lista&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sem_plano_n%C3%A3o_v%C3%AA_a_Lista_em_Configura%C3%A7%C3%B5es/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;Atualizar e conferir a lista&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Sobre e suporte mostra versão e código do aparelho e não tem link (#414) <sub>· 2,0s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/configuracoes.html&quot;</li>
<li>E toco em &quot;Sobre e suporte&quot;</li>
<li><details><summary>📷 <b>Então vejo a modal &quot;Sobre e suporte&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sobre_e_suporte_mostra_vers%C3%A3o_e_c%C3%B3digo_do_aparelho_e_n%C3%A3o_tem_link___414/passo-04.jpg" width="640" alt="evidência: Então vejo a modal &quot;Sobre e suporte&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;CÓDIGO DESTE APARELHO&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sobre_e_suporte_mostra_vers%C3%A3o_e_c%C3%B3digo_do_aparelho_e_n%C3%A3o_tem_link___414/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;CÓDIGO DESTE APARELHO&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Nenhum vídeo visto neste aparelho ainda.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sobre_e_suporte_mostra_vers%C3%A3o_e_c%C3%B3digo_do_aparelho_e_n%C3%A3o_tem_link___414/passo-06.jpg" width="640" alt="evidência: E vejo o texto &quot;Nenhum vídeo visto neste aparelho ainda.&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;http&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Sobre_e_suporte_mostra_vers%C3%A3o_e_c%C3%B3digo_do_aparelho_e_n%C3%A3o_tem_link___414/passo-07.jpg" width="640" alt="evidência: E não vejo o texto &quot;http&quot;"></details></li>
</ul>
</details>

### ✅ Esqueci minha senha — 13/13

<details><summary>✅ Com o e-mail certo recebe o código e, digitando-o, já entra <sub>· 1,0s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;cliente@teste.com&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li>E digito o usuário &quot;123456&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Quer criar uma senha nova&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_e_mail_certo_recebe_o_c%C3%B3digo_e__digitando_o__j%C3%A1_entra/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Quer criar uma senha nova&quot;"></details></li>
<li>Quando toco em &quot;Pular e entrar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_e_mail_certo_recebe_o_c%C3%B3digo_e__digitando_o__j%C3%A1_entra/passo-08.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Com o usuário certo recebe o código e, digitando-o, já entra <sub>· 1,4s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Digite o código de 6 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_usu%C3%A1rio_certo_recebe_o_c%C3%B3digo_e__digitando_o__j%C3%A1_entra/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Digite o código de 6 números&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;O código vale por mais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_usu%C3%A1rio_certo_recebe_o_c%C3%B3digo_e__digitando_o__j%C3%A1_entra/passo-05.jpg" width="640" alt="evidência: E vejo o texto &quot;O código vale por mais&quot;"></details></li>
<li>Quando digito o usuário &quot;123456&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Quer criar uma senha nova&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_usu%C3%A1rio_certo_recebe_o_c%C3%B3digo_e__digitando_o__j%C3%A1_entra/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;Quer criar uma senha nova&quot;"></details></li>
<li>Quando toco em &quot;Pular e entrar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Com_o_usu%C3%A1rio_certo_recebe_o_c%C3%B3digo_e__digitando_o__j%C3%A1_entra/passo-10.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Código errado não entra e a mensagem é única <sub>· 0,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li>E digito o usuário &quot;000000&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Código inválido ou vencido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__C%C3%B3digo_errado_n%C3%A3o_entra_e_a_mensagem_%C3%A9_%C3%BAnica/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;Código inválido ou vencido&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;recuperar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__C%C3%B3digo_errado_n%C3%A3o_entra_e_a_mensagem_%C3%A9_%C3%BAnica/passo-07.jpg" width="640" alt="evidência: E estou na página &quot;recuperar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Depois de 1 minuto o código vence e dá para pedir outro <sub>· 0,9s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>E que o relógio do aparelho anda por conta da gente</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li>E passam 61 segundos</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;O código venceu&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_de_1_minuto_o_c%C3%B3digo_vence_e_d%C3%A1_para_pedir_outro/passo-06.jpg" width="640" alt="evidência: Então vejo o texto &quot;O código venceu&quot;"></details></li>
<li><details><summary>📷 <b>E o botão &quot;Entrar&quot; está desligado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_de_1_minuto_o_c%C3%B3digo_vence_e_d%C3%A1_para_pedir_outro/passo-07.jpg" width="640" alt="evidência: E o botão &quot;Entrar&quot; está desligado"></details></li>
<li><details><summary>📷 <b>E o botão &quot;Enviar outro código&quot; está ligado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_de_1_minuto_o_c%C3%B3digo_vence_e_d%C3%A1_para_pedir_outro/passo-08.jpg" width="640" alt="evidência: E o botão &quot;Enviar outro código&quot; está ligado"></details></li>
<li>Quando toco em &quot;Enviar outro código&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Enviamos outro código&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_de_1_minuto_o_c%C3%B3digo_vence_e_d%C3%A1_para_pedir_outro/passo-10.jpg" width="640" alt="evidência: Então vejo o texto &quot;Enviamos outro código&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;O código vale por mais&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_de_1_minuto_o_c%C3%B3digo_vence_e_d%C3%A1_para_pedir_outro/passo-11.jpg" width="640" alt="evidência: E vejo o texto &quot;O código vale por mais&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Depois do código, senha nova fraca é recusada e a forte é salva e entra <sub>· 1,2s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li>E digito o usuário &quot;123456&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito o usuário &quot;abc&quot;</li>
<li>E toco em &quot;Salvar senha e entrar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;A senha precisa ter de 6 a 10 caracteres&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_do_c%C3%B3digo__senha_nova_fraca_%C3%A9_recusada_e_a_forte_%C3%A9_salva_e_entra/passo-08.jpg" width="640" alt="evidência: Então vejo o texto &quot;A senha precisa ter de 6 a 10 caracteres&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;recuperar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_do_c%C3%B3digo__senha_nova_fraca_%C3%A9_recusada_e_a_forte_%C3%A9_salva_e_entra/passo-09.jpg" width="640" alt="evidência: E estou na página &quot;recuperar.html&quot;"></details></li>
<li>Quando digito o usuário &quot;Nova@1234&quot;</li>
<li>E toco em &quot;Salvar senha e entrar&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Depois_do_c%C3%B3digo__senha_nova_fraca_%C3%A9_recusada_e_a_forte_%C3%A9_salva_e_entra/passo-12.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ E-mail inválido ou de outra conta é recusado <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li>E preencho o e-mail da conta com &quot;sem-arroba&quot;</li>
<li>E toco em &quot;Salvar e-mail&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;e-mail válido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__E_mail_inv%C3%A1lido_ou_de_outra_conta_%C3%A9_recusado/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;e-mail válido&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Formato inválido pede usuário de 13 números ou e-mail <sub>· 0,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;abc&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;13 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Formato_inv%C3%A1lido_pede_usu%C3%A1rio_de_13_n%C3%BAmeros_ou_e_mail/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;13 números&quot;"></details></li>
<li><details><summary>📷 <b>E não vejo o texto &quot;Digite o código de 6 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Formato_inv%C3%A1lido_pede_usu%C3%A1rio_de_13_n%C3%BAmeros_ou_e_mail/passo-05.jpg" width="640" alt="evidência: E não vejo o texto &quot;Digite o código de 6 números&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Na TV, o teclado flutuante completo escreve o e-mail e depois só números para o código <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando toco no campo &quot;Usuário ou e-mail&quot; da tela de entrar</li>
<li><details><summary>📷 <b>Então o teclado na tela está aberto</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_completo_escreve_o_e_mail_e_depois_s%C3%B3_n%C3%BAmero/passo-03.jpg" width="640" alt="evidência: Então o teclado na tela está aberto"></details></li>
<li>Quando toco nas teclas &quot;cliente@teste.com&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Usuário ou e-mail&quot; mostra &quot;cliente@teste.com&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_completo_escreve_o_e_mail_e_depois_s%C3%B3_n%C3%BAmero/passo-05.jpg" width="640" alt="evidência: Então o campo &quot;Usuário ou e-mail&quot; mostra &quot;cliente@teste.com&quot;"></details></li>
<li>Quando toco no botão do teclado &quot;Enviar&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Digite o código de 6 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Na_TV__o_teclado_flutuante_completo_escreve_o_e_mail_e_depois_s%C3%B3_n%C3%BAmero/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Digite o código de 6 números&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O campo também aceita o e-mail <sub>· 0,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;cliente@teste.com&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Usuário ou e-mail&quot; mostra &quot;cliente@teste.com&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_campo_tamb%C3%A9m_aceita_o_e_mail/passo-03.jpg" width="640" alt="evidência: Então o campo &quot;Usuário ou e-mail&quot; mostra &quot;cliente@teste.com&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O cliente cadastra o e-mail em Minhas informações <sub>· 1,5s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que entrei como cliente com o perfil &quot;Ana&quot;</li>
<li>Quando abro a página &quot;/perfil.html&quot;</li>
<li>E preencho o e-mail da conta com &quot;novo@teste.com&quot;</li>
<li>E toco em &quot;Salvar e-mail&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;E-mail salvo&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_cliente_cadastra_o_e_mail_em_Minhas_informa%C3%A7%C3%B5es/passo-05.jpg" width="640" alt="evidência: Então vejo o texto &quot;E-mail salvo&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Os 13 números do usuário cabem no campo <sub>· 0,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;5511982069969&quot;</li>
<li><details><summary>📷 <b>Então o campo &quot;Usuário ou e-mail&quot; mostra &quot;5511982069969&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Os_13_n%C3%BAmeros_do_usu%C3%A1rio_cabem_no_campo/passo-03.jpg" width="640" alt="evidência: Então o campo &quot;Usuário ou e-mail&quot; mostra &quot;5511982069969&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Outro código só depois de 20 segundos <sub>· 0,7s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>E que o relógio do aparelho anda por conta da gente</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li><details><summary>📷 <b>Então o botão &quot;Outro código em&quot; está desligado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Outro_c%C3%B3digo_s%C3%B3_depois_de_20_segundos/passo-05.jpg" width="640" alt="evidência: Então o botão &quot;Outro código em&quot; está desligado"></details></li>
<li>Quando passam 21 segundos</li>
<li><details><summary>📷 <b>Então o botão &quot;Enviar outro código&quot; está ligado</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Outro_c%C3%B3digo_s%C3%B3_depois_de_20_segundos/passo-07.jpg" width="640" alt="evidência: Então o botão &quot;Enviar outro código&quot; está ligado"></details></li>
</ul>
</details>
<details><summary>✅ Usuário que não existe vê a mesma tela e o código nunca entra <sub>· 0,8s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela Esqueci minha senha</li>
<li>Quando digito o usuário &quot;5599999999999&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Digite o código de 6 números&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_que_n%C3%A3o_existe_v%C3%AA_a_mesma_tela_e_o_c%C3%B3digo_nunca_entra/passo-04.jpg" width="640" alt="evidência: Então vejo o texto &quot;Digite o código de 6 números&quot;"></details></li>
<li>Quando digito o usuário &quot;123456&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Código inválido ou vencido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_que_n%C3%A3o_existe_v%C3%AA_a_mesma_tela_e_o_c%C3%B3digo_nunca_entra/passo-07.jpg" width="640" alt="evidência: Então vejo o texto &quot;Código inválido ou vencido&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;recuperar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Usu%C3%A1rio_que_n%C3%A3o_existe_v%C3%AA_a_mesma_tela_e_o_c%C3%B3digo_nunca_entra/passo-08.jpg" width="640" alt="evidência: E estou na página &quot;recuperar.html&quot;"></details></li>
</ul>
</details>

### ✅ Cadastro feito pelo próprio usuário — 8/8

<details><summary>✅ A tela de entrar leva ao cadastro <sub>· 0,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando toco em &quot;Criar conta&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;cadastro.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_de_entrar_leva_ao_cadastro/passo-03.jpg" width="640" alt="evidência: Então estou na página &quot;cadastro.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;WhatsApp (obrigatório)&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__A_tela_de_entrar_leva_ao_cadastro/passo-04.jpg" width="640" alt="evidência: E vejo o texto &quot;WhatsApp (obrigatório)&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Cadastro com WhatsApp e senha entra já sem plano, só com o conteúdo grátis <sub>· 1,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Quando crio a conta com o WhatsApp &quot;5511977776666&quot;, a senha &quot;Abc@1234&quot; e o e-mail &quot;novo@exemplo.com&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cadastro_com_WhatsApp_e_senha_entra_j%C3%A1_sem_plano__s%C3%B3_com_o_conte%C3%BAdo_gr%C3%A1/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E o catálogo deste aparelho é só o conteúdo grátis</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Cadastro_com_WhatsApp_e_senha_entra_j%C3%A1_sem_plano__s%C3%B3_com_o_conte%C3%BAdo_gr%C3%A1/passo-03.jpg" width="640" alt="evidência: E o catálogo deste aparelho é só o conteúdo grátis"></details></li>
</ul>
</details>
<details><summary>✅ Código errado do e-mail não cria a conta <sub>· 1,6s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar conta</li>
<li>Quando digito o usuário &quot;5511977776666&quot;</li>
<li>E digito o usuário &quot;Abc@1234&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito o usuário &quot;Abc@1234&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito o usuário &quot;novo@exemplo.com&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Enviamos um código&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__C%C3%B3digo_errado_do_e_mail_n%C3%A3o_cria_a_conta/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;Enviamos um código&quot;"></details></li>
<li>Quando digito o usuário &quot;000000&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Código inválido ou vencido&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__C%C3%B3digo_errado_do_e_mail_n%C3%A3o_cria_a_conta/passo-12.jpg" width="640" alt="evidência: Então vejo o texto &quot;Código inválido ou vencido&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;cadastro.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__C%C3%B3digo_errado_do_e_mail_n%C3%A3o_cria_a_conta/passo-13.jpg" width="640" alt="evidência: E estou na página &quot;cadastro.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ O WhatsApp é obrigatório (e o e-mail também) <sub>· 0,4s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar conta</li>
<li>Quando toco em &quot;Enviar código&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Informe o seu WhatsApp&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_WhatsApp_%C3%A9_obrigat%C3%B3rio__e_o_e_mail_tamb%C3%A9m_/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Informe o seu WhatsApp&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;cadastro.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__O_WhatsApp_%C3%A9_obrigat%C3%B3rio__e_o_e_mail_tamb%C3%A9m_/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;cadastro.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Plano vencido vira sem plano: entra, mas NÃO recebe a lista que o administrador publicou <sub>· 3,7s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que o administrador publicou a lista de teste para todos</li>
<li>Quando abro outro aparelho sem lista</li>
<li>E entro com o usuário &quot;5511933333333&quot; e a senha &quot;Teste@444&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Plano_vencido_vira_sem_plano__entra__mas_N%C3%83O_recebe_a_lista_que_o_admin/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E o catálogo deste aparelho é só o conteúdo grátis</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Plano_vencido_vira_sem_plano__entra__mas_N%C3%83O_recebe_a_lista_que_o_admin/passo-05.jpg" width="640" alt="evidência: E o catálogo deste aparelho é só o conteúdo grátis"></details></li>
</ul>
</details>
<details><summary>✅ Quem tem plano NÃO recebe a lista do administrador (cada um cadastra a própria) <sub>· 3,8s (= igual) · Smoke/Sanity</sub></summary>

<ul>
<li>Dado que o administrador publicou a lista de teste para todos</li>
<li>Quando abro outro aparelho sem lista</li>
<li>E entro com o usuário &quot;5511911111111&quot; e a senha &quot;Teste@222&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quem_tem_plano_N%C3%83O_recebe_a_lista_do_administrador__cada_um_cadastra_a_/passo-04.jpg" width="640" alt="evidência: Então estou na página &quot;perfis.html&quot;"></details></li>
<li><details><summary>📷 <b>E a lista deste aparelho não tem filmes do administrador</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quem_tem_plano_N%C3%83O_recebe_a_lista_do_administrador__cada_um_cadastra_a_/passo-05.jpg" width="640" alt="evidência: E a lista deste aparelho não tem filmes do administrador"></details></li>
<li><details><summary>📷 <b>E o catálogo deste aparelho não é só o conteúdo grátis</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Quem_tem_plano_N%C3%83O_recebe_a_lista_do_administrador__cada_um_cadastra_a_/passo-06.jpg" width="640" alt="evidência: E o catálogo deste aparelho não é só o conteúdo grátis"></details></li>
</ul>
</details>
<details><summary>✅ Senha fraca é recusada com a regra à vista <sub>· 1,1s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar conta</li>
<li>Quando digito o usuário &quot;5511977776666&quot;</li>
<li>E digito o usuário &quot;abc&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito o usuário &quot;abc&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito o usuário &quot;novo@exemplo.com&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;6 a 10&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_fraca_%C3%A9_recusada_com_a_regra_%C3%A0_vista/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;6 a 10&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;cadastro.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__Senha_fraca_%C3%A9_recusada_com_a_regra_%C3%A0_vista/passo-10.jpg" width="640" alt="evidência: E estou na página &quot;cadastro.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ WhatsApp que já tem cadastro não cria outra conta <sub>· 1,3s (= igual) · Regressão</sub></summary>

<ul>
<li>Dado que estou na tela de criar conta</li>
<li>Quando digito o usuário &quot;5511911111111&quot;</li>
<li>E digito o usuário &quot;Abc@1234&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito o usuário &quot;Abc@1234&quot;</li>
<li>E aperto a tecla &quot;Enter&quot;</li>
<li>E digito o usuário &quot;novo@exemplo.com&quot;</li>
<li>E toco em &quot;Enviar código&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;já tem cadastro&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__WhatsApp_que_j%C3%A1_tem_cadastro_n%C3%A3o_cria_outra_conta/passo-09.jpg" width="640" alt="evidência: Então vejo o texto &quot;já tem cadastro&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;cadastro.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/DEV/53256725093/evidencias/Cen%C3%A1rio__WhatsApp_que_j%C3%A1_tem_cadastro_n%C3%A3o_cria_outra_conta/passo-10.jpg" width="640" alt="evidência: E estou na página &quot;cadastro.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`4f52e35`](https://github.com/CaduCondo/cineHomeTV/commit/4f52e35600e88e79bb2b5e0822354214041a1edd) Tabela de preços, pedido de plano do usuário e pedidos pendentes no painel (Refs #470)
