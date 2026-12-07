"""Monta e envia o e-mail do relatório: UM por rodada de DEV ou PROD.

Título no formato pedido pelo Cadu: "✅ Projeto CineHomeTV - DEV - PASSOU" / "❌ Projeto CineHomeTV - PROD - FALHOU".
HTML com estilos na própria tag (o Gmail ignora <style>), gráficos PNG embutidos (cid:) e links diretos.
"""
import html
import os
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import make_msgid

from . import formato

PROJETO = 'CineHomeTV'
VERDE, VERMELHO, CINZA, AZUL = '#0a8a1f', '#c62828', '#666666', '#257de0'


def assunto(ambiente, passou):
    return f"{'✅' if passou else '❌'} Projeto {PROJETO} - {ambiente} - {'PASSOU' if passou else 'FALHOU'}"


class MontadorDoEmail:
    """Recebe tudo já calculado (resultado, comparação, issues, commits) e só desenha o HTML."""

    def __init__(self, ambiente, resultado, registro, comparacao, issues, commits, links, graficos):
        self.ambiente, self.r, self.reg, self.cmp = ambiente, resultado, registro, comparacao
        self.issues, self.commits, self.links, self.graficos = issues, commits, links, graficos

    @property
    def assunto(self):
        return assunto(self.ambiente, self.r.passou)

    # ---------- pedaços ----------
    @staticmethod
    def _e(t):
        return html.escape(str(t))

    def _cartao(self, titulo, valor, detalhe='', cor='#191919'):
        return (f'<td style="padding:10px 12px;border:1px solid #e6e6e6;border-radius:8px;width:25%;vertical-align:top">'
                f'<div style="font-size:12px;color:{CINZA}">{titulo}</div>'
                f'<div style="font-size:22px;font-weight:bold;color:{cor}">{valor}</div>'
                f'<div style="font-size:11px;color:{CINZA}">{detalhe}</div></td>')

    def _comparacao_total(self):
        media = self.cmp.media_total()
        if media is None:
            return 'primeira rodada guardada'
        d = self.reg.duracao_total - media
        palavra = 'mais lento' if d > 0 else 'mais rápido'
        return f'{formato.diferenca(d)} ({palavra}) que a média das últimas'

    def _secao(self, titulo, conteudo):
        return (f'<h2 style="font-size:16px;margin:24px 0 8px;color:#191919;border-bottom:2px solid #e6e6e6;padding-bottom:4px">'
                f'{titulo}</h2>{conteudo}')

    def _tabela(self, cabecalho, linhas):
        th = ''.join(f'<th style="text-align:left;padding:6px 8px;background:#f5f5f5;font-size:12px">{c}</th>' for c in cabecalho)
        trs = ''.join('<tr>' + ''.join(f'<td style="padding:6px 8px;border-top:1px solid #eee;font-size:12px;vertical-align:top">{v}</td>' for v in l) + '</tr>' for l in linhas)
        return f'<table style="border-collapse:collapse;width:100%">{th and "<tr>" + th + "</tr>"}{trs}</table>'

    def _etapas(self):
        nomes = {'success': ('✅', 'passou'), 'failure': ('❌', 'falhou'), 'skipped': ('⏭️', 'não rodou'), 'cancelled': ('⛔', 'cancelada')}
        tempos = {e.nome: e for e in self.r.etapas}
        linhas = []
        for nome, estado in self.r.etapas_sem_robot.items():
            icone, texto = nomes.get(estado, ('❔', estado))
            e = tempos.get(nome)
            extra = f'{sum(c.passou for c in e.cenarios)}/{len(e.cenarios)} cenários em {formato.tempo(e.duracao)}' if e else ''
            if nome.lower().startswith('regress') and estado == 'skipped':
                extra = 'não rodou porque o smoke/sanity falhou (o pacote para no primeiro portão)'
            linhas.append([f'{icone} {self._e(nome)}', texto, extra])
        return self._tabela(['Etapa', 'Resultado', 'Detalhe'], linhas)

    def _falhas(self):
        if not self.r.falhas:
            return '<p style="font-size:13px">Nenhum cenário falhou. 🎉</p>'
        por_cenario = {c.chave: (n, url, nova) for c, n, url, nova in self.issues}
        linhas = []
        for c in self.r.falhas:
            n, url, nova = por_cenario.get(c.chave, (None, None, None))
            issue = f'<a href="{url}">#{n}</a> ({"nova" if nova else "já existia, comentada"})' if n else 'não foi possível abrir'
            linhas.append([self._e(c.nome_curto), self._e(c.etapa), self._e((c.mensagem or '')[:160]), issue])
        return (self._tabela(['Cenário', 'Etapa', 'Motivo', 'Issue'], linhas) +
                f'<p style="font-size:13px"><a href="{self.links["issues_ci"]}">Ver todas as issues abertas pelo CI</a> · '
                f'<a href="{self.links["kanban"]}">Abrir o quadro (kanban)</a></p>')

    def _mais_lentos(self, n=10):
        linhas = []
        for c in sorted(self.r.cenarios, key=lambda c: c.duracao, reverse=True)[:n]:
            media = self.cmp.media_do_cenario(c.chave)
            if media is None:
                comp = 'novo'
            else:
                d = c.duracao - media
                cor = VERMELHO if d > 1 else (AZUL if d < -1 else CINZA)
                comp = f'<span style="color:{cor}">{formato.diferenca(d)}</span>'
            linhas.append([('✅ ' if c.passou else '❌ ') + self._e(c.nome_curto), formato.tempo(c.duracao),
                           formato.tempo(media), comp])
        return self._tabela(['Cenário', 'Agora', 'Média anterior', 'Diferença'], linhas)

    def _commits(self):
        if not self.commits:
            return '<p style="font-size:13px">Nenhum commit novo desde a última rodada guardada.</p>'
        itens = ''.join(f'<li style="margin:2px 0"><a href="{self.links["repo"]}/commit/{c["sha"]}"><code>{c["sha"][:7]}</code></a> '
                        f'{self._e(c["assunto"])}</li>' for c in self.commits)
        return f'<ul style="font-size:13px;padding-left:18px">{itens}</ul>'

    def _imagem(self, chave, alt):
        cid = self.graficos.get(chave)
        return f'<img src="cid:{cid[1:-1]}" alt="{alt}" style="width:100%;max-width:640px;display:block;margin:8px 0">' if cid else ''

    # ---------- documento ----------
    def html(self):
        passou = self.r.passou
        cor = VERDE if passou else VERMELHO
        n_falhas = len(self.r.falhas)
        topo = (f'<div style="background:{cor};color:#fff;padding:16px 20px;border-radius:10px">'
                f'<div style="font-size:13px;opacity:.9">Projeto {PROJETO} · ambiente {self.ambiente}</div>'
                f'<div style="font-size:26px;font-weight:bold">{"✅ PASSOU" if passou else "❌ FALHOU"}</div>'
                f'<div style="font-size:13px">{formato.data_hora(self.reg.data)} (Brasília) · commit '
                f'<a style="color:#fff" href="{self.links["repo"]}/commit/{self.reg.sha}">{self.reg.sha[:7]}</a></div></div>')
        resumo = ('<p style="font-size:14px">' + ('Tudo certo: o pacote pode seguir.' if passou else
                  f'<b>{n_falhas} cenário(s) falharam.</b> O pacote não deve seguir até a correção. As issues abertas estão logo abaixo.') + '</p>')
        cartoes = ('<table style="width:100%;border-spacing:6px;border-collapse:separate"><tr>' +
                   self._cartao('Cenários', self.r.total, f'{self.r.aprovados} passaram') +
                   self._cartao('Falharam', n_falhas, 'issues abertas abaixo' if n_falhas else 'nenhuma', VERMELHO if n_falhas else VERDE) +
                   self._cartao('Taxa de sucesso', formato.porcentagem(self.r.taxa_de_sucesso), 'meta: 100%', cor) +
                   self._cartao('Tempo total', formato.tempo(self.reg.duracao_total), self._comparacao_total()) +
                   '</tr></table>')
        corpo = [topo, resumo, cartoes,
                 self._secao('Etapas', self._etapas()),
                 self._secao('Falhas e issues', self._falhas()),
                 self._secao('Desempenho (últimas rodadas guardadas)',
                             self._imagem('tempo_total', 'Tempo total do CI nas últimas rodadas') +
                             self._imagem('resultado_rodadas', 'Cenários que passaram em cada rodada') +
                             self._imagem('variacao_cenarios', 'Cenários que mais mudaram de tempo')),
                 self._secao('Cenários mais demorados', self._mais_lentos()),
                 self._secao('O que está neste pacote (commits)', self._commits()),
                 self._secao('Evidências',
                             f'<p style="font-size:13px">Todo cenário tem evidência: print de quem passou, print e vídeo de quem falhou. '
                             f'<a href="{self.links["rodada"]}">Abrir a rodada no GitHub Actions</a> (no fim da página, '
                             f'“Artifacts”, baixe o relatório). O arquivo anexo <b>tempos.csv</b> tem o tempo de todos os cenários.</p>'),
                 f'<p style="font-size:11px;color:{CINZA};margin-top:24px">E-mail automático: um por rodada de {self.ambiente}. '
                 f'Pull Requests não mandam e-mail. Histórico das 5 últimas rodadas na branch historico-ci.</p>']
        return ('<!DOCTYPE html><html><body style="margin:0;padding:16px;background:#fafafa;font-family:Arial,Helvetica,sans-serif;color:#191919">'
                '<div style="max-width:680px;margin:0 auto;background:#fff;padding:20px;border-radius:12px">' + ''.join(corpo) + '</div></body></html>')

    def csv_de_tempos(self):
        linhas = ['cenario;etapa;status;tempo_s;media_anterior_s']
        for c in self.r.cenarios:
            media = self.cmp.media_do_cenario(c.chave)
            linhas.append(f'"{c.nome_curto}";{c.etapa};{c.status};{c.duracao:.2f};{"" if media is None else f"{media:.2f}"}'.replace('.', ','))
        return '\n'.join(linhas) + '\n'

    def mensagem(self, remetente, destinatarios, caminhos_dos_graficos):
        msg = EmailMessage()
        msg['Subject'] = self.assunto
        msg['From'] = remetente
        msg['To'] = ', '.join(destinatarios)
        msg.set_content(f'{self.assunto}\n\nAbra este e-mail num leitor que mostra HTML. Rodada: {self.links["rodada"]}')
        msg.add_alternative(self.html(), subtype='html')
        parte_html = msg.get_payload()[1]
        for chave, cid in self.graficos.items():
            with open(caminhos_dos_graficos[chave], 'rb') as f:
                parte_html.add_related(f.read(), 'image', 'png', cid=cid)
        msg.add_attachment(self.csv_de_tempos().encode('utf-8-sig'), maintype='text', subtype='csv', filename='tempos.csv')
        return msg


def novos_cids(chaves):
    return {k: make_msgid(domain='cinehometv') for k in chaves}


class EnviadorDeEmail:
    """Envia pelo SMTP (Gmail com senha de app). Sem os segredos configurados, não envia e avisa no log."""

    def __init__(self, ambiente=os.environ):
        self.usuario = ambiente.get('EMAIL_USUARIO', '')
        self.senha = ambiente.get('EMAIL_SENHA_APP', '')
        self.para = [p.strip() for p in (ambiente.get('EMAIL_PARA') or self.usuario).split(',') if p.strip()]
        self.servidor = ambiente.get('EMAIL_SMTP', 'smtp.gmail.com')
        self.porta = int(ambiente.get('EMAIL_PORTA', '465'))

    @property
    def configurado(self):
        return bool(self.usuario and self.senha and self.para)

    def enviar(self, msg):
        with smtplib.SMTP_SSL(self.servidor, self.porta, context=ssl.create_default_context(), timeout=60) as s:
            s.login(self.usuario, self.senha)
            s.send_message(msg)
