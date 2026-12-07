"""Textos do relatório em Markdown (o formato que o GitHub mostra e manda por e-mail).

- ComentarioDoRelatorio: o que vai no e-mail. A imagem da página (layout pedido pelo Cadu) + os links clicáveis.
- RelatorioCompleto: todos os cenários, tempos e evidências. Fica na branch historico-ci e no resumo da rodada.
"""
from . import formato

DONO = 'CaduCondo'  # mencionado no comentário: a menção garante o e-mail mesmo se ele não "assistir" o repositório


def _limpo(texto, tam=160):
    """Texto numa célula de tabela: uma linha só, sem a barra que quebra a tabela."""
    t = ' '.join(str(texto or '').split()).replace('|', '/')
    return t if len(t) <= tam else t[:tam - 1] + '…'


def _tabela(cabecalho, linhas):
    saida = ['| ' + ' | '.join(cabecalho) + ' |', '|' + '---|' * len(cabecalho)]
    saida += ['| ' + ' | '.join(str(v) for v in l) + ' |' for l in linhas]
    return '\n'.join(saida)


class ComentarioDoRelatorio:
    def __init__(self, dados, url_imagem='', url_completo=''):
        self.d, self.url_imagem, self.url_completo = dados, url_imagem, url_completo

    def markdown(self, mencionar=True):
        d, links = self.d, self.d.links
        partes = [f'# {d.titulo}']
        if self.url_imagem:
            partes.append(f'![Relatório da rodada: {d.titulo}]({self.url_imagem})')
        else:
            partes.append(f'{d.frase} {d.resultado.aprovados}/{d.resultado.total} cenários passaram em '
                          f'{formato.tempo(d.registro.duracao_total)}.')
        if d.issues:
            partes.append('**Issues abertas por esta rodada:**\n' + '\n'.join(
                f"- [#{n}]({url}) {_limpo(c.nome_curto, 100)}{'' if nova else ' (já existia, comentada)'}" for c, n, url, nova in d.issues))
        elif d.resultado.falhas:
            partes.append('**Falharam:** ' + ', '.join(_limpo(c.nome_curto, 80) for c in d.resultado.falhas))
        atalhos = []
        if self.url_completo:
            atalhos.append(f'📊 [Abrir o relatório com TODOS os cenários e suas evidências]({self.url_completo})')
        if links.get('rodada'):
            atalhos.append(f"[Ver a rodada no GitHub Actions]({links['rodada']}) (prints e vídeos em Artifacts)")
        atalhos.append(f"[Kanban]({links['kanban']}) · [Issues abertas pelo CI]({links['issues_ci']})")
        partes.append('\n\n'.join(atalhos))
        if mencionar:
            partes.append(f'<sub>@{DONO} · relatório automático, um e-mail por rodada; ficam só os 5 últimos.</sub>')
        return '\n\n'.join(partes) + '\n'


class RelatorioCompleto:
    def __init__(self, dados, url_evidencias=''):
        self.d, self.url_evidencias = dados, url_evidencias

    def _cenarios(self):
        linhas = []
        for c in sorted(self.d.resultado.cenarios, key=lambda c: (c.etapa, c.arquivo, c.nome)):
            antes = self.d.comparacao.tempo_anterior(c.chave)
            dif = self.d.texto_da_diferenca(None if antes is None else (c.duracao - antes, antes))
            evid = 'print (Artifacts)' if c.passou else (
                f'[print]({self.url_evidencias}/FALHOU-{c.slug}.png?raw=true) · [vídeo]({self.url_evidencias}/FALHOU-{c.slug}.webm?raw=true)'
                if self.url_evidencias else 'print e vídeo (Artifacts)')
            linhas.append([('✅' if c.passou else '❌'), _limpo(c.nome_curto, 90), c.etapa,
                           c.arquivo.split('/')[-1], formato.tempo(c.duracao), formato.tempo(antes), dif, evid])
        return _tabela(['', 'Cenário', 'Rodada', 'Arquivo', 'Hoje', 'Rodada anterior', 'Diferença', 'Evidência'], linhas)

    def markdown(self):
        d = self.d
        r = d.resultado
        cab = (f'# {d.titulo}\n\n{d.frase}\n\n{formato.data_hora(d.registro.data)} (Brasília) · commit '
               f"[`{d.registro.sha[:7]}`]({d.links['repo']}/commit/{d.registro.sha})"
               + (f" · [rodada no Actions]({d.links['rodada']})" if d.links.get('rodada') else ''))
        resumo = _tabela(['Cenários', 'Passaram', 'Falharam', 'Instáveis', 'Sucesso', 'Tempo do CI'],
                         [[r.total, r.aprovados, len(r.falhas), d.instaveis, formato.porcentagem(r.taxa_de_sucesso),
                           formato.tempo(d.registro.duracao_total)]])
        rodadas = _tabela(['Rodada', 'Resultado', 'Tempo'], [
            [x.nome, f'{x.aprovados}/{x.total} passaram' if x.rodou else x.motivo, formato.tempo(x.duracao) if x.rodou else '—']
            for x in d.rodadas()])
        falhas = ''
        if r.falhas:
            por = {c.chave: (n, url) for c, n, url, _ in d.issues}
            falhas = '## Falhas\n' + _tabela(['Cenário', 'Motivo', 'Issue'], [
                [_limpo(c.nome_curto, 90), _limpo(c.mensagem, 200),
                 f'[#{por[c.chave][0]}]({por[c.chave][1]})' if c.chave in por else '—'] for c in r.falhas]) + '\n\n'
        commits = '\n'.join(f"- [`{c['sha'][:7]}`]({d.links['repo']}/commit/{c['sha']}) {_limpo(c['assunto'], 140)}"
                            for c in d.commits) or 'Nenhum commit novo desde a rodada anterior.'
        return (f'{cab}\n\n{resumo}\n\n## Rodadas\n{rodadas}\n\n{falhas}## Todos os cenários\n'
                'Quem passou tem o print do último passo nos Artifacts da rodada; quem falhou tem print e vídeo aqui.\n\n'
                f'{self._cenarios()}\n\n## Commits do pacote\n{commits}\n')

    def csv_de_tempos(self):
        linhas = ['cenario;rodada;status;tempo_s;rodada_anterior_s']
        for c in self.d.resultado.cenarios:
            antes = self.d.comparacao.tempo_anterior(c.chave)
            linhas.append(f'"{c.nome_curto}";{c.etapa};{c.status};{c.duracao:.2f};{"" if antes is None else f"{antes:.2f}"}'.replace('.', ','))
        return '\n'.join(linhas) + '\n'
