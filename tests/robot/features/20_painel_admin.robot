Language: pt-BR

*** Settings ***
Documentation     Funcionalidade: painel do administrador em endereço próprio (/admin/): usuários, bloquear/liberar e relatórios (issue #95).
Resource          ../resources/passos.resource
Suite Setup       Preparar Ambiente
Suite Teardown    Desligar Ambiente
Test Setup        Abrir Aparelho Novo
Test Teardown     Fechar Aparelho
Force Tags        admin

*** Test Cases ***
Cenário: O administrador abre o painel pelo endereço próprio e vê os usuários
    [Tags]    sanity
    Dado que estou no painel do administrador
    Então o usuário "5511911111111" aparece como "Ativo"
    E o usuário "5511933333333" aparece como "Vencido"
    E o usuário "5511982069969" aparece como "Administrador"
    E o usuário "5511982069969" não tem o botão "Bloquear"

Cenário: Cliente não entra no painel
    Dado que entrei como cliente
    Quando abro a página "/admin.html"
    Então sou mandado embora da página "admin.html" sem ver dados de usuários

Cenário: Bloquear um cliente pede confirmação e ele não entra mais
    Dado que estou no painel do administrador
    Quando toco em "Bloquear" no usuário "5511911111111"
    E toco em "Confirmar bloqueio" no usuário "5511911111111"
    Então o usuário "5511911111111" aparece como "Bloqueado"
    E vejo o texto "Usuário 5511911111111 bloqueado."
    Quando abro a página "/perfil.html"
    E toco exatamente em "Sair da conta"
    E entro com o usuário "5511911111111" e a senha "Teste@222"
    Então vejo o texto "Usuário ou senha incorretos."

Cenário: Liberar um cliente bloqueado
    Dado que estou no painel do administrador
    Quando toco em "Bloquear" no usuário "5511911111111"
    E toco em "Confirmar bloqueio" no usuário "5511911111111"
    E toco em "Liberar" no usuário "5511911111111"
    Então o usuário "5511911111111" aparece como "Ativo"
    E vejo o texto "Usuário 5511911111111 liberado."

Cenário: Relatórios mostram os totais dos usuários
    Dado que estou no painel do administrador
    Quando escolho "Relatórios"
    Então o indicador "total" mostra 5
    E o indicador "ativos" mostra 3
    E o indicador "vencidos" mostra 1
    E o indicador "bloqueados" mostra 0

Cenário: Buscar e filtrar usuários
    Dado que estou no painel do administrador
    Quando escolho "Vencidos"
    Então o usuário "5511933333333" aparece como "Vencido"
    E não vejo o texto "5511911111111"

Cenário: A lista guardada pelo administrador volta nos aparelhos dele, mas o cliente NÃO a recebe
    [Tags]    sanity    lista
    Dado que o administrador publicou a lista de teste para todos
    E vejo o texto "299 filmes"
    Quando abro outro aparelho sem lista
    E entro com o usuário "5511911111111" e a senha "Teste@222"
    Então estou na página "perfis.html"
    E a lista deste aparelho não tem filmes do administrador

Cenário: Sem lista publicada o cliente entra na demonstração
    Dado que entrei como cliente
    Então estou na página "perfis.html"
    E vejo o texto "Novo perfil"

Cenário: O administrador escolhe as Indicações da Semana e elas aparecem na TV ao Vivo (#126)
    Dado que entrei com a lista de teste e o perfil "Admin"
    Quando abro a página "/admin.html"
    E escolho "Indicações da Semana"
    E escrevo as indicações "Canal 1 HD"
    E toco em "Salvar indicações"
    Então vejo o texto "Indicações salvas: 1 canal(is)."
    Quando abro a TV ao Vivo
    E escolho a categoria de canais "Indicações da Semana"
    Então a coluna de canais mostra só "Canal 1 HD"

Cenário: O administrador confere a programação dos canais da lista (issue #305)
    Dado que entrei com a lista de teste e o perfil "Admin"
    Quando abro a página "/admin.html"
    E escolho "Minha lista"
    E toco em "Conferir programação"
    Então vejo o texto "canais testados têm programa"
    E vejo o texto "Este aparelho usa o banco: DEV (cinehometv-dev)"

Cenário: Saúde do sistema mostra o CI de DEV e PROD e o desempenho bom sem alertas
    Dado que estou na Saúde do sistema com o histórico do CI "indice-ci-bom.json"
    Então vejo o texto "Tudo certo"
    E o cartão "DEV" do CI mostra "Passou"
    E o cartão "PROD" do CI mostra "não medido em produção"
    E a medida "carga-25" está em "bom"

Cenário: Saúde do sistema destaca a piora de desempenho com alerta e a medida em Atenção
    [Tags]    sanity
    Dado que estou na Saúde do sistema com o histórico do CI "indice-ci-atencao.json"
    Então vejo o alerta de nível "atencao" com o texto "DEV: desempenho em atenção"
    E a medida "carga-25" está em "atencao"
    E vejo o texto "122% pior"
    E não vejo o texto "Tudo certo"

Cenário: Dar baixa num usuário vencido renova o plano do app e entra na receita do mês
    [Tags]    sanity
    Dado que estou em Pagamentos no painel do administrador
    Quando dou baixa ao usuário "5511933333333" de "49,90" no plano "Mensal" pago por "Pix"
    Então vejo o texto "Baixa registrada: 5511933333333"
    E o indicador "receitaMes" mostra R$ 49,90
    Quando escolho "Usuários"
    Então o usuário "5511933333333" aparece como "Ativo"

Cenário: Baixa com valor inválido ou para o administrador é recusada com mensagem clara
    Dado que estou em Pagamentos no painel do administrador
    Quando dou baixa ao usuário "5511933333333" de "abc" no plano "Mensal" pago por "Pix"
    Então vejo o texto "Digite o valor recebido"
    Quando dou baixa ao usuário "5511982069969" de "49,90" no plano "Mensal" pago por "Pix"
    Então vejo o texto "O administrador não tem plano a pagar."
    E o indicador "receitaMes" mostra R$ 0,00

Cenário: Estornar uma baixa tira da receita e devolve o usuário a Vencido
    Dado que estou em Pagamentos no painel do administrador
    Quando dou baixa ao usuário "5511933333333" de "49,90" no plano "Mensal" pago por "Pix"
    E toco em "Estornar" no pagamento do usuário "5511933333333"
    E toco em "Confirmar estorno" no pagamento do usuário "5511933333333"
    Então vejo o texto "estornado"
    E o indicador "receitaMes" mostra R$ 0,00
    Quando escolho "Usuários"
    Então o usuário "5511933333333" aparece como "Vencido"

Cenário: Assinaturas perto de vencer aparecem na lista de cobrança
    Dado que estou em Pagamentos no painel do administrador
    Então o usuário "5511911111111" aparece na lista de vencimentos
    E vejo o texto "Vencidos"

Cenário: O valor da baixa já vem da tabela de preços e continua editável
    Dado que estou em Pagamentos no painel do administrador
    Então o campo de valor da baixa mostra "29,99"
    Quando escolho "Anual"
    E escolho "3 telas"
    Então o campo de valor da baixa mostra "674,99"
    Quando dou baixa ao usuário "5511933333333" de "600,00" no plano "Anual" pago por "Pix"
    Então o indicador "receitaMes" mostra R$ 600,00

Cenário: O pedido do cliente chega ao painel e a baixa já vem preenchida com o preço da tabela
    Dado que entrei como cliente com o perfil "Ana"
    Quando abro a página "/plano.html"
    E escolho "Semestral"
    E escolho "3 Telas"
    E toco em "Pedir este plano"
    E abro a página "/perfil.html"
    E toco exatamente em "Sair da conta"
    E entro com o usuário "5511982069969" e a senha "Teste@123"
    E abro a página "/admin.html"
    E escolho "Pagamentos"
    Então o pedido do usuário "5511911111111" aparece na lista de pedidos
    Quando toco em "Dar baixa" no pedido do usuário "5511911111111"
    Então o campo de valor da baixa mostra "381,99"

