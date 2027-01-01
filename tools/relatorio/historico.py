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
    numero: str = ''   # número da rodada no Actions (#245), o que aparece no relatório
    branch: str = ''
    etapas: dict = field(default_factory=dict)  # nome da etapa do CI -> segundos (rodadas antigas não têm)
    desempenho: dict = field(default_factory=dict)  # medidas de tempo/peso/carga da rodada (vazio = não mediu; PROD nunca mede)

    @classmethod
    def de_resultado(cls, resultado, ambiente, rodada, data, sha, duracao_total, numero='', branch='', etapas=None, desempenho=None):
        return cls(ambiente=ambiente, rodada=str(rodada), data=data, sha=sha, passou=resultado.passou,
                   duracao_total=round(duracao_total, 2), duracao_dos_testes=round(resultado.duracao_dos_testes, 2),
                   total=resultado.total, aprovados=resultado.aprovados,
                   cenarios={c.chave: {'status': c.status, 'tempo': round(c.duracao, 2)} for c in resultado.cenarios},
                   numero=str(numero), branch=branch, etapas=dict(etapas or {}), desempenho=compactar_desempenho(desempenho))


def compactar_desempenho(d):
    """Só o que vale guardar do desempenho.json (sem repetir o que o painel pode recalcular)."""
    if not d:
        return {}
    campos = ('id', 'nome', 'unidade', 'valor', 'limite', 'antes', 'status', 'motivo')
    return {'data': d.get('data', ''), 'status': d.get('status', ''), 'resumo': d.get('resumo', ''),
            'telas': d.get('telas', []), 'carga': d.get('carga', []),
            'itens': [{k: i.get(k) for k in campos} for i in d.get('itens', [])]}


class Historico:
    MAX = 5

    def __init__(self, pasta, ambiente):
        self.pasta = os.path.join(pasta, ambiente)
        self.ambiente = ambiente
        # imagem e relatório completo de cada rodada guardada (o e-mail aponta para eles); somem junto com a rodada
        self.pasta_rodadas = os.path.join(pasta, 'rodadas', ambiente)

    def pasta_da_rodada(self, rodada):
        return os.path.join(self.pasta_rodadas, str(rodada))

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
        self._apagar_pastas_sem_rodada()
        return apagados

    @staticmethod
    def escrever_indice(pasta):
        """indice.json na raiz do histórico: o resumo das rodadas guardadas de DEV e PROD num arquivo só.
        O painel do administrador baixa esse arquivo (um pedido só) para mostrar a saúde do sistema."""
        ambientes = {}
        for amb in ('DEV', 'PROD'):
            ambientes[amb] = [{
                'rodada': r.rodada, 'numero': r.numero, 'data': r.data, 'sha': r.sha, 'passou': r.passou,
                'duracao_total': r.duracao_total, 'total': r.total, 'aprovados': r.aprovados,
                'etapas': r.etapas, 'desempenho': r.desempenho} for r in Historico(pasta, amb).anteriores()]
        with open(os.path.join(pasta, 'indice.json'), 'w', encoding='utf-8') as f:
            json.dump({'versao': 1, 'ambientes': ambientes}, f, ensure_ascii=False, indent=1)

    def _apagar_pastas_sem_rodada(self):
        if not os.path.isdir(self.pasta_rodadas):
            return
        guardadas = {r.rodada for r in self.anteriores()}
        for nome in os.listdir(self.pasta_rodadas):
            if nome not in guardadas:
                shutil.rmtree(os.path.join(self.pasta_rodadas, nome), ignore_errors=True)


class Comparacao:
    """Compara a rodada atual com as anteriores. O relatório mostra a diferença para a RODADA ANTERIOR
    (pedido do Cadu: "vs. rodada anterior"); a média das anteriores fica para quem quiser."""

    def __init__(self, atual, anteriores):
        self.atual = atual
        self.anteriores = [r for r in anteriores if r.rodada != atual.rodada]

    @property
    def anterior(self):
        return self.anteriores[-1] if self.anteriores else None

    def tempo_total_anterior(self):
        return self.anterior.duracao_total if self.anterior else None

    def tempo_anterior(self, chave):
        if self.anterior and chave in self.anterior.cenarios:
            return self.anterior.cenarios[chave]['tempo']
        return None

    def media_total(self):
        tempos = [r.duracao_total for r in self.anteriores if r.duracao_total]
        return sum(tempos) / len(tempos) if tempos else None

    def media_do_cenario(self, chave):
        tempos = [r.cenarios[chave]['tempo'] for r in self.anteriores if chave in r.cenarios]
        return sum(tempos) / len(tempos) if tempos else None

    def media_da_etapa(self, nome):
        """Média do tempo de uma etapa do CI nas rodadas guardadas (None se nunca foi medida)."""
        tempos = [r.etapas[nome] for r in self.anteriores if nome in r.etapas]
        return sum(tempos) / len(tempos) if tempos else None

    def variacoes(self):
        """Lista (chave, tempo atual, tempo na rodada anterior, diferença em segundos), maiores mudanças primeiro."""
        saida = []
        for chave, dado in self.atual.cenarios.items():
            antes = self.tempo_anterior(chave)
            if antes is not None:
                saida.append((chave, dado['tempo'], antes, dado['tempo'] - antes))
        return sorted(saida, key=lambda v: abs(v[3]), reverse=True)

    def mais_lentos_que_antes(self, n=5, minimo=0.5):
        """Os que mais ganharam tempo (ficaram lentos). Ignora mudança menor que `minimo` segundos (ruído)."""
        return sorted([v for v in self.variacoes() if v[3] >= minimo], key=lambda v: v[3], reverse=True)[:n]

    def mais_rapidos_que_antes(self, n=5, minimo=0.5):
        return sorted([v for v in self.variacoes() if v[3] <= -minimo], key=lambda v: v[3])[:n]

    def instaveis(self):
        """Cenários que passaram agora mas falharam em alguma das rodadas guardadas: sinal de teste instável."""
        return [c for c, d in self.atual.cenarios.items() if d['status'] == 'PASS'
                and any(r.cenarios.get(c, {}).get('status') == 'FAIL' for r in self.anteriores)]

    def novos(self):
        """Cenários que não existiam nas rodadas anteriores (teste novo no pacote)."""
        return [c for c in self.atual.cenarios if self.media_do_cenario(c) is None]
