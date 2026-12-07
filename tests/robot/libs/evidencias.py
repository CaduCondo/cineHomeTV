"""Evidência no passo de validação (lição do Cadu, 07/dez/2026).

A evidência certa é a foto do MOMENTO em que o teste prova o que o título promete: logo depois de cada passo
"Então" (e dos "E" que vêm depois dele). A foto ganha:
  - um contorno verde no que foi conferido (o texto, o botão, os pôsteres...);
  - uma faixa embaixo com o passo e a prova (endereço da tela, resposta do servidor, largura medida...).
Assim quem abre o relatório vê a prova sem precisar adivinhar o que olhar.

Nomes dos arquivos: results/evidencias/<cenario>/passo-NN.jpg (NN = posição do passo no cenário) e, quando o passo
percorre várias telas, passo-NN-KK.jpg (uma por tela). O relatório (tools/relatorio) liga cada foto ao seu passo.
"""
import os
import re

PREFIXOS_DE_VALIDACAO = ('Então ', 'Entao ')
PREFIXOS_QUE_CONTINUAM = ('E ', 'Mas ')
PREFIXOS_QUE_MUDAM = ('Dado ', 'Quando ')


def slug(nome):
    """Mesmo nome de arquivo do print/vídeo de falha (AppLib.fechar_contexto) e do relatório (Cenario.slug)."""
    return ''.join(c if c.isalnum() else '_' for c in nome)[:80]


def eh_validacao(nome_do_passo, anterior_era_validacao):
    """"Então ..." é validação; "E ..."/"Mas ..." herdam do passo anterior; "Dado"/"Quando" não são."""
    if nome_do_passo.startswith(PREFIXOS_DE_VALIDACAO):
        return True
    if nome_do_passo.startswith(PREFIXOS_QUE_CONTINUAM):
        return anterior_era_validacao
    return False


# Faixa e contorno são colocados só para a foto e retirados logo depois (não mudam a tela que o teste usa).
_JS_MARCAR = """([legenda]) => {
  const f = document.createElement('div');
  f.id = '__evidencia__';
  f.textContent = legenda;
  f.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;padding:10px 14px;' +
    'background:rgba(6,78,59,.94);color:#fff;font:600 15px/1.35 system-ui,sans-serif;white-space:pre-wrap;' +
    'border-top:3px solid #22c55e;pointer-events:none';
  document.body.appendChild(f);
}"""
_JS_DESMARCAR = """() => {
  document.getElementById('__evidencia__')?.remove();
  document.querySelectorAll('[data-evidencia]').forEach(e => {
    e.style.outline = e.dataset.evidencia === '-' ? '' : e.dataset.evidencia; e.removeAttribute('data-evidencia');
  });
}"""
_JS_CONTORNAR = """(els) => els.slice(0, 40).forEach(e => {
  e.dataset.evidencia = e.style.outline || '-';
  e.style.outline = '4px solid #22c55e'; e.style.outlineOffset = '2px';
})"""


class Evidencias:
    """Guarda as fotos de evidência dos passos de validação de um cenário. Quem chama é o ouvinte do Robot
    no AppLib (início do cenário, início e fim de cada passo); as conferências do AppLib dizem o que marcar."""

    def __init__(self, raiz):
        self.pasta_base = os.path.join(raiz, 'results', 'evidencias')
        self.cenario = ''
        self.passo = 0
        self.validando = False
        self._alvos = []
        self._provas = []
        self._extras = 0

    # ---------- ciclo do cenário (chamado pelo ouvinte) ----------
    def comecar_cenario(self, nome):
        self.cenario, self.passo, self.validando = slug(nome), 0, False

    def comecar_passo(self, nome):
        self.passo += 1
        self.validando = eh_validacao(nome, self.validando)
        self._alvos, self._provas, self._extras = [], [], 0

    def terminar_passo(self, page, nome, passou):
        """Depois de um passo de validação que passou: tira a foto com o contorno e a faixa da prova."""
        if not (self.validando and passou and page):
            return None
        return self._fotografar(page, nome, self._nome_do_arquivo())

    # ---------- o que as conferências do AppLib informam ----------
    def marcar(self, alvo):
        """`alvo` é um Locator do Playwright: o que o passo conferiu (ganha contorno verde na foto)."""
        if self.validando:
            self._alvos.append(alvo)

    def provar(self, texto):
        """Prova que não aparece na tela (ex.: a resposta do servidor): vai escrita na faixa da foto."""
        if self.validando:
            self._provas.append(str(texto))

    def foto_extra(self, page, legenda):
        """Passo que percorre várias telas: uma foto por tela (passo-NN-01.jpg, passo-NN-02.jpg...)."""
        if not (self.validando and page):
            return None
        self._extras += 1
        return self._fotografar(page, legenda, self._nome_do_arquivo(self._extras), extra=True)

    # ---------- foto ----------
    def _nome_do_arquivo(self, extra=0):
        sufixo = f'-{extra:02d}' if extra else ''
        return os.path.join(self.pasta_base, self.cenario or 'cenario', f'passo-{self.passo:02d}{sufixo}.jpg')

    def _fotografar(self, page, nome, destino, extra=False):
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        try:
            caminho = re.sub(r'^https?://[^/]+', '', page.url) or '/'
            linhas = [('✓ ' if not extra else '') + nome, 'Tela: ' + caminho] + ([] if extra else self._provas)
            for alvo in ([] if extra else self._alvos):
                try:
                    alvo.first.scroll_into_view_if_needed(timeout=1500)
                    alvo.evaluate_all(_JS_CONTORNAR)
                except Exception:
                    pass  # o alvo pode ter sumido (ex.: "não vejo o texto"): a faixa continua explicando a prova
            page.evaluate(_JS_MARCAR, ['\n'.join(linhas)])
            page.screenshot(path=destino, type='jpeg', quality=60, scale='css')  # tamanho em CSS: foto leve no histórico
            return destino
        except Exception as e:  # sem foto não derruba o teste, mas o log do Robot mostra o motivo
            print(f'*WARN* Não consegui guardar a evidência {os.path.basename(destino)}: {e}')
            return None
        finally:
            try:
                page.evaluate(_JS_DESMARCAR)
            except Exception:
                pass
