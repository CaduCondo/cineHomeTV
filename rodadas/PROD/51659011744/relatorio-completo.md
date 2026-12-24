# ✅ Projeto CineHomeTV - PROD - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

24/12/2026 17:12 (Brasília) · commit [`e629924`](https://github.com/CaduCondo/cineHomeTV/commit/e629924f97ecc20d2a2f05f905f0b68c93052b07) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/51659011744)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 5 | 5 | 0 | 0 | 100,0% | 1min 58s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| Produção (pós-publicação) | 5/5 passaram | 4,9s |

## Tempo de cada etapa (hoje × média das rodadas guardadas)
| Etapa | Hoje | Média | Diferença |
|---|---|---|---|
| Produção (site publicado) | 52,0s | — | novo |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O site publicado está no ar e protegido — 5/5

<details><summary>✅ A função de criar usuário recusa quem não entrou <sub>· 0,3s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou testando o site publicado</li>
<li><details><summary>📷 <b>Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__A_fun%C3%A7%C3%A3o_de_criar_usu%C3%A1rio_recusa_quem_n%C3%A3o_entrou/passo-02.jpg" width="640" alt="evidência: Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou"></details></li>
</ul>
</details>
<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,3s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,6s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 1,4s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,7s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/51659011744/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`83d9237`](https://github.com/CaduCondo/cineHomeTV/commit/83d9237497a15db0b09628530807d98aafde9aea) Filtros extras País, Classificação, Duração e Idioma original em Todos (Refs #208)
- [`1fba4d0`](https://github.com/CaduCondo/cineHomeTV/commit/1fba4d079e3b02907aad74741d5dd50bbcf9bda4) Tela do filme: texto do topo e da ficha sempre com contraste 4,5:1 sobre qualquer foto
- [`80d1ca0`](https://github.com/CaduCondo/cineHomeTV/commit/80d1ca06c6e970e56e0c602dd94afcacb587f6a2) Filtros sem dados não aparecem, sem aviso 'Ainda sem país'
- [`be01ea8`](https://github.com/CaduCondo/cineHomeTV/commit/be01ea8d00439c08875e293a9a9f72476c6ac0db) Filmes e Séries: categoria Minhas notas no topo do menu
- [`eaa45cd`](https://github.com/CaduCondo/cineHomeTV/commit/eaa45cda5486afee00b2e7b1f440b6f70aba8b08) Tela do filme/série mantém o topo com Filmes ou Séries marcado
- [`466093f`](https://github.com/CaduCondo/cineHomeTV/commit/466093fbdc41bf5796119cd93369e74bad773502) Botão Minha nota: estrela amarela depois de dar nota
- [`48485d8`](https://github.com/CaduCondo/cineHomeTV/commit/48485d8eb6e61455ccea596b3273e9c18d61fa33) Você também pode gostar: capas menores, mais títulos por vez
- [`8f49fc2`](https://github.com/CaduCondo/cineHomeTV/commit/8f49fc2d8216056913c3691d05cc45997aa54715) Elenco: personagem em cima da foto e nome real do ator embaixo
- [`166a486`](https://github.com/CaduCondo/cineHomeTV/commit/166a4866754bae4f9f130fa579e54fe77fae4251) Tela do filme/série: abaixo da prévia só o crédito, sem título repetido nem dica de toque
- [`f8ecb3d`](https://github.com/CaduCondo/cineHomeTV/commit/f8ecb3d0b4309eb43dfe50deb5b52084c2af7638) Corrige comentário que engolia os gêneros no detalhe (regressão da #200)
- [`37aa24d`](https://github.com/CaduCondo/cineHomeTV/commit/37aa24d3747b33cfe22df8a5ba59966f658f50aa) Tela do filme/série: botão da nota mostra só o número X,XX
- [`6713c33`](https://github.com/CaduCondo/cineHomeTV/commit/6713c3334b9f46c9d64d11a97306a033364a9620) Teste da programação não falha mais perto da meia-noite: procura o programa passado/futuro na aba do dia vizinho
- [`4ed2723`](https://github.com/CaduCondo/cineHomeTV/commit/4ed27239343afbbac9058c00ec909158a2d138c8) docs: três endereços fixos (localhost, DEV, PROD)
- [`d85607e`](https://github.com/CaduCondo/cineHomeTV/commit/d85607ef10ee9c756ff920da2c02b06b66fd61fb) Relatório do CI: tempo de cada etapa contra a média e alerta de performance
