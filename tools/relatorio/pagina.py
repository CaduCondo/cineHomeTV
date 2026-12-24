"""Página do relatório no layout pedido pelo Cadu (modelo: e-mail de outro projeto dele).

Ela vira uma IMAGEM dentro do e-mail do GitHub: o GitHub não deixa usar cor e barra em comentário, mas mostra
imagem. Os links clicáveis (issues, Actions, quadro, relatório completo) ficam em texto logo abaixo da imagem.
"""
import html

from . import formato

VERDE, VERMELHO, AZUL, AZUL_CLARO, CINZA = '#1e9e3e', '#d93025', '#1a5fd6', '#8fb8f0', '#6b6b6b'
FUNDO_OK, FUNDO_RUIM = '#e6f6ea', '#fdecea'


def _e(t):
    return html.escape(str(t))


class PaginaDoRelatorio:
    def __init__(self, dados):
        self.d = dados

    # ---------- peças ----------
    @staticmethod
    def _cartao(titulo, conteudo, subtitulo=''):
        sub = f'<div class="sub">{subtitulo}</div>' if subtitulo else ''
        return f'<section><h2>{titulo}</h2>{sub}{conteudo}</section>'

    @staticmethod
    def _barra(fracao, cor):
        fracao = max(0.0, min(1.0, fracao))
        return f'<div class="trilho"><div class="barra" style="width:{fracao * 100:.1f}%;background:{cor}"></div></div>'

    def _faixa(self):
        d, r = self.d, self.d.registro
        cor, fundo = (VERDE, FUNDO_OK) if d.passou else (VERMELHO, FUNDO_RUIM)
        num = f'#{r.numero} · ' if r.numero else ''
        branch = f'branch <b>{_e(r.branch)}</b> · ' if r.branch else ''
        return (f'<div class="faixa" style="background:{fundo};border-color:{cor}">'
                f'<div class="titulo" style="color:{cor}">{_e(d.titulo)}</div>'
                f'<div class="frase">{_e(d.frase)}</div>'
                f'<div class="meta">Rodada {num}{branch}commit <u>{_e(r.sha[:7])}</u> · {formato.data_hora(r.data)}</div></div>')

    def _kpis(self):
        d, r = self.d, self.d.resultado
        falhas = len(r.falhas)
        itens = [(r.total, 'cenários', '#191919'), (r.aprovados, 'passaram', VERDE),
                 (falhas, 'falharam', VERMELHO if falhas else '#191919'),
                 (d.instaveis, 'instáveis', '#b06000' if d.instaveis else '#191919'),
                 (f'{r.taxa_de_sucesso:.0f}%', 'sucesso', '#191919'),
                 (formato.tempo(d.registro.duracao_total), 'tempo do CI', '#191919')]
        celulas = ''.join(f'<td><div class="kpi" style="color:{c}">{_e(v)}</div><div class="rot">{_e(t)}</div></td>' for v, t, c in itens)
        comp = d.tempo_vs_anterior()
        if comp:
            dif, pct = comp
            cor = VERMELHO if dif > 0 else VERDE
            seta = '▲' if dif > 0 else '▼'
            linha = (f'Tempo do CI vs. rodada anterior: <span style="color:{cor}">{seta} {formato.diferenca(dif)} '
                     f'({"+" if pct > 0 else ""}{pct:.0f}%)</span>')
        else:
            linha = 'Primeira rodada guardada: a comparação começa na próxima.'
        return f'<section class="kpis"><table><tr>{celulas}</tr></table><div class="comp">{linha}</div></section>'

    def _rodadas(self):
        linhas = []
        for r in self.d.rodadas():
            if not r.rodou:
                linhas.append(f'<div class="rodada"><div class="lin"><span>⏭️ {_e(r.nome)}</span>'
                              f'<span class="mudo">{_e(r.motivo)}</span><span></span></div></div>')
                continue
            icone, cor = ('✅', VERDE) if r.passou else ('❌', VERMELHO)
            linhas.append(f'<div class="rodada"><div class="lin"><span>{icone} <b>{_e(r.nome)}</b></span>'
                          f'<span>{r.aprovados}/{r.total} passaram</span><span>⏱ {formato.tempo(r.duracao)}</span></div>'
                          + self._barra(r.aprovados / r.total if r.total else 0, cor) + '</div>')
        return self._cartao('🧪 Rodadas de teste', ''.join(linhas))

    def _ultimas(self):
        ultimas = self.d.ultimas()
        maior = max((r.duracao_total for r in ultimas), default=1) or 1
        def rotulo(r, atual):
            num = f'#{r.numero} · ' if r.numero else ''
            texto = f'{num}{formato.data_hora(r.data)}'
            return f'<b>{texto}</b>' if atual else texto
        tempo, taxa = [], []
        for i, r in enumerate(ultimas):
            atual = i == len(ultimas) - 1
            ok = '✅' if r.passou else '❌'
            tempo.append(f'<tr><td class="rotulo">{rotulo(r, atual)} {ok}</td><td class="col-barra">'
                         + self._barra(r.duracao_total / maior, AZUL if atual else AZUL_CLARO)
                         + f'</td><td class="valor">{"<b>" if atual else ""}{formato.tempo(r.duracao_total)}{"</b>" if atual else ""}</td></tr>')
            pct = r.aprovados / r.total * 100 if r.total else 0
            taxa.append(f'<tr><td class="rotulo">{rotulo(r, atual)}</td><td class="col-barra">'
                        + self._barra(pct / 100, VERDE if pct == 100 else VERMELHO)
                        + f'</td><td class="valor">{"<b>" if atual else ""}{formato.porcentagem(pct)} ({r.aprovados}/{r.total}){"</b>" if atual else ""}</td></tr>')
        conteudo = ('<div class="sub">Tempo total do CI (do início ao relatório) — a barra azul forte é a de hoje</div>'
                    f'<table class="grade">{"".join(tempo)}</table>'
                    '<div class="sub" style="margin-top:10px">Taxa de sucesso (cenários que passaram)</div>'
                    f'<table class="grade">{"".join(taxa)}</table>')
        return self._cartao(f'📈 Últimas {len(ultimas)} rodadas ({self.d.ambiente})', conteudo)

    def _tabela_de_tempos(self, itens, cor_da_barra=AZUL, titulo='Cenário', contra='vs. rodada anterior'):
        """itens: (nome, tempo de hoje, diferença) — barra proporcional ao tempo de hoje."""
        if not itens:
            return '<div class="mudo">Nada para mostrar nesta rodada.</div>'
        maior = max(t for _, t, _ in itens) or 1
        linhas = []
        for nome, t, dif in itens:
            texto = self.d.texto_da_diferenca(dif)
            cor = VERMELHO if texto.startswith('▲') else (VERDE if texto.startswith('▼') else CINZA)
            linhas.append(f'<tr><td class="nome">{_e(nome)}</td><td class="col-barra">{self._barra(t / maior, cor_da_barra)}</td>'
                          f'<td class="valor">{formato.tempo(t)}</td><td class="dif" style="color:{cor}">{_e(texto)}</td></tr>')
        return (f'<table class="grade"><tr class="cab"><td>{_e(titulo)}</td><td></td><td class="valor">Hoje</td>'
                f'<td class="dif">{_e(contra)}</td></tr>{"".join(linhas)}</table>')

    def _etapas(self):
        d = self.d
        if not d.registro.etapas:
            return ''
        lentas = d.etapas_lentas()
        aviso = (f'<div style="color:{VERMELHO};margin-bottom:6px">⚠️ Performance: {len(lentas)} etapa(s) bem mais lenta(s) que a média: '
                 + _e(', '.join(e[0] for e in lentas)) + '.</div>') if lentas else ''
        return self._cartao('⏱ Tempo de cada etapa do CI', aviso + self._tabela_de_tempos(
            d.etapas_vs_media(), titulo='Etapa', contra='vs. média'),
            'Hoje contra a média das rodadas guardadas (▲ vermelho = mais lenta; alerta acima de +20% e +5s).')

    def _lentos(self):
        itens = [(c.nome_curto, t, dif) for c, t, dif in self.d.mais_lentos()]
        return self._cartao('🐢 Os 10 cenários mais lentos', self._tabela_de_tempos(itens),
                            'Tempo de hoje e a diferença para a rodada anterior (▲ vermelho = ficou mais lento).')

    def _piores(self):
        return self._cartao('⏫ Os que mais ficaram lentos', self._tabela_de_tempos(self.d.ficaram_lentos()),
                            'Maior aumento de tempo em relação à rodada anterior.')

    def _melhores(self):
        return self._cartao('⏬ Os que mais ficaram rápidos', self._tabela_de_tempos(self.d.ficaram_rapidos()),
                            'Maior ganho de tempo em relação à rodada anterior.')

    def _falhas(self):
        if not self.d.resultado.falhas:
            return ''
        por = {c.chave: n for c, n, _, _ in self.d.issues}
        linhas = ''.join(f'<tr><td class="nome">❌ {_e(c.nome_curto)}</td><td class="valor">{"#" + str(por[c.chave]) if c.chave in por else ""}</td>'
                         f'<td class="dif mudo">{_e((c.mensagem or "")[:90])}</td></tr>' for c in self.d.resultado.falhas)
        return self._cartao('🐞 Falhas (cada uma virou issue)', f'<table class="grade">{linhas}</table>',
                            'Os links das issues e do quadro estão logo abaixo desta imagem.')

    def _commits(self):
        cs = self.d.commits
        itens = ''.join(f'<div class="commit"><u>{_e(c["sha"][:7])}</u> {_e(c["assunto"][:110])}</div>' for c in cs[:15])
        if len(cs) > 15:
            itens += f'<div class="mudo">… e mais {len(cs) - 15} (lista completa no relatório completo)</div>'
        return self._cartao(f'📦 O que está neste pacote ({len(cs)} commit{"s" if len(cs) != 1 else ""})',
                            itens or '<div class="mudo">Nenhum commit novo desde a rodada anterior.</div>')

    def _evidencias(self):
        return self._cartao('📎 Evidências',
                            '<div>Cada cenário tem a foto da tela no último passo (prova de que validou). Quem falhou tem também '
                            'o vídeo e a massa usada.</div><div class="mudo" style="margin-top:6px">Links abaixo desta imagem: '
                            'relatório completo com todos os cenários, rodada no GitHub Actions e quadro (kanban).</div>')

    # ---------- documento ----------
    CSS = '''
    *{box-sizing:border-box} body{margin:0;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#191919;font-size:13px}
    .pag{width:640px;margin:0 auto;padding:14px}
    .faixa{border:1px solid;border-left-width:6px;border-radius:10px;padding:14px 16px;margin-bottom:10px}
    .faixa .titulo{font-size:20px;font-weight:bold} .faixa .frase{margin-top:6px} .faixa .meta{margin-top:6px;color:#555;font-size:12px}
    section{background:#fff;border:1px solid #e3e5e8;border-radius:10px;padding:12px 14px;margin-bottom:10px}
    h2{font-size:15px;margin:0 0 8px} .sub{color:#777;font-size:12px;margin-bottom:8px} .mudo{color:#888}
    .kpis table{width:100%;text-align:center} .kpi{font-size:22px;font-weight:bold} .rot{color:#777;font-size:11px}
    .comp{text-align:center;margin-top:6px;font-size:12px}
    .rodada{margin:6px 0 10px} .lin{display:flex;justify-content:space-between;margin-bottom:4px} .lin span{flex:1} .lin span:nth-child(2){text-align:center} .lin span:last-child{text-align:right;flex:0 0 90px}
    .trilho{background:#eceef1;border-radius:4px;height:8px;overflow:hidden} .barra{height:8px;border-radius:4px}
    table.grade{width:100%;border-collapse:collapse} table.grade td{padding:4px 4px;vertical-align:middle;font-size:12px}
    td.rotulo{width:200px;white-space:nowrap} td.col-barra{width:180px} td.valor{text-align:right;white-space:nowrap;width:70px}
    td.nome{width:270px;word-break:break-word} td.dif{text-align:right;white-space:nowrap;width:110px;font-size:11px} tr.cab td{color:#888;font-size:11px}
    .commit{margin:3px 0;font-size:12px} .commit u{color:#1a5fd6;margin-right:6px}
    '''

    def html(self):
        partes = [self._faixa(), self._kpis(), self._rodadas(), self._ultimas(), self._etapas(), self._falhas(), self._lentos(),
                  self._piores(), self._melhores(), self._commits(), self._evidencias(),
                  f'<div class="mudo" style="font-size:11px;text-align:center">Relatório automático do CI ({_e(self.d.ambiente)}). '
                  'Um e-mail por rodada; ficam só as 5 últimas.</div>']
        return (f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>{self.CSS}</style></head>'
                f'<body><div class="pag">{"".join(partes)}</div></body></html>')


class FotografoDaPagina:
    """Transforma o HTML em PNG com o navegador do Playwright (o mesmo dos testes)."""

    def fotografar(self, html_texto, destino):
        import os
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            exe = os.environ.get('CHROMIUM_PATH') or None
            nav = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
            pagina = nav.new_page(viewport={'width': 660, 'height': 800}, device_scale_factor=2)
            pagina.set_content(html_texto, wait_until='load')
            pagina.locator('.pag').screenshot(path=destino)
            nav.close()
        return destino
