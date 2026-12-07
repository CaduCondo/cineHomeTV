"""Leitura do resultado dos testes Robot (output.xml) em objetos simples, sem depender do Robot no resto do código."""
import os
import re
from dataclasses import dataclass, field


@dataclass
class Passo:
    """Um passo BDD do cenário (Dado/Quando/Então/E), com o status e, se falhou, o motivo.
    `indice` é a posição no cenário (1, 2, 3...): é o NN do arquivo de evidência passo-NN.jpg.
    `validacao` diz se o passo é uma conferência (Então, e os E/Mas que vêm depois dele): só esses têm evidência.
    `evidencias` são os caminhos das fotos do passo (o relatório preenche depois de achar os arquivos)."""
    nome: str
    status: str
    mensagem: str = ''
    indice: int = 0
    validacao: bool = False
    evidencias: list = field(default_factory=list)


def eh_validacao(nome, anterior_era_validacao):
    """Mesma regra de tests/robot/libs/evidencias.py: "Então" é validação; "E"/"Mas" herdam do passo anterior."""
    if nome.startswith(('Então ', 'Entao ')):
        return True
    if nome.startswith(('E ', 'Mas ')):
        return anterior_era_validacao
    return False


def montar_passos(itens):
    """[(nome, status, mensagem), ...] na ordem do cenário -> [Passo] com índice e validação."""
    passos, validando = [], False
    for i, (nome, status, msg) in enumerate(itens, 1):
        validando = eh_validacao(nome, validando)
        passos.append(Passo(nome, status, msg, i, validando))
    return passos


@dataclass
class Cenario:
    """Um cenário de teste com tudo o que o relatório e a issue precisam."""
    nome: str
    funcionalidade: str
    arquivo: str
    etapa: str
    status: str
    duracao: float
    tags: list = field(default_factory=list)
    mensagem: str = ''
    documentacao: str = ''
    doc_funcionalidade: str = ''
    passos: list = field(default_factory=list)

    @property
    def chave(self):
        """Identidade estável do cenário entre rodadas (para comparar tempos): arquivo + nome."""
        return f'{os.path.basename(self.arquivo)} :: {self.nome}'

    @property
    def nome_curto(self):
        """Nome sem o prefixo "Cenário:" que o Robot em português coloca."""
        return re.sub(r'^Cen[aá]rio:\s*', '', self.nome)

    @property
    def slug(self):
        """Mesmo nome de arquivo que tests/robot/libs/AppLib.py usa para o print e o vídeo do cenário."""
        return ''.join(ch if ch.isalnum() else '_' for ch in self.nome)[:80]

    @property
    def passou(self):
        return self.status == 'PASS'

    @property
    def falhou(self):
        return self.status == 'FAIL'

    def valores_da_massa(self):
        """Valores entre aspas usados nos passos (usuário, senha, perfil, canal...): é a massa do cenário."""
        vistos = []
        for p in self.passos:
            for v in re.findall(r'"([^"]*)"', p.nome):
                if v not in vistos:
                    vistos.append(v)
        return vistos


@dataclass
class Etapa:
    """Uma rodada do Robot (smoke ou regressão): os cenários e o tempo que levou."""
    nome: str
    duracao: float
    cenarios: list


class LeitorRobot:
    """Transforma o output.xml do Robot em Etapa/Cenario/Passo. Isola a API do Robot num lugar só."""

    def ler(self, caminho_xml, etapa):
        from robot.api import ExecutionResult  # import aqui: o resto do pacote funciona sem o Robot instalado
        resultado = ExecutionResult(caminho_xml)
        cenarios = []
        self._coletar(resultado.suite, etapa, cenarios)
        return Etapa(etapa, resultado.suite.elapsed_time.total_seconds(), cenarios)

    def _coletar(self, suite, etapa, saida):
        for t in suite.tests:
            if t.status == 'SKIP':
                continue  # pulado de propósito (ex.: só vale em produção): fica fora da conta de passou/falhou
            passos = montar_passos([(k.name, k.status, getattr(k, 'message', '') or '')
                                    for k in t.body if hasattr(k, 'name') and k.name])
            saida.append(Cenario(
                nome=t.name, funcionalidade=suite.name, arquivo=str(suite.source or ''), etapa=etapa,
                status=t.status, duracao=t.elapsed_time.total_seconds(), tags=[str(x) for x in t.tags],
                mensagem=t.message or '', documentacao=t.doc or '', doc_funcionalidade=suite.doc or '', passos=passos))
        for filha in suite.suites:
            self._coletar(filha, etapa, saida)


class ResultadoDaRodada:
    """Junta as etapas de uma rodada do CI e responde as perguntas do relatório (passou? quanto tempo?)."""

    def __init__(self, etapas, etapas_sem_robot=None):
        self.etapas = etapas
        # etapas que não são Robot (lógica, regras do banco): nome -> 'success' | 'failure' | 'skipped' | 'cancelled'
        self.etapas_sem_robot = etapas_sem_robot or {}

    @property
    def cenarios(self):
        return [c for e in self.etapas for c in e.cenarios]

    @property
    def falhas(self):
        return [c for c in self.cenarios if c.falhou]

    @property
    def total(self):
        return len(self.cenarios)

    @property
    def aprovados(self):
        return sum(1 for c in self.cenarios if c.passou)

    @property
    def taxa_de_sucesso(self):
        return (self.aprovados / self.total * 100) if self.total else 0.0

    @property
    def duracao_dos_testes(self):
        return sum(e.duracao for e in self.etapas)

    @property
    def passou(self):
        """Passou só se nenhum cenário falhou e nenhuma etapa obrigatória falhou ou foi cancelada."""
        ruins = {'failure', 'cancelled'}
        return not self.falhas and not any(v in ruins for v in self.etapas_sem_robot.values()) and self.total > 0
