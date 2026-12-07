"""Histórico das últimas rodadas de cada ambiente, para comparar tempos e resultados.

Guarda um JSON por rodada em <pasta>/<AMBIENTE>/. Mantém só as MAX últimas: ao guardar a 6ª, apaga a mais antiga
(pedido do Cadu). No CI a pasta é a branch `historico-ci` do próprio repositório (ver .github/workflows).
"""
import json
import os
import shutil
from dataclasses import dataclass, field


@dataclass
class RegistroDaRodada:
    """O resumo de uma rodada que vale a pena guardar (sem prints nem logs, para ficar pequeno)."""
    ambiente: str
    rodada: str
    data: str
    sha: str
    passou: bool
    duracao_total: float
    duracao_dos_testes: float
    total: int
    aprovados: int
    cenarios: dict = field(default_factory=dict)  # chave do cenário -> {"status": "PASS", "tempo": 1.23}

    @classmethod
    def de_resultado(cls, resultado, ambiente, rodada, data, sha, duracao_total):
        return cls(ambiente=ambiente, rodada=str(rodada), data=data, sha=sha, passou=resultado.passou,
                   duracao_total=round(duracao_total, 2), duracao_dos_testes=round(resultado.duracao_dos_testes, 2),
                   total=resultado.total, aprovados=resultado.aprovados,
                   cenarios={c.chave: {'status': c.status, 'tempo': round(c.duracao, 2)} for c in resultado.cenarios})


class Historico:
    MAX = 5

    def __init__(self, pasta, ambiente):
        self.pasta = os.path.join(pasta, ambiente)
        self.ambiente = ambiente
        # gráficos de cada rodada guardada (o relatório no GitHub aponta para eles); somem junto com a rodada
        self.pasta_graficos = os.path.join(pasta, 'graficos', ambiente)

    def pasta_dos_graficos(self, rodada):
        return os.path.join(self.pasta_graficos, str(rodada))

    def _arquivos(self):
        if not os.path.isdir(self.pasta):
            return []
        # o nome começa pela data (AAAA-MM-DDTHH-MM-SS), então ordem alfabética = ordem de tempo
        return sorted(f for f in os.listdir(self.pasta) if f.endswith('.json'))

    def anteriores(self):
        """Rodadas guardadas, da mais antiga para a mais nova."""
        saida = []
        for nome in self._arquivos():
            with open(os.path.join(self.pasta, nome), encoding='utf-8') as f:
                saida.append(RegistroDaRodada(**json.load(f)))
        return saida

    def ultima(self):
        regs = self.anteriores()
        return regs[-1] if regs else None

    def guardar(self, registro):
        """Grava a rodada e apaga as mais antigas até sobrar MAX. Devolve a lista apagada (para o log)."""
        os.makedirs(self.pasta, exist_ok=True)
        nome = registro.data.replace(':', '-')[:19] + '-' + registro.rodada + '.json'
        with open(os.path.join(self.pasta, nome), 'w', encoding='utf-8') as f:
            json.dump(registro.__dict__, f, ensure_ascii=False, indent=1)
        apagados = []
        arquivos = self._arquivos()
        while len(arquivos) > self.MAX:
            velho = arquivos.pop(0)
            os.remove(os.path.join(self.pasta, velho))
            apagados.append(velho)
        self._apagar_graficos_sem_rodada()
        return apagados

    def _apagar_graficos_sem_rodada(self):
        if not os.path.isdir(self.pasta_graficos):
            return
        guardadas = {r.rodada for r in self.anteriores()}
        for nome in os.listdir(self.pasta_graficos):
            if nome not in guardadas:
                shutil.rmtree(os.path.join(self.pasta_graficos, nome), ignore_errors=True)


class Comparacao:
    """Compara a rodada atual com as anteriores: tempo total e tempo de cada cenário (média das anteriores)."""

    def __init__(self, atual, anteriores):
        self.atual = atual
        self.anteriores = [r for r in anteriores if r.rodada != atual.rodada]

    def media_total(self):
        tempos = [r.duracao_total for r in self.anteriores if r.duracao_total]
        return sum(tempos) / len(tempos) if tempos else None

    def media_do_cenario(self, chave):
        tempos = [r.cenarios[chave]['tempo'] for r in self.anteriores if chave in r.cenarios]
        return sum(tempos) / len(tempos) if tempos else None

    def variacoes(self):
        """Lista (chave, tempo atual, média anterior, diferença em segundos), maiores mudanças primeiro."""
        saida = []
        for chave, dado in self.atual.cenarios.items():
            media = self.media_do_cenario(chave)
            if media is not None:
                saida.append((chave, dado['tempo'], media, dado['tempo'] - media))
        return sorted(saida, key=lambda v: abs(v[3]), reverse=True)

    def novos(self):
        """Cenários que não existiam nas rodadas anteriores (teste novo no pacote)."""
        return [c for c in self.atual.cenarios if self.media_do_cenario(c) is None]
