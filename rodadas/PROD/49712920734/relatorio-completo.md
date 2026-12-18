# ✅ Projeto CineHomeTV - PROD - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

16/12/2026 00:49 (Brasília) · commit [`21d840d`](https://github.com/CaduCondo/cineHomeTV/commit/21d840d7b8bf1a7859bfb753bbae52c9871306b7) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/49712920734)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 5 | 5 | 0 | 0 | 100,0% | 1min 43s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| Produção (pós-publicação) | 5/5 passaram | 3,6s |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O site publicado está no ar e protegido — 5/5

<details><summary>✅ A função de criar usuário recusa quem não entrou <sub>· 0,2s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou testando o site publicado</li>
<li><details><summary>📷 <b>Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__A_fun%C3%A7%C3%A3o_de_criar_usu%C3%A1rio_recusa_quem_n%C3%A3o_entrou/passo-02.jpg" width="640" alt="evidência: Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou"></details></li>
</ul>
</details>
<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,2s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,5s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 0,9s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,4s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49712920734/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`9cf18af`](https://github.com/CaduCondo/cineHomeTV/commit/9cf18afcd026b91139f1b4fdb9c5be009aeccc4d) Créditos do TMDB e símbolo do streaming abaixo da prévia; progresso gravado a cada 5 s na prévia
- [`71a495e`](https://github.com/CaduCondo/cineHomeTV/commit/71a495ee8050763b3e0a93c2254c30d273a4e90e) Indicações da Semana: aba no painel do administrador e fonte na TV ao Vivo
- [`f9715a2`](https://github.com/CaduCondo/cineHomeTV/commit/f9715a2e737d0e9e26af5b23fbdc9f55bda8d822) TV ao Vivo: Eventos do Dia (Jogos do Dia) e Conteúdos em Alta (10 mais abertos, servidor)
- [`587a6fe`](https://github.com/CaduCondo/cineHomeTV/commit/587a6fe74abee8747615f867c9a997711a7cf1b5) TMDB com cache em banco: função de servidor, regras do Firestore e testes (token só na Vercel)
- [`8977f53`](https://github.com/CaduCondo/cineHomeTV/commit/8977f537bfc460f827af50825f6997fb38919e44) Qualidade automática: uma travada longa (8 s) também desce; aviso 'única qualidade disponível'
- [`266ff08`](https://github.com/CaduCondo/cineHomeTV/commit/266ff08ef6d329ed6beb37b6136aee494e8c3567) Teste: Filmes › Gênero › título › ator › voltar devolve a lista na categoria (#144)
- [`f4f59d1`](https://github.com/CaduCondo/cineHomeTV/commit/f4f59d1b82c61e39c200fe11c05404304b2cdd0f) TV ao Vivo: ordem do menu (streaming, NBA), prefixos repetidos sempre fora, barrinha do canal que muda de cor; testes de Filmes na Senha de…
