# ✅ Projeto CineHomeTV - PROD - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

18/12/2026 10:15 (Brasília) · commit [`220abff`](https://github.com/CaduCondo/cineHomeTV/commit/220abff50587d3b119659d2da6f32c823242c5d4) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/50302755185)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 5 | 5 | 0 | 0 | 100,0% | 1min 16s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| Produção (pós-publicação) | 5/5 passaram | 4,5s |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O site publicado está no ar e protegido — 5/5

<details><summary>✅ A função de criar usuário recusa quem não entrou <sub>· 0,3s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou testando o site publicado</li>
<li><details><summary>📷 <b>Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__A_fun%C3%A7%C3%A3o_de_criar_usu%C3%A1rio_recusa_quem_n%C3%A3o_entrou/passo-02.jpg" width="640" alt="evidência: Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou"></details></li>
</ul>
</details>
<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,4s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,7s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 1,0s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,5s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/50302755185/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`2e6f74f`](https://github.com/CaduCondo/cineHomeTV/commit/2e6f74f86bc8d70ac9d2ad0859dafa80aab3fc77) Ficha do filme/série completada com país, nota, sinopse e elenco do TMDB
