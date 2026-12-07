"""Monta o relatório da rodada em Markdown, o formato que o GitHub mostra e manda por e-mail.

Por que Markdown e não um e-mail próprio: o relatório vira um comentário na issue de relatórios do ambiente, e o
próprio GitHub manda o e-mail para o Cadu (ver publicacao.py). Assim não precisa de senha de e-mail nem de segredo.
O mesmo texto vai para o resumo da rodada no Actions (Pull Request também vê, sem e-mail).
Título no formato pedido: "✅ Projeto CineHomeTV - DEV - PASSOU" / "❌ Projeto CineHomeTV - PROD - FALHOU".
"""
from . import formato

PROJETO = 'CineHomeTV'
DONO = 'CaduCondo'  # mencionado no relatório: a menção garante o e-mail mesmo se ele não "assistir" o repositório


def titulo(ambiente, passou):
    return f"{'✅' if passou else '❌'} Projeto {PROJETO} - {ambiente} - {'PASSOU' if passou else 'FALHOU'}"


class MontadorDoRelatorio:
    """Recebe tudo já calculado (resultado, comparação, issues, commits, links dos gráficos) e só escreve o texto."""

    ICONES = {'success': ('✅', 'passou'), 'failure': ('❌', 'falhou'), 'skipped': ('⏭️', 'não rodou'), 'cancelled': ('⛔', 'cancelada')}

    def __init__(self, ambiente, resultado, registro, comparacao, issues, commits, links, graficos):
        self.ambiente, self.r, self.reg, self.cmp = ambiente, resultado, registro, comparacao
        self.issues, self.commits, self.links, self.graficos = issues, commits, links, graficos

    @property
    def titulo(self):
        return titulo(self.ambiente, self.r.passou)

    # ---------- pedaços ----------
    @staticmethod
    def _limpo(texto, tam=160):
        """Texto numa célula de tabela: uma linha só, sem a barra que quebra a tabela."""
        t = ' '.join(str(texto or '').split()).replace('|', '/')
        return t if len(t) <= tam else t[:tam - 1] + '…'

    @staticmethod
    def _tabela(cabecalho, linhas):
        saida = ['| ' + ' | '.join(cabecalho) + ' |', '|' + '---|' * len(cabecalho)]
        saida += ['| ' + ' | '.join(str(v) for v in l) + ' |' for l in linhas]
        return '\n'.join(saida)

    def _comparacao_total(self):
        media = self.cmp.media_total()
        if media is None:
            return 'primeira rodada guardada'
        d = self.reg.duracao_total - media
        return f"{formato.diferenca(d)}, {'mais lento' if d > 0 else 'mais rápido'} que a média"

    def _cartoes(self):
        n = len(self.r.falhas)
        return self._tabela(
            ['Cenários', 'Falharam', 'Taxa de sucesso', 'Tempo total'],
            [[f'**{self.r.total}** ({self.r.aprovados} passaram)', f'**{n}**' + (' 🔴' if n else ' 🟢'),
              f'**{formato.porcentagem(self.r.taxa_de_sucesso)}** (meta 100%)',
              f'**{formato.tempo(self.reg.duracao_total)}** ({self._comparacao_total()})']])

    def _etapas(self):
        tempos = {e.nome: e for e in self.r.etapas}
        linhas = []
        for nome, estado in self.r.etapas_sem_robot.items():
            icone, texto = self.ICONES.get(estado, ('❔', estado))
            e = tempos.get(nome)
            extra = f'{sum(c.passou for c in e.cenarios)}/{len(e.cenarios)} cenários em {formato.tempo(e.duracao)}' if e else ''
            if nome.lower().startswith('regress') and estado == 'skipped':
                extra = 'não rodou porque o smoke/sanity falhou (o pacote para no primeiro portão)'
            linhas.append([f'{icone} {nome}', texto, extra])
        return self._tabela(['Etapa', 'Resultado', 'Detalhe'], linhas)

    def _falhas(self):
        links = f"[Todas as issues abertas pelo CI]({self.links['issues_ci']}) · [Quadro (kanban)]({self.links['kanban']})"
        if not self.r.falhas:
            return 'Nenhum cenário falhou. 🎉\n\n' + links
        por_cenario = {c.chave: (n, url, nova) for c, n, url, nova in self.issues}
        linhas = []
        for c in self.r.falhas:
            n, url, nova = por_cenario.get(c.chave, (None, None, None))
            issue = f"[#{n}]({url}) ({'nova' if nova else 'já existia, comentada'})" if n else 'não aberta (rodada de PR)'
            linhas.append([self._limpo(c.nome_curto, 80), c.etapa, self._limpo(c.mensagem), issue])
        return self._tabela(['Cenário', 'Etapa', 'Motivo', 'Issue'], linhas) + '\n\n' + links

    def _graficos(self):
        nomes = {'tempo_total': 'Tempo total do CI nas últimas rodadas',
                 'resultado_rodadas': 'Cenários que passaram em cada rodada',
                 'variacao_cenarios': 'Cenários que mais mudaram de tempo'}
        partes = [f'![{nomes[k]}]({url})' for k, url in self.graficos.items() if k in nomes]
        return '\n\n'.join(partes) if partes else '_Gráficos disponíveis só nas rodadas guardadas (DEV e PROD)._'

    def _mais_lentos(self, n=10):
        linhas = []
        for c in sorted(self.r.cenarios, key=lambda c: c.duracao, reverse=True)[:n]:
            media = self.cmp.media_do_cenario(c.chave)
            if media is None:
                comp = 'novo'
            else:
                d = c.duracao - media
                comp = formato.diferenca(d) + (' 🔺' if d > 1 else (' 🔻' if d < -1 else ''))
            linhas.append([('✅ ' if c.passou else '❌ ') + self._limpo(c.nome_curto, 70), formato.tempo(c.duracao),
                           formato.tempo(media), comp])
        return self._tabela(['Cenário', 'Agora', 'Média anterior', 'Diferença'], linhas)

    def _commits(self):
        if not self.commits:
            return 'Nenhum commit novo desde a última rodada guardada.'
        return '\n'.join(f"- [`{c['sha'][:7]}`]({self.links['repo']}/commit/{c['sha']}) {self._limpo(c['assunto'], 120)}"
                         for c in self.commits)

    # ---------- documento ----------
    def markdown(self, mencionar=True):
        passou = self.r.passou
        n = len(self.r.falhas)
        resumo = ('Tudo certo: o pacote pode seguir.' if passou else
                  f'**{n} cenário(s) falharam.** O pacote não deve seguir até a correção. As issues estão logo abaixo.')
        cabeca = (f"## {'✅ PASSOU' if passou else '❌ FALHOU'} · ambiente {self.ambiente}\n\n"
                  f"{formato.data_hora(self.reg.data)} (Brasília) · commit "
                  f"[`{self.reg.sha[:7]}`]({self.links['repo']}/commit/{self.reg.sha})"
                  + (f' · @{DONO}' if mencionar else '') + f'\n\n{resumo}')
        secoes = [
            cabeca, self._cartoes(),
            '### Etapas\n' + self._etapas(),
            '### Falhas e issues\n' + self._falhas(),
            '### Desempenho (últimas rodadas guardadas)\n' + self._graficos(),
            '### Cenários mais demorados\n' + self._mais_lentos(),
            '### O que está neste pacote (commits)\n' + self._commits(),
            ('### Evidências\nTodo cenário tem evidência: print de quem passou, print e vídeo de quem falhou. '
             f"[Abrir a rodada no GitHub Actions]({self.links['rodada']}) e baixar em **Artifacts**."),
            (f'<sub>Relatório automático, um por rodada de {self.ambiente}. Pull Requests não geram relatório por e-mail. '
             'Ficam só as 5 últimas rodadas (histórico na branch historico-ci).</sub>'),
        ]
        return '\n\n'.join(secoes) + '\n'

    def csv_de_tempos(self):
        linhas = ['cenario;etapa;status;tempo_s;media_anterior_s']
        for c in self.r.cenarios:
            media = self.cmp.media_do_cenario(c.chave)
            linhas.append(f'"{c.nome_curto}";{c.etapa};{c.status};{c.duracao:.2f};{"" if media is None else f"{media:.2f}"}'.replace('.', ','))
        return '\n'.join(linhas) + '\n'
