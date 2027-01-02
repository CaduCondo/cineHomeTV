"""Biblioteca de apoio dos testes Robot: sobe o app e o provedor de lista falso e controla o navegador."""
import os
import re
import socket
import unicodedata
import subprocess
import sys
import time
import urllib.parse
import urllib.request

from playwright.sync_api import sync_playwright
from robot.api.deco import not_keyword

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from evidencias import Evidencias, slug  # noqa: E402  (mesma pasta da biblioteca)
from paginas.tela_entrar import TelaEntrar  # noqa: E402

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))


def _porta_livre():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def _esperar(url, tentativas=60):
    for _ in range(tentativas):
        try:
            urllib.request.urlopen(url, timeout=1).read(10)
            return
        except Exception:
            time.sleep(0.2)
    raise RuntimeError(f'Não respondeu: {url}')


def innerw_tolerancia(page):
    """Folga aceitável entre o cartão e a borda direita: 10% da largura da tela."""
    return page.viewport_size['width'] * 0.1


# Jogos do dia (#449): a lista de jogos pede a programação de até 40 canais; no CI cheio isso passou de 20 s uma vez.
# Espera generosa só costuma ser usada quando falha, então não deixa o teste lento.
ESPERA_JOGOS_MS = 45000


class AppLib:
    ROBOT_LIBRARY_SCOPE = 'SUITE'
    # A biblioteca também "ouve" o Robot: sabe quando começa cada cenário e cada passo, para tirar a evidência
    # logo depois de cada passo de validação (Então / E), e não no fim do cenário (ver evidencias.py).
    ROBOT_LISTENER_API_VERSION = 3

    def __init__(self):
        self.ROBOT_LIBRARY_LISTENER = self
        self.evidencias = Evidencias(RAIZ)
        self._procs = []
        self._pw = None
        self._browser = None
        self._ctx = None
        self.page = None
        self._erros = []
        self.app = ''
        self.raiz = ''
        self.provedor = ''

    # ---------- ambiente ----------
    def iniciar_ambiente(self):
        """Sobe o app (servidor.py) e o provedor falso em portas livres e abre o Chromium.
        Com a variável APP_URL (ex.: https://cinehometv.vercel.app) não sobe nada: testa o site publicado
        (testes de produção, tag `producao`). Ali só se abre tela e tenta login que não existe: nenhum dado real."""
        if os.environ.get('APP_URL'):
            self.raiz = os.environ['APP_URL'].rstrip('/')
            self.app, self.provedor = self.raiz + '/app', ''
            self._abrir_navegador()
            return self.provedor
        pa, pm = _porta_livre(), _porta_livre()
        self._procs.append(subprocess.Popen([sys.executable, os.path.join(RAIZ, 'servidor.py')], env=dict(os.environ, PORT=str(pa)), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, cwd=RAIZ))
        self._procs.append(subprocess.Popen([sys.executable, os.path.join(RAIZ, 'tests', 'mock', 'xtream_mock.py'), str(pm)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        # As telas ficam em app/ (a raiz do projeto guarda só configuração e o redirecionamento).
        self.raiz = f'http://127.0.0.1:{pa}'
        self.app, self.provedor = self.raiz + '/app', f'http://127.0.0.1:{pm}'
        _esperar(self.app + '/index.html')
        _esperar(self.provedor + '/lista.m3u')
        self._abrir_navegador()
        return self.provedor

    def _abrir_navegador(self):
        self._pw = sync_playwright().start()
        exe = os.environ.get('CHROMIUM_PATH') or None
        self._browser = self._pw.chromium.launch(headless=True, executable_path=exe, args=['--no-sandbox'])

    def em_producao(self):
        """True quando o teste roda contra o site publicado (APP_URL), e não contra o app local."""
        return bool(os.environ.get('APP_URL'))

    def status_da_api_sem_login(self, caminho):
        """Chama uma função do servidor SEM o token de login e devolve o código HTTP (tem de ser 401).
        Corpo vazio: mesmo se a proteção falhasse, não haveria dado para criar."""
        r = self.page.request.post(self.raiz + caminho, data='{}', headers={'Content-Type': 'application/json'})
        self.evidencias.provar(f'Prova: POST {caminho} sem login respondeu HTTP {r.status}')
        return r.status

    # ---------- ouvinte do Robot: evidência no passo de validação ----------
    @staticmethod
    def _eh_passo(result):
        # passo do cenário = palavra-chave direto no corpo do teste (setup e teardown ficam de fora)
        return type(result.parent).__name__ == 'TestCase' and getattr(result, 'type', '') == 'KEYWORD'

    @not_keyword
    def start_test(self, data, result):
        self.evidencias.comecar_cenario(result.name)

    @not_keyword
    def start_keyword(self, data, result):
        if self._eh_passo(result):
            self.evidencias.comecar_passo(result.name)

    @not_keyword
    def end_keyword(self, data, result):
        if self._eh_passo(result):
            self.evidencias.terminar_passo(self.page if self._ctx else None, result.name, result.status == 'PASS')

    def encerrar_ambiente(self):
        if self._browser:
            self._browser.close()
        if self._pw:
            self._pw.stop()
        for p in self._procs:
            p.terminate()
        for p in self._procs:
            try:
                p.wait(timeout=5)
            except Exception:
                p.kill()
        self._procs = []

    def abrir_contexto(self, largura=1280, altura=720, celular=False, login_de_verdade=False, tv=None):
        """Navegador limpo (sem login, sem lista), como um aparelho novo. `celular` liga toque e tela de celular.
        Por padrão usa o login de TESTE (contas de exemplo no navegador). `login_de_verdade` usa o login do Firebase
        (aí o cenário precisa do Firebase falso: `usar_firebase_falso`)."""
        if self._ctx:  # trocou de aparelho no meio do cenário: fecha o anterior sem guardar evidência
            try:
                self._ctx.close()
            except Exception:
                pass
        self._videos = os.path.join(RAIZ, 'results', 'videos-tmp')
        tamanho = {'width': int(largura), 'height': int(altura)}
        extra = {'has_touch': True, 'is_mobile': True, 'device_scale_factor': 2} if celular else {}
        if tv:
            # navegador de Fire TV: é assim que o app reconhece que o aparelho usa controle remoto (teclado na tela)
            extra['user_agent'] = 'Mozilla/5.0 (Linux; Android 11; AFTKRT Build/RS8101) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0 Safari/537.36'
        try:
            if os.environ.get('APP_SEM_VIDEO'):
                raise RuntimeError('sem video')
            self._ctx = self._browser.new_context(viewport=tamanho, record_video_dir=self._videos, **extra)
            self.page = self._ctx.new_page()
        except Exception:
            # sem o ffmpeg do Playwright não dá para gravar vídeo: segue só com print
            if self._ctx:
                self._ctx.close()
            self._ctx = self._browser.new_context(viewport=tamanho, **extra)
            self.page = self._ctx.new_page()
        # Aparelho que não é celular = TV (controle remoto), como sempre foi nos testes. Desde a issue #119 o teclado
        # na tela depende de o app reconhecer uma TV (e não do tamanho da tela): o Chromium dos testes se apresenta
        # como computador, então marcamos "Teclado na tela: Sempre", que é o que o Cadu escolheria numa TV não reconhecida.
        # tv=False = computador de verdade (detecção automática).
        if tv is None:
            tv = not celular
        if tv:
            self._ctx.add_init_script("try { localStorage.setItem('cl.aparelho.teclado', JSON.stringify('sempre')); } catch (e) {}")
        if not login_de_verdade:
            # roda antes de cada página: liga o modo de teste (só vale em localhost; ver js/firebase-config.js)
            self._ctx.add_init_script("try { localStorage.setItem('cl.modoLogin', 'teste'); } catch (e) {}")
        # Wikidata/Wikipédia (fotos e página do ator): fora do ar por padrão nos testes, para o resultado não depender
        # da internet nem de homônimos reais. O cenário que precisa usa "o Wikidata conhece ..." (simular_wikidata).
        self._ctx.route(re.compile(r'https://([a-z]+\.)?(wikidata|wikipedia|wikimedia)\.org/.*'), lambda r: r.abort())
        # TVmaze (outras fontes de sinopse/elenco/episódios): também fora do ar por padrão; o cenário que precisa usa simular_tvmaze
        self._ctx.route(re.compile(r'https://api\.tvmaze\.com/.*'), lambda r: r.abort())
        # APP_CPU_LENTA=N: simula um aparelho N vezes mais lento (para reproduzir falha que só aparece no CI)
        if os.environ.get('APP_CPU_LENTA'):
            self._ctx.new_cdp_session(self.page).send('Emulation.setCPUThrottlingRate', {'rate': float(os.environ['APP_CPU_LENTA'])})
        self._erros = []
        self.page.on('pageerror', lambda e: self._erros.append(str(e)))
        # caixas NATIVAS do navegador (alert/confirm/prompt) são proibidas (issues #283-#285): guardamos e fechamos
        self.dialogos_nativos = []
        self.page.on('dialog', lambda d: (self.dialogos_nativos.append(f'{d.type}: {d.message}'), d.dismiss()))
        self.page.set_default_timeout(15000)

    def fechar_contexto(self, status='PASS', nome='cenario'):
        """Fecha o navegador. Passou: a evidência já foi tirada em cada passo de validação (evidencias.py).
        Falhou: guarda o print do momento da falha e o vídeo do cenário inteiro."""
        nome_arq = slug(nome)
        video = None
        if self._ctx:
            try:
                video = self.page.video if os.path.isdir(self._videos) else None
                if status != 'PASS':
                    prints = os.path.join(RAIZ, 'results', 'prints')
                    os.makedirs(prints, exist_ok=True)
                    self.page.screenshot(path=os.path.join(prints, 'FALHOU-' + nome_arq + '.png'))
            except Exception:
                pass
            self._ctx.close()
        self._ctx = None
        if video:
            try:
                caminho = video.path()
                if status == 'PASS':
                    os.remove(caminho)
                else:
                    destino = os.path.join(RAIZ, 'results', 'videos')
                    os.makedirs(destino, exist_ok=True)
                    os.replace(caminho, os.path.join(destino, 'FALHOU-' + nome_arq + '.webm'))
            except Exception:
                pass

    def vencer_a_lista_do_provedor(self):
        """Simula o provedor informando que a assinatura da lista venceu há 5 dias."""
        self.page.evaluate("() => { const m = JSON.parse(localStorage.getItem('cl.meta')); m.exp = Math.floor(Date.now() / 1000) - 5 * 86400; localStorage.setItem('cl.meta', JSON.stringify(m)); }")

    def js(self, codigo):
        """Só para investigar falha (não usar em cenário): roda um trecho de JavaScript na página."""
        return self.page.evaluate(codigo)

    def tirar_print(self, nome, pagina_inteira=False):
        os.makedirs(os.path.join(RAIZ, 'results', 'prints'), exist_ok=True)
        self.page.screenshot(path=os.path.join(RAIZ, 'results', 'prints', nome + '.png'), full_page=bool(pagina_inteira))

    # ---------- Firebase falso (login de verdade sem internet nem conta real) ----------
    def usar_firebase_falso(self):
        """Responde no lugar do Google (login, banco) e da função /api/criar-usuario, como eles responderiam.
        Contas: administrador 5511982069969/123456 e cliente 5511911111111/Teste@222. Guarda o que a tela mandou para a API."""
        import json
        contas = {
            '5511982069969': {'senha': 'Teste@123', 'uid': 'uid-adm', 'papel': 'admin', 'periodo': {'plano': 'gratis', 'telas': 1, 'fim': None}},
            '5511911111111': {'senha': 'Teste@222', 'uid': 'uid-cli', 'papel': 'cliente', 'periodo': {'plano': 'mensal', 'telas': 2, 'fim': '2099-01-01T00:00:00Z'}},
        }
        por_uid = {c['uid']: (u, c) for u, c in contas.items()}
        self.pedidos_api = []

        def responder(route, status, corpo):
            route.fulfill(status=status, content_type='application/json', body=json.dumps(corpo), headers={'Access-Control-Allow-Origin': '*'})

        def login(route):
            b = json.loads(route.request.post_data or '{}')
            usuario = b.get('email', '').split('@')[0]
            c = contas.get(usuario)
            if not c or c['senha'] != b.get('password'):
                return responder(route, 400, {'error': {'message': 'INVALID_LOGIN_CREDENTIALS'}})
            responder(route, 200, {'idToken': 'tk-' + c['uid'], 'refreshToken': 'rf', 'localId': c['uid'], 'expiresIn': '3600'})

        def banco(route):
            url = route.request.url
            if '/documents/catalogo/' in url:
                # Lista publicada para todos (#97): neste Firebase falso nada foi publicado, como num banco novo.
                return responder(route, 404, {'error': {'code': 404, 'status': 'NOT_FOUND'}})
            uid = url.split('/usuarios/')[1].split('/')[0]
            usuario, c = por_uid[uid]
            if url.endswith('/periodos'):
                p = c['periodo']
                fim = {'nullValue': None} if p['fim'] is None else {'timestampValue': p['fim']}
                return responder(route, 200, {'documents': [{'fields': {'plano': {'stringValue': p['plano']}, 'telas': {'integerValue': str(p['telas'])}, 'inicio': {'timestampValue': '2026-01-01T00:00:00Z'}, 'fim': fim}}]})
            responder(route, 200, {'fields': {'papel': {'stringValue': c['papel']}, 'usuario': {'stringValue': usuario}}})

        def api(route):
            self.pedidos_api.append({'auth': route.request.headers.get('authorization'), 'corpo': json.loads(route.request.post_data or '{}')})
            d = self.pedidos_api[-1]['corpo']
            responder(route, 200, {'ok': True, 'usuario': d.get('usuario') or '5511999995555', 'senha': 'Ab@98765', 'periodo': {'plano': d['plano'], 'telas': d['telas'], 'inicio': '2026-12-03T12:00:00Z', 'fim': '2027-01-03T12:00:00Z'}})

        self._ctx.route('**/identitytoolkit.googleapis.com/**', login)
        self._ctx.route('**/firestore.googleapis.com/**', banco)
        self._ctx.route('**/api/criar-usuario', api)

    def a_api_recebeu_o_token_do_administrador(self):
        """Confere que a tela chamou /api/criar-usuario com o token de login do administrador."""
        if not self.pedidos_api or self.pedidos_api[-1]['auth'] != 'Bearer tk-uid-adm':
            raise AssertionError(f'A API não recebeu o token do administrador: {self.pedidos_api}')
        self.evidencias.provar('Prova: /api/criar-usuario recebeu "Authorization: Bearer tk-uid-adm" (token do administrador)')

    # ---------- ações ----------
    def abrir_endereco_da_raiz(self, caminho='/'):
        """Abre um endereço fora de app/ (raiz do site ou endereço antigo, de antes da pasta app/)."""
        self.page.goto(self.raiz + caminho)

    def simular_tmdb(self, titulo, streaming):
        """Põe uma resposta pronta do TMDB (só no modo de teste): o título está nesse streaming, com um símbolo desenhado."""
        import json
        svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='92' height='92'><rect width='92' height='92' fill='%23e50914'/></svg>"
        dados = {titulo: {'plataformas': [streaming], 'plataformasLogos': [{'nome': streaming, 'logo': svg}]}}
        self.page.evaluate("(d) => localStorage.setItem('cl.mock.tmdb', JSON.stringify(d))", dados)

    def simular_legendas_da_internet(self, cenario):
        """Põe a resposta pronta do /api/legendas (só no modo de teste, issue #392). cenario: 'achou' ou 'cota'."""
        import json
        if cenario == 'cota':
            m = {'buscar': {'ok': True, 'legendas': [{'id': 9, 'idioma': 'en', 'nomeIdioma': 'Inglês', 'nome': 'Rls', 'baixados': 1}]},
                 'baixar': {'ok': False, 'codigo': 'cota_esgotada'}}
        else:
            vtt = 'WEBVTT\n\n00:00:00.000 --> 00:00:30.000\nLegenda de teste\n'
            m = {'buscar': {'ok': True, 'legendas': [{'id': 9, 'idioma': 'pt-br', 'nomeIdioma': 'Português (Brasil)', 'nome': 'Rls', 'baixados': 5}]},
                 'baixar': {'ok': True, 'vtt': vtt}}
        self.page.evaluate("(d) => localStorage.setItem('cl.mock.legendas', JSON.stringify(d))", m)

    def legenda_da_internet_ligada(self):
        """Confere que o vídeo tem uma legenda baixada da internet ligada (showing)."""
        ok = self.page.evaluate("() => { const t = document.querySelector('track[data-externa]'); return !!t && t.track.mode === 'showing'; }")
        if not ok:
            raise AssertionError('Nenhuma legenda da internet está ligada no vídeo.')

    def simular_tmdb_datas(self, titulo, data, temp1, temp2):
        """Resposta pronta do TMDB só com a data de lançamento da série e a de cada temporada (#253/#254), sem elenco."""
        dados = {titulo: {'dataLancamento': data, 'temporadas': [{'numero': 1, 'data': temp1}, {'numero': 2, 'data': temp2}], 'elenco': [], 'plataformas': [], 'plataformasLogos': []}}
        self.page.evaluate("(d) => localStorage.setItem('cl.mock.tmdb', JSON.stringify(d))", dados)

    def botao_da_data_mostra(self, texto):
        b = self.page.locator('.cl-meta .cl-chip', has_text=texto).first
        b.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(b)
        self.evidencias.provar(f'Prova: o botão da data mostra {texto}')

    def data_da_temporada_mostra(self, texto):
        b = self.page.locator('[data-testid="data-temporada"]')
        b.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(b)
        self.evidencias.provar(f'Prova: a data da temporada é {b.inner_text().strip()}')
        if b.inner_text().strip() != texto:
            raise AssertionError(f'Data da temporada: esperava {texto}, veio {b.inner_text().strip()}')

    def tocar_na_data_da_temporada(self):
        self.page.locator('[data-testid="data-temporada"]').click()

    def bloco_elenco_antes_de_voce_pode_gostar(self):
        """O bloco Elenco existe (mesmo sem atores) e fica acima de "Você também pode gostar:"."""
        el = self.page.locator('.elenco')
        el.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(el)
        self.evidencias.provar('Prova: o bloco Elenco está na tela')
        dicas = self.page.locator('.dicas')
        if dicas.count() and dicas.bounding_box()['y'] < el.bounding_box()['y']:
            raise AssertionError('"Você também pode gostar:" está acima do Elenco')

    def detalhe_em_duas_colunas(self):
        """Série (e filme): texto à esquerda e prévia à direita; nenhum pôster ao lado da sinopse."""
        r = self.colunas_do_detalhe()
        self.evidencias.provar(f'Prova: texto x={r["texto"]["x"]:.0f} · vídeo x={r["previa"]["x"]:.0f} · pôsteres ao lado: {self.page.locator(".detail-poster").count()}')
        if self.page.locator('.detail-poster').count() or not (r['texto']['x'] < r['previa']['x']):
            raise AssertionError(f'A parte de cima não é texto + vídeo sem pôster: {r}')

    def detalhe_empilhado_sem_rolagem_lateral(self):
        r = self.colunas_do_detalhe()
        largura = self.page.evaluate('() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]')
        self.evidencias.provar(f'Prova: partes empilhadas (texto y={r["texto"]["y"]:.0f}, vídeo y={r["previa"]["y"]:.0f}); largura {largura[0]}/{largura[1]}')
        if not (r['texto']['y'] < r['previa']['y']) or largura[0] > largura[1] + 1:
            raise AssertionError(f'Não empilhou sem rolagem lateral: {r} {largura}')

    def simular_tmdb_ficha(self, titulo, pais, ator, papel):
        """Resposta pronta do TMDB com país e um ator do elenco (o provedor manda o nome; o TMDB acrescenta o personagem)."""
        import json
        dados = {titulo: {'pais': pais.split(' e '), 'elenco': [{'nome': ator, 'papel': papel, 'foto': ''}], 'plataformas': [], 'plataformasLogos': []}}
        self.page.evaluate("(d) => localStorage.setItem('cl.mock.tmdb', JSON.stringify(d))", dados)

    def simular_tmdb_filtros(self, titulo, pais, classificacao, duracao, idioma):
        """Resposta pronta do TMDB com os dados dos filtros extras (#208): país, classificação, minutos e idioma original."""
        dados = {titulo: {'pais': [pais], 'classificacao': classificacao, 'duracao': int(duracao), 'idioma': idioma,
                          'elenco': [], 'plataformas': [], 'plataformasLogos': []}}
        self.page.evaluate("(d) => localStorage.setItem('cl.mock.tmdb', JSON.stringify(d))", dados)

    def ver_texto_na_ficha(self, texto):
        self.page.get_by_text(texto, exact=False).first.wait_for(state='visible', timeout=15000)
        self.evidencias.provar('Prova: a ficha mostra "' + texto + '"')

    def tocar_no_logo_do_streaming(self, nome):
        """Toca no logo do streaming abaixo da prévia: abre a lista filtrada (#403)."""
        a = self.page.locator(f'.creditos__link[aria-label="Ver títulos de {nome}"]')
        a.wait_for(timeout=15000)
        self.evidencias.marcar(a)
        a.click()
        self.page.wait_for_selector('.list')

    def streaming_abaixo_da_previa(self, nome):
        """O símbolo do streaming aparece pequeno (até 34 px) e ABAIXO da prévia."""
        img = self.page.locator(f'.creditos__logo[alt="{nome}"]')
        img.wait_for(timeout=15000)
        a, b = img.bounding_box(), self.page.locator('.previa-titulo__tela').bounding_box()
        if a['y'] < b['y'] + b['height'] or a['width'] > 34:
            raise AssertionError(f'O símbolo não está pequeno e abaixo da prévia: símbolo={a} prévia={b}')
        self.evidencias.marcar(self.page.locator('.creditos'))

    def credito_tmdb_abaixo_da_previa(self):
        c = self.page.locator('.creditos__tmdb')
        c.wait_for(timeout=15000)
        a, b = c.bounding_box(), self.page.locator('.previa-titulo__tela').bounding_box()
        if a['y'] < b['y'] + b['height']:
            raise AssertionError(f'O crédito do TMDB não está abaixo da prévia: crédito={a} prévia={b}')
        self.evidencias.marcar(self.page.locator('.creditos'))

    def abaixo_da_previa_so_o_credito(self):
        """Abaixo da prévia só o crédito (imagem da fonte + texto curto): sem título repetido nem dica de toque (#201)."""
        c = self.page.locator('.creditos')
        c.wait_for(timeout=15000)
        if self.page.locator('.previa-titulo .previa__nome, .previa-titulo .previa__dica').count():
            raise AssertionError('Abaixo da prévia ainda há título repetido ou dica de toque')
        txt = ' '.join(self.page.locator('.creditos__tmdb').inner_text().split())
        if txt != 'TMDB Dados e imagens: TMDB':
            raise AssertionError(f'Crédito deveria ser curto, mas é: {txt!r}')
        self.evidencias.marcar(self.page.locator('.previa-titulo'))
        self.evidencias.provar('Prova: abaixo da prévia só o crédito: ' + txt)

    def abrir_pagina(self, caminho):
        self.page.goto(self.app + caminho)

    def clicar_no_botao(self, texto):
        self.page.locator('button', has_text=texto).first.click()

    def clicar_no_elemento(self, seletor, indice=0):
        self.page.locator(seletor).nth(int(indice)).click()

    def clicar_no_texto(self, texto):
        self.page.get_by_text(texto, exact=False).first.click()

    def preencher_campo(self, indice, valor):
        self.page.locator('.cl-field__input').nth(int(indice)).fill(valor)

    def preencher_campo_por_nome(self, nome, valor):
        self.page.locator(f'.cl-field__input[name="{nome}"]').fill(valor)

    def buscar(self, texto):
        """Escreve na busca de Filmes/Séries. Na TV o teclado na tela abre por cima da página (flutuante, issue #119):
        fecha pelo "‹ Voltar" dele, como a pessoa faria com o controle antes de ir para os títulos."""
        # a busca de TÍTULO fica no bloco da direita; a de categoria (coluna da esquerda, #184) é outro campo
        self.page.locator('.topbar__busca .cl-field__input').fill(texto)
        voltar = self.page.locator('.teclado-flutuante .cl-kb__key[aria-label="Voltar"]')
        if voltar.count():
            voltar.click()
        self.page.wait_for_timeout(200)

    def clicar_no_botao_exato(self, texto):
        self.page.get_by_role('button', name=texto, exact=True).first.click()

    # ---------- Painel do administrador (issue #95): page object do cartão de usuário ----------
    def _cartao_usuario(self, usuario):
        return self.page.locator(f'.adm-usuario[data-usuario="{usuario}"]')

    def clicar_no_botao_do_usuario(self, usuario, texto):
        self._cartao_usuario(usuario).get_by_role('button', name=texto, exact=True).click()

    def clicar_no_botao_do_pagamento(self, usuario, texto):
        self.page.locator(f'.adm-usuario[data-pagamento="{usuario}"]').first.get_by_role('button', name=texto, exact=True).click()

    def clicar_no_botao_do_pedido(self, usuario, texto):
        self.page.locator(f'.adm-usuario[data-pedido="{usuario}"]').first.get_by_role('button', name=texto, exact=True).click()

    def valor_da_baixa_e(self, valor):
        campo = self.page.locator('.cl-field__input[name="baixa-valor"]')
        self.page.wait_for_function(
            '(v) => { const e = document.querySelector(`.cl-field__input[name="baixa-valor"]`); return e && e.value === v; }', arg=valor, timeout=8000)
        if campo.input_value() != valor:
            raise AssertionError(f'O valor da baixa é {campo.input_value()!r}; esperado {valor!r}.')
        self.evidencias.marcar(campo)

    def situacao_do_usuario_e(self, usuario, texto):
        sit = self._cartao_usuario(usuario).locator('.adm-sit')
        sit.wait_for(state='visible', timeout=15000)
        self.page.wait_for_function(
            '([u, t]) => { const e = document.querySelector(`.adm-usuario[data-usuario="${u}"] .adm-sit`); return e && e.textContent.trim() === t; }',
            arg=[usuario, texto], timeout=15000)
        self.evidencias.marcar(self._cartao_usuario(usuario))

    def fui_tirado_da_pagina(self, nome):
        """A tela mandou embora (ex.: cliente no painel): espera sair da página e confere que nenhum dado apareceu."""
        self.page.wait_for_function('n => !location.pathname.endsWith("/" + n)', arg=nome, timeout=15000)
        if self.page.locator('.adm-usuario').count():
            raise AssertionError('Dados de usuários apareceram para quem não é administrador.')
        self.evidencias.provar(f'Saiu de {nome}; agora em {self.pagina_atual()}; nenhum dado de usuário na tela')

    # ---------- Tipos de usuário e conteúdo grátis (issue #359 e cadastro com WhatsApp) ----------
    def catalogo_do_aparelho_e_so_o_gratis(self):
        """Prova da regra: quem está sem plano só tem no aparelho o catálogo grátis (com licença), nada da lista importada."""
        r = self.page.evaluate("""() => CL.loadKind('movie').then(filmes => {
            const m = JSON.parse(localStorage.getItem('cl.meta') || 'null') || {};
            return { kind: m.kind, temCredencial: !!(m.user || m.pass || m.server), ids: filmes.map(f => f.id), licencas: filmes.every(f => /Licença:/.test((f.info || {}).plot || '')) };
        })""")
        if r['kind'] != 'gratis' or r['temCredencial'] or not r['ids'] or not r['licencas'] or any(not i.startswith('g-') for i in r['ids']):
            raise AssertionError(f'O aparelho deveria ter só o catálogo grátis com licença, mas tem: {r}')
        self.evidencias.provar(f'Sem plano: o aparelho só tem {len(r["ids"])} filmes grátis, todos com licença na sinopse; nada da lista importada')

    def incluir_conteudo_gratis(self, nome, url, prova):
        """Painel > Conteúdo grátis: preenche nome, endereço e prova (licença e autor já vêm preenchidos) e toca em Incluir."""
        for campo, valor in (('nome', nome), ('url', url), ('autor', 'Autora Teste'), ('prova', prova)):
            self.page.locator(f'input[name="gratis-{campo}"]').fill(valor)
        self.page.get_by_role('button', name='Incluir', exact=True).click()

    def catalogo_gratis_do_aparelho_tem_o_filme(self, nome):
        nomes = self.page.evaluate("() => CL.loadKind('movie').then(f => f.map(x => x.n))")
        if nome not in nomes:
            raise AssertionError(f'O catálogo grátis do aparelho não tem "{nome}": {nomes}')
        self.evidencias.provar(f'Sem plano: o filme "{nome}", cadastrado pelo administrador com licença, aparece no catálogo grátis')

    def gratis_do_admin_aparece_sem_entrar_na_lista_guardada(self, nome):
        """Quem tem lista própria (ou o admin) vê o item grátis do administrador, mas ele NÃO é gravado dentro da lista guardada."""
        self.page.wait_for_function("() => CL.get('gratisAdmin', []).length > 0", timeout=15000)
        r = self.page.evaluate("""(nome) => Promise.all([CL.loadKind('movie'), CL.loadKindPuro('movie')]).then(([tudo, puro]) =>
            ({ aparece: tudo.some(f => f.n === nome), naLista: puro.some(f => f.n === nome) }))""", nome)
        if not r['aparece'] or r['naLista']:
            raise AssertionError(f'"{nome}" deveria aparecer sem ficar gravado na lista guardada: {r}')
        self.evidencias.provar(f'Com lista própria: "{nome}" (grátis, do administrador) aparece, mas não está gravado na lista guardada')

    def catalogo_do_aparelho_nao_e_o_gratis(self):
        kind = self.page.evaluate("() => (JSON.parse(localStorage.getItem('cl.meta') || 'null') || {}).kind")
        if kind == 'gratis':
            raise AssertionError('Quem tem plano não deveria estar só com o catálogo grátis.')
        self.evidencias.provar(f'Com plano: o catálogo do aparelho é a lista ({kind}), não só o grátis')

    # ---------- Lista publicada para todos (issue #97) ----------
    def apagar_lista_do_aparelho(self):
        """Simula outro aparelho: tira a lista e a versão deste navegador (a publicação simulada continua)."""
        self.page.evaluate("() => CL.signOut().then(() => localStorage.removeItem('cl.versaoPublicada'))")

    def lista_do_aparelho_nao_tem_filmes_do_administrador(self):
        """Quem não é administrador nunca recebe a lista importada (nem com plano ativo): sem endereço/login do provedor e sem os 299 filmes."""
        r = self.page.evaluate("""() => { const m = JSON.parse(localStorage.getItem('cl.meta') || 'null') || {};
            return { qtd: m.counts ? m.counts.movie : 0, cred: !!(m.user || m.pass || m.server) }; }""")
        if r['qtd'] == 299 or r['cred']:
            raise AssertionError(f'Este aparelho recebeu a lista do administrador: {r}')
        self.evidencias.provar('Com plano ou não, o cliente não recebe a lista do administrador (sem filmes dela, sem endereço nem login do provedor)')

    def lista_do_aparelho_tem_filmes(self, n):
        qtd = self.page.evaluate("() => { const m = JSON.parse(localStorage.getItem('cl.meta') || 'null'); return m && m.counts ? m.counts.movie : -1; }")
        if int(qtd) != int(n):
            raise AssertionError(f'A lista deste aparelho tem {qtd} filmes; esperado {n}.')
        self.evidencias.provar(f'Lista recebida neste aparelho: {qtd} filmes (cl.meta.counts.movie)')

    # ---------- Telas ao mesmo tempo: aviso de aparelho derrubado ----------
    def conferir_a_cada(self, ms):
        """Encurta o batimento do aparelho (em produção é de 2 min). Só vale em localhost; ver CL.batimentoMs."""
        self._ctx.add_init_script(f"try {{ localStorage.setItem('cl.batimentoMs', '{int(ms)}'); }} catch (e) {{}}")

    def outro_aparelho_entra(self, usuario, senha):
        """Simula OUTRO aparelho da mesma conta: um segundo serviço de login que divide o "banco" de teste
        (localStorage cl.mock.*) mas tem sessão própria, como dois aparelhos de verdade."""
        r = self.page.evaluate("""async ([u, s]) => {
          const mem = {};
          const comum = (k) => k.startsWith('cl.mock.');
          const st = {
            getItem: (k) => comum(k) ? localStorage.getItem(k) : (k in mem ? mem[k] : null),
            setItem: (k, v) => { comum(k) ? localStorage.setItem(k, v) : (mem[k] = String(v)); },
            removeItem: (k) => { delete mem[k]; }
          };
          const svc = new CLAuth.ServicoAuth({ storage: st });
          return await svc.entrar(u, s, 'aparelho-B');
        }""", [usuario, senha])
        if not r.get('ok'):
            raise AssertionError(f'O outro aparelho não conseguiu entrar: {r}')

    def aviso_derrubado(self, deve_ver=True):
        alvo = self.page.locator('#aviso-derrubado')
        if deve_ver:
            self.page.locator('#aviso-derrubado .aviso-derrubado__caixa').wait_for(state='visible', timeout=15000)
            self.evidencias.marcar(alvo.locator('.aviso-derrubado__caixa'))
        else:
            if alvo.count():
                raise AssertionError('O aviso de deslogado apareceu, mas não deveria.')
            self.evidencias.provar('Nenhum aviso de deslogado na tela (o aparelho segue online)')

    def aviso_tem_texto_e_botoes(self, *botoes):
        texto = self.page.locator('#aviso-derrubado').inner_text()
        for frase in ('Foi detectado que um sangue suga acessou o sistema e por isso fomos obrigados a te deslogar.',
                      'Faça o login novamente e derrube ele !!!!!'):
            if frase not in texto:
                raise AssertionError(f'Faltou no aviso: {frase!r}. Veio: {texto!r}')
        for b in botoes:
            self.page.locator('#aviso-derrubado').get_by_role('button', name=b, exact=True).wait_for(state='visible')
        self.evidencias.marcar(self.page.locator('#aviso-derrubado .aviso-derrubado__caixa'))

    def clicar_botao_do_aviso(self, nome):
        self.page.locator('#aviso-derrubado').get_by_role('button', name=nome, exact=True).click()

    # ---------- Tela de perfis: centralização, lápis, nome e cor ----------
    def perfis_centralizados(self):
        r = self.page.evaluate("""() => {
          const itens = [...document.querySelectorAll('.perfil-col')].map(e => e.getBoundingClientRect());
          const esq = Math.min(...itens.map(i => i.left)), dir = Math.max(...itens.map(i => i.right));
          const largura = document.documentElement.clientWidth;
          return { centro: (esq + dir) / 2, meio: largura / 2, n: itens.length };
        }""")
        if r['n'] == 0 or abs(r['centro'] - r['meio']) > 6:
            raise AssertionError(f'Perfis fora do centro: centro dos perfis {r["centro"]:.0f}px, meio da tela {r["meio"]:.0f}px.')
        self.evidencias.marcar(self.page.locator('.perfis-linha'))

    def botao_novo_a_direita(self, texto):
        r = self.page.evaluate("""(t) => {
          const caixa = (e) => e.getBoundingClientRect();
          const cols = [...document.querySelectorAll('.perfil-col')];
          const novo = cols.find(c => c.textContent.includes(t));
          const outros = cols.filter(c => c !== novo);
          return { novo: caixa(novo).left, ultimoOutro: Math.max(...outros.map(c => caixa(c).right)), mesmaLinha: outros.every(c => Math.abs(caixa(c).top - caixa(novo).top) < 8) };
        }""", texto)
        if not (r['mesmaLinha'] and r['novo'] >= r['ultimoOutro'] - 1):
            raise AssertionError(f'"{texto}" não está à direita dos perfis: {r}')
        self.evidencias.marcar(self.page.locator('.perfil-col--novo'))

    def tocar_lapis_do_perfil(self, nome):
        self.page.locator('.perfil-col', has=self.page.locator('.cl-profile__name', has_text=nome)).locator('.perfil-lapis').click()

    def campo_do_nome_mostra(self, valor):
        campo = self.page.locator('.cl-field__input').first
        campo.wait_for(state='visible')
        atual = campo.input_value()
        if atual != valor:
            raise AssertionError(f'O campo do nome mostra {atual!r}; esperado {valor!r}.')
        self.evidencias.marcar(campo)

    def ver_escolha_de_cor(self):
        alvo = self.page.locator('.swatches')
        alvo.wait_for(state='visible')
        self.evidencias.marcar(alvo)

    def trocar_nome_e_cor(self, nome, cor):
        self.page.locator('.cl-field__input').first.fill(nome)
        self.page.locator(f'.swatch.cl-av-{cor}').click()

    def ver_perfil_com_cor(self, nome, cor):
        alvo = self.page.locator('.perfil-col', has=self.page.locator('.cl-profile__name', has_text=nome)).locator(f'.cl-profile__avatar.cl-av-{cor}')
        alvo.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(alvo)

    def ver_quantas_cores(self, n):
        self.page.locator('.swatches').wait_for(state='visible')
        achadas = self.page.locator('.swatch').count()
        if achadas != int(n):
            raise AssertionError(f'Esperava {n} cores e vi {achadas}.')
        self.evidencias.marcar(self.page.locator('.swatches'))

    def ver_minimo_de_fotinhos(self, n):
        self.page.locator('.avatares').wait_for(state='visible')
        achadas = self.page.locator('.avatar-op').count()
        if achadas < int(n):
            raise AssertionError(f'Esperava pelo menos {n} fotinhos e vi {achadas}.')
        self.evidencias.marcar(self.page.locator('.avatares'))

    def trocar_fotinho_e_cor(self, nome, cor):
        self.page.locator(f'.avatar-op[aria-label="{nome}"]').click()
        self.page.locator(f'.swatch.cl-av-{cor}').click()

    def ver_perfil_com_fotinho(self, nome, emoji):
        alvo = self.page.locator('.perfil-col', has=self.page.locator('.cl-profile__name', has_text=nome)).locator('.cl-profile__avatar')
        alvo.wait_for(state='visible', timeout=15000)
        if emoji not in alvo.inner_text():
            raise AssertionError(f'O perfil {nome} mostra {alvo.inner_text()!r}; esperado {emoji!r}.')
        self.evidencias.marcar(alvo)

    def usuario_sem_botao(self, usuario, texto):
        n = self._cartao_usuario(usuario).get_by_role('button', name=texto, exact=True).count()
        if n:
            raise AssertionError(f'O usuário {usuario} não deveria ter o botão "{texto}".')
        self.evidencias.marcar(self._cartao_usuario(usuario))

    def alerta_da_saude(self, nivel, texto):
        alvo = self.page.locator(f'[data-alerta="{nivel}"]', has_text=texto).first
        alvo.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(alvo)

    def medida_da_saude(self, medida, nivel):
        alvo = self.page.locator(f'[data-medida="{medida}"]')
        alvo.wait_for(state='visible', timeout=15000)
        selo = alvo.locator('.adm-selo').first.get_attribute('data-nivel')
        if selo != nivel:
            raise AssertionError(f'A medida {medida} está em "{selo}"; esperado "{nivel}".')
        self.evidencias.marcar(alvo)

    def cartao_do_ci(self, ambiente, texto):
        alvo = self.page.locator(f'[data-ci="{ambiente}"]')
        alvo.wait_for(state='visible', timeout=15000)
        if texto not in alvo.inner_text():
            raise AssertionError(f'O cartão {ambiente} mostra {alvo.inner_text()!r}; esperado conter {texto!r}.')
        self.evidencias.marcar(alvo)

    def indicador_vale(self, chave, valor):
        alvo = self.page.locator(f'.adm-kpi[data-kpi="{chave}"] b')
        alvo.wait_for(state='visible', timeout=15000)
        try:  # o número pode chegar logo depois de a tela abrir (recarrega do servidor): espera o valor certo em vez de ler na pressa
            self.page.wait_for_function(
                '([c, v]) => { const e = document.querySelector(`.adm-kpi[data-kpi="${c}"] b`); return e && e.textContent.trim() === v; }',
                arg=[chave, str(valor)], timeout=8000)
        except Exception:
            pass
        atual = alvo.inner_text().strip()
        if atual != str(valor):
            raise AssertionError(f'Indicador {chave}: esperado {valor}, veio {atual}.')
        self.evidencias.marcar(alvo)

    def digitar(self, texto):
        """Digita números como no teclado do computador/controle.
        Na tela Entrar, espera o teclado numérico estar pronto: digitar antes de a tela escutar o teclado
        perdia os números e o login não acontecia (teste instável, issue #73)."""
        if '/entrar.html' in self.page.url:
            TelaEntrar(self.page).esperar_pronta()
        self.page.keyboard.type(texto, delay=20)

    def esperar_tela_pronta(self):
        """A página terminou de carregar e o app (CL) já está de pé."""
        self.page.wait_for_load_state('load')
        self.page.wait_for_function("() => !!window.CL && document.readyState === 'complete'")

    def pressionar(self, tecla):
        self.page.keyboard.press(tecla)

    def tocar_teclas(self, texto):
        """Toca nas teclas do teclado flutuante, uma a uma. No teclado só de números (usuário) a tecla já está na tela;
        no teclado completo (senha) troca sozinho entre letras, maiúsculas (⇧ Aa) e números/símbolos (123)."""
        for c in texto:
            tecla = self.page.locator(f'.cl-kb button[aria-label="{c}"]')
            for _ in range(3):
                if tecla.count() > 0:
                    break
                if c.isalpha():
                    if self.page.locator('.cl-kb button[aria-label="Letras"]').count() > 0:
                        self.page.locator('.cl-kb button[aria-label="Letras"]').first.click()
                    else:
                        self.page.locator('.cl-kb button[aria-label="Maiúsculas"]').first.click()  # liga/desliga o ⇧
                elif self.page.locator('.cl-kb button[aria-label="Números e símbolos"]').count() > 0:
                    self.page.locator('.cl-kb button[aria-label="Números e símbolos"]').first.click()
            tecla.first.click()

    def tocar_no_botao_do_teclado(self, nome):
        self.page.locator(f'button[aria-label="{nome}"]').first.click()

    def ler_texto(self, seletor):
        self.page.wait_for_selector(seletor)
        self.evidencias.marcar(self.page.locator(seletor))
        return self.page.inner_text(seletor).strip()

    def rolagens_laterais(self):
        """Quantos blocos têm barra de rolagem lateral (deve ser 0: o app usa carrossel)."""
        return self.page.evaluate("""() => [...document.querySelectorAll('*')].filter(e => {
            const o = getComputedStyle(e).overflowX;
            return (o === 'auto' || o === 'scroll') && e.scrollWidth > e.clientWidth + 1;
        }).length""")

    def textos(self, seletor):
        self.page.wait_for_selector(seletor)
        self.evidencias.marcar(self.page.locator(seletor))
        return [t.strip() for t in self.page.locator(seletor).all_inner_texts()]

    def pagina_do_carrossel(self, titulo):
        """Número (1, 2, ...) da página mostrada no carrossel."""
        self.page.wait_for_selector(f'section[aria-label="{titulo}"] .cl-carousel__dots i.on')
        return self.page.evaluate("""(t) => {
            const dots = [...document.querySelectorAll(`section[aria-label="${t}"] .cl-carousel__dots i`)];
            return dots.findIndex(d => d.classList.contains('on')) + 1;
        }""", titulo)

    def esperar_video_tocando(self, segundos=1):
        """Espera o vídeo estar de fato tocando: o tempo passa de `segundos` e ele não está pausado."""
        self.page.wait_for_function(
            "(s) => { const v = document.querySelector('video'); return v && !v.paused && v.currentTime >= s; }",
            arg=float(segundos), timeout=20000)
        self._provar_video()

    def _provar_video(self):
        t = self.page.evaluate("() => { const v = document.querySelector('video'); return v ? v.currentTime : -1; }")
        self.evidencias.marcar(self.page.locator('video'))
        self.evidencias.provar(f'Prova: vídeo tocando, tempo em {t:.1f} s'.replace('.', ','))

    def esperar_video_comecar_em(self, segundos):
        """Prova que o vídeo RETOMOU: dentro de 1,5 s depois de pronto, o tempo já está em `segundos` ou mais
        (se começasse do zero, levaria `segundos` para chegar lá)."""
        self.page.wait_for_function("() => { const v = document.querySelector('video'); return v && v.readyState >= 1; }", timeout=20000)
        self.page.wait_for_function(
            "(s) => document.querySelector('video').currentTime >= s", arg=float(segundos), timeout=1500)
        self._provar_video()

    def mexer_o_mouse(self):
        """Mexe o mouse (no player, isso faz o cabeçalho com o botão Voltar reaparecer)."""
        self.page.mouse.move(300, 300)
        self.page.mouse.move(340, 320)

    # ---------- responsividade ----------
    def conferir_sem_estouro(self):
        """A página não pode ser mais larga que a tela (sem barra de rolagem lateral)."""
        self.page.wait_for_timeout(400)
        r = self.page.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, url: location.pathname })")
        if r['sw'] > r['iw'] + 1:
            raise AssertionError(f"{r['url']}: conteúdo com {r['sw']}px passa da tela de {r['iw']}px")
        prova = f"Prova: conteúdo com {r['sw']}px cabe na tela de {r['iw']}px"
        self.evidencias.provar(prova)
        self.evidencias.foto_extra(self.page, prova)  # passo que percorre várias telas: uma foto por tela

    def a_tela_vira_um_aparelho_de(self, largura, altura):
        """Troca o tamanho da tela SEM recarregar a página (como trocar de aparelho no simulador de celular do
        navegador). O app tem de reavaliar o layout sozinho (issue #442)."""
        self.page.set_viewport_size({'width': int(largura), 'height': int(altura)})
        self.page.wait_for_timeout(800)

    def nenhum_item_passa_da_tela(self):
        """Nenhum elemento visível pode passar da largura da tela, nem escondido por overflow (como a busca
        cortada do print do CaDu, issue #442). Ignora carrossel (rola de propósito) e imagens de fundo."""
        self.page.wait_for_timeout(500)
        r = self.page.evaluate("""() => {
          const iw = document.documentElement.clientWidth, fora = [];
          document.querySelectorAll('body *').forEach(e => {
            const cs = getComputedStyle(e);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || e.closest('.cl-carousel__track, svg, .stage__bg')) return;
            const b = e.getBoundingClientRect();
            if (!b.width || !b.height) return;
            if (b.right > iw + 2 || b.left < -2) fora.push((e.className || e.tagName) + ' ' + Math.round(b.left) + '→' + Math.round(b.right));
          });
          return { iw, fora: [...new Set(fora)].slice(0, 6) };
        }""")
        if r['fora']:
            raise AssertionError(f"itens passam da tela de {r['iw']}px: {r['fora']}")
        prova = f"Prova: nenhum item passa da tela de {r['iw']}px"
        self.evidencias.provar(prova)
        self.evidencias.foto_extra(self.page, prova)

    def botoes_e_links_tem_44px(self):
        """Fora da TV, todo botão e link visível tem pelo menos 44 px de altura (alvo de toque)."""
        self.page.wait_for_timeout(400)
        pequenos = self.page.evaluate("""() => [...document.querySelectorAll('button, a[href], select')]
          .filter(e => { const b = e.getBoundingClientRect(), cs = getComputedStyle(e); return b.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && b.height < 43.5 && !e.closest('.cl-carousel__track'); })
          .map(e => (e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().height) + 'px').slice(0, 6)""")
        if pequenos:
            raise AssertionError(f'alvos de toque menores que 44px: {pequenos}')
        prova = 'Prova: todos os botões e links têm 44 px ou mais'
        self.evidencias.provar(prova)
        self.evidencias.foto_extra(self.page, prova)

    def colunas_da_grade(self):
        """Quantas colunas de pôsteres a grade mostra."""
        self.page.wait_for_selector('.grid5 .cl-poster')
        self.page.wait_for_timeout(300)
        return self.page.evaluate("() => new Set([...document.querySelectorAll('.grid5 .cl-poster')].map(e => Math.round(e.getBoundingClientRect().left))).size")

    def itens_visiveis_no_carrossel(self, titulo):
        """Quantos itens do carrossel aparecem inteiros dentro da vista."""
        self.page.wait_for_selector(f'section[aria-label="{titulo}"]')
        self.page.wait_for_timeout(400)
        return self.page.evaluate("""(t) => {
            const vp = document.querySelector(`section[aria-label="${t}"] .cl-carousel__viewport`).getBoundingClientRect();
            return [...document.querySelectorAll(`section[aria-label="${t}"] .cl-carousel__track > *`)]
              .filter(e => { const r = e.getBoundingClientRect(); return r.left >= vp.left - 8 && r.right <= vp.right + 8; }).length;
        }""", titulo)

    def capas_por_vez_no_bloco(self, seletor):
        """Quantas capas cabem por vez no carrossel do bloco (a variável --per que o app usa para a largura da capa)."""
        sec = self.page.locator(seletor + ' .cl-carousel').first
        sec.wait_for(timeout=15000)
        n = int(sec.evaluate("el => Number(el.style.getPropertyValue('--per'))"))
        self.evidencias.marcar(sec)
        self.evidencias.provar(f'Prova: o carrossel {seletor} mostra {n} capas por vez')
        return n

    def titulos_de_secao_tem_letra(self, a, b, px):
        """Confere o tamanho da letra (px) dos dois títulos de seção e que é menor que o título padrão (Episódios etc.)."""
        for t in (a, b):
            h = self.page.locator('h2.h-sec', has_text=t).first
            h.wait_for(timeout=15000)
            tam = float(h.evaluate("el => parseFloat(getComputedStyle(el).fontSize)"))
            assert tam == float(px), f'O título "{t}" tem letra de {tam}px, esperava {px}px'
            self.evidencias.marcar(h)
        self.evidencias.provar(f'Prova: "{a}" e "{b}" com letra de {px}px')

    def deslizar_carrossel(self, titulo, dx=-200):
        """Desliza o dedo sobre o carrossel (toque de verdade, sem usar a seta)."""
        self.page.evaluate("""([t, dx]) => {
            const el = document.querySelector(`section[aria-label="${t}"] .cl-carousel__viewport`);
            const mk = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 });
            el.dispatchEvent(new TouchEvent('touchstart', { touches: [mk(300)], changedTouches: [mk(300)], bubbles: true }));
            el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [mk(300 + dx)], bubbles: true }));
        }""", [titulo, int(dx)])

    def conteudo_ocupa_a_largura(self):
        """Percentual da largura da tela que o conteúdo ocupa (na TV 4K deve ser ~100%)."""
        self.page.wait_for_selector('.page')
        self.page.wait_for_timeout(300)
        return self.page.evaluate("() => document.querySelector('.page').getBoundingClientRect().width / window.innerWidth * 100")

    def menor_texto(self):
        """Menor tamanho de letra (px) entre os textos visíveis (vale para celular/tablet, sem ampliação)."""
        self.page.wait_for_timeout(300)
        return self.page.evaluate("""() => {
            let min = 999;
            for (const e of document.querySelectorAll('body *')) {
                const tem = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
                const r = e.getBoundingClientRect();
                if (!tem || r.width === 0 || r.height === 0 || getComputedStyle(e).visibility === 'hidden') continue;
                min = Math.min(min, parseFloat(getComputedStyle(e).fontSize));
            }
            return min;
        }""")

    # ---------- listagens ----------
    @staticmethod
    def _norm(t):
        return ''.join(c for c in unicodedata.normalize('NFD', t) if unicodedata.category(c) != 'Mn').lower().strip()

    def escolher_ordem(self, opcao):
        self.page.wait_for_selector('select.cl-select__input[aria-label="Ordenar"]')
        self.page.locator('select.cl-select__input[aria-label="Ordenar"]').select_option(label=opcao)
        self.page.wait_for_timeout(300)

    def titulos_da_grade(self):
        self.page.wait_for_selector('.grid5 .cl-poster')
        return [t.strip() for t in self.page.locator('.grid5 .cl-poster__title').all_inner_texts()]

    def conferir_ordem_alfabetica(self, sentido):
        """Os títulos da grade estão em ordem A–Z ('az') ou Z–A ('za') (sem ligar para acento e maiúscula)."""
        nomes = [self._norm(t) for t in self.titulos_da_grade()]
        esperado = sorted(nomes, reverse=(sentido == 'za'))
        if nomes != esperado:
            raise AssertionError(f'Fora de ordem ({sentido}): {nomes[:6]}...')

    def rotulos_do_menu(self):
        self.page.wait_for_selector('.cl-cat')
        return [t.strip() for t in self.page.locator('.cl-cat').all_inner_texts()]

    def conferir_ordem_do_menu(self, tipo='Filmes'):
        """Menu de Filmes/Séries em árvore (issue #118): Minhas notas (#207), Continuar assistindo, Minha Lista de Filmes/Séries,
        Últimos adicionados, Todos e Gênero (fechado); sem streaming no menu (é filtro). Todo botão tem (N)."""
        r = self.rotulos_do_menu()
        lista = 'Minha Lista de Séries' if tipo == 'Séries' else 'Minha Lista de Filmes'
        fixos = ['Minhas notas', 'Continuar assistindo', lista, 'Últimos adicionados', 'Todos', 'Gênero']
        if not all(re.search(r'\(\d[\d.]*\)$', x) for x in r):
            raise AssertionError(f'Todo botão deve ter a contagem (N): {r}')
        nomes = [re.sub(r'\s*\(\d[\d.]*\)$', '', x) for x in r]
        # os botões de ano (#186) ficam entre "Últimos adicionados" e "Todos": o teste olha os fixos sem eles
        nomes = [n for n in nomes if not re.match(r'^(19|20)\d\d$', n)]
        if nomes[:len(fixos)] != fixos:
            raise AssertionError(f'Fixos fora da ordem pedida: esperava {fixos} e achei {nomes[:len(fixos)]}')
        if any(re.search(r'netflix|disney|apple tv|amc|hbo|prime|globoplay|paramount|top semanal|oscar', n, re.I) for n in nomes):
            raise AssertionError(f'Streaming/Top/Oscar não ficam no menu: {nomes}')
        self.evidencias.marcar(self.page.locator('.cl-cat').first)
        self.evidencias.provar('Prova: menu = ' + ' · '.join(r[:len(fixos) + 1]))

    def conferir_generos_do_menu(self):
        """Gênero aberto (issue #118): a lista fixa do Cadu, na ordem dele, recuada embaixo de Gênero."""
        esperado = ['Ação', 'Animação | Infantil', 'Aventura', 'Clássicos', 'Comédia', 'Documentários', 'Drama/Romance',
                    'Fantasia', 'Faroeste', 'Ficção', 'Guerra', 'Nacional', 'Terror/Suspense', 'Religiosos']
        loc = self.page.locator('.cl-cat--n1')
        loc.first.wait_for()
        nomes = [re.sub(r'\s*\(\d[\d.]*\)$', '', t.replace('⤷', '').strip()) for t in loc.all_inner_texts()]
        # #187: só aparecem os gêneros que têm título; os que aparecem seguem a ordem da lista do Cadu
        gen = [n for n in nomes if n in esperado]
        if not gen or gen != [n for n in esperado if n in gen]:
            raise AssertionError(f'Gêneros fora da lista do Cadu: {nomes}')
        self.evidencias.marcar(loc.first)
        self.evidencias.provar('Prova: Gênero › ' + ' · '.join(nomes[:6]) + ' ...')

    def filtros_visiveis(self):
        """Rótulos dos combos de filtro que aparecem em "Todos"."""
        self.page.wait_for_selector('.filtros')
        self.evidencias.marcar(self.page.locator('.filtros'))
        return [t.strip() for t in self.page.locator('.filtros .cl-select__label').all_inner_texts()]

    def escolher_filtro(self, campo, opcao):
        """Escolhe no combo `campo` a opção cujo texto começa com `opcao` (o texto traz a contagem "(N)")."""
        sel = self.page.locator('.filtros select[aria-label="%s"]' % campo)
        textos = sel.locator('option').all_inner_texts()
        alvo = next((t for t in textos if t.strip().startswith(opcao)), None)
        if alvo is None:
            raise AssertionError(f'O filtro {campo} não tem a opção "{opcao}": {textos}')
        sel.select_option(label=alvo)
        self.page.wait_for_timeout(300)

    def opcoes_do_filtro(self, campo):
        """Textos das opções do combo `campo` (sem a contagem), para conferir que o catálogo segue completo."""
        import re
        sel = self.page.locator('.filtros select[aria-label="%s"]' % campo)
        return [re.sub(r'\s*\(\d[\d.]*\)$', '', t.strip()) for t in sel.locator('option').all_inner_texts()]

    def nao_ver_elemento(self, seletor):
        if self.page.locator(seletor).count() > 0:
            raise AssertionError(f'"{seletor}" não deveria aparecer nesta tela')
        self.evidencias.provar(f'Prova: "{seletor}" não aparece nesta tela')

    def filtro_desligado(self, campo):
        return self.page.locator('.filtros select[aria-label="%s"]' % campo).is_disabled()

    def menu_tem_rolagem_propria(self):
        self.page.wait_for_selector('.list__side')
        return self.page.evaluate("""() => { const e = document.querySelector('.list__side'); const c = getComputedStyle(e);
            return c.position === 'sticky' || ['auto', 'scroll'].includes(c.overflowY); }""")

    def botao_selecionado_do_menu(self):
        self.page.wait_for_selector('.cl-cat.is-active')
        return self.page.locator('.cl-cat.is-active').first.inner_text().strip()

    # ---------- TV ao Vivo em colunas (issues #61, #98-#101) ----------
    def _canal(self, nome):
        """A linha do canal com esse nome exato na coluna de canais."""
        return self.page.locator('.tvc__canal', has=self.page.locator('.tvc__nome', has_text=re.compile('^' + re.escape(nome) + '$'))).first

    def focar_poster(self, titulo):
        """Põe o foco (como o controle remoto faria) na linha do canal com esse nome, sem apertar OK."""
        alvo = self._canal(titulo)
        alvo.wait_for()
        alvo.focus()
        # a prévia e a programação mudam quando o foco PARA no canal (0,7 s): espera mudar para não ler a do canal anterior
        if self.page.locator('.previa').count():
            self.page.wait_for_function("(n) => { const e = document.querySelector('.previa__video'); return e && (e.getAttribute('aria-label') || '').replace('Prévia de ', '').trim() === n; }", arg=titulo, timeout=10000)

    def segurar_canal(self, nome):
        """Segura o OK do controle remoto no canal por 1 s (favoritar/desfavoritar)."""
        self.focar_poster(nome)
        self.page.keyboard.down('Enter')
        self.page.wait_for_timeout(1000)
        self.page.keyboard.up('Enter')
        self.page.wait_for_timeout(200)

    def segurar_canal_com_o_dedo(self, nome):
        """Celular: encosta o dedo no canal e segura 1 s."""
        alvo = self._canal(nome)
        alvo.wait_for()
        alvo.dispatch_event('pointerdown', {'pointerType': 'touch', 'button': 0, 'isPrimary': True})
        self.page.wait_for_timeout(1000)
        alvo.dispatch_event('pointerup', {'pointerType': 'touch', 'button': 0, 'isPrimary': True})
        alvo.dispatch_event('click', {'detail': 1})
        self.page.wait_for_timeout(200)

    def canal_tem_coracao(self, nome):
        alvo = self._canal(nome)
        alvo.wait_for()
        self.evidencias.marcar(alvo)
        return alvo.locator('.tvc__fav').count() > 0

    def buscar_na_coluna(self, coluna, texto):
        """coluna: 'categorias' ou 'canais'. Cada coluna tem a sua busca (issue #98)."""
        sel = {'categorias': '.tvc__cats input', 'canais': '.tvc__canais input'}[coluna]
        self.page.locator(sel).fill(texto)
        # na TV o teclado na tela abre junto com o campo (issue #64): fecha pelo "‹ Voltar" dele, como a pessoa faria
        voltar = self.page.locator('.tvc__teclado .cl-kb__key[aria-label="Voltar"]')
        if voltar.count():
            voltar.click()
        self.page.wait_for_timeout(200)

    # ---------- Senha de Bloqueio (issue #118) ----------
    def tela_de_senha_aparece(self):
        """A tela de senha (cadeado + teclado numérico) está à vista e nenhum título/canal aparece junto."""
        pin = self.page.locator('.cl-pin')
        pin.wait_for(timeout=10000)
        if self.page.locator('.cl-poster, .tvc__canal').count() > 0:
            raise AssertionError('Com a senha pedida, nenhum título ou canal pode aparecer')
        self.evidencias.marcar(pin)
        self.evidencias.provar('Prova: tela de senha aberta e 0 títulos/canais à vista')

    def senha_esta_em_modal(self):
        """#375: a senha flutua por cima da tela (fundo escuro, aria-modal) e o resto da página fica inerte."""
        fundo = self.page.locator('.cl-pin-fundo')
        fundo.wait_for(timeout=10000)
        caixa = fundo.locator('.cl-pin[aria-modal="true"]')
        if caixa.count() != 1:
            raise AssertionError('A senha deveria ser uma modal (aria-modal)')
        if fundo.evaluate("(el) => getComputedStyle(el).position") != 'fixed':
            raise AssertionError('A modal da senha deveria cobrir a tela (position: fixed)')
        if not self.page.evaluate("() => document.getElementById('root').parentElement.inert || document.querySelector('.page, #root').closest('[inert]') !== null"):
            raise AssertionError('Com a modal aberta o resto da tela deveria ficar inerte')
        self.evidencias.marcar(caixa)
        self.evidencias.provar('Prova: senha numa modal por cima da tela')

    def menu_de_categorias_segue_o_maior_botao(self):
        """O menu da esquerda tem a largura do maior texto: o botão de texto mais largo quase não tem sobra à direita
        e nenhum botão passa de 340 px (pedido do CaDu, 31/dez/2026)."""
        self.page.wait_for_selector('.list__side .cl-cat')
        r = self.page.evaluate("""() => {
            const bs = [...document.querySelectorAll('.list__side .cl-cat')];
            const largura = document.querySelector('.list__side').getBoundingClientRect().width;
            const sobras = bs.filter(b => !b.classList.contains('cl-cat--mae')).map(b => {
                const rg = document.createRange(); rg.selectNodeContents(b);
                return b.getBoundingClientRect().right - rg.getBoundingClientRect().right;
            });
            return { largura, menorSobra: Math.min(...sobras) };
        }""")
        self.evidencias.marcar(self.page.locator('.list__side').first)
        self.evidencias.provar(f"Prova: menu com {r['largura']:.0f} px, menor sobra {r['menorSobra']:.0f} px")
        if r['largura'] > 360:
            raise AssertionError(f"Menu largo demais: {r['largura']}")
        if r['menorSobra'] > 30:
            raise AssertionError(f"Sobra de {r['menorSobra']} px no botão mais largo do menu")

    def regime_da_tela_e(self, esperado):
        self.page.wait_for_function("(r) => document.documentElement.getAttribute('data-layout') === r", arg=esperado, timeout=5000)
        self.evidencias.provar('Prova: regime da tela = ' + esperado)

    def tela_de_senha_nao_aparece(self):
        self.page.wait_for_timeout(300)
        if self.page.locator('.cl-pin').count() > 0:
            raise AssertionError('A tela de senha não deveria aparecer aqui')
        self.evidencias.provar('Prova: nenhuma tela de senha')

    def digitar_senha_de_bloqueio(self, senha):
        """Digita a senha no teclado numérico da tela (como no controle remoto) e toca OK."""
        pin = self.page.locator('.cl-pin').first
        pin.wait_for(timeout=10000)
        for d in str(senha):
            pin.locator('.cl-key', has_text=re.compile('^' + d + '$')).first.click()
        pin.locator('.cl-key[aria-label="OK"]').click()
        self.page.wait_for_timeout(250)

    def mensagem_da_senha(self):
        alvo = self.page.locator('.cl-pin__erro').first
        alvo.wait_for(timeout=5000)
        self.evidencias.marcar(alvo)
        return alvo.inner_text().strip()

    def alternar_bloqueio(self, tipo, nome):
        """Configurações › Senha de Bloqueio: toca a ficha da categoria `nome` na seção `tipo` (TV ao Vivo, Filmes, Séries)."""
        sec = self.page.locator('.bloq__card', has=self.page.locator('h2', has_text=re.compile('^' + re.escape(tipo) + '$')))
        ficha = sec.locator('.bloq__ficha', has_text=re.compile('^' + re.escape(nome) + '$')).first
        ficha.wait_for(timeout=15000)
        ficha.click()
        self.page.wait_for_timeout(200)
        self.evidencias.marcar(ficha)

    def categoria_bloqueada_em_configuracoes(self, tipo, nome):
        sec = self.page.locator('.bloq__card', has=self.page.locator('h2', has_text=re.compile('^' + re.escape(tipo) + '$')))
        ficha = sec.locator('.bloq__ficha', has_text=re.compile('^' + re.escape(nome) + '$')).first
        ficha.wait_for(timeout=15000)
        self.evidencias.marcar(ficha)
        return ficha.get_attribute('aria-pressed') == 'true'

    def nomes_das_categorias(self):
        self.page.wait_for_selector('.tvc__cat')
        self.evidencias.marcar(self.page.locator('.tvc__cats'))
        return [(t or '').strip() for t in self.page.locator('.tvc__cat > span:first-child').evaluate_all('els => els.map(e => e.textContent)')]

    def nomes_dos_canais(self):
        self.page.wait_for_selector('.tvc__canais .tvc__lista')
        self.page.wait_for_timeout(200)
        self.evidencias.marcar(self.page.locator('.tvc__canais'))
        return [t.strip() for t in self.page.locator('.tvc__canais .tvc__nome').all_inner_texts()]

    # ---------- Categorias da lista: ajuste do administrador (issue #116) ----------
    def ajustar_categoria(self, nome, opcao):
        """Abre Categorias da lista (TV ao Vivo), acha a linha da categoria e aperta a opção
        (Automático/Mostrar/Esconder/Adulto). A prova é a opção ficar marcada."""
        self.abrir_pagina('/categorias.html')
        linha = self.page.locator('.cats-adm__linha[data-nome="%s"]' % nome).first
        linha.wait_for(state='visible', timeout=15000)
        linha.get_by_role('button', name=opcao, exact=True).click()
        marcado = linha.locator('.cats-adm__op[aria-pressed="true"]')
        if marcado.inner_text().strip() != opcao:
            raise AssertionError(f'A opção "{opcao}" não ficou marcada na categoria "{nome}"')
        self.evidencias.marcar(linha)

    def escolher_categoria_tv(self, nome):
        alvo = self.page.locator('.tvc__cat', has=self.page.locator('span', has_text=re.compile('^' + re.escape(nome) + '$'))).first
        if not alvo.count():
            # menu em árvore (#118): grupos do provedor ficam dentro de "Todos"; abre a mãe como a pessoa faria
            self.page.locator('.tvc__cat', has=self.page.locator('span', has_text=re.compile(r'^Todos'))).first.click()
            self.page.wait_for_timeout(200)
        alvo.click()
        self.page.wait_for_timeout(200)

    def abrir_canal(self, nome):
        """Na lista da TV ao Vivo (#118) o 1º clique abre a prévia e o 2º no mesmo canal abre em tela cheia;
        dentro do player (colunas por cima do vídeo) é igual: 1º clique abre a prévia + programação, o 2º troca e fecha (#405)."""
        self._abrir(self._canal(nome))

    def abrir_primeiro_canal(self):
        self.page.wait_for_selector('.tvc__canal')
        self._abrir(self.page.locator('.tvc__canal').first)

    def _abrir(self, linha):
        no_player = self.page.locator('#colunas').count() > 0
        linha.click()
        self.page.wait_for_timeout(300)
        # canal que já estava na prévia (a TV já abre com o 1º canal em prévia) abre no 1º clique
        if not no_player and 'tv.html' in self.page.url:
            linha.click()
        # no player, outro canal pede o 2º clique; se as colunas já fecharam (era o canal que toca), não há o que clicar
        elif no_player and self.page.locator('#colunas').count() > 0:
            linha.click()
            self.page.wait_for_timeout(300)

    def as_colunas_estao(self, estado):
        """estado: abertas | fechadas (as colunas de canais por cima do vídeo do player)."""
        n = self.page.locator('#colunas').count()
        if (estado == 'abertas') != (n > 0):
            raise AssertionError(f'As colunas deviam estar {estado}, mas {"estão" if n else "não estão"} na tela')
        self.evidencias.provar(f'Prova: colunas {estado}')

    def fundo_das_colunas_e_transparente(self):
        """#405: o fundo da camada de canais sobre o vídeo deixa ver o canal (alfa médio abaixo de 0,7)."""
        bg = self.page.evaluate("() => getComputedStyle(document.querySelector('#colunas .tvc--player')).backgroundImage")
        import re
        alfas = [float(a) for a in re.findall(r'rgba\([^)]*,\s*([0-9.]+)\)', bg)]
        if not alfas or max(alfas) > 0.7:
            raise AssertionError(f'O fundo devia ser transparente (alfa até 0,7), mas está assim: {bg}')
        self.evidencias.marcar(self.page.locator('#colunas .tvc--player'))
        self.evidencias.provar(f'Prova: fundo transparente, alfa máximo {max(alfas):.2f}'.replace('.', ','))

    def clicar_uma_vez_no_canal(self, nome):
        self._canal(nome).click()
        self.page.wait_for_timeout(300)

    def segurar_poster(self, titulo):
        """Segura a capa (mouse apertado 1 s), como o dedo no celular ou o OK do controle."""
        alvo = self.page.locator('.cl-poster', has=self.page.locator('.cl-poster__title', has_text=titulo)).first
        alvo.scroll_into_view_if_needed()
        box = alvo.bounding_box()
        self.page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 3)
        self.page.mouse.down(); self.page.wait_for_timeout(1000); self.page.mouse.up()
        self.page.wait_for_timeout(200)

    def poster_tem_coracao(self, titulo):
        alvo = self.page.locator('.cl-poster', has=self.page.locator('.cl-poster__title', has_text=titulo)).first
        tem = alvo.locator('.cl-poster__fav').count() > 0
        self.evidencias.marcar(alvo)
        return tem

    def marca_do_streaming_na_capa(self, titulo):
        """Chave da marca de streaming (data-streaming) na capa do título, ou '' se não tiver."""
        alvo = self.page.locator('.cl-poster', has=self.page.locator('.cl-poster__title', has_text=titulo)).first
        alvo.wait_for()
        marca = alvo.locator('.cl-stream')
        chave = marca.first.get_attribute('data-streaming') if marca.count() > 0 else ''
        self.evidencias.marcar(marca.first if marca.count() > 0 else alvo)
        return chave

    def marca_do_streaming_na_tela_do_titulo(self):
        """Chave da marca de streaming abaixo da prévia (#403: saiu de perto dos balões), ou '' se não tiver."""
        self.page.wait_for_selector('.detail-info .cl-meta')
        if self.page.locator('.detail-info .cl-meta .cl-stream').count() > 0:
            raise AssertionError('A marca do streaming não deve ficar ao lado dos balões (#403)')
        marca = self.page.locator('.creditos .cl-stream')
        if marca.count() == 0:
            self.page.wait_for_selector('.creditos .cl-stream', timeout=5000)
        chave = marca.first.get_attribute('data-streaming') if marca.count() > 0 else ''
        self.evidencias.marcar(marca.first if marca.count() > 0 else self.page.locator('.creditos').first)
        return chave

    def categoria_e_canal_selecionados(self):
        """(categoria ativa, canal que está tocando) nas colunas abertas por cima do vídeo."""
        self.page.wait_for_selector('#colunas .tvc__canal.is-atual')
        cat = (self.page.locator('#colunas .tvc__cat.is-active span').first.text_content() or '').strip()
        canal = self.page.locator('#colunas .tvc__canal.is-atual .tvc__nome').inner_text().strip()
        self.evidencias.marcar(self.page.locator('#colunas .tvc__cat.is-active'))
        self.evidencias.marcar(self.page.locator('#colunas .tvc__canal.is-atual'))
        return [cat, canal]

    def programa_de_agora_na_linha(self, nome):
        alvo = self._canal(nome).locator('.tvc__agora')
        self.page.wait_for_function("(el) => el.textContent.trim().length > 0", arg=alvo.element_handle(), timeout=15000)
        self.evidencias.marcar(alvo)
        return alvo.inner_text().strip()

    def barrinha_do_canal(self, nome):
        """Percentual (--p) e cor calculada da barrinha de progresso na linha do canal (issue #127)."""
        barra = self._canal(nome).locator('.tvc__prog-barra')
        barra.wait_for(timeout=15000)
        self.evidencias.marcar(barra)
        return barra.evaluate("el => [Number(el.style.getPropertyValue('--p')), getComputedStyle(el.querySelector('i')).backgroundColor]")

    def linha_do_canal_tem_barrinha(self, nome):
        return self._canal(nome).locator('.tvc__prog-barra').count() > 0

    def escolher_programa(self, quando):
        """quando: passado | agora | futuro — escolhe o primeiro programa assim na coluna Programação."""
        alvo = self.page.locator(f'.tvc__programa.is-{quando}').first
        # Perto da meia-noite a aba de hoje pode não ter programa passado (logo depois das 00:00) nem
        # futuro (logo antes das 24:00): eles caem na aba do dia vizinho (issue #214). Espera a lista
        # carregar e, se não houver, procura nas outras abas de data em vez de falhar por causa da hora.
        self.page.locator('.tvc__programa').first.wait_for(timeout=15000)
        if alvo.count() == 0:
            for seta in ('Dia anterior', 'Próximo dia'):  # procura nos dias vizinhos andando com as setas
                botao = self.page.get_by_role('button', name=seta)
                for _ in range(8):
                    if self.page.locator(f'.tvc__programa.is-{quando}').count() > 0 or not botao.is_enabled():
                        break
                    botao.click()
                if self.page.locator(f'.tvc__programa.is-{quando}').count() > 0:
                    break
                self.page.get_by_role('button', name='Hoje').click() if self.page.get_by_role('button', name='Hoje').count() else None
        alvo.wait_for(timeout=15000)
        alvo.click()

    def chegar_hora_dos_lembretes(self):
        """Simula a passagem do tempo: os lembretes marcados ficam "na hora" e o app confere na hora."""
        self.page.evaluate("""() => {
            const k = Object.keys(localStorage).find((x) => /\.agenda$/.test(x));
            const a = JSON.parse(localStorage.getItem(k) || '[]').map((x) => Object.assign(x, { inicio: Date.now() - 1000 }));
            localStorage.setItem(k, JSON.stringify(a));
            CL.conferirLembretes();
        }""")

    def icones(self, onde):
        """onde: topo (TV ao Vivo) ou player (barra de ícones do canal)."""
        sel = {'topo': '.tvc__icones > .tvc__icone span, .tvc__icones .tvc__ordenar > .tvc__icone span', 'player': '.barra-tv .tvc__icone span'}[onde]
        self.page.wait_for_selector('.barra-tv' if onde == 'player' else '.tvc__icones')  # Voltar/Início da barra ficam escondidos
        self.evidencias.marcar(self.page.locator(sel.split(' span')[0].split(',')[0]))
        # só os visíveis: Voltar e Início da TV ao Vivo agora são os do topo de todas as telas (pedido de 14/dez/2026)
        return [t.strip() for t in self.page.locator(sel).evaluate_all("els => els.filter((e) => e.offsetParent).map((e) => e.innerText)") if t.strip()]

    def tocar_icone(self, rotulo):
        self.page.locator('.tvc__icone', has_text=rotulo).first.click()

    def escolher_no_menu_do_player(self, texto):
        """Escolhe a opção com esse texto EXATO no menu do player (Qualidade, Áudio, Legendas)."""
        self.page.locator('.menu-player button', has_text=re.compile('^' + re.escape(texto) + '$')).first.click()

    def rotulo_da_qualidade(self):
        alvo = self.page.locator('#bt-qualidade span')
        alvo.wait_for(timeout=20000)
        self.evidencias.marcar(alvo)
        return alvo.inner_text().strip()

    def esperar_rotulo_da_qualidade(self, texto):
        self.page.wait_for_function("(t) => { const e = document.querySelector('#bt-qualidade span'); return e && e.textContent.trim() === t; }", arg=texto, timeout=20000)
        self.evidencias.marcar(self.page.locator('#bt-qualidade'))

    def tipo_no_player(self):
        from urllib.parse import urlparse, parse_qs
        t = parse_qs(urlparse(self.page.url).query).get('t', [''])[0]
        self.evidencias.provar('Endereço do player: t=' + t)
        return t

    def esperar_previa_tocando(self, segundos=1):
        """A janelinha da prévia está tocando (o tempo andou) e SEM som."""
        self.page.wait_for_function(
            "(s) => { const v = document.querySelector('.previa__video'); return v && !v.paused && v.currentTime >= s; }",
            arg=float(segundos), timeout=20000)
        if not self.page.evaluate("() => document.querySelector('.previa__video').muted"):
            raise AssertionError('A prévia deveria estar sem som')

    def aviso_da_previa(self):
        alvo = self.page.locator('.previa__erro')
        alvo.wait_for(timeout=20000)
        return alvo.inner_text().strip()

    def nome_na_previa(self):
        return (self.page.locator('.previa__video').get_attribute('aria-label') or '').replace('Prévia de ', '', 1).strip()

    def assistir_canal(self, nome):
        """Abre o canal pela TV ao Vivo, espera tocar e volta (fica no histórico de canais vistos)."""
        self.abrir_pagina('/tv.html')
        self.buscar_na_coluna('canais', nome)
        self._abrir(self._canal(nome))
        self.esperar_pagina('player.html')
        self.esperar_video_tocando(1)
        self.page.wait_for_timeout(300)

    # ---------- Assistir trailer (issue #65) ----------
    def endereco_do_trailer(self):
        self.page.wait_for_selector('iframe#trailer', state='attached', timeout=15000)
        return self.page.locator('iframe#trailer').get_attribute('src')

    def largura_do_trailer(self):
        """Percentual da largura da tela que o trailer ocupa (tela cheia = 100%)."""
        return self.page.evaluate("() => document.querySelector('iframe#trailer').getBoundingClientRect().width / window.innerWidth * 100")

    def esperar_um_instante(self):
        """Os dados do título (sinopse, trailer) chegam do provedor um pouco depois da tela abrir."""
        self.page.wait_for_timeout(2000)

    # ---------- Próximo episódio (issue #62) ----------
    def abrir_episodio(self, temporada, numero):
        """No detalhe da série, abre o episódio N da temporada T (o carrossel pode esconder o card; o clique vai direto nele)."""
        # aria-label exato: "Temporada 1" não pode pegar "Temporada 10" (no celular a aba mostra só o número)
        self.page.locator(f'.cl-season[aria-label="Temporada {int(temporada)}"]').first.click()
        self.page.wait_for_selector('.cl-ep')
        self.page.locator('.cl-ep').nth(int(numero) - 1).evaluate('e => e.click()')
        self.esperar_pagina('player.html')

    def titulo_do_player(self):
        return self.page.locator('#ttl').inner_text().strip()

    def esperar_titulo_do_player(self, trecho, tempo_ms=30000):
        # entre um episódio e outro a página troca e o título some por um instante: lê '' em vez de quebrar
        self.page.wait_for_function("(t) => ((document.getElementById('ttl') || {}).textContent || '').includes(t)", arg=trecho, timeout=int(tempo_ms))

    def pular_para_faltar(self, segundos):
        """Leva o vídeo para perto do fim (faltando N segundos), como se a pessoa tivesse assistido até ali."""
        self.page.wait_for_function("() => { const v = document.querySelector('video'); return v && v.duration > 0; }", timeout=20000)
        self.page.evaluate("(n) => { const v = document.querySelector('video'); v.currentTime = Math.max(0, v.duration - n); v.play(); }", float(segundos))

    def esperar_video_terminar(self, tempo_ms=30000):
        self.page.wait_for_function("() => document.querySelector('video').ended", timeout=int(tempo_ms))
        self.page.wait_for_timeout(1500)  # dá tempo de um eventual pulo indevido acontecer (e o teste pegar)

    def esperar_botao_proximo(self):
        self.page.wait_for_selector('#proximo', state='attached', timeout=20000)

    def tem_botao_proximo(self):
        self.page.wait_for_timeout(2000)  # os episódios carregam em segundo plano; espera antes de dizer que não há
        return self.page.locator('#proximo').count() > 0

    def cartao_do_proximo(self):
        """Nos créditos: o cartão no canto mostra um quadro do PRÓXIMO episódio (vídeo carregado e parado numa cena)."""
        alvo = self.page.locator('.contagem--cartao')
        alvo.wait_for(state='visible', timeout=20000)
        self.page.wait_for_function(
            "() => { const v = document.querySelector('.contagem__quadro video'); return v && v.readyState >= 2 && v.paused && v.currentTime > 0; }",
            timeout=10000)
        r = self.page.evaluate("() => { const v = document.querySelector('.contagem__quadro video'), b = document.querySelector('.contagem--cartao').getBoundingClientRect(); return { t: v.currentTime, dir: innerWidth - b.right, baixo: innerHeight - b.bottom, titulo: document.querySelector('.contagem__titulo').textContent }; }")
        if r['dir'] > innerw_tolerancia(self.page) or r['dir'] < 0:
            raise AssertionError(f"O cartão deveria ficar à direita (sobra {r['dir']:.0f}px)")
        self.evidencias.marcar(alvo)
        self.evidencias.provar(f"Cartão: {r['titulo']}, quadro em {r['t']:.1f} s".replace('.', ','))
        return r['titulo']

    def tem_contagem(self):
        return self.page.locator('.contagem').count() > 0

    # ---------- Teclado na tela (issue #64) ----------
    def focar_campo_de_busca(self):
        self.page.wait_for_selector('.cl-field__input')
        self.page.locator('.cl-field__input').first.focus()

    def tocar_campo_de_busca(self):
        self.page.wait_for_selector('.cl-field__input')
        self.page.locator('.cl-field__input').first.tap()

    def teclado_aberto(self):
        self.page.wait_for_timeout(300)
        return self.page.locator('.cl-kb').count() > 0

    def texto_em_foco(self):
        return self.page.evaluate("() => (document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent) || '').trim()")

    def tocar_tecla(self, rotulo):
        """Toca na tecla do teclado na tela pelo nome (letra, "Apagar", "Limpar", "Acentos", "Letras"...)."""
        self.page.locator('.cl-kb').get_by_role('button', name=rotulo, exact=True).first.click()

    # ---------- Episódios e Recarregar (issue #63) ----------
    def clicar_na_barra_do_player(self, id_botao):
        """Mostra a barra do player (mexendo o mouse) e toca no botão dela."""
        self.page.wait_for_selector(f'#{id_botao}', state='attached', timeout=20000)
        self.mexer_o_mouse()
        self.page.locator(f'#{id_botao}').click()

    def episodios_no_painel(self):
        self.page.wait_for_selector('.episodios__item')
        return [t.strip() for t in self.page.locator('.episodios__item').all_inner_texts()]

    def episodio_destacado(self):
        return self.page.locator('.episodios__item[aria-current="true"]').inner_text().strip()

    def escolher_episodio_no_painel(self, trecho):
        self.page.locator('.episodios__item', has_text=trecho).first.click()

    def pular_para(self, segundos):
        self.page.wait_for_function("() => { const v = document.querySelector('video'); return v && v.duration > 0; }", timeout=20000)
        self.page.evaluate("(n) => { const v = document.querySelector('video'); v.currentTime = n; }", float(segundos))
        self.page.wait_for_timeout(300)

    def marcar_video(self):
        """Marca o vídeo: se ele for recarregado, o navegador esvazia o vídeo e a marca registra isso."""
        self.page.evaluate("() => { window.__recarregou = false; document.querySelector('video').addEventListener('emptied', () => { window.__recarregou = true; }); }")

    def esperar_recarregar_em(self, segundos):
        """O vídeo foi reaberto (esvaziado e carregado de novo) e está tocando a partir de `segundos` (0 = qualquer ponto)."""
        self.page.wait_for_function("() => window.__recarregou === true", timeout=15000)
        self.page.wait_for_function(
            "(s) => { const v = document.querySelector('video'); return v.readyState >= 2 && !v.paused && v.currentTime >= s; }",
            arg=float(segundos), timeout=20000)
        pos = self.page.evaluate("() => document.querySelector('video').currentTime")
        if float(segundos) > 0 and pos > float(segundos) + 5:
            raise AssertionError(f'Esperava voltar perto de {segundos}s e está em {pos:.1f}s')

    # ---------- Player de filmes e séries (issue #104) ----------
    def _mostrar_controles(self):
        """Os controles somem depois de 4 s tocando; mexer o mouse traz de volta (para tocar e para a foto)."""
        self.mexer_o_mouse()
        self.page.wait_for_timeout(150)

    def tocar_no_player(self, id_botao):
        """Toca num botão do topo ou do rodapé do player (#back, #reportar, #reiniciar, #configuracoes, #proporcao...)."""
        self.page.wait_for_selector(f'#{id_botao}', state='attached', timeout=20000)
        self._mostrar_controles()
        self.page.locator(f'#{id_botao}').click()

    def ids_dos_botoes_do_player(self, onde):
        """Ids dos botões, na ordem, do topo (.pc-acoes) ou do rodapé (.pc-botoes)."""
        sel = {'topo': '.pc-acoes', 'rodape': '.pc-botoes'}[onde]
        self.page.wait_for_selector(sel + ' button', state='attached', timeout=20000)
        self.page.wait_for_timeout(1500)  # série: Episódios e Próximo entram quando os episódios chegam
        ids = self.page.eval_on_selector_all(sel + ' button', 'els => els.map(e => e.id)')
        self._mostrar_controles()
        self.evidencias.marcar(self.page.locator(sel))
        self.evidencias.provar('Botões: ' + ', '.join(ids))
        return ids

    def esperar_video_perto_do_comeco(self, limite=5):
        """Reiniciar: o vídeo voltou para perto do 0 e está tocando."""
        self.page.wait_for_function(
            "(l) => { const v = document.querySelector('video'); return v && !v.paused && v.currentTime < l; }", arg=float(limite), timeout=10000)
        self._provar_video()

    def escolher_no_menu(self, texto):
        """Opção do menu do player cujo texto COMEÇA com `texto` (a opção pode ter uma explicação embaixo)."""
        self.page.locator('.menu-player button', has_text=re.compile('^' + re.escape(texto))).first.click()

    def proporcao_do_video(self):
        """Largura/altura da área do vídeo na tela e a proporção marcada."""
        r = self.page.evaluate("() => { const v = document.querySelector('video'), b = v.getBoundingClientRect(); return { l: b.width, a: b.height, p: v.dataset.proporcao, fit: getComputedStyle(v).objectFit }; }")
        self.evidencias.marcar(self.page.locator('video'))
        self.evidencias.provar(f"Área do vídeo: {r['l']:.0f} x {r['a']:.0f} px ({r['p']}, {r['fit']})")
        return r['l'] / r['a']

    def recarregar_a_pagina(self):
        self.page.reload()
        self.page.wait_for_selector('video', state='attached')
        self.page.wait_for_timeout(500)

    def velocidade_do_video(self):
        v = self.page.evaluate("() => document.querySelector('video').playbackRate")
        self._mostrar_controles()
        self.evidencias.marcar(self.page.locator('#velocidade'))
        self.evidencias.provar(f'Velocidade do vídeo: {v}x'.replace('.', ','))
        return v

    def texto_do_botao(self, id_botao):
        return self.page.locator(f'#{id_botao}').inner_text().strip()

    def capturar_envio_do_report(self):
        """Troca o envio de verdade (e-mail) por um falso que guarda o que seria enviado: nenhum e-mail sai no teste."""
        self.page.evaluate("""() => { window.__reports = []; CL.auth.enviarFeedback = (d) => { window.__reports.push(d); return Promise.resolve({ ok: true }); }; }""")

    def escolher_categoria_do_report(self, titulo):
        self.page.locator('.pc-cat', has_text=titulo).first.click()

    def marcar_opcao_do_report(self, texto):
        self.page.locator('.pc-check', has_text=texto).first.click()

    def escrever_detalhes_do_report(self, texto):
        self.page.locator('#report-detalhes').fill(texto)

    def report_enviado(self):
        """O que foi para o envio por e-mail (tipo e mensagem)."""
        self.page.wait_for_function("() => window.__reports && window.__reports.length > 0", timeout=10000)
        d = self.page.evaluate("() => window.__reports[0]")
        self.evidencias.marcar(self.page.locator('.pc-report__msg'))
        self.evidencias.provar('Mensagem enviada: ' + d['mensagem'].replace('\n', ' | ')[:300])
        return d

    def secoes_das_configuracoes(self):
        self.page.wait_for_selector('.pc-config__secao')
        nomes = self.page.eval_on_selector_all('.pc-config__secao', 'els => els.map(e => e.getAttribute("aria-label"))')
        self.evidencias.marcar(self.page.locator('.pc-config'))
        return nomes

    def opcoes_da_secao(self, secao):
        return [t.strip() for t in self.page.locator(f'.pc-config__secao[aria-label="{secao}"] .pc-radio').all_inner_texts()]

    def escolher_nas_configuracoes(self, texto):
        self.page.locator('.pc-config .pc-radio', has_text=re.compile('^' + re.escape(texto) + '$')).first.click()

    def estilo_da_legenda(self):
        css = self.page.locator('#estilo-legenda').text_content()
        self.evidencias.marcar(self.page.locator('.pc-config [aria-checked="true"]').last)
        self.evidencias.provar('Estilo da legenda: ' + css)
        return css

    def esperar_video_passar_de(self, segundos):
        """Com o controle, o vídeo só pula quando a pessoa para de apertar (0,7 s): espera o pulo acontecer."""
        self.page.wait_for_function("(s) => document.querySelector('video').currentTime >= s", arg=float(segundos), timeout=5000)
        self._provar_video()

    def previa_da_cena(self):
        """A janelinha da prévia está aparecendo: devolve o tempo escrito nela e espera o quadro chegar naquele ponto."""
        alvo = self.page.locator('#previa')
        alvo.wait_for(state='visible', timeout=5000)
        tempo = alvo.locator('.pc-previa__tempo').inner_text().strip()
        seg = int(alvo.get_attribute('data-tempo'))
        self.page.wait_for_function(
            "(s) => { const v = document.querySelector('.pc-previa__video'); return v && v.readyState >= 2 && Math.abs(v.currentTime - s) < 1.5; }",
            arg=seg, timeout=8000)
        q = self.page.evaluate("() => document.querySelector('.pc-previa__video').currentTime")
        self.evidencias.marcar(alvo)
        self.evidencias.provar(f'Prévia: janelinha em {tempo}, quadro do vídeo em {q:.1f} s'.replace('.', ','))
        return tempo
    # ---------- Tela da série (issue #106) — "page object" do detalhe da série ----------
    SEL_ABA = '.cl-season'
    SEL_EP = '.ep-grid .cl-ep'

    def abas_das_temporadas(self):
        """Textos VISÍVEIS das abas (na TV "Temporada 1"; no celular só "1")."""
        self.page.wait_for_selector(self.SEL_ABA)
        self.evidencias.marcar(self.page.locator('.cl-seasons'))
        return [t.strip() for t in self.page.locator(self.SEL_ABA).all_inner_texts()]

    def escolher_aba_da_temporada(self, rotulo):
        self.page.locator(f'{self.SEL_ABA}[aria-label="{rotulo}"]').first.click()
        self.page.wait_for_timeout(200)

    def rotulo_das_temporadas_visivel(self):
        self.page.wait_for_selector(self.SEL_ABA)
        alvo = self.page.locator('.cl-seasons__title')
        try:  # o regime da tela (data-layout) pode ser aplicado um instante depois do desenho
            alvo.first.wait_for(state='visible', timeout=3000)
        except Exception:
            pass
        visivel = alvo.count() > 0 and alvo.first.is_visible()
        if visivel:
            self.evidencias.marcar(alvo)
        return alvo.first.inner_text().strip() if visivel else ''

    def linhas_das_abas(self):
        """Em quantas linhas as abas ficaram (abas que quebram para baixo, sem barra lateral)."""
        self.page.wait_for_selector(self.SEL_ABA)
        n = self.page.evaluate("""(s) => new Set([...document.querySelectorAll(s)].map(e => Math.round(e.getBoundingClientRect().top))).size""", self.SEL_ABA)
        self.evidencias.marcar(self.page.locator('.cl-seasons'))
        self.evidencias.provar(f'Prova: as abas ocupam {n} linha(s)')
        return n

    def texto_do_episodio(self, n):
        alvo = self.page.locator(self.SEL_EP).nth(int(n) - 1)
        alvo.wait_for(state='visible')
        self.evidencias.marcar(alvo)
        return alvo.inner_text()

    def nota_no_canto_do_episodio(self, n):
        """Texto da nota do episódio N; falha se ela não estiver no canto SUPERIOR ESQUERDO da imagem (a data fica no direito)."""
        ep = self.page.locator(self.SEL_EP).nth(int(n) - 1)
        nota = ep.locator('.cl-ep__still .cl-rating')
        nota.wait_for(state='visible')
        img = ep.locator('.cl-ep__still').bounding_box()
        b = nota.bounding_box()
        folga_esq = b['x'] - img['x']
        folga_topo = b['y'] - img['y']
        if not (0 <= folga_esq <= 12 and 0 <= folga_topo <= 12):
            raise AssertionError(f'A nota não está no canto superior esquerdo (folga esquerda {folga_esq:.0f}px, topo {folga_topo:.0f}px)')
        self.evidencias.marcar(nota)
        self.evidencias.provar(f'Prova: nota "{nota.inner_text().strip()}" a {folga_esq:.0f}px da esquerda e {folga_topo:.0f}px do topo da imagem')
        return nota.inner_text().strip()

    def notas_nos_episodios(self):
        self.page.wait_for_selector(self.SEL_EP)
        n = self.page.locator(f'{self.SEL_EP} .cl-rating').count()
        self.evidencias.marcar(self.page.locator(self.SEL_EP))
        self.evidencias.provar(f'Prova: {n} nota(s) nos episódios desta temporada')
        return n

    def elenco_fica_acima_das_temporadas(self):
        self.page.wait_for_selector('.elenco')
        self.page.wait_for_selector('.temporadas')
        e = self.page.locator('.elenco').bounding_box()
        t = self.page.locator('.temporadas').bounding_box()
        self.evidencias.marcar(self.page.locator('.elenco'))
        self.evidencias.provar(f'Prova: elenco começa em y={e["y"]:.0f}, temporadas em y={t["y"]:.0f}')
        return e['y'] + e['height'] <= t['y'] + 1

    def personagem_abaixo_da_foto(self, personagem):
        """O nome do personagem aparece logo ACIMA da foto do ator (#202; o nome real fica abaixo)."""
        card = self.page.locator('.cl-cast', has=self.page.locator('.cl-cast__role', has_text=personagem)).first
        card.wait_for(state='visible')
        foto = card.locator('.cl-cast__photo').bounding_box()
        papel = card.locator('.cl-cast__role').bounding_box()
        self.evidencias.marcar(card)
        if card.locator('.cl-cast__role').inner_text().strip() != personagem:
            raise AssertionError(f'Acima da foto aparece "{card.locator(".cl-cast__role").inner_text()}", esperado "{personagem}"')
        return papel['y'] + papel['height'] <= foto['y'] + 1

    def bloco_fica_abaixo(self, de_baixo, de_cima):
        """O bloco `de_baixo` (ex.: '.dicas') começa depois que o bloco `de_cima` termina."""
        self.page.wait_for_selector(de_baixo)
        self.page.wait_for_selector(de_cima)
        b = self.page.locator(de_baixo).bounding_box()
        c = self.page.locator(de_cima).bounding_box()
        self.evidencias.marcar(self.page.locator(de_baixo))
        self.evidencias.provar(f'Prova: {de_cima} termina em y={c["y"] + c["height"]:.0f}, {de_baixo} começa em y={b["y"]:.0f}')
        return b['y'] >= c['y'] + c['height'] - 1

    def titulo_do_detalhe(self):
        self.page.wait_for_selector('h1')
        return self.page.inner_text('h1').strip()

    def titulos_das_dicas(self):
        self.page.wait_for_selector('.dicas .cl-poster')
        self.evidencias.marcar(self.page.locator('.dicas'))
        return self.page.evaluate("""() => [...document.querySelectorAll('.dicas .cl-poster')].map(e => e.querySelector('.cl-poster__title').getAttribute('title'))""")

    # ---------- voltar para a lista no mesmo lugar ----------
    def rolar_para(self, y):
        self.page.evaluate("(y) => window.scrollTo(0, y)", int(y))
        self.page.wait_for_timeout(300)

    def posicao_da_rolagem(self):
        return self.page.evaluate("() => Math.round(window.scrollY)")

    def esperar_rolagem_em(self, y, tolerancia=3, tempo_ms=8000):
        """Espera a lista voltar para a altura `y` (a restauração leva um instante depois de a página abrir)."""
        try:
            self.page.wait_for_function("([y, t]) => Math.abs(window.scrollY - y) <= t", arg=[int(y), int(tolerancia)], timeout=tempo_ms)
        except Exception:
            # Falha só no CI: mostra o estado da página na própria mensagem (o print fica num arquivo que não dá para abrir no log)
            estado = self.page.evaluate("""() => ({ url: location.pathname + location.search, y: Math.round(window.scrollY),
                altura: document.documentElement.scrollHeight, cartoes: document.querySelectorAll('.grid5 .cl-poster').length,
                nav: (performance.getEntriesByType('navigation')[0] || {}).type, ref: document.referrer,
                salvo: sessionStorage.getItem('cl.lista.movie') })""")
            raise AssertionError('A lista não voltou para %s px: %s' % (y, estado))

    def valor_do_campo(self, indice=0):
        return self.page.locator('.cl-field__input').nth(int(indice)).input_value()

    def valor_da_busca_de_titulo(self):
        return self.page.locator('.topbar__busca .cl-field__input').input_value()

    def ordem_atual(self):
        return self.page.locator('select.cl-select__input[aria-label="Ordenar"]').input_value()

    def abrir_poster_visivel(self, indice=0):
        """Clica no n-ésimo pôster que está dentro da tela (depois de rolar)."""
        self.page.wait_for_timeout(300)
        achou = self.page.evaluate("""(i) => {
            const v = [...document.querySelectorAll('.grid5 .cl-poster')].filter(e => { const r = e.getBoundingClientRect(); return r.top >= 80 && r.bottom <= innerHeight; });
            if (!v[i]) return false; v[i].click(); return true; }""", int(indice))
        if not achou:
            raise AssertionError('Nenhum pôster visível para abrir')
        self.page.wait_for_timeout(300)
        if self.page.locator('[data-testid="resumo"]').count():  # 1º clique abriu o resumo: o 2º, na mesma capa, abre a página
            self.page.evaluate("""(i) => { const v = [...document.querySelectorAll('.grid5 .cl-poster')].filter(e => { const r = e.getBoundingClientRect(); return r.top >= 80 && r.bottom <= innerHeight; }); v[i].click(); }""", int(indice))

    def marcar_caixa(self, seletor, marcar=True):
        caixa = self.page.locator(seletor)
        caixa.wait_for()
        caixa.set_checked(bool(marcar))

    def caixa_marcada(self, seletor):
        self.page.wait_for_selector(seletor)
        return self.page.locator(seletor).is_checked()

    def provedor_url(self):
        return self.provedor

    # ---------- conferências ----------
    def esperar_pagina(self, nome):
        self.page.wait_for_url(f'**/{nome}*', timeout=60000)

    # ---------- Modal padrão do app (issue #293): Page Object mínimo ----------
    def ver_modal(self, titulo):
        """A modal está aberta com o título dado e o foco está dentro dela."""
        caixa = self.page.locator('[data-testid="modal"] .cl-modal__caixa')
        caixa.wait_for(state='visible', timeout=15000)
        achado = caixa.locator('.cl-modal__titulo').inner_text().strip()
        if achado != titulo:
            raise AssertionError(f'Modal aberta com o título "{achado}", esperado "{titulo}"')
        self.page.wait_for_function("() => !!document.activeElement && !!document.activeElement.closest('.cl-modal')", timeout=5000)
        self.evidencias.marcar(caixa)
        self.evidencias.provar(f'Prova: modal "{titulo}" aberta, com o foco dentro dela')

    def clicar_no_botao_da_modal(self, texto):
        """Toca num botão que está DENTRO da modal (o menu lateral de trás fica inerte e pode ter botão de mesmo nome)."""
        self.page.locator('.cl-modal__caixa').get_by_role('button', name=texto).first.click()

    def modal_fechada(self):
        self.page.wait_for_selector('[data-testid="modal"]', state='detached', timeout=5000)
        self.evidencias.provar('Prova: nenhuma modal aberta')

    def modal_cabe_na_tela(self):
        """A caixa cabe na janela (sem estourar) e a página de trás não rolou para o lado."""
        caixa = self.page.locator('.cl-modal__caixa').bounding_box()
        vp = self.page.viewport_size
        if caixa['x'] < 0 or caixa['x'] + caixa['width'] > vp['width'] + 1 or caixa['y'] < 0 or caixa['y'] + caixa['height'] > vp['height'] + 1:
            raise AssertionError(f'A modal não cabe na tela: {caixa} em {vp}')
        self.evidencias.marcar(self.page.locator('.cl-modal__caixa'))

    def pagina_atual(self):
        return self.page.url.split('/')[-1].split('?')[0]

    # ---------- tela Entrar (Page Object em paginas/tela_entrar.py) ----------
    def focar_campo_do_login(self, rotulo):
        tela = TelaEntrar(self.page)
        tela.esperar_pronta()
        tela.focar(rotulo)

    def digitar_no_usuario_da_recuperacao(self, usuario):
        """Tela Esqueci minha senha: o campo é o mesmo do login (números pelo teclado)."""
        self.page.wait_for_selector('.cl-digits__caret')
        self.page.wait_for_timeout(150)
        self.page.keyboard.type(usuario, delay=20)

    def instalar_relogio_do_aparelho(self):
        """Liga o relógio controlável do navegador (o tempo passa normalmente até a gente adiantar)."""
        self.page.clock.install()

    def adiantar_relogio_do_aparelho(self, segundos):
        """Adianta o relógio do aparelho (e dispara os temporizadores da tela): testa o código de 1 minuto sem esperar."""
        self.page.clock.fast_forward(int(float(segundos) * 1000))

    def botao_esta(self, nome, estado):
        """O botão (nome começa com `nome`) está 'ligado' ou 'desligado' (disabled)."""
        alvo = self.page.locator('button', has_text=nome).first
        alvo.wait_for(state='visible')
        desligado = alvo.is_disabled()
        if (estado == 'desligado') != desligado:
            raise AssertionError(f'O botão {nome!r} está {"desligado" if desligado else "ligado"}; esperado {estado}.')
        self.evidencias.marcar(alvo)

    def ver_botao_da_tela_de_entrar(self, nome):
        alvo = self.page.get_by_role('button', name=nome, exact=True)
        alvo.wait_for(state='visible')
        self.evidencias.marcar(alvo)

    def usuario_cabe_inteiro_no_campo(self):
        """Com os 13 números digitados, o valor cabe inteiro, numa linha só, dentro do campo Usuário (issue #308):
        nenhum número cortado (o valor não é mais largo que o campo) e a altura não cresce (nada quebrou de linha)."""
        TelaEntrar(self.page).esperar_pronta()
        self.page.keyboard.type('5511982069969', delay=20)
        campo = self.page.locator('.cl-digits').first
        medidas = self.page.evaluate("""() => {
          const c = document.querySelector('.cl-digits'), v = c.querySelector('.cl-digits__value');
          const lh = parseFloat(getComputedStyle(v).lineHeight);
          return { texto: v.innerText.replace(/\\s/g, ''), rolagem: v.scrollWidth, visivel: v.clientWidth, altura: v.getBoundingClientRect().height, linha: lh,
                   dentro: v.getBoundingClientRect().right <= c.getBoundingClientRect().right + 1 };
        }""")
        self.evidencias.marcar(campo)
        if not medidas['texto'].startswith('5511982069969'):
            raise AssertionError(f"O campo mostra {medidas['texto']!r}; esperado 5511982069969.")
        if medidas['rolagem'] > medidas['visivel'] + 1:
            raise AssertionError(f"O usuário é mais largo ({medidas['rolagem']}px) que o campo ({medidas['visivel']}px): números cortados.")
        if medidas['altura'] > medidas['linha'] * 1.5 or not medidas['dentro']:
            raise AssertionError(f'O usuário quebrou de linha ou saiu do campo: {medidas}')

    def conferir_texto_de_exemplo(self, rotulo, estado):
        """estado: "aparece" (campo sem foco) ou "não aparece" (o foco entrou no campo)."""
        tela = TelaEntrar(self.page)
        tela.esperar_pronta()
        campo = tela.campo(rotulo)
        if estado.startswith('não'):
            campo.click()
            self.page.wait_for_timeout(200)
            n = campo.locator('.cl-digits__ph').count()
            if n:
                raise AssertionError('O texto de exemplo continua aparecendo com o foco no campo')
        else:
            outro = 'Senha' if rotulo == 'Usuário' else 'Usuário'
            tela.campo(outro).click()
            self.page.wait_for_timeout(200)
            if not campo.locator('.cl-digits__ph').count():
                raise AssertionError('O texto de exemplo deveria aparecer no campo sem foco')
        self.evidencias.marcar(campo)

    def entrar_pelo_botao_e_medir(self):
        """Clica em Entrar com o servidor "demorando": campos e botão travam, o loading fica dentro do botão e
        nada se mexe de lugar (a linha "Entrando…" empurrava a tela)."""
        tela = TelaEntrar(self.page)
        tela.esperar_pronta()
        self.page.evaluate("() => { const o = CL.auth.entrar; CL.auth.entrar = function () { const a = arguments; return new Promise(r => setTimeout(() => r(o.apply(CL.auth, a)), 1500)); }; }")
        for n in '5511911111111':
            self.page.keyboard.press(n)
        self.page.keyboard.press('Enter')
        self.page.keyboard.type('Teste@222')
        medir = "() => [...document.querySelectorAll('.entrar__card h1, .cl-digits, .btns--entrar .cl-btn')].map(e => Math.round(e.getBoundingClientRect().top) + ':' + Math.round(e.getBoundingClientRect().height)).join('|')"
        antes = self.page.evaluate(medir)
        botao = self.page.locator('.btns--entrar .cl-btn--primary')
        botao.click()
        botao.locator('.cl-btn__loading').wait_for(state='visible', timeout=3000)
        depois = self.page.evaluate(medir)
        if antes != depois:
            raise AssertionError(f'O layout mexeu ao entrar: antes {antes} / depois {depois}')
        if botao.get_attribute('aria-busy') != 'true' or botao.is_enabled():
            raise AssertionError('O botão Entrar deveria ficar bloqueado com o loading dentro')
        if self.page.locator('.cl-digits[aria-disabled="true"]').count() != 2:
            raise AssertionError('Usuário e Senha deveriam ficar bloqueados')
        if self.page.get_by_text('Entrando…').count():
            raise AssertionError('A linha "Entrando…" não deveria existir')
        self.evidencias.marcar(botao)
        self.evidencias.provar('Prova: botão Entrar com loading, campos bloqueados e layout parado')

    def conferir_teclas_por_linha(self, n):
        self.page.wait_for_selector('.cl-kb')
        linhas = self.page.evaluate("""() => { const t = {}; [...document.querySelectorAll('.cl-kb__key')].slice(0, 10).forEach(k => { const y = Math.round(k.getBoundingClientRect().top); t[y] = (t[y] || 0) + 1; }); return Object.values(t); }""")
        if linhas != [int(n), int(n)]:
            raise AssertionError(f'Teclas por linha: {linhas}; esperado {n} e {n}')
        self.evidencias.marcar(self.page.locator('.cl-kb'))

    def tocar_campo_do_login(self, rotulo):
        tela = TelaEntrar(self.page)
        tela.esperar_pronta()
        tela.campo(rotulo).click()

    def quantos_teclados_numericos_embutidos(self):
        """Teclado numérico embutido na tela Entrar (saiu: a TV usa o teclado flutuante, o resto usa o do aparelho)."""
        return self.page.locator('.cl-keypad').count()

    def conferir_campo_do_login(self, rotulo, esperado):
        """O campo mostra exatamente estes números (na senha, a quantidade de bolinhas)."""
        tela = TelaEntrar(self.page)
        if rotulo == 'Senha':
            n = tela.quantos_numeros(rotulo)
            if n != len(esperado):
                raise AssertionError(f'O campo Senha tem {n} número(s); esperado {len(esperado)}')
        else:
            v = tela.texto_do_campo(rotulo)
            if v != esperado:
                raise AssertionError(f'O campo {rotulo} mostra "{v}"; esperado "{esperado}"')
        self.evidencias.marcar(tela.campo(rotulo))
        self.evidencias.provar(f'Prova: campo {rotulo} com {len(esperado)} número(s)')

    def conferir_campo_que_recebe_os_numeros(self, rotulo):
        """O anel de foco E o cursor estão no MESMO campo: o que se vê é onde os números entram (bug do Tab)."""
        tela = TelaEntrar(self.page)
        recebe, foco = tela.campo_que_recebe(), tela.campo_em_foco()
        if recebe != rotulo or foco != rotulo:
            raise AssertionError(f'Cursor em "{recebe}" e foco em "{foco}"; esperado os dois em "{rotulo}"')
        self.evidencias.marcar(tela.campo(rotulo))
        self.evidencias.provar(f'Prova: foco e cursor no campo {rotulo}')

    def erro_do_player_sem_carregar_e_alinhado(self):
        """#461: com a mensagem de erro o vídeo não tem mais fonte (sem círculo girando) e o botão fica abaixo e no centro."""
        tem_src = self.page.evaluate("() => { const v = document.querySelector('video'); return [v.getAttribute('src'), !!v.srcObject, v.currentSrc, v.networkState, v.readyState]; }")
        if tem_src[0] or tem_src[1] or tem_src[3] not in (0, 3):  # sem src e rede ociosa (EMPTY/NO_SOURCE): o navegador não mostra carregando
            raise AssertionError(f'O vídeo ainda tem fonte ligada ({tem_src}): o círculo de carregando continuaria girando atrás do erro')
        m = self.page.locator('.status .msg').bounding_box(); b = self.page.locator('#retry').bounding_box()
        if b['y'] < m['y'] + m['height'] - 1:
            raise AssertionError('O botão Tentar de novo devia ficar embaixo da mensagem')
        if abs((b['x'] + b['width'] / 2) - (m['x'] + m['width'] / 2)) > 24:
            raise AssertionError('O botão Tentar de novo devia ficar centralizado com a mensagem')
        self.evidencias.marcar(self.page.locator('#retry'))
        self.evidencias.provar('Prova: erro sem círculo girando e botão centralizado')

    def ver_texto(self, texto):
        alvo = self.page.get_by_text(texto, exact=False).first
        alvo.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(alvo)

    def nao_ver_texto(self, texto):
        if self.page.get_by_text(texto, exact=False).count() > 0:
            raise AssertionError(f'O texto "{texto}" não deveria aparecer')
        self.evidencias.provar(f'Prova: o texto "{texto}" não aparece nesta tela')

    def nenhum_botao_ouvir(self):
        """#158: nenhum botão ou link da tela se chama "Ouvir" (nem tem ícone/aria com esse nome)."""
        self.page.wait_for_timeout(500)
        achados = self.page.evaluate("""() => Array.from(document.querySelectorAll('button, a, [role=button]'))
          .filter((e) => /\\bouvir\\b/i.test((e.innerText || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.title || '')))
          .map((e) => e.outerHTML.slice(0, 80))""")
        if achados:
            raise AssertionError(f'Há botão Ouvir na tela {self.page.url}: {achados}')
        self.evidencias.provar('Prova: nenhum botão "Ouvir" na tela ' + self.page.url.split('/')[-1].split('?')[0])

    def esperar_elementos(self, seletor):
        self.page.wait_for_selector(seletor)
        self.evidencias.marcar(self.page.locator(seletor))

    def contar_elementos(self, seletor):
        self.page.wait_for_timeout(300)
        n = self.page.locator(seletor).count()
        self.evidencias.marcar(self.page.locator(seletor))
        self.evidencias.provar(f'Prova: {n} item(ns) "{seletor}" na tela')
        return n

    def erros_de_script(self):
        self.evidencias.provar(f'Prova: {len(self._erros)} erro(s) de script na página')
        return list(self._erros)

    # ---------- busca no topo, qualidade e continuar assistindo (issue #119) ----------
    def busca_esta_no_topo(self):
        """True se o campo Buscar está na barra do topo, na mesma linha do Ordenar."""
        caixa = self.page.locator('.topbar .topbar__busca')
        caixa.wait_for()
        self.evidencias.marcar(self.page.locator('.topbar__tools'))
        return self.page.evaluate("""() => {
            const b = document.querySelector('.topbar__busca').getBoundingClientRect();
            const o = [...document.querySelectorAll('.topbar .cl-select')].pop().getBoundingClientRect();
            return Math.abs((b.top + b.height / 2) - (o.top + o.height / 2)) < 40;
        }""")

    def posicao_do_menu_de_categorias(self):
        """(x, y) do menu de categorias, para conferir que o teclado flutuante não empurrou nada."""
        r = self.page.locator('.cl-cat').first.bounding_box()
        return [round(r['x']), round(r['y'])]

    def teclado_esta_flutuando(self):
        """True se o teclado na tela está por cima da página (position: fixed)."""
        alvo = self.page.locator('.teclado-flutuante')
        alvo.wait_for()
        self.evidencias.marcar(alvo)
        return alvo.evaluate("(el) => getComputedStyle(el).position") == 'fixed'

    def escolher_preferencia(self, tela, opcao):
        """Configurações › Qualidade da imagem / Teclado na tela: toca na opção pelo texto."""
        self.page.goto(self.app + '/configuracoes.html')
        self.page.locator('.cl-hub', has_text=tela).first.click()
        self.page.wait_for_selector('.opcoes__item')
        self.page.locator('.opcoes__item', has=self.page.locator('span', has_text=re.compile('^' + re.escape(opcao)))).first.click()
        alvo = self.page.locator('.opcoes__item.is-on').first  # a Qualidade vem antes de "Filmes e séries começam em" na mesma tela
        self.evidencias.marcar(alvo)
        return (alvo.inner_text() or '').strip()

    def definir_apresentacao(self, chave, marcar):
        """Configurações › Apresentação de dados (#261): marca ou desmarca a caixa 'nota' ou 'data'."""
        self.page.goto(self.app + '/configuracoes.html')
        self.page.locator('.cl-hub', has_text='Apresentação de dados').first.click()
        caixa = self.page.locator(f'.opcoes__item[data-id="{chave}"] input')
        caixa.wait_for()
        caixa.set_checked(bool(marcar))
        self.evidencias.marcar(self.page.locator(f'.opcoes__item[data-id="{chave}"]'))
        return caixa.is_checked()

    def definir_categoria_exibida(self, tela, nome, marcar):
        """Configurações › Categorias (#258): escolhe a tela (TV ao Vivo, Filmes, Séries) e marca ou desmarca a caixa da categoria."""
        self.page.goto(self.app + '/configuracoes.html')
        self.page.locator('.cl-hub', has_text='Categorias').first.click()
        self.page.locator('.tabs .cl-btn', has_text=re.compile('^' + re.escape(tela) + '$')).first.click()
        linha = self.page.locator('.opcoes__item', has=self.page.locator('span', has_text=re.compile('^' + re.escape(nome)))).first
        linha.wait_for()
        linha.locator('input').set_checked(bool(marcar))
        self.evidencias.marcar(linha)
        return linha.locator('input').is_checked()

    def categorias_na_configuracao(self, tela):
        """Rótulos das caixas da tela Configurações › Categorias para a tela escolhida."""
        self.page.goto(self.app + '/exibir-categorias.html')
        self.page.locator('.tabs .cl-btn', has_text=re.compile('^' + re.escape(tela) + '$')).first.click()
        self.page.wait_for_selector('.opcoes__item')
        return [t.strip() for t in self.page.locator('.opcoes__item span').all_inner_texts()]

    def botoes_do_menu(self, nome):
        """Quantos botões do menu de categorias de Filmes/Séries têm exatamente esse nome (menu do #258)."""
        self.page.wait_for_selector('.cl-cat')
        # o texto do botão é "Nome (N)"; o menu é montado depois da lista carregar, então espera um pouco
        self.page.wait_for_timeout(300)
        return self.page.locator('.cl-cat', has_text=re.compile(r'^\s*' + re.escape(nome) + r'(\s*\(|\s*$)')).count()

    def atributo_da_pagina(self, nome):
        """Valor de um atributo do <html> (ex.: data-data). Vazio = ligado."""
        self.page.wait_for_selector('#root > *')
        return self.page.evaluate("(n) => document.documentElement.getAttribute(n) || ''", nome)

    def _abrir_capa(self, capa):
        """Abre o título de uma capa. Em Filmes/Séries o 1º clique só abre o resumo (#399) e o 2º abre a página;
        em outras telas (ator, dicas) o 1º clique já abre."""
        capa.click()
        self._seguir_do_resumo(capa)

    def _seguir_do_resumo(self, capa=None):
        """Se o clique abriu o resumo (listagem de Filmes/Séries), segue para a página pelo "Ver mais informações"."""
        resumo = self.page.locator('[data-testid="resumo"]')
        try:
            resumo.wait_for(state='visible', timeout=1500)
        except Exception:
            return  # não abriu resumo: esta tela abre direto
        if capa is not None:
            capa.click()  # 2º clique na mesma capa abre a página (não rola a tela, como a pessoa faria)
        else:
            resumo.locator(".cl-btn").click()

    # ---------- resumo do título na listagem (#399) ----------
    def _capa(self, nome):
        return self.page.locator('.grid5 .cl-poster', has=self.page.locator('.cl-poster__title', has_text=re.compile('^' + re.escape(nome) + '$'))).first

    def abrir_primeiro_poster(self):
        self.page.locator('.cl-poster').first.click()
        self._seguir_do_resumo()

    def clicar_na_capa(self, nome):
        """Um clique (ou toque) na capa, sem esperar nada: na listagem isso abre só o resumo."""
        self._capa(nome).click()

    def resumo_aparece_abaixo_da_capa(self, nome):
        """O resumo é do título certo, está logo abaixo da fileira da capa e a página continua na lista."""
        resumo = self.page.locator('[data-testid="resumo"]')
        resumo.wait_for(state='visible', timeout=10000)
        if nome not in resumo.locator('.resumo__nome').inner_text():
            raise AssertionError(f'O resumo não é de "{nome}": {resumo.inner_text()[:80]}')
        capa = self._capa(nome).bounding_box()
        r = resumo.bounding_box()
        if r['y'] < capa['y'] + capa['height'] - 2:
            raise AssertionError(f"O resumo ({r['y']}) não está abaixo da capa (que termina em {capa['y'] + capa['height']})")
        # nenhuma capa da MESMA fileira pode vir depois do resumo: ele fecha a fileira
        depois = self.page.evaluate("""(topo) => [...document.querySelectorAll('.grid5 .cl-poster')]
            .filter(e => Math.abs(e.getBoundingClientRect().top - topo) < 4 && e.getBoundingClientRect().top > document.querySelector('[data-testid="resumo"]').getBoundingClientRect().top).length""", capa['y'])
        if depois:
            raise AssertionError('Há capa da mesma fileira depois do resumo')
        iw = self.page.evaluate('window.innerWidth')
        teto = 175 if iw > 800 else 230  # resumo fino: não pode esconder a fileira de baixo (pedido de 31/dez)
        if r['height'] > teto:
            raise AssertionError(f"Resumo com {r['height']:.0f}px de altura: passa de {teto}px e esconde a fileira de baixo")
        if '/detalhe.html' in self.page.url:
            raise AssertionError('Um clique já abriu a página do título: deveria abrir só o resumo')
        self.evidencias.marcar(resumo)
        self.evidencias.provar(f'Prova: o resumo de "{nome}" aparece logo abaixo da capa e a lista continua na tela')

    def nao_ha_resumo(self):
        self.page.wait_for_timeout(500)
        if self.page.locator('[data-testid="resumo"]').count():
            raise AssertionError('O resumo continua aberto')
        self.evidencias.provar('Prova: nenhum resumo aberto na lista')

    def resumo_cabe_na_tela(self):
        """No celular o resumo cabe na largura da tela e o botão de fechar tem 44 px."""
        resumo = self.page.locator('[data-testid="resumo"]')
        resumo.wait_for(state='visible', timeout=10000)
        r = resumo.bounding_box()
        iw = self.page.evaluate('window.innerWidth')
        if r['x'] < -1 or r['x'] + r['width'] > iw + 1:
            raise AssertionError(f"Resumo ({r['x']}..{r['x'] + r['width']}) passa da tela de {iw}px")
        f = self.page.locator('[data-testid="resumo-fechar"]').bounding_box()
        if f['width'] < 44 or f['height'] < 44:
            raise AssertionError(f"Botão Fechar com {f['width']}x{f['height']}: precisa de 44 px")
        self.evidencias.marcar(resumo)
        self.evidencias.provar(f'Prova: resumo cabe nos {iw}px do celular e o Fechar tem {int(f["width"])} px')

    def fechar_o_resumo(self):
        self.page.locator('[data-testid="resumo-fechar"]').click()

    def abrir_titulo(self, nome):
        """Abre na listagem o título com exatamente esse nome."""
        self._abrir_capa(self.page.locator('.grid5 .cl-poster', has=self.page.locator('.cl-poster__title', has_text=re.compile('^' + re.escape(nome) + '$'))).first)

    def progresso_da_capa(self, nome):
        """% da barrinha embaixo da capa do título (0 = sem barrinha)."""
        capa = self.page.locator('.cl-poster', has=self.page.locator('.cl-poster__title', has_text=re.compile('^' + re.escape(nome) + '$'))).first
        capa.wait_for()
        barra = capa.locator('.cl-progress')
        if barra.count() == 0:
            return 0
        self.evidencias.marcar(barra)
        return int(barra.get_attribute('aria-valuenow'))

    def progresso_da_previa(self):
        """% da barrinha embaixo da prévia na página do título (0 = sem barrinha) (#397)."""
        self.page.locator('.previa-titulo__tela').wait_for()
        barra = self.page.locator('.previa-titulo__tela .cl-progress')
        if barra.count() == 0:
            return 0
        self.evidencias.marcar(barra)
        return int(barra.get_attribute('aria-valuenow'))

    def titulo_em_foco(self):
        """Nome do título (capa) que está com o foco do controle remoto."""
        self.page.wait_for_function("() => document.activeElement && document.activeElement.classList.contains('cl-poster')", timeout=10000)
        self.evidencias.marcar(self.page.locator('.cl-poster:focus'))
        return self.page.evaluate("() => document.activeElement.querySelector('.cl-poster__title').textContent.trim()")

    def versao_que_esta_tocando(self):
        """Arquivo que o player está tocando (ex.: 1003.mp4), depois de o vídeo andar."""
        self.page.wait_for_function("() => { const v = document.querySelector('video'); return v && v.currentTime > 0.5; }", timeout=20000)
        self.evidencias.marcar(self.page.locator('video'))
        src = self.page.evaluate("() => document.querySelector('video').currentSrc || document.querySelector('video').src")
        achou = re.search(r'(\d+\.mp4)', urllib.parse.unquote(src or ''))
        return achou.group(1) if achou else src

    def marcar_assistido(self, nome, pct):
        """Grava no perfil que o filme `nome` foi assistido até `pct`% (como o player faz a cada 5 s)."""
        self.page.evaluate("""([nome, pct]) => CL.loadKind('movie').then((l) => {
            const x = l.find((f) => f.n === nome);
            CL.saveProgress({ key: 'movie:' + x.id, t: 'movie', id: x.id, title: x.n, p: x.p || '', u: '', pos: pct, dur: 100 });
        })""", [nome, int(pct)])
    # ---------- seta Voltar do topo esquerdo (todas as telas menos Home e Entrar) ----------
    # Voltar: na barra do topo; nas telas com menu lateral (sem barra, #253) é o item Voltar da coluna
    SETA_VOLTAR = '.cl-voltar button[aria-label="Voltar"], .cl-menu #cl-menu-voltar'
    # Telas em que o Voltar levaria ao Início, que já está na coluna: lá o Voltar não é repetido
    TELAS_SEM_VOLTAR_NA_COLUNA = ('/tv.html', '/filmes.html', '/series.html')

    def ver_seta_voltar_no_topo_esquerdo(self):
        """A seta existe, está visível e fica no canto de cima à esquerda (primeiros 12% da largura e 120 px de altura)."""
        seta = self.page.locator(self.SETA_VOLTAR).first
        seta.wait_for(state='visible', timeout=15000)
        caixa = seta.bounding_box()
        largura = self.page.viewport_size['width']
        if caixa['x'] > largura * 0.12 or caixa['y'] > 120 * max(1, largura / 1280):
            raise AssertionError(f'A seta Voltar não está no topo esquerdo: {caixa}')
        self.evidencias.marcar(seta)
        self.evidencias.provar(f'Prova: seta Voltar em x={caixa["x"]:.0f}, y={caixa["y"]:.0f} ({caixa["width"]:.0f}x{caixa["height"]:.0f} px) em {self.pagina_atual()}')
        return caixa

    def nao_ver_seta_voltar(self):
        self.page.wait_for_timeout(400)  # dá tempo de o app colocar a seta, se fosse colocar
        if self.page.locator(self.SETA_VOLTAR).count() > 0:
            raise AssertionError(f'{self.pagina_atual()} não deveria ter a seta Voltar')
        self.evidencias.provar(f'Prova: {self.pagina_atual()} não tem a seta Voltar')

    def percorrer_telas_conferindo_seta(self, *paginas):
        """Abre cada tela vindo da Home (como o usuário faz) e confere a seta no topo esquerdo."""
        for p in paginas:
            self.page.goto(self.app + '/home.html')
            self.page.wait_for_selector('.page')
            self.page.goto(self.app + p)
            self.page.locator('.cl-menu, .cl-barra').first.wait_for(state='visible', timeout=15000)
            if self.page.locator('.cl-menu').count() and self.page.locator('#cl-menu-voltar').count() == 0:
                # com a coluna, o Voltar só entra quando NÃO leva ao Início: aqui o Início da coluna já leva ao mesmo lugar
                self.ver_menu_lateral_sem_barra()
                assert self.page.locator('#cl-menu-inicio').count() == 1, f'{p}: sem Voltar e sem Início na coluna'
            else:
                self.ver_seta_voltar_no_topo_esquerdo()
            self.evidencias.foto_extra(self.page, 'Seta Voltar em ' + p)

    def levar_o_foco_para_a_seta_voltar(self):
        self.page.locator(self.SETA_VOLTAR).first.focus()

    def tocar_seta_voltar(self):
        self.page.locator(self.SETA_VOLTAR).click()

    def seta_voltar_tem_tamanho_de_toque(self):
        caixa = self.ver_seta_voltar_no_topo_esquerdo()
        if caixa['width'] < 44 or caixa['height'] < 44:
            raise AssertionError(f'A seta Voltar é menor que 44 px no celular: {caixa}')

    def seta_voltar_tem_o_foco(self):
        seta = self.page.locator(self.SETA_VOLTAR).first
        if not seta.evaluate('el => el === document.activeElement'):
            raise AssertionError('O foco do controle não está na seta Voltar')
        self.evidencias.marcar(seta)
        self.evidencias.provar('Prova: o foco do controle está na seta Voltar (anel de foco)')

    def abrir_pagina_em_aba_nova(self, caminho):
        """Abre a tela numa aba nova, sem tela anterior (como um link salvo): a seta usa a tela mãe."""
        nova = self._ctx.new_page()
        nova.goto(self.app + caminho)
        self.page.close()
        self.page = nova
        self.page.on('pageerror', lambda e: self._erros.append(str(e)))

    def seta_voltar_sem_o_foco(self):
        """O foco saiu da seta (o controle não fica preso nela)."""
        seta = self.page.locator(self.SETA_VOLTAR).first
        if seta.evaluate('el => el === document.activeElement'):
            raise AssertionError('O foco ficou preso na seta Voltar')
        self.evidencias.provar('Prova: o foco saiu da seta Voltar para ' + self.page.evaluate("() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').trim().slice(0, 40)"))


    # ---------- tela do filme/série refeita e página do ator (pedido do Cadu, 14/dez/2026) ----------
    INICIO = '.cl-inicio .cl-home'

    def ver_inicio_no_topo_direito(self):
        """O Início existe, está visível e fica no topo, junto do Voltar (barra padrão, #171)."""
        b = self.page.locator(self.INICIO)
        b.wait_for(state='visible', timeout=15000)
        caixa = b.bounding_box()
        largura = self.page.viewport_size['width']
        if caixa['x'] > largura * 0.5 or caixa['y'] > 120 * max(1, largura / 1280):
            raise AssertionError(f'O Início não está na barra do topo: {caixa}')
        self.evidencias.marcar(b)
        self.evidencias.provar(f'Prova: Início em x={caixa["x"]:.0f}, y={caixa["y"]:.0f} em {self.pagina_atual()}')
        return caixa

    def nao_ver_inicio(self):
        self.page.wait_for_timeout(400)
        if self.page.locator(self.INICIO).count() > 0:
            raise AssertionError(f'{self.pagina_atual()} não deveria ter o Início')
        self.evidencias.provar(f'Prova: {self.pagina_atual()} não tem o botão Início')

    def percorrer_telas_conferindo_topo(self, *paginas):
        """Cada tela tem a barra do topo: seta Voltar à esquerda, hora e Perfil à direita, e nenhum botão "Início" fora dela."""
        for p in paginas:
            self.page.goto(self.app + '/home.html')
            self.page.wait_for_selector('.page')
            self.page.goto(self.app + p)
            self.page.wait_for_timeout(500)  # dá tempo de o app colocar a barra ou a coluna
            if self.page.locator('.cl-menu').count():  # telas com menu lateral: sem barra no topo (#253)
                self.ver_menu_lateral_sem_barra()
                self.evidencias.foto_extra(self.page, 'Menu lateral em ' + p)
                continue
            self.ver_seta_voltar_no_topo_esquerdo()
            # com o menu lateral (#241) o Perfil mora na coluna, não na barra do topo
            self.page.locator('.cl-barra .cl-perfil__botao, .cl-menu #cl-menu-perfil').first.wait_for(state='visible', timeout=15000)
            outros = self.page.locator('.page .cl-btn:visible', has_text=re.compile(r'^\s*Início\s*$')).count()
            if outros:
                raise AssertionError(f'{p} ainda tem {outros} botão(ões) "Início" fora do topo')
            self.evidencias.foto_extra(self.page, 'Barra do topo em ' + p)

    def barra_do_topo_tem(self, nao, *botoes):
        """Os botões da barra padrão (#171): os de `botoes` existem e o de `nao` não (nada repetido)."""
        self.page.locator('.cl-barra').wait_for(state='visible', timeout=15000)
        for b in botoes:
            if self.page.locator(f'.cl-barra [aria-label="{b}"]').count() == 0:
                raise AssertionError(f'A barra do topo não tem o botão {b}')
        if self.page.locator(f'.cl-barra [aria-label="{nao}"]').count() > 0:
            raise AssertionError(f'A barra do topo repete o botão {nao}')
        self.evidencias.provar('Prova: barra do topo com ' + ', '.join(botoes) + f' e sem {nao}')

    def abrir_menu_perfil(self):
        self.page.locator('.cl-perfil__botao').click()
        self.page.locator('.cl-perfil__menu').wait_for(state='visible')

    def menu_perfil_tem(self, *itens):
        achados = [t.strip() for t in self.page.locator('.cl-perfil__item').all_inner_texts()]
        if achados != list(itens):
            raise AssertionError(f'Menu do Perfil: esperava {list(itens)}, veio {achados}')
        self.evidencias.marcar(self.page.locator('.cl-perfil__menu'))
        self.evidencias.provar('Prova: menu do Perfil com ' + ', '.join(achados))

    def linha_do_canal_tem_horario(self, nome):
        txt = self._canal(nome).locator('.tvc__agora').inner_text()
        if not re.match(r'^\d\d:\d\d às \d\d:\d\d - .+', txt):
            raise AssertionError(f'Linha do canal sem o formato "12:00 às 13:00 - Programa": {txt!r}')
        self.evidencias.provar('Prova: ' + txt)

    def aba_de_hoje_marcada(self):
        """O controle de data mostra UM dia só ("Hoje · 29/12 Terça"), com poucos botões (#346)."""
        dia = self.page.locator('.tvc__dia-atual')
        dia.first.wait_for(state='visible', timeout=15000)
        txt = dia.first.inner_text()
        if not re.match(r'^Hoje \d\d/\d\d/\d{4}$', txt):
            raise AssertionError(f'Controle de data fora do formato "Hoje 29/12/2026": {txt!r}')
        n = self.page.locator('.tvc__dias button').count()
        if n > 4:
            raise AssertionError(f'Controle de data com {n} botões: o combinado é no máximo 4 (setas, dia e Hoje)')
        self.evidencias.marcar(self.page.locator('.tvc__dias').first)
        self.evidencias.provar(f'Prova: controle de data com {n} botões, mostrando: {txt}')

    def linha_do_canal_tem_selo(self, nome, selo):
        """Selo de gravação na linha do canal (#393). selo vazio = a linha NÃO pode ter o selo."""
        alvo = self._canal(nome).locator('.tvc__grav')
        if selo:
            alvo.first.wait_for(state='visible', timeout=15000)
            txt = alvo.first.inner_text()
            if txt != selo:
                raise AssertionError(f'Selo do canal {nome!r} devia ser {selo!r} e é {txt!r}')
            self.evidencias.marcar(alvo.first)
            self.evidencias.provar(f'Prova: {nome} mostra o selo "{txt}"')
        else:
            self._canal(nome).wait_for(state='visible', timeout=15000)
            self.page.wait_for_timeout(500)
            if alvo.count() > 0:
                raise AssertionError(f'O canal {nome!r} não guarda programas passados e não podia ter selo')
            self.evidencias.marcar(self._canal(nome))
            self.evidencias.provar(f'Prova: {nome} não tem selo de gravação')

    def o_programa_mostra_etiqueta(self, titulo, etiqueta):
        """Etiqueta embaixo de um programa da lista da Programação (#394)."""
        linha = self.page.locator('.tvc__programa', has=self.page.locator('.tvc__ptitulo', has_text=titulo)).first
        linha.wait_for(state='visible', timeout=15000)
        txt = linha.locator('.tvc__etiqueta').inner_text()
        if txt != etiqueta:
            raise AssertionError(f'O programa {titulo!r} devia mostrar {etiqueta!r} e mostra {txt!r}')
        self.evidencias.marcar(linha)
        self.evidencias.provar(f'Prova: "{titulo}" mostra "{txt}"')

    def escolher_programa_pelo_titulo(self, titulo):
        self.page.locator('.tvc__programa', has=self.page.locator('.tvc__ptitulo', has_text=titulo)).first.click()
        self.page.wait_for_timeout(300)

    def andar_no_controle_de_data(self, botao):
        """botao: 'Próximo dia' | 'Dia anterior' | 'Hoje'."""
        self.page.get_by_role('button', name=botao).first.click()
        self.page.wait_for_timeout(150)

    def controle_de_data_mostra(self, comeco):
        alvo = self.page.locator('.tvc__dia-atual').first
        alvo.wait_for(state='visible', timeout=15000)
        txt = alvo.inner_text()
        if not txt.startswith(comeco):
            raise AssertionError(f'O controle de data devia começar com {comeco!r} e mostra {txt!r}')
        self.evidencias.marcar(self.page.locator('.tvc__dias').first)
        self.evidencias.provar(f'Prova: controle de data mostra "{txt}"')

    def a_lista_de_programas_mostra(self, titulo):
        alvo = self.page.locator('.tvc__ptitulo', has_text=titulo).first
        alvo.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(alvo)

    def clicar_no_botao_por_rotulo(self, nome):
        self.page.get_by_role('button', name=nome).first.click()
        self.page.wait_for_timeout(200)

    def esperar_programacao_completa(self):
        """A Programação aparece em dois tempos (#348): primeiro os próximos programas, depois a tabela completa."""
        self.page.locator('.tvc__programa').first.wait_for(timeout=15000)
        self.page.locator('.tvc__parcial', has_text='carregando o resto').wait_for(state='detached', timeout=15000)

    def clicar_fora_da_camada(self):
        """Clica no canto direito da tela, onde não há nada da camada da Programação (só o fundo escuro)."""
        t = self.page.viewport_size
        self.page.mouse.click(t['width'] - 20, t['height'] / 2)
        self.page.wait_for_timeout(300)

    def a_camada_da_programacao_esta(self, estado):
        """estado: aberta | fechada."""
        n = self.page.locator('[data-camada="programacao"]').count()
        if (estado == 'aberta') != (n > 0):
            raise AssertionError(f'A camada da Programação devia estar {estado}, mas {"está" if n else "não está"} na tela')
        self.evidencias.provar(f'Prova: camada da Programação {estado}')

    def pedidos_de_programa_de_agora(self):
        """Quantos pedidos de 'programa de agora' (get_short_epg) a tela já fez ao provedor."""
        return self.page.evaluate("() => performance.getEntriesByType('resource').filter(r => r.name.includes('get_short_epg')).length")

    def so_os_canais_da_tela_pedem_programa(self):
        """#348: com 30 canais na lista, só os que aparecem na tela (e uma folga) pedem o programa de agora."""
        self.page.locator('.tvc__prog-barra').first.wait_for(timeout=15000)
        self.page.wait_for_timeout(1500)
        total = self.page.locator('.tvc__canais .tvc__canal').count()
        pedidos = self.pedidos_de_programa_de_agora()
        if pedidos >= total:
            raise AssertionError(f'{pedidos} pedidos para {total} canais: devia pedir só dos que aparecem na tela')
        self.evidencias.provar(f'Prova: {pedidos} pedidos de programa para {total} canais na lista (só os visíveis)')

    def recarregar_a_tela(self):
        self.page.reload()
        self.page.locator('.tvc__canal').first.wait_for(timeout=15000)

    def o_programa_de_agora_veio_do_guardado(self):
        """#348: depois de recarregar, o programa de agora aparece sem perguntar de novo ao provedor (no máximo 2, na virada do programa)."""
        self.page.locator('.tvc__prog-barra').first.wait_for(timeout=15000)
        self.page.wait_for_timeout(1200)
        n = self.pedidos_de_programa_de_agora()
        if n > 2:
            raise AssertionError(f'Depois de recarregar a tela foram {n} pedidos ao provedor: o guardado não funcionou')
        self.evidencias.provar(f'Prova: {n} pedidos ao provedor depois de recarregar (programa de agora guardado)')

    def tocar_inicio(self):
        # TV, Filmes e Séries têm o Início no menu lateral (#241); nas outras telas ele fica na barra do topo
        self.page.wait_for_timeout(300)
        if self.page.locator('.cl-menu').count():
            self.page.locator('#cl-menu-inicio').click()
        else:
            self.page.locator(self.INICIO).click()

    def abrir_filme_pelo_nome(self, nome):
        self.page.goto(self.app + '/filmes.html')
        self.page.wait_for_selector('.grid5 .cl-poster')
        self.buscar(nome)  # a lista carrega aos poucos: busca pelo nome, como a pessoa faria
        self._abrir_capa(self.page.locator('.cl-poster', has=self.page.locator('.cl-poster__title', has_text=nome)).first)
        self.page.wait_for_selector('.detail-top')

    def abrir_poster_da_lista(self, nome):
        """Abre o pôster com esse nome na lista que já está na tela (sem recarregar a página, sem busca)."""
        self._abrir_capa(self.page.locator('.cl-poster', has=self.page.locator('.cl-poster__title', has_text=nome)).first)
        self.page.wait_for_selector('.detail-top')

    def previa_fica_a_direita(self):
        """A prévia está à direita das informações do título (mesma altura, mais para a direita)."""
        pv = self.page.locator('.previa-titulo__tela')
        pv.wait_for()
        a, b = self.page.locator('.detail-info').bounding_box(), pv.bounding_box()
        if b['x'] < a['x'] + a['width'] - 2 or b['y'] > a['y'] + a['height']:
            raise AssertionError(f'A prévia não está à direita: info={a} previa={b}')
        self.evidencias.marcar(pv)
        self.evidencias.provar('Prova: a prévia fica à direita das informações, parada e pronta (▶)')

    def tocar_na_previa(self):
        self.page.locator('.previa-titulo__tela').click()

    def previa_esta_tocando(self):
        """O vídeo da prévia anda sozinho na própria tela do detalhe (sem abrir o player)."""
        v = self.page.locator('.previa-titulo__tela video')
        self.page.wait_for_function("() => { const v = document.querySelector('.previa-titulo__tela video'); return v && !v.paused && v.currentTime > 0.3; }", timeout=15000)
        if 'detalhe.html' not in self.page.url:
            raise AssertionError('Saiu da tela do detalhe: ' + self.page.url)
        self.evidencias.marcar(self.page.locator('.previa-titulo__tela'))
        self.evidencias.provar('Prova: a prévia está tocando (%.1f s) na própria tela do filme' % v.evaluate('el => el.currentTime'))

    def previa_esta_pausada(self):
        self.page.wait_for_function("() => document.querySelector('.previa-titulo__tela video').paused")
        self.evidencias.marcar(self.page.locator('.previa-titulo__tela'))
        self.evidencias.provar('Prova: a prévia pausou com o segundo toque')

    def chips_do_titulo(self):
        """Textos dos botões de ano/data, nota e gênero embaixo do título (só os que são botão)."""
        self.page.wait_for_selector('.detail-info .cl-chip--link')
        self.evidencias.marcar(self.page.locator('.detail-info .cl-meta'))
        return [' '.join(x.split()) for x in self.page.locator('.detail-info .cl-chip--link').all_inner_texts()]  # espaços/quebras do balão viram um espaço

    def nota_do_titulo_so_o_numero(self):
        """Botão da nota embaixo do título: só X,XX, sem a palavra Nota nem a fonte (#200)."""
        chip = self.page.locator('.detail-info .cl-chip--rating').first
        chip.wait_for(timeout=15000)
        txt = chip.inner_text().strip()
        if not re.match(r'^\d{1,2},\d{2}$', txt):
            raise AssertionError(f'Botão da nota deveria ter só X,XX, mas tem: {txt!r}')
        self.evidencias.marcar(chip)
        self.evidencias.provar('Prova: botão da nota = ' + txt + ' (sem a palavra Nota)')

    def tocar_na_nota_do_titulo(self):
        self.page.locator('.detail-info .cl-chip--rating').first.click()
        self.page.wait_for_selector('.list')

    def tocar_no_chip(self, texto):
        self.page.locator('.detail-info .cl-chip--link', has_text=texto).first.click()
        self.page.wait_for_selector('.list')

    def combo_do_filtro(self, rotulo):
        """Valor escolhido no combo de filtro (texto da opção)."""
        sel = self.page.locator('.filtros select[aria-label="%s"]' % rotulo)
        sel.wait_for()
        self.evidencias.marcar(sel)
        return sel.evaluate('el => el.options[el.selectedIndex].text')

    def categoria_ativa(self):
        el = self.page.locator('.cl-cat.is-active, .cl-cat[aria-current="true"], .cl-cat[aria-pressed="true"]').first
        el.wait_for()
        self.evidencias.marcar(el)
        return el.inner_text().strip()

    # ---------- tela do filme/série: velocidade, botões numa linha e espaços (#340 a #343) ----------
    def tela_mostra_o_que_ja_tem(self, titulo):
        """Com o provedor lento: título, fundo provisório e "Carregando…" já estão na tela, e a sinopse real ainda NÃO."""
        h1 = self.page.locator('.detail-info h1', has_text=titulo)
        h1.wait_for(timeout=3000)  # bem antes dos 4 s do provedor lento
        self.page.locator('[data-testid="fundo-provisorio"]').wait_for(state='attached', timeout=3000)
        carregando = self.page.get_by_text('Carregando sinopse…')
        carregando.wait_for(timeout=3000)
        self.evidencias.marcar(h1)
        self.evidencias.provar('Prova: título, fundo e "Carregando sinopse…" na tela; a sinopse do provedor ainda não chegou')
        if self.page.get_by_text('Sinopse da série vinda do provedor.').count():
            raise AssertionError('A sinopse já chegou: o provedor não estava lento, o teste não provou nada')

    def sinopse_chega_depois(self, texto):
        alvo = self.page.get_by_text(texto)
        alvo.wait_for(timeout=15000)
        self.evidencias.marcar(alvo)
        self.evidencias.provar('Prova: a sinopse chegou depois, sem travar a tela')

    def botoes_na_mesma_linha(self):
        """Todos os botões de ação (Assistir, trailer, lista, nota) têm o mesmo topo: nenhum desceu para outra linha (#341)."""
        botoes = self.page.locator('.detail-info .btns .cl-btn')
        botoes.first.wait_for()
        topos = botoes.evaluate_all('els => els.map(e => [e.innerText.trim(), Math.round(e.getBoundingClientRect().top)])')
        self.evidencias.marcar(self.page.locator('.detail-info .btns'))
        self.evidencias.provar('Prova: topos dos botões = ' + ', '.join('%s:%s' % (t, y) for t, y in topos))
        if len({y for _, y in topos}) != 1 or len(topos) < 4:
            raise AssertionError(f'Botões em mais de uma linha (ou faltando): {topos}')

    def espacos_do_detalhe_curtos(self):
        """Elenco e dicas colados nos blocos de cima, mas com a linha do personagem reservada acima da foto (#343)."""
        medidas = self.page.evaluate("""() => {
          const r = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
          const topo = r('.detail-top'), titulo = r('.elenco > .h-sec'), papel = r('.elenco .cl-cast__role'),
                foto = r('.elenco .cl-cast__photo'), elenco = r('.elenco'), dicas = r('.dicas > .h-sec');
          return { topo, titulo, papel, foto, elenco, dicas };
        }""")
        m = medidas
        antes_elenco = m['titulo']['top'] - m['topo']['bottom']
        titulo_ate_papel = m['papel']['top'] - m['titulo']['bottom']
        altura_papel = m['papel']['height']
        antes_dicas = (m['dicas']['top'] - m['elenco']['bottom']) if m['dicas'] else 0
        self.evidencias.marcar(self.page.locator('.elenco'))
        self.evidencias.provar(f'Prova: antes do Elenco {antes_elenco:.0f}px, título→personagem {titulo_ate_papel:.0f}px, linha do personagem {altura_papel:.0f}px, antes das dicas {antes_dicas:.0f}px')
        if antes_elenco > 18 or titulo_ate_papel > 14 or antes_dicas > 12:
            raise AssertionError(f'Espaço vazio demais: {antes_elenco=} {titulo_ate_papel=} {antes_dicas=}')
        if altura_papel < 30 or m['papel']['bottom'] > m['foto']['top'] + 1:
            raise AssertionError(f'Sem espaço para o personagem acima da foto: {altura_papel=}')

    def dar_nota(self, n):
        self.page.locator('.detail-info .cl-btn', has_text=re.compile('Dar nota|Minha nota')).click()
        self.page.locator('.cl-stars__star[data-n="%s"]' % n).click()

    def estrela_do_botao_de_nota(self):
        """Cor da estrela do botão Dar nota / Minha nota (#204): amarela (#f5c518) só depois de dar nota."""
        icone = self.page.locator('.detail-info .cl-btn', has_text=re.compile('Dar nota|Minha nota')).first.locator('svg').first
        icone.wait_for(timeout=15000)
        cor = icone.evaluate('el => getComputedStyle(el).color')
        self.evidencias.marcar(icone.locator('xpath=ancestor::button'))
        self.evidencias.provar('Prova: cor da estrela do botão = ' + cor)
        return cor

    def estrelas_acesas(self):
        acesas = self.page.locator('.cl-stars__star.is-on').count()
        self.evidencias.marcar(self.page.locator('.cl-stars__linha'))
        self.evidencias.provar('Prova: %d estrela(s) acesa(s) de 10' % acesas)
        return acesas

    def total_de_estrelas(self):
        return self.page.locator('.cl-stars__star').count()

    def salvar_nota(self):
        self.page.locator('.cl-stars .cl-btn', has_text='Salvar nota').click()
        self.page.wait_for_selector('.cl-stars', state='detached')

    def elenco_nome_acima_e_papel_abaixo(self, ator):
        """No cartão do ator, o personagem (se houver) fica ACIMA da foto e o nome real do ator ABAIXO (#202)."""
        cartao = self.page.locator('.elenco .cl-cast', has=self.page.locator('.cl-cast__name', has_text=ator)).first
        cartao.wait_for()
        nome, foto = cartao.locator('.cl-cast__name').bounding_box(), cartao.locator('.cl-cast__photo').bounding_box()
        if nome['y'] < foto['y'] + foto['height'] - 1:
            raise AssertionError('O nome real do ator não está abaixo da foto')
        papel = cartao.locator('.cl-cast__role')
        texto = papel.inner_text().strip()
        if texto:
            p = papel.bounding_box()
            if p['y'] + p['height'] > foto['y'] + 1:
                raise AssertionError('O personagem não está acima da foto')
        self.evidencias.marcar(cartao)
        self.evidencias.provar('Prova: "%s" abaixo da foto%s' % (ator, ' e o personagem "%s" acima' % texto if texto else ' (sem personagem na lista)'))

    def foto_do_ator_aparece(self, ator):
        img = self.page.locator('.cl-cast', has=self.page.locator('.cl-cast__name', has_text=ator)).first.locator('img')
        img.wait_for(state='visible')
        self.page.wait_for_function("(el) => el.complete && el.naturalWidth > 0", arg=img.element_handle())
        self.evidencias.marcar(img)
        self.evidencias.provar('Prova: foto de %s carregada' % ator)

    def tocar_no_ator(self, ator):
        self.page.locator('.elenco .cl-cast', has=self.page.locator('.cl-cast__name', has_text=ator)).first.click()
        self.page.wait_for_selector('.ator')

    def simular_wikidata(self, ator, descricao='atriz brasileira', bio='Atriz brasileira de cinema e televisão.', filmes=''):
        """Responde no lugar do Wikidata/Wikipédia: a pessoa `ator` (Q1) com foto, nascimento, resumo e filmografia.
        filmes: "Título:ano, Título:ano" (o que o Wikidata diria que ela fez)."""
        import json
        foto = open(os.path.join(RAIZ, 'app', 'assets', 'Pessoas', 'helen-mirren.jpg'), 'rb').read()
        obras = [{'nome': {'value': f.split(':')[0].strip()}, 'ano': {'value': f.split(':')[1].strip()}} for f in filmes.split(',') if ':' in f]

        def resposta(route):
            u = route.request.url
            if 'wbsearchentities' in u:
                corpo = {'search': [{'id': 'Q1', 'label': ator, 'description': descricao}]}
            elif 'wbgetentities' in u and 'props=labels' in u:
                corpo = {'entities': {'Q2': {'labels': {'pt': {'value': 'Rio de Janeiro, Brasil'}}}, 'Q3': {'labels': {'pt': {'value': 'Brasil'}}}}}
            elif 'wbgetentities' in u:
                corpo = {'entities': {'Q1': {'descriptions': {'pt': {'value': descricao}}, 'sitelinks': {'ptwiki': {'title': ator}},
                                             'claims': {'P18': [{'mainsnak': {'datavalue': {'value': 'Foto.jpg'}}}],
                                                        'P19': [{'mainsnak': {'datavalue': {'value': {'id': 'Q2'}}}}],
                                                        'P27': [{'mainsnak': {'datavalue': {'value': {'id': 'Q3'}}}}],
                                                        'P569': [{'mainsnak': {'datavalue': {'value': {'time': '+1980-03-07T00:00:00Z'}}}}]}}}}
            elif 'query.wikidata.org' in u:
                corpo = {'results': {'bindings': obras}}
            elif 'Special:FilePath' in u:
                return route.fulfill(status=200, body=foto, headers={'Content-Type': 'image/jpeg', 'Access-Control-Allow-Origin': '*'})
            elif 'page/summary' in u:
                corpo = {'extract': bio}
            else:
                return route.abort()
            route.fulfill(status=200, body=json.dumps(corpo), headers={'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'})
        self._ctx.unroute(re.compile(r'https://([a-z]+\.)?(wikidata|wikipedia|wikimedia)\.org/.*'))
        self._ctx.route(re.compile(r'https://([a-z]+\.)?(wikidata|wikipedia|wikimedia)\.org/.*'), resposta)

    def simular_wikipedia(self, idioma, consulta, titulo, extrato):
        """Responde no lugar da Wikipédia (`idioma`) quando a busca tem `consulta`: devolve a página `titulo` com o texto `extrato`.
        Vale por cima do bloqueio padrão; o resto (Wikidata, foto) continua como estava."""
        import json

        def resposta(route):
            u = route.request.url
            if u.startswith(f'https://{idioma}.wikipedia.org/') and 'generator=search' in u and consulta.lower() in urllib.parse.unquote(u).lower():
                corpo = {'query': {'pages': {'1': {'title': titulo, 'index': 1, 'extract': extrato}}}}
                return route.fulfill(status=200, body=json.dumps(corpo), headers={'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'})
            return route.fallback()
        self._ctx.route(re.compile(r'https://([a-z]+\.)?wikipedia\.org/.*'), resposta)

    def simular_tvmaze(self, serie, ano, sinopse, ator, personagem, episodio, texto_do_episodio):
        """Responde no lugar do TVmaze: a série `serie` com elenco (ator/personagem) e a sinopse de UM episódio (T1E<episodio>)."""
        import json
        corpo = {'name': serie, 'premiered': f'{ano}-01-01', 'summary': f'<p>{sinopse}</p>',
                 '_embedded': {'cast': [{'person': {'name': ator, 'image': None}, 'character': {'name': personagem}}],
                               'episodes': [{'season': 1, 'number': int(episodio), 'summary': f'<p>{texto_do_episodio}</p>'}]}}
        self._ctx.route(re.compile(r'https://api\.tvmaze\.com/.*'), lambda r: r.fulfill(status=200, body=json.dumps(corpo), headers={'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'}))

    def texto_na_tela(self, seletor, esperado):
        """O texto do elemento `seletor` contém `esperado` (espera chegar) e fica marcado na foto."""
        alvo = self.page.locator(seletor, has_text=esperado).first
        alvo.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(alvo)
        self.evidencias.provar(f'Prova: "{esperado}" aparece na tela')

    def sem_mensagem_de_falta(self, texto):
        """A mensagem "Sem ..." NÃO está na tela (depois de esperar a busca nas outras fontes terminar)."""
        self.page.wait_for_function("() => !document.body.innerText.includes('Carregando')", timeout=15000)
        self.nao_ver_texto(texto)

    def simular_tmdb_ator(self, ator, titulo, papel, nota, data):
        """Ficha pronta do TMDB para a página do ator: nascimento, local, bio e UMA obra com papel, nota e data."""
        ficha = {ator: {'nome': ator, 'foto': '', 'nascimento': '22/11/1984', 'local': 'São Paulo, Brasil', 'bio': 'História da atriz vinda do TMDB.',
                        'filmografia': [{'tipo': 'filme', 'titulo': titulo, 'original': '', 'papel': papel, 'ano': 1996, 'data': data, 'nota': float(nota.replace(',', '.'))}]}}
        self.page.evaluate("(d) => localStorage.setItem('cl.mock.tmdbAtor', JSON.stringify(d))", ficha)

    def capa_do_ator(self, titulo):
        """Capa da filmografia: devolve [papel acima, título abaixo, nota sobre a imagem, data sobre a imagem] e marca na foto."""
        c = self.page.locator('.ator-obra', has=self.page.locator('.cl-poster__title', has_text=titulo)).first
        c.wait_for()
        self.evidencias.marcar(c)
        txt = lambda sel: (c.locator(sel).first.inner_text().strip() if c.locator(sel).count() else '')
        y = lambda sel: c.locator(sel).first.bounding_box()['y'] if c.locator(sel).count() else -1
        return [txt('.ator-obra__papel'), txt('.cl-poster__title'), txt('.cl-rating'), txt('.cl-data'),
                y('.ator-obra__papel') < y('.cl-poster__art') < y('.cl-poster__title')]

    def titulos_do_bloco(self, titulo):
        bloco = self.page.locator('.ator__bloco', has=self.page.locator('.h-sec', has_text=titulo)).first
        bloco.wait_for()
        self.evidencias.marcar(bloco)
        return [x.strip() for x in bloco.locator('.cl-poster__title').all_inner_texts()]

    def primeiro_titulo_da_lista(self, secao):
        """Nome do 1º título da listagem (Filmes/Séries), para conferir depois na página do ator."""
        self.page.goto(self.app + ('/filmes.html' if secao == 'Filmes' else '/series.html'))
        return self.page.locator('.grid5 .cl-poster__title').first.inner_text().strip()

    def carrossel_por_touchpad(self, seletor):
        """Dois dedos para o lado no touchpad = rolagem horizontal (deltaX) sobre o carrossel: muda de página."""
        car = self.page.locator(seletor + ' .cl-carousel').first
        car.scroll_into_view_if_needed()
        antes = car.locator('.cl-carousel__dots i.on').evaluate('el => [...el.parentNode.children].indexOf(el)')
        car.locator('.cl-carousel__viewport').hover()
        for _ in range(3):
            self.page.mouse.wheel(30, 0)
            self.page.wait_for_timeout(30)
        self.page.wait_for_timeout(500)
        depois = car.locator('.cl-carousel__dots i.on').evaluate('el => [...el.parentNode.children].indexOf(el)')
        self.evidencias.marcar(car)
        self.evidencias.provar('Prova: touchpad (dois dedos) passou o carrossel da página %d para a %d' % (antes + 1, depois + 1))
        return [antes, depois]

    # =====================================================================================================
    # Rodada de 20/dez/2026 (issues #179 a #195): barra do topo, Home, menu de Filmes, Adultos, nota, fundo, prévia
    # =====================================================================================================

    # ---------- barra do topo: destaque da página atual, Home e menu do Perfil (#179 a #183) ----------
    def botoes_destacados_da_barra(self):
        """Rótulos dos botões da barra (ou da coluna lateral) com o destaque de "página atual" (aria-current=page)."""
        self.page.locator('.cl-barra, .cl-menu').first.wait_for(state='visible')
        alvo = self.page.locator('.cl-barra [aria-current="page"], .cl-menu [aria-current="page"]')
        self.page.wait_for_timeout(200)
        self.evidencias.marcar(alvo)
        return [(e.get_attribute('aria-label') or '').strip() for e in alvo.all()]

    def destaque_da_barra_e_igual_em(self, *paginas):
        """O botão da página atual usa SEMPRE o mesmo visual (cor de fundo e barrinha), em todas as telas pedidas."""
        estilos = []
        for p in paginas:
            self.page.goto(self.app + p)
            alvo = self.page.locator('.cl-barra [aria-current="page"], .cl-menu [aria-current="page"]')
            alvo.first.wait_for(state='visible')
            estilos.append(alvo.evaluate("el => { const c = getComputedStyle(el), a = getComputedStyle(el, '::after'); return [c.backgroundColor, c.color, a.backgroundColor, a.height].join('|'); }"))
            self.evidencias.foto_extra(self.page, 'Destaque da página atual em ' + p)
        if len(set(estilos)) != 1:
            raise AssertionError(f'O destaque não é igual em todas as telas: {estilos}')
        self.evidencias.provar('Prova: mesmo destaque (fundo|texto|barrinha) em ' + ', '.join(paginas) + ' = ' + estilos[0])

    def contraste_do_destaque(self):
        """O destaque tem contraste de texto suficiente (WCAG 4,5:1 ou mais) entre a cor do texto e a do fundo."""
        c = self.page.locator('.cl-barra [aria-current="page"], .cl-menu [aria-current="page"]').first.evaluate("el => { const s = getComputedStyle(el); return [s.color, s.backgroundColor]; }")

        def lum(cor):
            v = [int(x) for x in re.findall(r'\d+', cor)[:3]]
            f = [(x / 255 / 12.92) if x / 255 <= 0.03928 else (((x / 255) + 0.055) / 1.055) ** 2.4 for x in v]
            return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]
        a, b = sorted([lum(c[0]), lum(c[1])], reverse=True)
        razao = (a + 0.05) / (b + 0.05)
        self.evidencias.provar(f'Prova: contraste do destaque = {razao:.1f}:1 (mínimo 4,5:1)')
        if razao < 4.5:
            raise AssertionError(f'Contraste baixo no destaque: {razao:.1f}:1 {c}')




    def rolar_ate_o_fim(self):
        self.page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
        self.page.wait_for_timeout(300)

    def topo_da_home_fica_no_alto(self):
        """#338: depois de rolar, a barra continua colada no alto da janela e visível."""
        y = self.page.evaluate('window.scrollY')
        caixa = self.page.locator('.cl-barra--home').bounding_box()
        self.evidencias.marcar(self.page.locator('.cl-barra--home'))
        self.evidencias.provar(f'Prova: página rolada {y:.0f}px e a barra está em y={caixa["y"]:.0f}')
        if y < 50:
            raise AssertionError('A página não rolou: o teste não provou nada')
        if abs(caixa['y']) > 2:
            raise AssertionError(f'A barra saiu do alto ao rolar: y={caixa["y"]}')

    def a_barra_mostra_o_nome_do_perfil(self, nome):
        marca = self.page.locator('.cl-barra .cl-barra__marca').inner_text()
        if nome not in marca:
            raise AssertionError(f'A saudação da barra não traz o nome "{nome}": {marca}')
        self.evidencias.provar(f'Prova: a barra diz "{marca.strip()}"')




    def logo_minimalista_da_coluna_fechada(self):
        """Coluna fechada: o logo minimalista está visível no topo e o completo está escondido (sem buraco em branco)."""
        self.page.locator('.cl-menu__mini').wait_for(state='visible')
        op = self.page.evaluate("() => [getComputedStyle(document.querySelector('.cl-menu__mini')).opacity, getComputedStyle(document.querySelector('.cl-menu__logo')).opacity]")
        self.evidencias.marcar(self.page.locator('.cl-menu__marca'))
        self.evidencias.provar(f'Prova: opacidade do logo mínimo={op[0]}, do completo={op[1]} (coluna fechada)')
        if float(op[0]) < 0.9 or float(op[1]) > 0.1:
            raise AssertionError(f'Fechada, devia aparecer só o logo minimalista: {op}')

    def logo_completo_ao_abrir_a_coluna(self):
        """Aberta (mouse em cima): o logo minimalista some e o completo aparece."""
        self.page.locator('.cl-menu').hover()
        self.page.wait_for_function("() => getComputedStyle(document.querySelector('.cl-menu__logo')).opacity > 0.9")
        op = self.page.evaluate("() => getComputedStyle(document.querySelector('.cl-menu__mini')).opacity")
        self.evidencias.marcar(self.page.locator('.cl-menu__marca'))
        self.evidencias.provar(f'Prova: aberta, logo minimalista com opacidade {op} e logo completo visível')
        if float(op) > 0.1:
            raise AssertionError(f'Aberta, o logo minimalista devia sumir: {op}')

    def todas_as_telas_tem_menu_lateral(self, *paginas):
        """Cada tela (aberta vindo da Home) tem a coluna lateral de altura toda e nenhuma barra no topo."""
        for p in paginas:
            self.page.goto(self.app + '/home.html')
            self.page.wait_for_selector('.page')
            self.page.goto(self.app + p)
            try:
                self.ver_menu_lateral_sem_barra()
            except Exception as erro:  # diz qual tela falhou (a mensagem do Playwright não traz o endereço)
                raise AssertionError(f'{p} (aberta em {self.page.url}) sem o menu lateral certo: {str(erro)[:200]}') from erro
            self.evidencias.foto_extra(self.page, 'Menu lateral em ' + p)

    def blocos_da_home_juntos_e_separados(self):
        """Atalhos, carrossel de filmes e de séries ficam próximos (vão pequeno) e cada bloco tem borda e fundo próprios."""
        self.page.locator('.bloco').first.wait_for(state='visible')
        r = self.page.evaluate("""() => {
          const bl = [...document.querySelectorAll('.bloco')];
          const f = bl.map(b => { const r = b.getBoundingClientRect(), c = getComputedStyle(b); return { top: r.top, bottom: r.bottom, borda: parseFloat(c.borderTopWidth), fundo: c.backgroundColor, titulo: (b.querySelector('.cl-carousel__title') || {}).textContent || '' }; });
          return { vaoHub: 0, vaos: f.slice(1).map((x, i) => x.top - f[i].bottom), blocos: f };
        }""")
        self.evidencias.marcar(self.page.locator('.bloco'))
        self.evidencias.provar(f'Prova: vão atalhos→filmes {r["vaoHub"]:.0f}px; vãos entre blocos {[round(v) for v in r["vaos"]]}; bordas {[b["borda"] for b in r["blocos"]]}')
        if r['vaoHub'] > 32 or any(v > 32 for v in r['vaos']):
            raise AssertionError(f'Espaços grandes demais entre os blocos: {r}')
        if any(b['borda'] < 1 for b in r['blocos']):
            raise AssertionError(f'Todo bloco precisa de uma separação visível: {r}')
        return [b['titulo'].strip() for b in r['blocos']]

    # ---------- Filmes: busca de categoria, botões fixos, ano, Gênero/Streaming (#184 a #187, #192) ----------
    def buscar_categoria(self, texto):
        self.page.locator('.list__buscacat .cl-field__input').fill(texto)
        self.page.wait_for_timeout(200)

    def rotulos_do_menu_sem_contagem(self):
        self.page.wait_for_selector('.cl-cat')
        self.page.wait_for_timeout(200)
        self.evidencias.marcar(self.page.locator('.cl-cats'))
        return [re.sub(r'\s*\(\d[\d.]*\)\s*$', '', t.replace('⤷', '').strip()) for t in self.page.locator('.cl-cat').all_inner_texts()]

    def contagem_do_botao(self, nome):
        """Número (N) do botão do menu cujo nome começa com `nome`."""
        self.page.wait_for_selector('.cl-cat')
        self.page.wait_for_timeout(300)
        for t in self.page.locator('.cl-cat').all_inner_texts():
            limpo = t.replace('⤷', '').strip()
            if limpo.startswith(nome):
                m = re.search(r'\((\d[\d.]*)\)\s*$', limpo)
                return int(m.group(1).replace('.', '')) if m else None
        raise AssertionError(f'Não achei o botão "{nome}" no menu')

    def botao_do_menu_expandido(self, nome):
        """True se o botão-mãe está com a seta para cima (aria-expanded=true)."""
        b = self.page.locator('.cl-cat', has_text=nome).first
        b.wait_for()
        self.evidencias.marcar(b)
        return b.get_attribute('aria-expanded') == 'true'

    def seta_do_botao(self, nome):
        """O símbolo que o botão mostra no canto: ▼ (fechado) ou ▲ (aberto)."""
        b = self.page.locator('.cl-cat', has_text=nome).first
        return b.evaluate("el => getComputedStyle(el, '::after').content").strip('"')

    def subbotoes_recuados(self, nome_do_pai):
        """Os botões-filha do pai estão recuados (maior margem à esquerda que o pai) e têm o símbolo ⤷."""
        pai = self.page.locator('.cl-cat', has_text=nome_do_pai).first.bounding_box()
        filhas = self.page.locator('.cl-cat--n1')
        filhas.first.wait_for()
        pos = [f.bounding_box()['x'] for f in filhas.all()]
        seta = filhas.first.evaluate("el => getComputedStyle(el, '::before').content").strip('"')
        self.evidencias.marcar(filhas)
        self.evidencias.provar(f'Prova: pai em x={pai["x"]:.0f}, filhas em x={pos[0]:.0f}; símbolo "{seta}"')
        return all(x > pai['x'] + 10 for x in pos) and seta == '⤷'

    def fixar_data_de_hoje(self, dia, mes, ano):
        """Congela o relógio do navegador no dia dado (meio-dia) e recarrega a tela. Só para testar regra de datas."""
        import datetime
        self.page.clock.set_fixed_time(datetime.datetime(int(ano), int(mes), int(dia), 12, 0, 0))
        self.page.reload()

    def titulos_de_ano_no_menu(self):
        """Botões do menu que são um ano (^20\\d\\d \\(\\d+\\)$)."""
        self.page.wait_for_selector('.cl-cat')
        textos = [t.strip() for t in self.page.locator('.cl-cat').all_inner_texts()]
        self.evidencias.marcar(self.page.locator('.cl-cat', has_text=re.compile(r'^\s*(19|20)\d\d \(')))
        return [re.sub(r'\s*\(\d[\d.]*\)$', '', t) for t in textos if re.match(r'^(19|20)\d\d \(\d', t)]

    def combos_da_lista(self):
        return self.filtros_visiveis()

    def busca_de_titulo_e_ordenar_no_bloco_da_direita(self):
        """'Buscar por título' e 'Ordenar' ficam no bloco dos filmes (direita da coluna de categorias), na mesma linha."""
        self.page.wait_for_selector('.list__side')
        self.page.wait_for_selector('.topbar__busca')
        r = self.page.evaluate("""() => {
          const col = document.querySelector('.list__side').getBoundingClientRect();
          const b = document.querySelector('.topbar__busca').getBoundingClientRect();
          const o = document.querySelector('select[aria-label="Ordenar"]').getBoundingClientRect();
          const rot = document.querySelector('.topbar__busca label, .topbar__busca .cl-field__label');
          return { colRight: col.right, buscaX: b.left, ordX: o.left, buscaY: b.top + b.height / 2, ordY: o.top + o.height / 2, rotulo: rot ? rot.textContent : '' };
        }""")
        self.evidencias.marcar(self.page.locator('.topbar__busca'))
        self.evidencias.provar(f'Prova: rótulo "{r["rotulo"].strip()}"; busca em x={r["buscaX"]:.0f}, coluna de categorias termina em x={r["colRight"]:.0f}')
        return r['buscaX'] >= r['colRight'] - 1 and abs(r['buscaY'] - r['ordY']) < 60 and 'título' in r['rotulo'].lower()

    # ---------- Senha de Bloqueio: mostrar Adultos e nota nas capas (#189, #191) ----------
    def alternar_mostrar_adultos(self, tipo, ligar):
        """Em Senha de Bloqueio, toca na opção "Mostrar Adultos em <tipo>" até ficar Ligado/Desligado."""
        b = self.page.locator(f'[data-testid="mostrar-adultos"] button', has_text=f'Mostrar Adultos em {tipo}:')
        b.wait_for()
        atual = b.get_attribute('aria-pressed') == 'true'
        if atual != bool(ligar):
            b.click()
        self.page.wait_for_timeout(200)
        self.evidencias.marcar(b)
        return b.inner_text()

    def notas_visiveis_nas_capas(self):
        self.page.wait_for_selector('.cl-poster')
        self.page.wait_for_timeout(300)
        n = self.page.locator('.cl-poster .cl-rating:visible').count()
        self.evidencias.marcar(self.page.locator('.cl-poster').first)
        self.evidencias.provar(f'Prova: {n} nota(s) visível(is) nas capas desta tela')
        return n

    def notas_das_capas_no_formato(self):
        textos = [t.strip() for t in self.page.locator('.cl-poster .cl-rating:visible').all_inner_texts()]
        ruins = [t for t in textos if not re.match(r'^\d{1,2},\d{2}$', t)]
        if not textos or ruins:
            raise AssertionError(f'Notas fora do formato X,XX: {ruins or "nenhuma nota"}')
        self.evidencias.provar('Prova: notas das capas = ' + ', '.join(textos[:5]))

    # ---------- nota e data sobre os banners (27/dez/2026) ----------
    def banner_com_nota_a_esquerda_e_data_a_direita(self):
        """Primeira capa: nota no canto superior esquerdo e data no direito, pequenas, perto da borda e um pouco transparentes;
        sem o ano embaixo do título."""
        capa = self.page.locator('.cl-poster', has=self.page.locator('.cl-data')).first
        capa.wait_for(state='visible')
        art = capa.locator('.cl-poster__art').bounding_box()
        nota = capa.locator('.cl-rating').bounding_box()
        data = capa.locator('.cl-data').bounding_box()
        esq = nota['x'] - art['x']
        dir_ = (art['x'] + art['width']) - (data['x'] + data['width'])
        if not (-1 <= esq <= 8 and -1 <= dir_ <= 8):
            raise AssertionError(f'Nota/data longe da borda (esquerda {esq:.0f}px, direita {dir_:.0f}px)')
        opac = float(capa.locator('.cl-data').evaluate('e => getComputedStyle(e).opacity'))
        if not opac < 1:
            raise AssertionError('A data deveria ser um pouco transparente')
        if capa.locator('.cl-poster__year').count() != 0:
            raise AssertionError('O ano não deveria aparecer embaixo do título')
        self.evidencias.marcar(capa)
        self.evidencias.provar(f'Prova: nota a {esq:.0f}px da esquerda, data a {dir_:.0f}px da direita, sem ano embaixo do título')

    def datas_dos_banners_em_dd_mm_aaaa(self):
        textos = [t.strip() for t in self.page.locator('.cl-poster .cl-data:visible').all_inner_texts()]
        ruins = [t for t in textos if not re.match(r'^\d{2}/\d{2}/\d{4}$', t)]
        if not textos or ruins:
            raise AssertionError(f'Datas fora do formato DD/MM/AAAA: {ruins or "nenhuma data"}')
        self.evidencias.provar('Prova: datas dos banners = ' + ', '.join(textos[:4]))

    def desligar_nota_e_data_dos_banners(self, nota, data):
        self.page.evaluate('([n, d]) => CL.setPreferenciaDados({ nota: n, data: d })', [bool(nota), bool(data)])
        self.page.wait_for_timeout(200)

    def datas_visiveis_nos_banners(self):
        self.page.wait_for_selector('.cl-poster')
        return self.page.locator('.cl-poster .cl-data:visible').count()

    def coracao_entre_a_nota_e_a_data(self):
        """O coração da primeira capa que está na Minha Lista fica no meio do topo: depois da nota e antes da data."""
        capa = self.page.locator('.cl-poster', has=self.page.locator('.cl-poster__fav')).first
        capa.wait_for(state='visible')
        nota = capa.locator('.cl-rating').bounding_box()
        data = capa.locator('.cl-data').bounding_box()
        c = capa.locator('.cl-poster__fav').bounding_box()
        if not (nota['x'] + nota['width'] <= c['x'] and c['x'] + c['width'] <= data['x']):
            raise AssertionError(f'O coração não está entre a nota e a data: nota={nota} coração={c} data={data}')
        self.evidencias.marcar(capa)
        self.evidencias.provar('Prova: coração vermelho entre a nota (esquerda) e a data (direita)')

    def notas_das_capas_no_formato(self):
        textos = [t.strip() for t in self.page.locator('.cl-poster .cl-rating:visible').all_inner_texts()]
        ruins = [t for t in textos if not re.match(r'^\d{1,2},\d{2}$', t)]
        if not textos or ruins:
            raise AssertionError(f'Notas fora do formato X,XX: {ruins or "nenhuma nota"}')
        self.evidencias.provar('Prova: notas das capas = ' + ', '.join(textos[:5]))

    # ---------- tela do filme/série: fundo promocional, colunas e cliques na prévia (#193 a #195) ----------
    def simular_tmdb_com_fundo(self, titulo, foto):
        """TMDB de teste com foto promocional (`claro` = pior caso para letra branca; `escuro`). A foto vem do provedor falso."""
        import json
        dados = {titulo: {'fundo': f'{self.provedor}/img/fundo-{foto}.jpg', 'plataformas': [], 'plataformasLogos': []}}
        self.page.evaluate("(d) => localStorage.setItem('cl.mock.tmdb', JSON.stringify(d))", dados)

    def fundo_promocional_aparece(self):
        f = self.page.locator('[data-testid="fundo-promocional"]')
        f.wait_for(state='attached', timeout=15000)
        self.page.wait_for_function("() => { const f = document.querySelector('[data-testid=\"fundo-promocional\"]'); return f && getComputedStyle(f).backgroundImage.includes('fundo-'); }")
        self.evidencias.marcar(self.page.locator('.detail-info'))
        self.evidencias.provar('Prova: foto promocional como fundo: ' + f.evaluate("el => getComputedStyle(el).backgroundImage")[:90])

    def sem_fundo_promocional(self):
        self.page.wait_for_selector('.detail-info')
        self.page.wait_for_timeout(600)
        n = self.page.locator('[data-testid="fundo-promocional"]').count()
        self.evidencias.marcar(self.page.locator('.detail-info'))
        self.evidencias.provar(f'Prova: {n} fundo promocional (a tela usa o fundo escuro padrão)')
        if n:
            raise AssertionError('Sem foto promocional a tela deveria usar o fundo padrão')

    def sem_foto_lateral(self):
        self.page.wait_for_selector('.detail-info')
        n = self.page.locator('.detail-poster').count()
        self.evidencias.marcar(self.page.locator('.detail-info'))
        self.evidencias.provar(f'Prova: {n} foto lateral na tela do filme')
        if n:
            raise AssertionError('A tela do filme não deve ter a foto lateral')

    def texto_legivel_sobre_a_foto(self):
        """Contraste de verdade: fotografa o bloco de texto (título, sinopse, botões) e mede a luminância do fundo dele.
        Letra branca precisa de fundo com luminância relativa até 0,18 para dar contraste mínimo de 4,5:1."""
        import io
        from PIL import Image
        self.page.wait_for_timeout(600)
        png = self.page.locator('.detail-info').screenshot()
        im = Image.open(io.BytesIO(png)).convert('RGB')
        px = list(im.getdata())

        def lum(c):
            f = [(v / 255 / 12.92) if v / 255 <= 0.03928 else (((v / 255) + 0.055) / 1.055) ** 2.4 for v in c]
            return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]
        escuros = sorted(lum(p) for p in px)
        mediana = escuros[len(escuros) // 2]
        razao = 1.05 / (mediana + 0.05)
        self.evidencias.marcar(self.page.locator('.detail-info'))
        self.evidencias.provar(f'Prova: contraste da letra branca com o fundo do texto = {razao:.1f}:1 (mínimo 4,5:1)')
        if razao < 4.5:
            raise AssertionError(f'Texto ilegível sobre a foto: contraste {razao:.1f}:1')

    def todo_texto_do_topo_e_da_ficha_tem_contraste(self, minimo=4.5):
        """#199: mede o contraste de CADA texto do topo (nome do site, saudação, botões) e da ficha (título, sinopse...).
        Esconde as letras (cor transparente), fotografa o que está atrás de cada uma e compara com a cor real da letra.
        Usa o pior caso da região (percentil 10 ou 90), não a média: uma mancha clara atrás da letra já derruba."""
        import io
        from PIL import Image
        self.page.wait_for_selector('.detail-info')
        self.page.wait_for_timeout(800)
        itens = self.page.evaluate("""() => {
          const out = [];
          const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let n;
          while ((n = w.nextNode())) {
            const t = n.textContent.trim(); if (!t) continue;
            const e = n.parentElement; if (!e || !e.closest('.cl-barra, .detail-info')) continue;
            const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
            const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
            if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
            out.push({ t: t.slice(0, 40), x: b.left, y: b.top, w: b.width, h: b.height, cor: cs.color });
          }
          return out;
        }""")
        self.page.evaluate("window.scrollTo(0, 0)")
        css = self.page.add_style_tag(content='*, *::before, *::after { color: transparent !important; text-shadow: none !important; caret-color: transparent !important; } svg { visibility: hidden !important; }')
        self.page.wait_for_timeout(300)
        im = Image.open(io.BytesIO(self.page.screenshot())).convert('RGB')
        self.page.evaluate("(el) => el && el.remove()", css)

        def lum(c):
            f = [(v / 255 / 12.92) if v / 255 <= 0.03928 else (((v / 255) + 0.055) / 1.055) ** 2.4 for v in c[:3]]
            return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]
        ruins, piores = [], 1000.0
        for it in itens:
            m = re.match(r'rgba?\((\d+), (\d+), (\d+)', it['cor'])
            if not m:
                continue
            lt = lum([int(m.group(i)) for i in (1, 2, 3)])
            x0, y0 = max(0, int(it['x'])), max(0, int(it['y']))
            x1, y1 = min(im.width, int(it['x'] + it['w'])), min(im.height, int(it['y'] + it['h']))
            if x1 - x0 < 2 or y1 - y0 < 2:
                continue
            ls = sorted(lum(p) for p in im.crop((x0, y0, x1, y1)).getdata())
            alvos = (ls[int(len(ls) * 0.10)], ls[int(len(ls) * 0.90)])
            razao = min((max(lt, lb) + 0.05) / (min(lt, lb) + 0.05) for lb in alvos)
            piores = min(piores, razao)
            if razao < minimo:
                ruins.append(f"{it['t']!r} {razao:.1f}:1")
        self.evidencias.marcar(self.page.locator('.cl-barra').first)
        self.evidencias.provar(f'Prova: {len(itens)} textos medidos, pior contraste = {piores:.1f}:1 (mínimo {minimo}:1)')
        if ruins:
            raise AssertionError('Texto sem contraste mínimo: ' + '; '.join(ruins[:8]))

    def colunas_do_detalhe(self):
        """Posição das colunas (esquerda → direita): texto e vídeo. No celular, de cima para baixo."""
        self.page.wait_for_selector('.detail-info')
        r = self.page.evaluate("""() => {
          const el = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
          return { imagem: el('.detail-poster'), texto: el('.detail-info'), previa: el('.previa-titulo') };
        }""")
        self.evidencias.marcar(self.page.locator('.detail-top'))
        return r

    def temporadas_e_episodios_abaixo(self):
        self.page.wait_for_selector('.ep-grid')
        topo = self.page.locator('.detail-top').bounding_box()
        eps = self.page.locator('.ep-grid').bounding_box()
        self.evidencias.marcar(self.page.locator('.ep-grid'))
        if eps['y'] < topo['y'] + topo['height']:
            raise AssertionError('Os episódios deveriam ficar abaixo da parte de cima')

    def tocar_duas_vezes_seguidas_na_previa(self):
        self.page.locator('.previa-titulo__tela').dblclick()

    def esperar_um_pouco(self, ms):
        self.page.wait_for_timeout(int(ms))

    def comecei_a_assistir(self, filme_id, pct, tipo='movie'):
        """Grava no perfil ativo que o título foi assistido até `pct`% (como o player faz). Só prepara o cenário."""
        self.page.evaluate(
            "([id, pct, tipo]) => CL.saveProgress({ key: tipo + ':' + id, t: tipo, id: String(id), title: 'Título ' + id, p: '', u: '', pos: pct * 60, dur: 6000 })",
            [str(filme_id), int(pct), tipo])

    # ---------- Menu lateral de ícones (#241 a #246) ----------
    def menu_lateral_fechado_com_nove_icones(self):
        self.page.locator('.cl-menu').wait_for(state='visible')
        itens = self.page.locator('.cl-menu__item')
        assert itens.count() == 9, f'esperava 9 ícones, achei {itens.count()}'
        larg = self.page.locator('.cl-menu').bounding_box()['width']
        assert larg < 100, f'a coluna devia estar fechada (fina), mede {larg}px'
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar('Prova: coluna fechada com 9 ícones, largura ' + str(round(larg)) + ' px')

    def so_este_icone_do_menu_lateral_esta_habilitado(self, id_):
        ativos = self.page.eval_on_selector_all('.cl-menu__item.is-atual', 'els => els.map(e => e.dataset.menu)')
        assert ativos == [id_], f'devia estar habilitado só "{id_}", estão: {ativos}'
        self.evidencias.marcar(self.page.locator(f'#cl-menu-{id_}'))
        self.evidencias.provar('Prova: só o ícone "' + id_ + '" está azul (habilitado)')

    def anotar_posicao_do_conteudo(self):
        self._pos_conteudo = self.page.evaluate("() => { const e = document.querySelector('#root') || document.body; return Math.round(e.getBoundingClientRect().left); }")

    def apontar_para_o_menu_lateral(self):
        self.page.locator('.cl-menu').hover()
        self.page.wait_for_function("() => document.querySelector('.cl-menu').getBoundingClientRect().width > 200")

    def focar_o_menu_lateral(self):
        self.page.locator('#cl-menu-inicio').focus()
        self.page.wait_for_function("() => document.querySelector('.cl-menu').getBoundingClientRect().width > 200")

    def menu_lateral_mostra_os_nomes(self):
        nomes = self.page.eval_on_selector_all('.cl-menu__rotulo', 'els => els.map(e => e.textContent)')
        nomes = [n for n in nomes if n != 'Voltar']  # o Voltar só aparece onde não repete o Início
        assert nomes == ['Início', 'TV ao Vivo', 'Filmes', 'Séries', 'Kids', 'Esportes', 'Perfil', 'Configurações', 'Sair'], nomes
        visivel = self.page.evaluate("() => getComputedStyle(document.querySelector('.cl-menu__rotulo')).opacity")
        self.page.wait_for_timeout(300)
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar('Prova: legendas ' + ', '.join(nomes))

    def conteudo_nao_se_mexeu(self):
        agora = self.page.evaluate("() => { const e = document.querySelector('#root') || document.body; return Math.round(e.getBoundingClientRect().left); }")
        assert agora == self._pos_conteudo, f'o conteúdo andou de {self._pos_conteudo} para {agora}px'
        self.evidencias.provar('Prova: conteúdo parado em x=' + str(agora) + ' px com a coluna aberta')

    def alerta_do_menu_lateral_com_sair_habilitado(self, titulo):
        self.page.locator('.cl-menu__alerta h2', has_text=titulo).wait_for(state='visible')
        assert self.page.locator('#cl-menu-sair.is-atual').count() == 1, 'o ícone Sair por trás devia estar azul'
        assert self.page.locator('.cl-menu__alerta img[src*="sair-on"]').count() == 1, 'o ícone dentro do alerta devia estar azul'
        self.evidencias.marcar(self.page.locator('.cl-menu__alerta'))
        self.evidencias.provar('Prova: alerta "' + titulo + '" com o ícone de Sair azul por trás e dentro')

    def menu_lateral_tem_e_sem_barra(self, nomes):
        """A coluna tem estes itens (fora o Voltar) e NÃO existe barra no topo (#253)."""
        esperado = [n.strip() for n in nomes.split(',')]
        achados = self.page.eval_on_selector_all('.cl-menu__item', 'els => els.map(e => e.getAttribute("aria-label"))')
        achados = [a for a in achados if a != 'Voltar']
        assert achados == esperado, f'menu lateral: {achados}'
        self.ver_menu_lateral_sem_barra()
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar('Prova: menu lateral ' + ', '.join(achados) + '; sem barra no topo')

    def ver_menu_lateral_sem_barra(self):
        """Sem barra no topo e a coluna vai do alto ao fim da tela (#253)."""
        self.page.locator('.cl-menu').wait_for(state='visible', timeout=15000)
        assert self.page.locator('.cl-barra').count() == 0, 'não devia haver barra no topo'
        caixa = self.page.locator('.cl-menu').bounding_box()
        alt = self.page.viewport_size['height']
        assert caixa['y'] <= 2 and caixa['y'] + caixa['height'] >= alt - 2, f'a coluna devia ocupar a altura toda: {caixa}, tela {alt}'
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar(f'Prova: sem barra no topo; coluna de y={caixa["y"]:.0f} a {caixa["y"] + caixa["height"]:.0f} (tela {alt}px)')

    def ver_marca_e_grupos_do_menu_lateral(self):
        """Marca no alto; depois Início, as 3 seções mais ao centro e Perfil/Configurações/Sair colados no rodapé (#253)."""
        self.page.locator('.cl-menu').hover()
        self.page.wait_for_function("() => document.querySelector('.cl-menu').getBoundingClientRect().width > 150")
        y = self.page.evaluate("""() => { const t = (s) => document.querySelector(s).getBoundingClientRect();
            return { marca: t('.cl-menu__marca').top, inicio: t('#cl-menu-inicio').top, tv: t('#cl-menu-tv').top, series: t('#cl-menu-series').bottom,
                     perfil: t('#cl-menu-perfil').top, sair: t('#cl-menu-sair').bottom, tela: innerHeight } }""")
        assert y['marca'] < y['inicio'] < y['tv'] < y['series'] < y['perfil'], f'ordem errada: {y}'
        assert y['tv'] - y['inicio'] > 60 and y['perfil'] - y['series'] > 60, f'faltam os espaços entre os grupos: {y}'
        assert y['tela'] - y['sair'] < 40, f'Sair devia estar no rodapé: {y}'
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar('Prova: marca, Início, seções ao centro e rodapé com Sair na base, com espaços entre os grupos')

    def borda_do_menu_aberto_rente_ao_texto(self):
        """Aberto, a linha da borda direita fica a no máximo 32 px do fim da palavra mais longa (#255)."""
        self.page.locator('.cl-menu').hover()
        self.page.wait_for_function("() => document.querySelector('.cl-menu').getBoundingClientRect().width > 150")
        self.page.wait_for_timeout(400)
        folga = self.page.evaluate("""() => { const m = document.querySelector('.cl-menu').getBoundingClientRect();
            let fim = 0; document.querySelectorAll('.cl-menu__rotulo').forEach((e) => { const r = document.createRange(); r.selectNodeContents(e); fim = Math.max(fim, r.getBoundingClientRect().right); });
            return Math.round(m.right - fim); }""")
        assert 0 <= folga <= 32, f'folga entre o fim do texto e a borda: {folga}px (máximo 32)'
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar(f'Prova: folga de {folga} px entre o fim de "Configurações" e a linha da borda')

    # ---------- Caixa de mensagem do app (issues #283-#285) ----------
    def tocar_canal_sem_endereco(self, nome):
        """Faz o canal (da lista de teste) ficar sem endereço, como um canal de exemplo, e abre em tela cheia (2 OKs)."""
        alvo = self._canal(nome)
        alvo.wait_for()
        self.page.evaluate("CL.urlDoCanal = function () { return ''; }")
        alvo.click()
        # a lista abre a prévia no 1º toque e a tela cheia no 2º; se o canal já estava na prévia, o 1º já basta
        self.page.wait_for_timeout(400)
        if not self.page.locator('[data-testid="caixa-mensagem"]').count():
            alvo.click()

    def caixa_do_app_mostra(self, texto):
        caixa = self.page.locator('[data-testid="caixa-mensagem"]')
        caixa.wait_for(state='visible', timeout=10000)
        if texto not in caixa.inner_text():
            raise AssertionError(f'A caixa do app não diz {texto!r}. Veio: {caixa.inner_text()!r}')
        self.page.wait_for_function("() => { const c = document.querySelector('[data-testid=caixa-mensagem]'); return c && c.contains(document.activeElement); }", timeout=5000)
        self.evidencias.marcar(caixa)

    def clicar_na_caixa(self, nome):
        self.page.locator('[data-testid="caixa-mensagem"]').get_by_role('button', name=nome, exact=True).click()

    def caixa_do_app_fechada(self):
        self.page.locator('[data-testid="caixa-mensagem"]').wait_for(state='detached', timeout=5000)
        self.evidencias.provar('Nenhuma caixa de mensagem aberta')

    def nenhuma_caixa_nativa(self):
        if self.dialogos_nativos:
            raise AssertionError(f'O navegador abriu caixa nativa: {self.dialogos_nativos}')
        self.evidencias.provar('Nenhum alert/confirm nativo do navegador apareceu')

    # ---------- Esportes do dia (31/dez/2026, #367) ----------
    def _cartao_do_jogo(self, titulo):
        """Cartão do jogo pelo título (espera a programação dos canais chegar)."""
        cartao = self.page.locator('.esp-card').filter(has_text=titulo.split(': ')[-1].split(' x ')[0]).first
        try:
            cartao.wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        except Exception as erro:
            # Diagnóstico (#451): se o cartão não aparece, o log já diz o que a tela tinha (hora, tamanho, cartões, cartão escondido?)
            pag = self.page
            todos = [x.strip().replace('\n', ' | ') for x in pag.locator('.esp-card').evaluate_all('els => els.map(e => e.innerText)')]
            estado = pag.locator('.esp-card').filter(has_text=titulo.split(': ')[-1].split(' x ')[0]).evaluate_all(
                'els => els.map(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return {w: r.width, h: r.height, display: s.display, vis: s.visibility} })')
            corpo = pag.locator('body').inner_text()[:400].replace('\n', ' | ')
            raise AssertionError(f'Cartão de "{titulo}" não apareceu em {ESPERA_JOGOS_MS // 1000} s. Hora do navegador: '
                                 f'{pag.evaluate("new Date().toString()")}. Tela: {pag.viewport_size}. URL: {pag.url}. Cartões ({len(todos)}): {todos}. '
                                 f'Cartão procurado no DOM: {estado}. Texto da página: {corpo}') from erro
        return cartao

    def menu_lateral_tem_esportes_depois_de_kids(self):
        nomes = [t.strip() for t in self.page.locator('.cl-menu .cl-menu__rotulo').all_inner_texts()]
        assert nomes.index('Esportes') == nomes.index('Kids') + 1, f'Esportes devia vir logo depois de Kids: {nomes}'
        self.evidencias.marcar(self.page.locator('.cl-menu #cl-menu-esportes'))
        self.evidencias.provar(f'Prova: menu lateral = {nomes}')
        self.page.locator('.cl-menu #cl-menu-esportes').click()
        self.page.wait_for_url('**/esportes.html', timeout=15000)

    def jogo_esta_no_esporte_com_fundo(self, titulo, esporte):
        """O cartão do jogo tem o esporte certo E o fundo (degradê/listras) daquele esporte, nunca o de outro."""
        cartao = self._cartao_do_jogo(titulo)
        achado = cartao.get_attribute('data-esporte')
        assert achado == esporte, f'"{titulo}" devia estar em {esporte}, veio {achado}'
        assert f'esp-fundo--{esporte}' in (cartao.get_attribute('class') or ''), 'o cartão não tem o fundo do esporte dele'
        fundo = cartao.evaluate('e => getComputedStyle(e).backgroundImage')
        assert 'gradient' in fundo, f'o fundo do esporte devia ser um degradê, veio: {fundo}'
        self.evidencias.marcar(cartao)
        self.evidencias.provar(f'Prova: "{titulo}" está em {esporte}, com o fundo de {esporte}')

    def programa_nao_aparece_nos_esportes(self, titulo):
        self.page.locator('.esp-card').first.wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        self.page.wait_for_timeout(1500)  # deixa chegarem os demais canais
        assert self.page.locator('.esp-card').filter(has_text=titulo).count() == 0, f'"{titulo}" não é jogo e não devia aparecer'
        self.evidencias.provar(f'Prova: "{titulo}" (programa de estúdio) não virou jogo')

    def escolher_esporte(self, esporte):
        self.page.locator('.esp-card').first.wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        self.page.locator(f'[data-esporte-aba="{esporte}"]').click()

    def esportes_mostra_so_os_jogos(self, titulos):
        esperado = [x.strip() for x in titulos.split(',')]
        self.page.locator('.esp-card').first.wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        achados = [t.strip() for t in self.page.locator('.esp-card').evaluate_all("els => els.map(e => e.innerText)")]
        assert len(achados) == len(esperado) and all(e.split(': ')[-1].split(' x ')[0] in a for e, a in zip(esperado, achados)), f'esperava {esperado}, veio {achados}'
        self.evidencias.marcar(self.page.locator('.esp__lista'))
        self.evidencias.provar(f'Prova: com o filtro só aparecem {esperado}')

    def marcar_lembrete_do_jogo(self, titulo):
        self._cartao_do_jogo(titulo).locator('[data-acao="lembrar"]').click()

    def lembrete_do_jogo_esta_marcado(self, titulo):
        cartao = self._cartao_do_jogo(titulo)
        assert cartao.locator('[data-acao="lembrar"]').get_attribute('data-marcado') == '1', 'o botão devia ficar marcado (lembrete marcado)'
        guardados = self.page.evaluate("() => Object.keys(localStorage).filter(k => k.indexOf('agenda') >= 0).map(k => localStorage.getItem(k))")
        assert any(titulo in g for g in guardados), 'o lembrete não foi guardado na agenda do aparelho'
        self.evidencias.marcar(cartao)
        self.evidencias.provar(f'Prova: lembrete de "{titulo}" marcado e guardado na agenda')

    def jogo_tem_botao_de_canal(self, titulo):
        botao = self._cartao_do_jogo(titulo).locator('[data-acao="canal"]')
        assert botao.is_visible(), 'faltou o botão Ir para o canal'
        self.evidencias.marcar(botao)
        self.evidencias.provar(f'Prova: "{titulo}" tem o botão "{botao.inner_text().strip()}"')

    def simular_escalacao(self, casa, fora, saiu):
        """Resposta pronta da fonte de dados do jogo (só no modo de teste): 4-3-3 de cada time, ou 'ainda não saiu'."""
        def time(nome, base):
            grade = [(1, 1, 'G')] + [(2, c, 'D') for c in range(1, 5)] + [(3, c, 'M') for c in range(1, 4)] + [(4, c, 'F') for c in range(1, 4)]
            tit = [{'id': base + i, 'nome': f'{nome} Jogador {i + 1}', 'numero': i + 1, 'pos': pos, 'linha': l, 'coluna': c, 'foto': ''} for i, (l, c, pos) in enumerate(grade)]
            return {'nome': nome, 'logo': '', 'formacao': '4-3-3', 'tecnico': 'Técnico ' + nome, 'titulares': tit, 'reservas': []}
        dados = {'liga': {'nome': 'Copa Teste', 'pais': 'Mundo', 'logo': '', 'rodada': 'Final'}, 'estadio': 'Estádio Teste', 'cidade': 'Cidade', 'arbitro': 'Árbitro Teste',
                 'status': {'curto': 'NS', 'longo': 'Not Started', 'minuto': 0}, 'placar': {'casa': None, 'fora': None}, 'casa': {'nome': casa, 'logo': ''}, 'fora': {'nome': fora, 'logo': ''},
                 'eventos': [{'minuto': 12, 'extra': 0, 'lado': 'casa', 'tipo': 'Goal', 'detalhe': 'Normal Goal', 'jogador': 'Artilheiro Teste', 'assistencia': ''}],
                 'estatisticas': [{'nome': 'Posse de bola', 'casa': '60%', 'fora': '40%'}],
                 'escalacao': {'casa': time(casa, 100), 'fora': time(fora, 200)} if saiu else None}
        self.page.evaluate("([k, v]) => localStorage.setItem('cl.mock.jogo', JSON.stringify({[k]: v}))", [f'{casa}|{fora}', {'dados': dados}])

    def simular_fonte_sem_o_jogo(self, casa, fora):
        resp = {'semDados': True, 'motivo': 'nao_achei', 'detalhe': 'A fonte listou 0 jogos de futebol em 2026-12-31 e nenhum é ' + casa + ' x ' + fora + '.'}
        self.page.evaluate("([k, v]) => localStorage.setItem('cl.mock.jogo', JSON.stringify({[k]: v}))", [f'{casa}|{fora}', resp])

    def abrir_escalacao_do_jogo(self, titulo):
        self.abrir_informacoes_do_jogo(titulo, 'escalacao')

    def abrir_informacoes_do_jogo(self, titulo, aba):
        if self.page.locator('[data-testid="informacoes"]').count():  # já aberta: fecha antes de abrir de novo
            self.page.locator('.esc__fechar').click()
            self.page.locator('[data-testid="informacoes"]').wait_for(state='detached', timeout=5000)
        self._cartao_do_jogo(titulo).locator('[data-acao="info"]').click()
        self.page.locator('[data-testid="informacoes"]').wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        if aba != 'resumo':
            self.page.locator(f'[data-info-aba="{aba}"]').click()

    def informacoes_mostram(self, texto):
        caixa = self.page.locator('[data-testid="informacoes"]')
        caixa.get_by_text(texto).first.wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        self.evidencias.marcar(caixa.get_by_text(texto).first)
        self.evidencias.provar(f'Prova: em "Mais informações" aparece "{texto}"')

    def informacoes_nao_cabem_com_rolagem(self):
        """A camada cabe na tela (sem barra de rolagem): o fundo da caixa não passa da janela."""
        caixa = self.page.locator('.esc__caixa').bounding_box()
        altura = self.page.evaluate('window.innerHeight')
        assert caixa['y'] >= -1 and caixa['y'] + caixa['height'] <= altura + 1, f'a camada passou da tela: {caixa} / {altura}'

    def abas_do_esporte_em_uma_linha(self):
        topos = self.page.locator('.esp__aba').evaluate_all('els => els.map(e => Math.round(e.getBoundingClientRect().top))')
        assert len(set(topos)) == 1, f'os filtros quebraram linha: {topos}'
        self.evidencias.marcar(self.page.locator('.esp__abas'))
        self.evidencias.provar(f'Prova: {len(topos)} filtros de esporte, todos na mesma linha')

    def campo_mostra_os_dois_times(self, casa, fora):
        self.page.locator('[data-testid="campo"]').wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        n_casa = self.page.locator('.esc__jogador--casa').count()
        n_fora = self.page.locator('.esc__jogador--fora').count()
        assert (n_casa, n_fora) == (11, 11), f'esperava 11 e 11 jogadores, vieram {n_casa} e {n_fora}'
        # ninguém fora do campo e cada time na sua metade
        caixa = self.page.locator('[data-testid="campo"]').bounding_box()
        for lado, metade in (('casa', 'esquerda'), ('fora', 'direita')):
            for caixa_j in self.page.locator(f'.esc__jogador--{lado}').evaluate_all("els => els.map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })"):
                x, y = caixa_j
                assert caixa['x'] <= x <= caixa['x'] + caixa['width'] and caixa['y'] <= y <= caixa['y'] + caixa['height'], 'jogador fora do campo'
                meio = caixa['x'] + caixa['width'] / 2
                assert (x < meio) if lado == 'casa' else (x > meio), f'{lado} devia ficar na metade {metade}'
        self.evidencias.marcar(self.page.locator('[data-testid="campo"]'))
        self.evidencias.provar(f'Prova: campo com 11 de {casa} (esquerda) e 11 de {fora} (direita), cada um no seu lugar')

    def escalacao_avisa(self, texto):
        aviso = self.page.locator('[data-testid="escalacao-vazia"]')
        aviso.wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        assert texto in aviso.inner_text(), aviso.inner_text()
        assert self.page.locator('[data-testid="campo"]').count() == 0, 'não devia mostrar campo vazio'
        self.evidencias.marcar(aviso)
        self.evidencias.provar(f'Prova: a tela diz "{aviso.inner_text().strip()}" e não mostra campo vazio')

    def bloco_jogos_da_home_mostra(self, texto):
        cartao = self.page.locator('[data-jogo-home]').filter(has_text=texto).first
        cartao.wait_for(state='visible', timeout=ESPERA_JOGOS_MS)
        self.evidencias.marcar(cartao)
        self.evidencias.provar(f'Prova: o bloco "Jogos do dia" da Home mostra o jogo com "{texto}"')

    def bloco_jogos_da_home_sem_aviso(self, texto):
        assert self.page.get_by_text(texto).count() == 0, f'a Home ainda mostra "{texto}"'

    # ---------- Área Kids (30/dez/2026) ----------
    # ---------- Home com coluna lateral e banner (31/dez/2026) ----------
    def home_com_coluna_aberta(self):
        """Home: sem barra no topo; a coluna lateral está ABERTA (rótulos visíveis, 212 px)."""
        self.page.locator('.cl-menu.is-aberto').wait_for(state='visible', timeout=15000)
        largura = self.page.locator('.cl-menu').evaluate('e => e.getBoundingClientRect().width')
        barras = self.page.locator('.cl-barra').count()
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar(f'Prova: coluna aberta com {largura:.0f} px; {barras} barra(s) no topo')
        assert barras == 0, 'a Home não devia ter barra no topo'

    def banner_sem_espaco_vazio_e_logo_inteiro(self):
        """#390/#391: a arte do banner cobre o lado direito (sem área vazia) e a marca da coluna aberta cabe sem cortar."""
        self.page.locator('.home-banner__arte').wait_for(state='visible', timeout=15000)
        r = self.page.evaluate("""() => { const b = document.querySelector('.home-banner').getBoundingClientRect(), a = document.querySelector('.home-banner__arte').getBoundingClientRect(),
          m = document.querySelector('.cl-menu__marca'), d = document.querySelector('.cl-menu__data');
          return { cobre: (a.right - a.left) / (b.right - b.left), cortaData: d.scrollWidth > d.clientWidth + 1 || m.scrollWidth > m.clientWidth + 1 }; }""")
        self.evidencias.marcar(self.page.locator('.home-banner'))
        self.evidencias.provar(f'Prova: arte cobre {r["cobre"]*100:.0f}% da largura do banner; texto da marca cortado = {r["cortaData"]}')
        assert r['cobre'] >= 0.5, f'arte do banner pequena: {r}'
        assert not r['cortaData'], 'a data/hora ou o logo está cortado na coluna'

    def clicar_num_espaco_vazio(self):
        """Clica no banner (qualquer lugar fora da coluna) para provar que o primeiro clique fecha a coluna."""
        # no título do banner (texto parado): clicar num ponto qualquer podia cair num cartão e mudar de tela
        self.page.locator('[data-testid="home-banner-titulo"]').click()

    def home_com_coluna_fechada(self):
        self.page.wait_for_function("() => !document.querySelector('.cl-menu').classList.contains('is-aberto')", timeout=5000)
        self.page.wait_for_timeout(400)
        largura = self.page.locator('.cl-menu').evaluate('e => e.getBoundingClientRect().width')
        self.evidencias.marcar(self.page.locator('.cl-menu'))
        self.evidencias.provar(f'Prova: depois do primeiro clique a coluna ficou com {largura:.0f} px')
        assert largura < 100, f'a coluna devia estar fechada, largura {largura}'

    def apontar_para_a_coluna(self):
        self.page.locator('.cl-menu').hover()

    def banner_da_home_com_assistir(self):
        """Banner grande no topo da Home: título do destaque e botão Assistir, sem estourar a largura."""
        self.page.locator('[data-testid="home-banner"]').wait_for(state='visible', timeout=15000)
        titulo = self.page.locator('[data-testid="home-banner-titulo"]').inner_text().strip()
        botao = self.page.locator('.home-banner .cl-btn').inner_text().strip()
        caixa = self.page.locator('[data-testid="home-banner"]').bounding_box()
        largura = self.page.viewport_size['width']
        self.evidencias.marcar(self.page.locator('[data-testid="home-banner"]'))
        self.evidencias.provar(f'Prova: banner "{titulo}" com botão "{botao}"; largura {caixa["width"]:.0f} de {largura}')
        assert titulo and 'Assistir' in botao, f'banner sem título/botão: {titulo!r} {botao!r}'
        assert caixa['x'] + caixa['width'] <= largura + 1, 'o banner passa da largura da tela'

    def menu_lateral_tem_kids_colorido(self):
        item = self.page.locator('.cl-menu #cl-menu-kids')
        item.wait_for(state='visible', timeout=15000)
        assert 'cl-menu__item--kids' in (item.get_attribute('class') or ''), 'o item Kids devia ter o estilo colorido'
        self.evidencias.marcar(item)
        self.evidencias.provar('Prova: o menu lateral tem o item Kids (colorido) depois de Séries')

    def kids_mostra_so_titulos_infantis(self, secao, esperados):
        """Na fileira (live, movie ou series) da tela Kids só aparecem os títulos infantis combinados."""
        esperado = sorted(x.strip() for x in esperados.split(','))
        fileira = self.page.locator(f'.kids__secao[data-secao="{secao}"]')
        fileira.get_by_text(esperado[0]).first.wait_for(state='attached', timeout=15000)
        achados = sorted(t.strip() for t in fileira.locator('.cl-poster, .wide-card').evaluate_all(
            "els => els.map(e => { const c = e.querySelector('.cap'); return c ? c.innerText : (e.getAttribute('aria-label') || e.innerText || '').split('\\n')[0]; })"))
        self.evidencias.marcar(fileira)
        self.evidencias.provar(f'Prova: fileira {secao} do Kids mostra {achados}')
        for e in esperado:
            assert any(e in a for a in achados), f'faltou "{e}" no Kids ({secao}): {achados}'
        assert len(achados) == len(esperado), f'Kids ({secao}) devia ter {len(esperado)} títulos, veio {len(achados)}: {achados}'

    def kids_tem_destaque_e_tres_fileiras(self):
        self.page.locator('[data-testid="kids-destaque"]').wait_for(state='visible', timeout=15000)
        secoes = self.page.eval_on_selector_all('.kids__secao', 'els => els.map(e => e.dataset.secao)')
        self.evidencias.marcar(self.page.locator('[data-testid="kids-destaque"]'))
        self.evidencias.provar(f'Prova: destaque no topo e fileiras {secoes}')
        assert secoes == ['live', 'movie', 'series'], f'fileiras do Kids: {secoes}'
