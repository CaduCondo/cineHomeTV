# ✅ Projeto CineHomeTV - PROD - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

07/12/2026 17:55 (Brasília) · commit [`4152fef`](https://github.com/CaduCondo/cineHomeTV/commit/4152fefc6916621162203ab900018e5cdd2d365c) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/47916350918)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 5 | 5 | 0 | 0 | 100,0% | 2min 49s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| Produção (pós-publicação) | 5/5 passaram | 5,0s |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O site publicado está no ar e protegido — 5/5

<details><summary>✅ A função de criar usuário recusa quem não entrou <sub>· 0,2s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou testando o site publicado</li>
<li><details><summary>📷 <b>Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__A_fun%C3%A7%C3%A3o_de_criar_usu%C3%A1rio_recusa_quem_n%C3%A3o_entrou/passo-02.jpg" width="640" alt="evidência: Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou"></details></li>
</ul>
</details>
<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,3s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,6s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 1,4s (▼ -0,6s (-32%)) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,5s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/47916350918/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`b585645`](https://github.com/CaduCondo/cineHomeTV/commit/b5856456c4f9d3301d5f42d7d47f5f8df441c635) Relatório completo em lista: título -> passos BDD -> foto do passo de conferência; histórico em commit único (não cresce para sempre)
- [`2cdc7c6`](https://github.com/CaduCondo/cineHomeTV/commit/2cdc7c6c3a360f986bf2882768fca5195b604f55) Evidência no passo de validação: foto logo depois de cada Então/E, com o item conferido em destaque e a prova escrita na foto (lição do Cad…
- [`83c01f5`](https://github.com/CaduCondo/cineHomeTV/commit/83c01f5d057a385f7a1dd3adaa6505fb343895de) Relatório no layout do modelo do Cadu: faixa de status, KPIs com instáveis, rodadas, últimas 3, lentos/rápidos, commits e evidências, como …
- [`4a32b84`](https://github.com/CaduCondo/cineHomeTV/commit/4a32b84eb4ad362f59a91a335acd571ff496fa17) Relatório vai como comentário na issue fixa do ambiente (o GitHub manda o e-mail sem segredo nem configuração). Refs #80
- [`fc96b3a`](https://github.com/CaduCondo/cineHomeTV/commit/fc96b3a8a7d5d59daaacde75dc1aa0a769ab45c3) Documentação: fluxo localhost → develop → main e relatório por Discussão. Refs #80
- [`59c427e`](https://github.com/CaduCondo/cineHomeTV/commit/59c427e2dc8f9bf3e36a7d7d29371d3e3b0c9dae) CI: DEV roda em PR para develop/main e push na develop; relatório sem segredo de e-mail. Refs #80
- [`cecb62b`](https://github.com/CaduCondo/cineHomeTV/commit/cecb62b107b15fd49aa91355766673eebc3c4942) Relatório do CI vira Discussão do GitHub (o GitHub manda o e-mail, sem segredo); gráficos e histórico gravados antes. Refs #80
