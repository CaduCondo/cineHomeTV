"""Gráficos de KPI do e-mail (PNG). E-mail não roda JavaScript e o Gmail bloqueia SVG, por isso PNG embutido.

Cores: paleta validada de visualização (azul = rodada atual, cinza = anteriores; verde/vermelho só para
passou/falhou, sempre com legenda e número escrito, para não depender só da cor).
"""
import os

import matplotlib
matplotlib.use('Agg')  # sem tela: desenha direto no arquivo
import matplotlib.pyplot as plt  # noqa: E402

from . import formato  # noqa: E402

AZUL, CINZA, VERDE, VERMELHO = '#257de0', '#b8bcc4', '#0aac23', '#dc3c3d'
TEXTO, TEXTO_2, GRADE = '#191919', '#666666', '#e6e6e6'


class Graficos:
    def __init__(self, pasta):
        self.pasta = pasta
        os.makedirs(pasta, exist_ok=True)

    # ---------- base comum ----------
    def _figura(self, altura=2.6):
        fig, ax = plt.subplots(figsize=(6.4, altura), dpi=150)
        fig.patch.set_facecolor('white')
        ax.set_facecolor('white')
        for lado in ('top', 'right', 'left'):
            ax.spines[lado].set_visible(False)
        ax.spines['bottom'].set_color(GRADE)
        ax.tick_params(colors=TEXTO_2, labelsize=8, length=0)
        ax.yaxis.grid(True, color=GRADE, linewidth=0.8)
        ax.set_axisbelow(True)
        return fig, ax

    def _salvar(self, fig, nome):
        caminho = os.path.join(self.pasta, nome)
        fig.tight_layout()
        fig.savefig(caminho, facecolor='white')
        plt.close(fig)
        return caminho

    @staticmethod
    def _rotulo(registro, atual):
        return ('AGORA\n' if atual else '') + formato.data_hora(registro.data)[:-6] + '\n' + formato.data_hora(registro.data)[-5:]

    # ---------- gráficos ----------
    def tempo_total(self, rodadas):
        """Barras: tempo total do CI nas últimas rodadas. A rodada atual em azul, as anteriores em cinza."""
        fig, ax = self._figura()
        n = len(rodadas)
        valores = [r.duracao_total / 60 for r in rodadas]
        cores = [AZUL if i == n - 1 else CINZA for i in range(n)]
        barras = ax.bar(range(n), valores, color=cores, width=0.55)
        for b, r in zip(barras, rodadas):
            ax.annotate(formato.tempo(r.duracao_total), (b.get_x() + b.get_width() / 2, b.get_height()),
                        ha='center', va='bottom', fontsize=8, color=TEXTO, xytext=(0, 2), textcoords='offset points')
        ax.set_xticks(range(n), [self._rotulo(r, i == n - 1) for i, r in enumerate(rodadas)])
        ax.set_ylabel('minutos', color=TEXTO_2, fontsize=8)
        ax.set_title('Tempo total do CI nas últimas rodadas', loc='left', fontsize=10, color=TEXTO)
        return self._salvar(fig, 'tempo_total.png')

    def resultado_das_rodadas(self, rodadas):
        """Barras empilhadas: quantos cenários passaram e falharam em cada rodada."""
        fig, ax = self._figura()
        n = len(rodadas)
        ok = [r.aprovados for r in rodadas]
        ruim = [r.total - r.aprovados for r in rodadas]
        ax.bar(range(n), ok, color=VERDE, width=0.55, label='Passaram', edgecolor='white', linewidth=1)
        ax.bar(range(n), ruim, bottom=ok, color=VERMELHO, width=0.55, label='Falharam', edgecolor='white', linewidth=1)
        for i, r in enumerate(rodadas):
            texto = f'{r.aprovados}/{r.total}'
            ax.annotate(texto, (i, r.total), ha='center', va='bottom', fontsize=8, color=TEXTO, xytext=(0, 2), textcoords='offset points')
        ax.set_xticks(range(n), [self._rotulo(r, i == n - 1) for i, r in enumerate(rodadas)])
        ax.set_title('Cenários que passaram em cada rodada', loc='left', fontsize=10, color=TEXTO)
        ax.legend(frameon=False, fontsize=8, loc='lower left', bbox_to_anchor=(0.6, 1.0), ncols=2)
        return self._salvar(fig, 'resultado_rodadas.png')

    def variacao_por_cenario(self, variacoes, limite=10):
        """Barras deitadas: cenários cujo tempo mais mudou em relação à média anterior.
        Vermelho = ficou mais lento, azul = ficou mais rápido."""
        itens = variacoes[:limite]
        if not itens:
            return None
        itens = list(reversed(itens))  # maior mudança fica em cima
        fig, ax = self._figura(altura=0.42 * len(itens) + 0.9)
        ax.yaxis.grid(False)
        ax.xaxis.grid(True, color=GRADE, linewidth=0.8)
        nomes = [self._encurtar(chave) for chave, *_ in itens]
        difs = [d for *_, d in itens]
        ax.barh(range(len(itens)), difs, color=[VERMELHO if d > 0 else AZUL for d in difs], height=0.55)
        ax.axvline(0, color=TEXTO_2, linewidth=0.8)
        for i, d in enumerate(difs):
            ax.annotate(formato.diferenca(d), (d, i), ha='left' if d >= 0 else 'right', va='center', fontsize=7.5,
                        color=TEXTO, xytext=(3 if d >= 0 else -3, 0), textcoords='offset points')
        ax.set_yticks(range(len(itens)), nomes, fontsize=7.5)
        ax.set_xlabel('segundos em relação à média anterior · vermelho = mais lento, azul = mais rápido', fontsize=7.5, color=TEXTO_2)
        fig.suptitle('Cenários que mais mudaram de tempo', x=0.02, ha='left', fontsize=10, color=TEXTO)
        lim = max(abs(d) for d in difs) * 1.35 or 1
        ax.set_xlim(-lim, lim)
        return self._salvar(fig, 'variacao_cenarios.png')

    @staticmethod
    def _encurtar(chave, tam=44):
        nome = chave.split(' :: ', 1)[-1].replace('Cenário: ', '')
        return nome if len(nome) <= tam else nome[:tam - 1] + '…'
