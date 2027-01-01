"""Testes do relatório do CI (tools/relatorio), em BDD: cada teste diz Dado/Quando/Então no nome e no corpo.
Rodar: python -m unittest discover -s tests/relatorio -t .
"""
import json
import os
import tempfile
import unittest

from tools.relatorio import formato
from tools.relatorio.publicacao import PublicadorNaIssue, RepositorioDoHistorico
from tools.relatorio.dados import DadosDoRelatorio, titulo
from tools.relatorio.pagina import PaginaDoRelatorio
from tools.relatorio.relatorio_md import ComentarioDoRelatorio, RelatorioCompleto
from tools.relatorio.historico import Comparacao, Historico, RegistroDaRodada, compactar_desempenho
from tools.relatorio.issues import AbridorDeIssues, Contexto, GeradorDeIssue
from tools.relatorio.resultados import Cenario, Etapa, Passo, ResultadoDaRodada, montar_passos
from tools.relatorio.sanity import argumentos_da_regressao, argumentos_do_robot


def cenario(nome='Cenário: Entrar leva aos perfis', status='PASS', tempo=1.5, tags=('login', 'smoke'), msg=''):
    passos = [Passo('Dado que estou na tela de entrar', 'PASS'),
              Passo('Quando entro com o usuário "5511911111111" e a senha "Teste@222"', 'PASS'),
              Passo('Então estou na página "perfis.html"', status, msg)]
    return Cenario(nome, '05 Login App', '/x/tests/robot/features/05_login_app.robot', 'Smoke/Sanity', status, tempo,
                   list(tags), msg, '', 'Funcionalidade: login', passos)


def registro(rodada, data, tempo_total, tempos, aprovados=None):
    return RegistroDaRodada('DEV', str(rodada), data, 'abc1234def', True, tempo_total, tempo_total, len(tempos),
                            len(tempos) if aprovados is None else aprovados,
                            {k: {'status': 'PASS', 'tempo': v} for k, v in tempos.items()})


class TituloDoRelatorio(unittest.TestCase):
    def test_dado_dev_que_passou_entao_titulo_com_check_e_passou(self):
        self.assertEqual(titulo('DEV', True), '✅ Projeto CineHomeTV - DEV - PASSOU')

    def test_dado_prod_que_falhou_entao_titulo_com_x_e_falhou(self):
        self.assertEqual(titulo('PROD', False), '❌ Projeto CineHomeTV - PROD - FALHOU')


class ResultadoDaRodadaTeste(unittest.TestCase):
    def test_dado_um_cenario_falho_entao_a_rodada_falha(self):
        r = ResultadoDaRodada([Etapa('Smoke/Sanity', 3, [cenario(), cenario(status='FAIL', msg='x')])])
        self.assertFalse(r.passou)
        self.assertEqual((r.total, r.aprovados), (2, 1))
        self.assertEqual(formato.porcentagem(r.taxa_de_sucesso), '50,0%')

    def test_dado_job_de_logica_falhou_entao_a_rodada_falha_mesmo_com_robot_verde(self):
        r = ResultadoDaRodada([Etapa('Smoke/Sanity', 3, [cenario()])], {'Lógica (unit)': 'failure'})
        self.assertFalse(r.passou)

    def test_dado_nenhum_cenario_rodou_entao_nao_conta_como_passou(self):
        self.assertFalse(ResultadoDaRodada([], {'Lógica (unit)': 'success'}).passou)


class HistoricoDeCincoRodadas(unittest.TestCase):
    def test_dado_5_guardadas_quando_guardo_a_6a_entao_a_mais_antiga_e_apagada(self):
        with tempfile.TemporaryDirectory() as pasta:
            h = Historico(pasta, 'DEV')
            for i in range(1, 6):
                h.guardar(registro(i, f'2026-12-0{i}T10:00:00Z', 60, {}))
            apagados = h.guardar(registro(6, '2026-12-06T10:00:00Z', 60, {}))
            self.assertEqual(len(apagados), 1)
            self.assertIn('2026-12-01', apagados[0])
            self.assertEqual([r.rodada for r in h.anteriores()], ['2', '3', '4', '5', '6'])

    def test_dado_dev_e_prod_entao_cada_ambiente_tem_o_seu_historico(self):
        with tempfile.TemporaryDirectory() as pasta:
            Historico(pasta, 'DEV').guardar(registro(1, '2026-12-01T10:00:00Z', 60, {}))
            self.assertEqual(Historico(pasta, 'PROD').anteriores(), [])


class ComparacaoDeTempos(unittest.TestCase):
    def setUp(self):
        self.antes = [registro(1, '2026-12-01T10:00:00Z', 100, {'a': 2.0, 'b': 1.0}),
                      registro(2, '2026-12-02T10:00:00Z', 120, {'a': 4.0, 'b': 3.0})]
        self.agora = registro(3, '2026-12-03T10:00:00Z', 90, {'a': 6.0, 'b': 1.0, 'novo': 3.0})
        self.c = Comparacao(self.agora, self.antes)

    def test_dado_rodadas_guardadas_entao_compara_com_a_rodada_anterior(self):
        self.assertEqual(self.c.tempo_total_anterior(), 120)
        self.assertEqual(self.c.tempo_anterior('a'), 4.0)
        self.assertEqual(self.c.media_total(), 110)
        self.assertEqual(self.c.novos(), ['novo'])

    def test_dado_um_ficou_lento_e_outro_rapido_entao_cada_um_vai_para_sua_lista(self):
        self.assertEqual([v[0] for v in self.c.mais_lentos_que_antes()], ['a'])
        self.assertEqual([v[0] for v in self.c.mais_rapidos_que_antes()], ['b'])

    def test_dado_cenario_que_falhou_antes_e_passou_agora_entao_e_instavel(self):
        self.antes[0].cenarios['b']['status'] = 'FAIL'
        self.assertEqual(Comparacao(self.agora, self.antes).instaveis(), ['b'])


class IssueDeFalha(unittest.TestCase):
    ctx = Contexto('DEV', 'abc1234def', '2026-12-07T01:00:00Z', 'https://run', 'https://ev/dev/1', 'CaduCondo/cineHomeTV')

    def test_dado_cenario_smoke_falhou_entao_issue_tem_passos_massa_esperado_e_evidencia(self):
        c = cenario(status='FAIL', msg='Timeout esperando perfis.html')
        g = GeradorDeIssue(self.ctx)
        corpo = g.corpo(c)
        self.assertEqual(g.titulo(c), '❌ [DEV] Falhou: Entrar leva aos perfis')
        self.assertIn('❌ Então estou na página "perfis.html"', corpo)
        self.assertIn('`5511911111111`', corpo)  # massa: o usuário usado
        self.assertIn('provedor de lista **falso**'.lower(), corpo.lower())  # massa do ambiente
        self.assertIn('Timeout esperando perfis.html', corpo)
        self.assertIn('FALHOU-Cen', corpo)  # print e vídeo
        self.assertIn('prioridade:p1', g.etiquetas(c))
        self.assertIn('area:login', g.etiquetas(c))

    def test_dado_falha_em_producao_entao_prioridade_p0(self):
        ctx = Contexto('PROD', 'abc', '2026-12-07T01:00:00Z', 'u', 'e', 'r')
        self.assertIn('prioridade:p0', GeradorDeIssue(ctx).etiquetas(cenario(status='FAIL', tags=['producao'])))

    def test_dado_issue_aberta_para_o_mesmo_cenario_entao_so_comenta_e_nao_duplica(self):
        class GitHubFalso:
            def __init__(self):
                self.criadas, self.comentarios = [], []

            def garantir_etiqueta(self, *a):
                pass

            def issues_abertas(self, etiqueta):
                return [{'title': '❌ [DEV] Falhou: Entrar leva aos perfis', 'number': 9, 'html_url': 'u9'}]

            def comentar(self, n, corpo):
                self.comentarios.append(n)

            def criar_issue(self, titulo, corpo, etiquetas):
                self.criadas.append(titulo)
                return {'number': 10, 'html_url': 'u10'}

        gh = GitHubFalso()
        saida = AbridorDeIssues(gh, GeradorDeIssue(self.ctx)).abrir(
            [cenario(status='FAIL'), cenario('Cenário: Outro', status='FAIL')])
        self.assertEqual(gh.comentarios, [9])
        self.assertEqual(gh.criadas, ['❌ [DEV] Falhou: Outro'])
        self.assertEqual([(n, nova) for _, n, _, nova in saida], [(9, False), (10, True)])


def dados_de_exemplo(falhar=True):
    smoke = cenario('Cenário: Entrar leva aos perfis', tempo=2.0)
    sanity = cenario('Cenário: O filme toca', tags=['player', 'sanity'], status='FAIL' if falhar else 'PASS', msg='quebrou | feio', tempo=9.0)
    etapas = {'Smoke/Sanity': 'failure' if falhar else 'success', 'Regressão': 'skipped' if falhar else 'success'}
    r = ResultadoDaRodada([Etapa('Smoke/Sanity', 11, [smoke, sanity])], etapas)
    reg = registro(3, '2026-12-07T01:00:00Z', 200, {smoke.chave: 2.0, sanity.chave: 9.0}, aprovados=1)
    reg.numero, reg.branch = '245', 'develop'
    reg.etapas = {'Regressão (BDD)': 400.0, 'Smoke + Sanity': 60.0}
    antes = registro(2, '2026-12-06T10:00:00Z', 100, {smoke.chave: 2.0, sanity.chave: 6.0})
    antes.etapas = {'Regressão (BDD)': 300.0, 'Smoke + Sanity': 59.0}
    links = {'repo': 'https://github.com/x/y', 'rodada': 'https://run', 'issues_ci': 'https://issues', 'kanban': 'https://kanban'}
    issues = [(sanity, 42, 'https://issue/42', True)] if falhar else []
    return DadosDoRelatorio('DEV', r, reg, Comparacao(reg, [antes]), [antes, reg], issues,
                            [{'sha': 'abcdef1234', 'assunto': 'Corrige o player'}], links)


class RelatorioNoLayoutDoModelo(unittest.TestCase):
    def test_dado_falha_no_sanity_entao_rodadas_separam_smoke_sanity_e_completo_nao_rodou(self):
        rodadas = dados_de_exemplo().rodadas()
        self.assertEqual([x.nome for x in rodadas], ['1ª rodada - Smoke', '2ª rodada - Sanity (telas mexidas)',
                                                     '3ª rodada - Sistema completo', 'Produção (pós-publicação)'])
        self.assertEqual((rodadas[0].aprovados, rodadas[0].total), (1, 1))
        self.assertEqual((rodadas[1].aprovados, rodadas[1].total), (0, 1))
        self.assertFalse(rodadas[2].rodou)
        self.assertIn('primeiro portão falhou', rodadas[2].motivo)

    def test_dado_tempo_maior_que_antes_entao_mostra_seta_vermelha_com_porcentagem(self):
        d = dados_de_exemplo()
        self.assertEqual(d.texto_da_diferenca((3.0, 6.0)), '▲ +3,0s (+50%)')
        self.assertEqual(d.texto_da_diferenca((-0.2, 6.0)), '= igual')
        self.assertEqual(d.tempo_vs_anterior(), (100, 100.0))
        self.assertEqual(d.ficaram_lentos()[0][0], 'O filme toca')

    def test_a_pagina_tem_todas_as_secoes_do_modelo(self):
        h = PaginaDoRelatorio(dados_de_exemplo()).html()
        for trecho in ('❌ Projeto CineHomeTV - DEV - FALHOU', 'Rodada #245', 'branch <b>develop</b>', 'instáveis',
                       'Tempo do CI vs. rodada anterior', 'Rodadas de teste', '1ª rodada - Smoke', 'Últimas 2 rodadas (DEV)',
                       'Taxa de sucesso', 'Os 10 cenários mais lentos', 'Os que mais ficaram lentos',
                       'Os que mais ficaram rápidos', 'O que está neste pacote (1 commit)', 'Evidências', '#42'):
            self.assertIn(trecho, h)

    def test_o_comentario_do_email_tem_imagem_issues_e_links_clicaveis(self):
        md = ComentarioDoRelatorio(dados_de_exemplo(), 'https://raw/relatorio.png', 'https://completo').markdown()
        for trecho in ('# ❌ Projeto CineHomeTV - DEV - FALHOU', '](https://raw/relatorio.png)', '[#42](https://issue/42)',
                       '(https://completo)', '[Kanban](https://kanban)', '(https://run)', '@CaduCondo'):
            self.assertIn(trecho, md)
        self.assertNotIn('@CaduCondo', ComentarioDoRelatorio(dados_de_exemplo()).markdown(mencionar=False))

    def test_o_relatorio_completo_lista_todos_os_cenarios_com_evidencia(self):
        c = RelatorioCompleto(dados_de_exemplo(), 'https://ev')
        md = c.markdown()
        self.assertIn('Entrar leva aos perfis', md)
        self.assertIn('https://ev/FALHOU-Cen', md)
        self.assertIn('quebrou / feio', md)  # a barra "|" quebraria a tabela
        self.assertIn('Corrige o player', md)
        self.assertIn('9,00;6,00', c.csv_de_tempos())


class TesteDePerformanceDasEtapas(unittest.TestCase):
    """Pedido do Cadu (22/dez/2026): comparar o tempo de cada etapa com as rodadas anteriores (mais rápido/lento)."""

    def test_dado_etapa_33_por_cento_mais_lenta_que_a_media_entao_alerta_de_performance(self):
        d = dados_de_exemplo()
        self.assertEqual([e[0] for e in d.etapas_lentas()], ['Regressão (BDD)'])  # +100s (+33%); Smoke +1s é ruído
        self.assertEqual(d.etapas_vs_media()[0][2], (100.0, 300.0))

    def test_dado_etapas_entao_pagina_e_relatorio_completo_mostram_agora_x_media(self):
        d = dados_de_exemplo()
        h = PaginaDoRelatorio(d).html()
        for trecho in ('Tempo de cada etapa do CI', 'vs. média', 'Regressão (BDD)', 'Performance: 1 etapa(s)'):
            self.assertIn(trecho, h)
        self.assertNotIn('{_e(', h)  # cabeçalho da tabela montado de verdade (já saiu literal uma vez)
        self.assertIn('<td>Etapa</td>', h)
        self.assertIn('Tempo de cada etapa (hoje × média', RelatorioCompleto(d).markdown())

    def test_dado_rodada_antiga_sem_etapas_entao_o_relatorio_sai_sem_a_tabela(self):
        d = dados_de_exemplo()
        d.registro.etapas = {}
        self.assertNotIn('Tempo de cada etapa', PaginaDoRelatorio(d).html())

    def test_dado_historico_antigo_sem_etapas_entao_ainda_carrega(self):
        with tempfile.TemporaryDirectory() as pasta:
            r = registro(1, '2026-12-01T10:00:00Z', 60, {})
            del r.__dict__['etapas']  # simula o JSON gravado antes desta mudança
            h = Historico(pasta, 'DEV')
            h.guardar(r)
            self.assertEqual(h.anteriores()[0].etapas, {})


class EvidenciaNoPassoDeValidacao(unittest.TestCase):
    """Lição do Cadu (07/dez/2026): a evidência é a do passo que prova o título, não a de uma tela qualquer."""

    def test_dado_entao_seguido_de_e_entao_os_dois_sao_validacao_e_o_e_do_quando_nao(self):
        passos = montar_passos([('Dado que abri o app', 'PASS', ''), ('Quando entro', 'PASS', ''),
                                ('E toco em Próximo', 'PASS', ''), ('Então vejo o texto "Oi"', 'PASS', ''),
                                ('E não vejo o texto "Erro"', 'PASS', '')])
        self.assertEqual([p.validacao for p in passos], [False, False, False, True, True])
        self.assertEqual([p.indice for p in passos], [1, 2, 3, 4, 5])

    def test_dado_a_regra_do_robot_entao_e_a_mesma_do_relatorio(self):
        import importlib.util
        spec = importlib.util.spec_from_file_location('ev', os.path.join('tests', 'robot', 'libs', 'evidencias.py'))
        ev = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ev)
        from tools.relatorio.resultados import eh_validacao
        for nome in ('Então x', 'E x', 'Mas x', 'Dado x', 'Quando x'):
            for antes in (True, False):
                self.assertEqual(ev.eh_validacao(nome, antes), eh_validacao(nome, antes), nome)
        self.assertEqual(ev.slug('Cenário: A b'), Cenario('Cenário: A b', '', '', '', 'PASS', 0).slug)

    def test_o_relatorio_completo_e_lista_de_titulos_que_abre_o_bdd_e_a_foto_do_passo(self):
        d = dados_de_exemplo()
        ok = [c for c in d.resultado.cenarios if c.passou][0]
        ok.passos = montar_passos([(p.nome, p.status, p.mensagem) for p in ok.passos])
        ok.passos[-1].evidencias = ['https://raw/ev/passo-03.jpg']
        md = RelatorioCompleto(d, 'https://ev').markdown()
        self.assertIn('<details><summary>✅ Entrar leva aos perfis', md)
        self.assertIn('<details><summary>📷 <b>Então estou na página &quot;perfis.html&quot;</b></summary>'
                      '<br><img src="https://raw/ev/passo-03.jpg"', md)
        self.assertIn('<details open><summary>❌', md)  # quem falhou já vem aberto
        self.assertIn('📷 print da falha', md)
        self.assertNotIn('| Evidência |', md)  # a tabela comprida saiu


class GitHubFalsoDeRelatorios:
    def __init__(self, issues=(), comentarios=()):
        self.issues, self.coments = list(issues), list(comentarios)
        self.criadas, self.editadas, self.comentados, self.apagados = [], [], [], []

    def garantir_etiqueta(self, *a):
        pass

    def issues_com_etiqueta(self, etiqueta):
        return self.issues

    def criar_issue(self, titulo, corpo, etiquetas):
        self.criadas.append((titulo, corpo, etiquetas))
        return {'number': 7, 'html_url': 'u7'}

    def editar_issue(self, n, **campos):
        self.editadas.append((n, campos))

    def comentar(self, n, corpo):
        self.comentados.append(n)
        novo = {'id': 'novo', 'created_at': '2026-12-31T00:00:00Z', 'html_url': 'c-novo'}
        self.coments.append(novo)
        return novo

    def comentarios(self, n):
        return list(self.coments)

    def apagar_comentario(self, i):
        self.apagados.append(i)


class UmRelatorioPorRodada(unittest.TestCase):
    def test_dado_primeira_rodada_entao_cria_a_issue_do_ambiente_com_o_relatorio_um_email_so(self):
        gh = GitHubFalsoDeRelatorios()
        url, _ = PublicadorNaIssue(gh).publicar('DEV', '✅ Projeto CineHomeTV - DEV - PASSOU', 'relatório')
        self.assertEqual(len(gh.criadas), 1)
        self.assertEqual(gh.comentados, [])  # criar a issue já é o e-mail: sem comentário extra
        titulo, corpo, etiquetas = gh.criadas[0]
        self.assertIn('<!-- relatorio-ci:DEV -->', corpo)
        self.assertEqual(etiquetas, ['relatorio-ci'])

    def test_dado_5_relatorios_quando_publico_o_6o_entao_titulo_muda_um_comentario_e_apaga_o_mais_antigo(self):
        dev = {'number': 3, 'body': PublicadorNaIssue.apresentacao('DEV')}
        prod = {'number': 4, 'body': PublicadorNaIssue.apresentacao('PROD')}
        antigos = [{'id': f'c{n}', 'created_at': f'2026-12-0{n}T00:00:00Z'} for n in range(1, 6)]
        gh = GitHubFalsoDeRelatorios([prod, dev], antigos)
        PublicadorNaIssue(gh).publicar('DEV', '❌ Projeto CineHomeTV - DEV - FALHOU', 'relatório')
        self.assertEqual(gh.editadas[0][0], 3)  # a issue do DEV, não a do PROD
        self.assertEqual(gh.editadas[0][1]['title'], '❌ Projeto CineHomeTV - DEV - FALHOU')  # assunto do e-mail
        self.assertEqual(gh.comentados, [3])  # um relatório = um comentário = um e-mail
        self.assertEqual(gh.apagados, ['c1'])


class GravarHistorico(unittest.TestCase):
    def test_dado_push_recusado_uma_vez_entao_guarda_um_commit_so_e_tenta_de_novo(self):
        chamadas = []

        class Ret:
            def __init__(self, c):
                self.returncode, self.stdout = c, 'abc\n'

        respostas = {'diff': 1, 'push': iter([1, 0])}

        def executar(cmd, **kw):
            chamadas.append(cmd[3])
            r = respostas.get(cmd[3], 0)
            return Ret(next(r) if hasattr(r, '__next__') else r)

        ok = RepositorioDoHistorico('h', executar=executar, esperar=lambda s: None).gravar('msg')
        self.assertTrue(ok)
        self.assertEqual(chamadas, ['add', 'diff', 'commit', 'rev-parse', 'commit-tree', 'reset', 'push', 'push'])

    def test_dado_imagem_de_rodada_apagada_entao_some_junto(self):
        with tempfile.TemporaryDirectory() as pasta:
            h = Historico(pasta, 'DEV')
            for i in range(1, 7):
                os.makedirs(h.pasta_da_rodada(i))
                h.guardar(registro(i, f'2026-12-0{i}T10:00:00Z', 60, {}))
            self.assertEqual(sorted(os.listdir(h.pasta_rodadas)), ['2', '3', '4', '5', '6'])


class DesempenhoNoRelatorio(unittest.TestCase):
    """Pedido do CaDu (01/jan/2027): desempenho no relatório e no painel; piora nunca passa em branco."""

    MEDIDAS = {'data': '2027-01-01T10:00:00Z', 'status': 'atencao', 'resumo': '1 pedindo atenção.', 'telas': [], 'carga': [],
               'itens': [{'id': 'carga-25', 'nome': '25 usuários ao mesmo tempo', 'unidade': 'ms', 'valor': 2100, 'limite': 2500,
                          'antes': 1200, 'status': 'atencao', 'motivo': 'Ficou 75% pior.', 'lixo': 'não guarda'}]}

    def dados_com(self, desempenho):
        d = dados_de_exemplo()
        d.registro.desempenho = compactar_desempenho(desempenho)
        return d

    def test_dado_desempenho_em_atencao_entao_o_email_avisa_e_a_tabela_mostra_o_antes(self):
        d = self.dados_com(self.MEDIDAS)
        self.assertIn('Desempenho: Atenção', ComentarioDoRelatorio(d).markdown())
        md = RelatorioCompleto(d).markdown()
        self.assertIn('## Desempenho: Atenção', md)
        self.assertIn('25 usuários ao mesmo tempo', md)
        self.assertIn('1200 ms', md)

    def test_dado_desempenho_bom_entao_o_email_nao_e_poluido(self):
        self.assertNotIn('Desempenho:', ComentarioDoRelatorio(self.dados_com(dict(self.MEDIDAS, status='bom'))).markdown())

    def test_dado_rodada_sem_medida_entao_aparece_como_nao_medido_e_nunca_como_bom(self):
        md = RelatorioCompleto(dados_de_exemplo()).markdown()
        self.assertIn('Não medido nesta rodada', md)
        self.assertNotIn('Desempenho: Bom', md)

    def test_dado_prod_entao_diz_que_carga_nunca_roda_na_producao(self):
        d = dados_de_exemplo()
        d.ambiente = 'PROD'
        self.assertIn('nunca roda na produção', RelatorioCompleto(d).markdown())

    def test_o_registro_guarda_so_o_essencial(self):
        self.assertNotIn('lixo', compactar_desempenho(self.MEDIDAS)['itens'][0])
        self.assertEqual(compactar_desempenho(None), {})

    def test_o_indice_junta_dev_e_prod_com_o_desempenho_para_o_painel(self):
        with tempfile.TemporaryDirectory() as pasta:
            r = registro(1, '2027-01-01T10:00:00Z', 100, {'a': 1})
            r.desempenho = compactar_desempenho(self.MEDIDAS)
            Historico(pasta, 'DEV').guardar(r)
            Historico.escrever_indice(pasta)
            with open(os.path.join(pasta, 'indice.json'), encoding='utf-8') as f:
                indice = json.load(f)
            self.assertEqual(indice['ambientes']['PROD'], [])
            self.assertEqual(indice['ambientes']['DEV'][0]['desempenho']['status'], 'atencao')

    def test_historico_antigo_sem_desempenho_ainda_carrega(self):
        with tempfile.TemporaryDirectory() as pasta:
            h = Historico(pasta, 'DEV')
            h.guardar(registro(1, '2027-01-01T10:00:00Z', 100, {'a': 1}))
            velho = os.path.join(pasta, 'DEV', os.listdir(os.path.join(pasta, 'DEV'))[0])
            with open(velho, encoding='utf-8') as f:
                dado = json.load(f)
            dado.pop('desempenho')
            with open(velho, 'w', encoding='utf-8') as f:
                json.dump(dado, f)
            self.assertEqual(h.anteriores()[0].desempenho, {})


class EscolhaDoSanity(unittest.TestCase):
    def test_dado_pr_so_no_player_entao_roda_smoke_e_sanity_do_player(self):
        self.assertEqual(argumentos_do_robot(['app/player.html', 'docs/TESTES.md']),
                         ['--include', 'smoke', '--include', 'sanityANDplayer'])

    def test_dado_pr_na_base_comum_entao_roda_todo_o_sanity(self):
        self.assertEqual(argumentos_do_robot(['app/js/bundle.js']), ['--include', 'smoke', '--include', 'sanity'])

    def test_dado_o_portao_rodou_o_sanity_do_player_entao_a_regressao_nao_repete(self):
        self.assertEqual(argumentos_da_regressao(['app/player.html']),
                         ['--exclude', 'smoke', '--exclude', 'sanityANDplayer'])

    def test_dado_pr_so_de_documentacao_entao_roda_so_o_smoke(self):
        self.assertEqual(argumentos_do_robot(['docs/ROADMAP.md']), ['--include', 'smoke'])

    def test_dado_pr_mexeu_num_teste_entao_roda_o_sanity_da_area_do_teste(self):
        raiz = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
        args = argumentos_do_robot(['tests/robot/features/14_tv_ao_vivo.robot'], raiz)
        self.assertIn('sanityANDtvaovivo', args)


class ComandoDoSanitySemGraficos(unittest.TestCase):
    def test_dado_job_sem_matplotlib_quando_escolho_o_sanity_entao_funciona(self):
        """Regressão do PR #78: o import do matplotlib quebrava o `sanity` e o portão rodava todos os testes."""
        import subprocess
        import sys
        raiz = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
        codigo = ("import sys; sys.modules['matplotlib'] = None; "
                  "from tools.relatorio.__main__ import main; main(['sanity', 'app/player.html'])")
        saida = subprocess.run([sys.executable, '-c', codigo], cwd=raiz, capture_output=True, text=True)
        self.assertEqual(saida.returncode, 0, saida.stderr)
        self.assertEqual(saida.stdout.strip(), '--include smoke --include sanityANDplayer')


class FormatoBrasileiro(unittest.TestCase):
    def test_tempos_e_datas_em_portugues(self):
        self.assertEqual(formato.tempo(4.25), '4,2s')
        self.assertEqual(formato.tempo(90), '1min 30s')
        self.assertEqual(formato.diferenca(-3.0), '-3,0s')
        self.assertEqual(formato.diferenca(-0.01), '0,0s')
        self.assertEqual(formato.data_hora('2026-12-07T01:30:00Z'), '06/12/2026 22:30')


if __name__ == '__main__':
    unittest.main()
