# ✅ Projeto CineHomeTV - PROD - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

22/12/2026 02:54 (Brasília) · commit [`2c911c2`](https://github.com/CaduCondo/cineHomeTV/commit/2c911c2b96cd129ed24f920908e38bf3bacc438d) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/50984887243)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 5 | 5 | 0 | 0 | 100,0% | 2min 12s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| Produção (pós-publicação) | 5/5 passaram | 3,9s |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O site publicado está no ar e protegido — 5/5

<details><summary>✅ A função de criar usuário recusa quem não entrou <sub>· 0,2s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou testando o site publicado</li>
<li><details><summary>📷 <b>Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__A_fun%C3%A7%C3%A3o_de_criar_usu%C3%A1rio_recusa_quem_n%C3%A3o_entrou/passo-02.jpg" width="640" alt="evidência: Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou"></details></li>
</ul>
</details>
<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,1s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,4s (▼ -0,6s (-60%)) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 1,0s (▼ -0,9s (-46%)) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,5s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50984887243/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`7077421`](https://github.com/CaduCondo/cineHomeTV/commit/70774215af30876c08ad750c61b81b80ea7385c5) Barra do topo: não quebra quando ainda não há lista (CL.meta nulo) (Refs #179, #180)
- [`6ba3218`](https://github.com/CaduCondo/cineHomeTV/commit/6ba321822f37a98fa94db5438366ad18ca3ef685) CI: instala o Pillow usado no teste de legibilidade do fundo (Refs #193)
- [`c26a631`](https://github.com/CaduCondo/cineHomeTV/commit/c26a6315b892f179a359388a4eb03ddbd1696993) Estilos, provedor falso, passos dos testes e documentação da rodada de 20/dez (Refs #179 a #195)
- [`8e82d4d`](https://github.com/CaduCondo/cineHomeTV/commit/8e82d4d8c63f590b46327c2db35ee6e4d396299e) Tela do filme e da série: fundo promocional, colunas e cliques na prévia (Refs #193, #194, #195)
- [`ebad737`](https://github.com/CaduCondo/cineHomeTV/commit/ebad73773161c673030326fc1a71f09140c794a0) Adultos escondidos por opção, nota nas capas e nomes de canal limpos (Refs #188, #189, #190, #191)
- [`999e6f9`](https://github.com/CaduCondo/cineHomeTV/commit/999e6f93fc6b4a3282d7d8014d2548eb4dad55e6) Filmes e Séries: busca de categoria e título, botões fixos, anos, Gênero/Streaming expansíveis e filtros Ano/Nota/País (Refs #184, #185, #1…
- [`5d9103b`](https://github.com/CaduCondo/cineHomeTV/commit/5d9103ba1c2444c397f64db6170a9a7672abaa09) Barra do topo: ícones no Perfil, cabeçalho único na Home, página atual destacada e Início grande (Refs #179, #180, #181, #182, #183)
- [`2e6f74f`](https://github.com/CaduCondo/cineHomeTV/commit/2e6f74f86bc8d70ac9d2ad0859dafa80aab3fc77) Ficha do filme/série completada com país, nota, sinopse e elenco do TMDB
- [`57be911`](https://github.com/CaduCondo/cineHomeTV/commit/57be9110ac43a35202a88e18592c5f81df78b944) Setas dentro do teclado na tela andam só pelas teclas (a barra nova mudou o layout)
- [`b62e41c`](https://github.com/CaduCondo/cineHomeTV/commit/b62e41cb71dd328209339cb58871400caefb36c6) Programação por dia com abas de data, linha do canal com horário, alerta Acessar canal e testes
