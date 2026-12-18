# ✅ Projeto CineHomeTV - PROD - PASSOU

Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.

15/12/2026 17:59 (Brasília) · commit [`cffdf22`](https://github.com/CaduCondo/cineHomeTV/commit/cffdf225a7d80a940cb86582c867b177eea2473f) · [rodada no Actions](https://github.com/CaduCondo/cineHomeTV/actions/runs/49645604182)

| Cenários | Passaram | Falharam | Instáveis | Sucesso | Tempo do CI |
|---|---|---|---|---|---|
| 5 | 5 | 0 | 0 | 100,0% | 1min 50s |

## Rodadas
| Rodada | Resultado | Tempo |
|---|---|---|
| Produção (pós-publicação) | 5/5 passaram | 4,2s |

## Cenários
Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.

### ✅ O site publicado está no ar e protegido — 5/5

<details><summary>✅ A função de criar usuário recusa quem não entrou <sub>· 0,2s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou testando o site publicado</li>
<li><details><summary>📷 <b>Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__A_fun%C3%A7%C3%A3o_de_criar_usu%C3%A1rio_recusa_quem_n%C3%A3o_entrou/passo-02.jpg" width="640" alt="evidência: Então a função &quot;/api/criar-usuario&quot; recusa quem não entrou"></details></li>
</ul>
</details>
<details><summary>✅ Conta que não existe mostra a mensagem única <sub>· 1,4s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando entro com o usuário &quot;000001&quot; e a senha &quot;000000&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;Usuário ou senha incorretos.&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;Usuário ou senha incorretos.&quot;"></details></li>
<li><details><summary>📷 <b>E estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__Conta_que_n%C3%A3o_existe_mostra_a_mensagem_%C3%BAnica/passo-04.jpg" width="640" alt="evidência: E estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>
<details><summary>✅ Esqueci minha senha abre sem erro <sub>· 0,6s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que estou na tela de entrar</li>
<li>Quando abro a página &quot;/recuperar.html&quot;</li>
<li><details><summary>📷 <b>Então vejo o texto &quot;senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-03.jpg" width="640" alt="evidência: Então vejo o texto &quot;senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__Esqueci_minha_senha_abre_sem_erro/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ O endereço do site abre a tela de entrar <sub>· 0,9s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
<li><details><summary>📷 <b>E vejo o texto &quot;Esqueci minha senha&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-03.jpg" width="640" alt="evidência: E vejo o texto &quot;Esqueci minha senha&quot;"></details></li>
<li><details><summary>📷 <b>E a página não tem erros de script</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__O_endere%C3%A7o_do_site_abre_a_tela_de_entrar/passo-04.jpg" width="640" alt="evidência: E a página não tem erros de script"></details></li>
</ul>
</details>
<details><summary>✅ Tela interna sem login manda para a tela de entrar <sub>· 0,5s (= igual) · Produção</sub></summary>

<ul>
<li>Dado que abri o endereço da raiz do site &quot;/app/home.html&quot;</li>
<li><details><summary>📷 <b>Então estou na página &quot;entrar.html&quot;</b></summary><br><img src="https://raw.githubusercontent.com/CaduCondo/cineHomeTV/historico-ci/rodadas/PROD/49645604182/evidencias/Cen%C3%A1rio__Tela_interna_sem_login_manda_para_a_tela_de_entrar/passo-02.jpg" width="640" alt="evidência: Então estou na página &quot;entrar.html&quot;"></details></li>
</ul>
</details>

## Commits do pacote
- [`1d0da92`](https://github.com/CaduCondo/cineHomeTV/commit/1d0da9211d9f79ed01f8c50d288b318d6a49e7a6) Junta a develop e usa o passo "Continuo na página" que já existia (era duplicado)
- [`627b0c3`](https://github.com/CaduCondo/cineHomeTV/commit/627b0c373dfdd4416cace0106cf58acee49832cb) Voltar para a lista: confere por 2 s que a rolagem não foi puxada ao topo; teste mostra o estado da página ao falhar; APP_CPU_LENTA para re…
- [`fd301d4`](https://github.com/CaduCondo/cineHomeTV/commit/fd301d40c89094e70a9b0017e6202ba05a19fcba) Teste da #119: abrir o grupo Todos antes de escolher Abertos (a árvore da #118 fecha os grupos)
- [`8ede144`](https://github.com/CaduCondo/cineHomeTV/commit/8ede14423513c404dd45181890fedb2b93141dbb) Teste: com o menu novo da TV ao Vivo, Abertos fica dentro de Todos (abre Todos antes)
- [`2f28b6a`](https://github.com/CaduCondo/cineHomeTV/commit/2f28b6a35c60d9319898878f2763b2e79a67c31f) Corrige a junção com a develop: o CSS do player (#104) tinha sido cortado por engano; volta idêntico ao último estado verde
- [`1fc1644`](https://github.com/CaduCondo/cineHomeTV/commit/1fc1644e0df339b99465487be3f50ecce3707283) Corrige a resolução do conflito em app.css: volta o CSS do player, da tela do filme e do ator que a junção havia apagado
- [`8d7ffbc`](https://github.com/CaduCondo/cineHomeTV/commit/8d7ffbc6e4b8149a8e5b5706d0522bae8a67272b) TV ao Vivo: categoria com o nome do grupo (Esportes) vira o próprio grupo, sem botão repetido; corrige passo de teste; Refs #118
- [`0a6e95e`](https://github.com/CaduCondo/cineHomeTV/commit/0a6e95e568f7c90bd7ed0d25c8a62b8b46572205) TV ao Vivo: grupo Esportes (⚽ e Jogos do dia) em cima de Todos, ⛔ vai para Adultos e canal Adulto não entra em Assistidos recentemente; Ref…
- [`46e2a2d`](https://github.com/CaduCondo/cineHomeTV/commit/46e2a2dc51c65e9e315c915ea8256daeb90084be) Prints da tela do filme refeita (Refs #122)
- [`86b0d6a`](https://github.com/CaduCondo/cineHomeTV/commit/86b0d6ad063d3af8f173357d945b2727a26fdef8) Testes e documentação da tela do filme refeita; acerta testes da base juntada (Refs #122)
- [`cd812c5`](https://github.com/CaduCondo/cineHomeTV/commit/cd812c568af616d115755aad5011a9a2c1ec78e4) Tela do filme/série refeita: prévia à direita, Add Lista, Dar nota, filtros por data/nota/gênero, Você também pode gostar e página do ator …
- [`36cb414`](https://github.com/CaduCondo/cineHomeTV/commit/36cb41486329393c4f28f01b272ff3ded904f263) Botão Início no topo direito de todas as telas (Refs #122)
- [`0f4f14c`](https://github.com/CaduCondo/cineHomeTV/commit/0f4f14c5b4b7961a7d61e72639f7d548294afc31) TV ao Vivo: nomes reais "⏰ 24 Horas - X" na árvore, 1º clique prévia/2º tela cheia, horário e barrinha do programa; segurar a capa = Minha …
- [`da56dd5`](https://github.com/CaduCondo/cineHomeTV/commit/da56dd574b4729f1d5fe4ebc8207e3a996bc1212) Telas: Senha de Bloqueio (tela de senha, Configurações › Senha de Bloqueio) e menus em árvore em TV ao Vivo, Filmes e Séries; testes BDD e …
- [`150baf3`](https://github.com/CaduCondo/cineHomeTV/commit/150baf3144577cf308353b738c99296746863285) Busca no topo cabe numa linha com Ordenar e Início; passo de teste para marcar um filme como assistido
- [`f2efa05`](https://github.com/CaduCondo/cineHomeTV/commit/f2efa05ae0495748d7de71a7e90ec46130f27c75) Documentação: regras de busca, qualidade e continuar assistindo; pedido do Cadu de 14/dez; passo a passo
- [`e7b539c`](https://github.com/CaduCondo/cineHomeTV/commit/e7b539cc0bd5f882de993b3c3088a5ce274021d8) Testes BDD: busca no topo, teclado flutuante, qualidade escolhida, filme em duas versões, canal no grupo de origem e continuar assistindo; …
- [`9e756a7`](https://github.com/CaduCondo/cineHomeTV/commit/9e756a792d747effdb834c31ff6019701244daee) Telas: busca no topo com teclado flutuante, Configurações › Qualidade da imagem e Teclado na tela, canal volta no grupo de origem, barrinha…
- [`d1271e8`](https://github.com/CaduCondo/cineHomeTV/commit/d1271e8f12cc29b16ed91afb05cfad1f5d27265a) Regras puras: teclado só na TV, qualidade da imagem, voltar para onde estava e progresso assistido (testes antes)
- [`0d5bdb2`](https://github.com/CaduCondo/cineHomeTV/commit/0d5bdb2b5c650fea62b1e3bc052c759385486ce8) Regras puras dos menus em árvore: TV ao Vivo (Todos, 24 Horas, Streaming, Outros Países, Adultos) e Filmes/Séries (Gênero fixo, Outros, Adu…
- [`eb21658`](https://github.com/CaduCondo/cineHomeTV/commit/eb2165860a8329749e7eb9c496fbfa7b9f49ddb6) Regras puras da Senha de Bloqueio: senha 0000 padrão, hash, categorias bloqueadas e limite de tentativas (testes antes)
- [`80c7ea0`](https://github.com/CaduCondo/cineHomeTV/commit/80c7ea0d3d0f04e8fefa31c4c0f37ecbd4949af5) Documentação: regras das categorias limpas, pedido do Cadu e passo a passo do admin
- [`fb86e08`](https://github.com/CaduCondo/cineHomeTV/commit/fb86e080617a69e54700de0f4f382bf0424f8ce5) Testes BDD: categorias limpas, Canais Adulto e ajuste do administrador; provedor falso com sujeira de lista real
- [`4f062bd`](https://github.com/CaduCondo/cineHomeTV/commit/4f062bdba59906853619439d9245579c217082a4) Telas usam as categorias limpas: subcategorias na TV ao Vivo, Adulto fora de Todos/Home/busca e tela Categorias da lista (admin)
- [`cd33ae7`](https://github.com/CaduCondo/cineHomeTV/commit/cd33ae7d10cf18c6151846907cf9e0a9f1f11949) Regras puras: limpar categorias da lista e juntar adulto em Canais Adulto (testes antes)
- [`ccecd30`](https://github.com/CaduCondo/cineHomeTV/commit/ccecd30f07755bbaf5e8bcd43b3bd5d616a2a044) TV ao Vivo: lista no desenho do Cadu (linhas planas, programação em texto, relógio e data) e OK/↓ no canal mostram informações + opções com…
- [`a53e0a0`](https://github.com/CaduCondo/cineHomeTV/commit/a53e0a00759b8439c45390ce5141c818245ca84c) Player: avisa em português quando a lista do provedor venceu (canal que vira o vídeo "Your service has expired" e filme recusado), com botã…
- [`9fcd31c`](https://github.com/CaduCondo/cineHomeTV/commit/9fcd31c5ad0846365b3e48bfd3e457f2564f205e) Player avisa em português quando a lista do provedor venceu; linha do canal com progresso do programa
- [`08c7f0b`](https://github.com/CaduCondo/cineHomeTV/commit/08c7f0bb6a41df48551c0a55c954c7f6564c0b8f) Atualizar lista do provedor: colar a mensagem de acesso, testar conexão e aviso de vencimento. Refs #112
- [`cedaf61`](https://github.com/CaduCondo/cineHomeTV/commit/cedaf61241aa1047d1599f6858cf0a103f6a3328) Minha lista (Add lista/Tirar lista) e novas categorias com filtros em Filmes e Séries
- [`df00b43`](https://github.com/CaduCondo/cineHomeTV/commit/df00b43b47fcf5473faf6cfb1c09f3e5d86de777) Seta Voltar no topo esquerdo de todas as telas, com a mesma regra para a tecla Voltar do controle
- [`cf45fb9`](https://github.com/CaduCondo/cineHomeTV/commit/cf45fb9f722ca708b8a32e428235fb1972a6e049) Teste: esperar a tela do título abrir antes do Esc no cenário de voltar para a lista
- [`11824fd`](https://github.com/CaduCondo/cineHomeTV/commit/11824fdd04d080deac052ff5534d22f70b2698d8) Cartão do próximo episódio nos créditos: cena do próximo episódio no canto direito e botão Próximo episódio que começa na hora. Refs #104
- [`31fee6d`](https://github.com/CaduCondo/cineHomeTV/commit/31fee6dafae1c63f4083a3647307386ed77392f6) Detalhe: dicas da mesma categoria no fim da série e abaixo do elenco no filme
- [`a78f862`](https://github.com/CaduCondo/cineHomeTV/commit/a78f86228012141905969d498a2f1c01faa6a876) Tela da série: temporadas em abas, episódios com código TXXEXX e nota, elenco acima
- [`1a80a14`](https://github.com/CaduCondo/cineHomeTV/commit/1a80a14505a472b6ffc25dd26c29e8177fccf54b) Prévia da cena na barra de tempo: janelinha com o quadro do vídeo ao avançar/voltar (controle, toque e mouse); com o controle os apertos se…
- [`79d9e8c`](https://github.com/CaduCondo/cineHomeTV/commit/79d9e8cc68cfd000deb59ec944c032c7a958f873) Documentação: regras do player de filmes e séries (#104) e pedido do Cadu de 12/dez. Refs #104
- [`7275d17`](https://github.com/CaduCondo/cineHomeTV/commit/7275d170a752ed3544ec8322e144051bb1c0a50a) Testes BDD do player novo (21_player_novo) e ajuste dos antigos: S01E02, Voltar e Recarregar no Reportar. Refs #104
- [`fa5016e`](https://github.com/CaduCondo/cineHomeTV/commit/fa5016e468330e08c52e1f6dbe9e8442ea569381) Player de filmes e séries novo: topo com Reportar, Reiniciar e Configurações; rodapé com tempo, barra, Episódios, Proporção, Velocidade e P…
- [`655b75b`](https://github.com/CaduCondo/cineHomeTV/commit/655b75b6b059dd77e0adc9966b60e2c6f4f9b3ef) Regras do player de filmes e séries: código S02E01, tempo, proporção, velocidade, nomes das faixas, estilo da legenda e report (TDD). Refs …
