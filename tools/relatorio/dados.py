"""Tudo o que o relatório mostra, já calculado, num objeto só. A página (imagem do e-mail), o comentário e o
relatório completo só leem daqui: a conta é feita uma vez e as três partes nunca discordam."""
from dataclasses import dataclass, field

from . import formato

PROJETO = 'CineHomeTV'


def titulo(ambiente, passou):
    return f"{'✅' if passou else '❌'} Projeto {PROJETO} - {ambiente} - {'PASSOU' if passou else 'FALHOU'}"


@dataclass
class Rodada:
    """Uma rodada de teste dentro do CI (Smoke, Sanity, Sistema completo, Produção) para as barras do relatório."""
    nome: str
    aprovados: int = 0
    total: int = 0
    duracao: float = 0.0
    rodou: bool = True
    motivo: str = ''  # por que não rodou

    @property
    def passou(self):
        return self.rodou and self.total > 0 and self.aprovados == self.total


@dataclass
class DadosDoRelatorio:
    ambiente: str
    resultado: object      # ResultadoDaRodada
    registro: object       # RegistroDaRodada (a rodada de agora)
    comparacao: object     # Comparacao
    rodadas_guardadas: list  # RegistroDaRodada, da mais antiga para a atual
    issues: list = field(default_factory=list)   # (cenario, numero, url, nova)
    commits: list = field(default_factory=list)  # {'sha', 'assunto'}
    links: dict = field(default_factory=dict)

    # ---------- cabeçalho ----------
    @property
    def passou(self):
        return self.resultado.passou

    @property
    def titulo(self):
        return titulo(self.ambiente, self.passou)

    @property
    def frase(self):
        if self.passou:
            return 'Pacote aprovado: os caminhos principais e as regras do app continuam funcionando.'
        n = len(self.resultado.falhas)
        return f'Pacote reprovado: {n} cenário(s) falharam. Ele não deve seguir até a correção.'

    # ---------- KPIs ----------
    @property
    def instaveis(self):
        return len(self.comparacao.instaveis())

    def tempo_vs_anterior(self):
        """(diferença em segundos, porcentagem) do tempo do CI contra a rodada anterior, ou None."""
        antes = self.comparacao.tempo_total_anterior()
        if not antes:
            return None
        d = self.registro.duracao_total - antes
        return d, d / antes * 100

    # ---------- rodadas ----------
    def rodadas(self):
        """Smoke e Sanity rodam juntos no primeiro portão: separa pelas tags para mostrar cada um."""
        por_etapa = {e.nome: e for e in self.resultado.etapas}
        estados = self.resultado.etapas_sem_robot
        saida = []
        portao = por_etapa.get('Smoke/Sanity')
        if portao or 'Smoke/Sanity' in estados:
            cen = portao.cenarios if portao else []
            smoke = [c for c in cen if 'smoke' in c.tags]
            sanity = [c for c in cen if 'smoke' not in c.tags]
            saida.append(Rodada('1ª rodada - Smoke', sum(c.passou for c in smoke), len(smoke), sum(c.duracao for c in smoke),
                                bool(portao), 'não rodou'))
            saida.append(Rodada('2ª rodada - Sanity (telas mexidas)', sum(c.passou for c in sanity), len(sanity),
                                sum(c.duracao for c in sanity), bool(sanity), 'nenhuma tela mexida neste pacote'))
        if 'Regressão' in estados or 'Regressão' in por_etapa:
            e = por_etapa.get('Regressão')
            if e:
                saida.append(Rodada('3ª rodada - Sistema completo', sum(c.passou for c in e.cenarios), len(e.cenarios), e.duracao))
            else:
                saida.append(Rodada('3ª rodada - Sistema completo', rodou=False,
                                    motivo='não rodou: o primeiro portão falhou e o pacote parou ali'))
        e = por_etapa.get('Produção')
        if e:
            saida.append(Rodada('Produção (pós-publicação)', sum(c.passou for c in e.cenarios), len(e.cenarios), e.duracao))
        else:
            saida.append(Rodada('Produção (pós-publicação)', rodou=False,
                                motivo='só roda depois que a main é publicada na Vercel'))
        return saida

    # ---------- comparações ----------
    def ultimas(self, n=3):
        return self.rodadas_guardadas[-n:]

    def mais_lentos(self, n=10):
        """[(cenario, tempo, diferença para a rodada anterior ou None)] dos mais demorados de hoje."""
        saida = []
        for c in sorted(self.resultado.cenarios, key=lambda c: c.duracao, reverse=True)[:n]:
            antes = self.comparacao.tempo_anterior(c.chave)
            saida.append((c, c.duracao, None if antes is None else (c.duracao - antes, antes)))
        return saida

    def _nome(self, chave):
        por_chave = {c.chave: c for c in self.resultado.cenarios}
        c = por_chave.get(chave)
        return c.nome_curto if c else chave.split(' :: ', 1)[-1]

    def ficaram_lentos(self):
        return [(self._nome(k), agora, (d, antes)) for k, agora, antes, d in self.comparacao.mais_lentos_que_antes()]

    def ficaram_rapidos(self):
        return [(self._nome(k), agora, (d, antes)) for k, agora, antes, d in self.comparacao.mais_rapidos_que_antes()]

    # Teste de performance: etapa que passa deste limite sobre a média das rodadas guardadas é marcada como lenta.
    LIMITE_PCT, LIMITE_SEG = 20, 5

    def etapas_vs_media(self):
        """[(etapa, tempo de hoje, (diferença, média) ou None)] na ordem em que rodaram no CI."""
        saida = []
        for nome, seg in self.registro.etapas.items():
            media = self.comparacao.media_da_etapa(nome)
            saida.append((nome, seg, None if media is None else (seg - media, media)))
        return saida

    def etapas_lentas(self):
        """Etapas que ficaram bem mais lentas que a média (>20% e >5s): alerta de performance."""
        return [e for e in self.etapas_vs_media()
                if e[2] and e[2][0] > self.LIMITE_SEG and e[2][0] / e[2][1] * 100 > self.LIMITE_PCT]

    @staticmethod
    def texto_da_diferenca(dif):
        """'▲ +2,8s (+10%)' (ficou mais lento), '▼ -1,7s (-12%)' ou '= igual'."""
        if dif is None:
            return 'novo'
        d, antes = dif
        if abs(d) < 0.5:
            return '= igual'
        pct = f' ({"+" if d > 0 else ""}{d / antes * 100:.0f}%)' if antes else ''
        return ('▲ ' if d > 0 else '▼ ') + formato.diferenca(d) + pct
