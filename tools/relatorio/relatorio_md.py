"""Textos do relatório em Markdown (o formato que o GitHub mostra e manda por e-mail).

- ComentarioDoRelatorio: o que vai no e-mail. A imagem da página (layout pedido pelo Cadu) + os links clicáveis.
- RelatorioCompleto: lista de cenários -> passos (BDD) -> evidência do passo de conferência. Fica na branch
  historico-ci (com as fotos) e no resumo da rodada no Actions (sem as fotos).
"""
import html
import os
import re
from urllib.parse import quote

from . import formato

TEXTO_DESEMPENHO = {'bom': 'Bom', 'atencao': 'Atenção', 'ruim': 'Ruim'}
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
        desemp = d.registro.desempenho
        if desemp and desemp.get('status') in ('atencao', 'ruim'):  # piora nunca passa em branco no e-mail
            partes.append(f"{'🔴' if desemp['status'] == 'ruim' else '🟠'} **Desempenho: {TEXTO_DESEMPENHO[desemp['status']]}.** "
                          f"{desemp.get('resumo', '')} Detalhes no relatório completo e no painel do administrador.")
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
    """Relatório com todos os cenários, curto de ler (pedido do Cadu, 07/dez/2026):
    lista de títulos por funcionalidade -> clicar no título abre os passos (BDD) -> clicar no passo de
    conferência (📷) abre a foto da evidência daquele momento. Quem falhou já vem aberto, com print e vídeo.
    As fotos ficam ao lado deste arquivo (evidencias/<cenario>/passo-NN.jpg) na branch historico-ci."""

    def __init__(self, dados, url_evidencias=''):
        self.d, self.url_evidencias = dados, url_evidencias

    @staticmethod
    def _grupo(c):
        """Nome da funcionalidade: a 1ª frase da documentação do arquivo .robot (ou o nome do arquivo)."""
        doc = re.sub(r'^Funcionalidade:\s*', '', (c.doc_funcionalidade or '').split('\n')[0]).split(' (')[0].strip(' .')
        return (doc[:1].upper() + doc[1:]) if doc else c.funcionalidade

    def _passo(self, c, p):
        nome = html.escape(p.nome)
        if p.status == 'FAIL':
            ev = (f'<br><a href="{self.url_evidencias}/FALHOU-{quote(c.slug)}.png?raw=true">📷 print da falha</a> · '
                  f'<a href="{self.url_evidencias}/FALHOU-{quote(c.slug)}.webm?raw=true">🎬 vídeo</a>'
                  if self.url_evidencias else '<br>print e vídeo nos Artifacts da rodada')
            return f'<li>❌ <b>{nome}</b><br><i>{html.escape(_limpo(p.mensagem, 300))}</i>{ev}</li>'
        if p.status == 'NOT RUN':
            return f'<li>⏭️ <s>{nome}</s> (não rodou: um passo antes falhou)</li>'
        if p.validacao and p.evidencias:
            fotos = ''.join(f'<br><img src="{u}" width="640" alt="evidência: {nome}">' for u in p.evidencias)
            return f'<li><details><summary>📷 <b>{nome}</b></summary>{fotos}</details></li>'
        if p.validacao:
            return f'<li>✔️ <b>{nome}</b></li>'
        return f'<li>{nome}</li>'

    def _cenario(self, c):
        antes = self.d.comparacao.tempo_anterior(c.chave)
        dif = self.d.texto_da_diferenca(None if antes is None else (c.duracao - antes, antes))
        aberto = ' open' if c.falhou else ''
        passos = '\n'.join(self._passo(c, p) for p in c.passos)
        return (f'<details{aberto}><summary>{"✅" if c.passou else "❌"} {html.escape(c.nome_curto)} '
                f'<sub>· {formato.tempo(c.duracao)} ({dif}) · {c.etapa}</sub></summary>\n\n<ul>\n{passos}\n</ul>\n</details>')

    def _cenarios(self):
        grupos = {}
        for c in sorted(self.d.resultado.cenarios, key=lambda c: (c.arquivo, c.nome)):
            grupos.setdefault((os.path.basename(c.arquivo), self._grupo(c)), []).append(c)
        # funcionalidades com falha primeiro; dentro de cada uma, a ordem do arquivo
        ordem = sorted(grupos.items(), key=lambda kv: (all(c.passou for c in kv[1]), kv[0][0]))
        blocos = []
        for (_, nome), lista in ordem:
            ok = sum(1 for c in lista if c.passou)
            blocos.append(f'### {"✅" if ok == len(lista) else "❌"} {html.escape(nome)} — {ok}/{len(lista)}\n\n'
                          + '\n'.join(self._cenario(c) for c in lista))
        return '\n\n'.join(blocos)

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
        etapas = ''
        if d.registro.etapas:
            etapas = '## Tempo de cada etapa (hoje × média das rodadas guardadas)\n' + _tabela(
                ['Etapa', 'Hoje', 'Média', 'Diferença'],
                [[_limpo(n, 60), formato.tempo(t), formato.tempo(dif[1]) if dif else '—', d.texto_da_diferenca(dif)]
                 for n, t, dif in d.etapas_vs_media()]) + '\n\n'
        falhas = ''
        if r.falhas:
            por = {c.chave: (n, url) for c, n, url, _ in d.issues}
            falhas = '## Falhas\n' + _tabela(['Cenário', 'Motivo', 'Issue'], [
                [_limpo(c.nome_curto, 90), _limpo(c.mensagem, 200),
                 f'[#{por[c.chave][0]}]({por[c.chave][1]})' if c.chave in por else '—'] for c in r.falhas]) + '\n\n'
        desempenho = self._desempenho()
        commits = '\n'.join(f"- [`{c['sha'][:7]}`]({d.links['repo']}/commit/{c['sha']}) {_limpo(c['assunto'], 140)}"
                            for c in d.commits) or 'Nenhum commit novo desde a rodada anterior.'
        return (f'{cab}\n\n{resumo}\n\n## Rodadas\n{rodadas}\n\n{etapas}{desempenho}{falhas}## Cenários\n'
                'Clique no cenário para ver os passos (BDD). Clique no passo de conferência 📷 para ver a evidência '
                'daquele momento: o item conferido fica com contorno verde e a faixa embaixo diz o que foi provado.\n\n'
                f'{self._cenarios()}\n\n## Commits do pacote\n{commits}\n')

    def _desempenho(self):
        """Seção Desempenho: cada medida com o limite, o valor de antes e a situação. Quem não mediu NUNCA aparece como bom."""
        desemp = self.d.registro.desempenho
        if not desemp:
            return ('## Desempenho\n⚪ Não medido nesta rodada'
                    + (' (por segurança, carga nunca roda na produção).' if self.d.ambiente == 'PROD' else '.') + '\n\n')
        icone = {'bom': '🟢', 'atencao': '🟠', 'ruim': '🔴'}
        linhas = [[f"{icone.get(i['status'], '⚪')} {_limpo(i['nome'], 60)}", f"{round(i['valor'])} {i['unidade']}",
                   f"{i['limite']} {i['unidade']}", '—' if i.get('antes') is None else f"{round(i['antes'])} {i['unidade']}",
                   _limpo(i.get('motivo') or 'dentro do esperado', 120)] for i in desemp.get('itens', [])]
        return (f"## Desempenho: {TEXTO_DESEMPENHO.get(desemp['status'], '—')}\n{desemp.get('resumo', '')}\n\n"
                + _tabela(['Medida', 'Agora', 'Limite', 'Antes (mediana)', 'Situação'], linhas) + '\n\n')

    def csv_de_tempos(self):
        linhas = ['cenario;rodada;status;tempo_s;rodada_anterior_s']
        for c in self.d.resultado.cenarios:
            antes = self.d.comparacao.tempo_anterior(c.chave)
            linhas.append(f'"{c.nome_curto}";{c.etapa};{c.status};{c.duracao:.2f};{"" if antes is None else f"{antes:.2f}"}'.replace('.', ','))
        return '\n'.join(linhas) + '\n'
