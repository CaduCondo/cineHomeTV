"""Biblioteca de apoio dos testes Robot: sobe o app e o provedor de lista falso e controla o navegador."""
import os
import re
import socket
import unicodedata
import subprocess
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright
from robot.api.deco import not_keyword

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from evidencias import Evidencias, slug  # noqa: E402  (mesma pasta da biblioteca)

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

    def abrir_contexto(self, largura=1280, altura=720, celular=False, login_de_verdade=False, tv=False):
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
        if not login_de_verdade:
            # roda antes de cada página: liga o modo de teste (só vale em localhost; ver js/firebase-config.js)
            self._ctx.add_init_script("try { localStorage.setItem('cl.modoLogin', 'teste'); } catch (e) {}")
        self._erros = []
        self.page.on('pageerror', lambda e: self._erros.append(str(e)))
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

    def tirar_print(self, nome):
        os.makedirs(os.path.join(RAIZ, 'results', 'prints'), exist_ok=True)
        self.page.screenshot(path=os.path.join(RAIZ, 'results', 'prints', nome + '.png'))

    # ---------- Firebase falso (login de verdade sem internet nem conta real) ----------
    def usar_firebase_falso(self):
        """Responde no lugar do Google (login, banco) e da função /api/criar-usuario, como eles responderiam.
        Contas: administrador 010101/123456 e cliente 111111/222222. Guarda o que a tela mandou para a API."""
        import json
        contas = {
            '010101': {'senha': '123456', 'uid': 'uid-adm', 'papel': 'admin', 'periodo': {'plano': 'gratis', 'telas': 1, 'fim': None}},
            '111111': {'senha': '222222', 'uid': 'uid-cli', 'papel': 'cliente', 'periodo': {'plano': 'mensal', 'telas': 2, 'fim': '2099-01-01T00:00:00Z'}},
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
            responder(route, 200, {'ok': True, 'usuario': d.get('usuario') or '654321', 'senha': '987654', 'periodo': {'plano': d['plano'], 'telas': d['telas'], 'inicio': '2026-12-03T12:00:00Z', 'fim': '2027-01-03T12:00:00Z'}})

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

    def clicar_no_botao_exato(self, texto):
        self.page.get_by_role('button', name=texto, exact=True).first.click()

    # ---------- Painel do administrador (issue #95): page object do cartão de usuário ----------
    def _cartao_usuario(self, usuario):
        return self.page.locator(f'.adm-usuario[data-usuario="{usuario}"]')

    def clicar_no_botao_do_usuario(self, usuario, texto):
        self._cartao_usuario(usuario).get_by_role('button', name=texto, exact=True).click()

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

    # ---------- Lista publicada para todos (issue #97) ----------
    def apagar_lista_do_aparelho(self):
        """Simula outro aparelho: tira a lista e a versão deste navegador (a publicação simulada continua)."""
        self.page.evaluate("() => CL.signOut().then(() => localStorage.removeItem('cl.versaoPublicada'))")

    def lista_do_aparelho_tem_filmes(self, n):
        qtd = self.page.evaluate("() => { const m = JSON.parse(localStorage.getItem('cl.meta') || 'null'); return m && m.counts ? m.counts.movie : -1; }")
        if int(qtd) != int(n):
            raise AssertionError(f'A lista deste aparelho tem {qtd} filmes; esperado {n}.')
        self.evidencias.provar(f'Lista recebida neste aparelho: {qtd} filmes (cl.meta.counts.movie)')

    # ---------- Telas ao mesmo tempo: aviso de aparelho derrubado ----------
    def conferir_a_cada(self, ms):
        """Encurta o batimento do aparelho (em produção é de 30 s). Só vale em localhost; ver CL.batimentoMs."""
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

    def usuario_sem_botao(self, usuario, texto):
        n = self._cartao_usuario(usuario).get_by_role('button', name=texto, exact=True).count()
        if n:
            raise AssertionError(f'O usuário {usuario} não deveria ter o botão "{texto}".')
        self.evidencias.marcar(self._cartao_usuario(usuario))

    def indicador_vale(self, chave, valor):
        alvo = self.page.locator(f'.adm-kpi[data-kpi="{chave}"] b')
        alvo.wait_for(state='visible', timeout=15000)
        atual = alvo.inner_text().strip()
        if atual != str(valor):
            raise AssertionError(f'Indicador {chave}: esperado {valor}, veio {atual}.')
        self.evidencias.marcar(alvo)

    def digitar(self, texto):
        """Digita números como no teclado do computador/controle.
        Na tela Entrar, espera o teclado numérico estar pronto: digitar antes de a tela escutar o teclado
        perdia os números e o login não acontecia (teste instável, issue #73)."""
        if '/entrar.html' in self.page.url:
            self.page.wait_for_selector('.cl-digits__caret', timeout=15000)
            self.page.wait_for_load_state('load')
            self.page.wait_for_timeout(150)
        self.page.keyboard.type(texto, delay=20)

    def pressionar(self, tecla):
        self.page.keyboard.press(tecla)

    def tocar_teclas(self, digitos):
        """Toca nas teclas do teclado numérico da tela, uma a uma."""
        for d in digitos:
            self.page.locator(f'button[aria-label="{d}"]').first.click()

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
        """Menu de Filmes/Séries em árvore (issue #118): Continuar assistindo, Minha Lista de Filmes/Séries,
        Adicionados recentemente, Todos e Gênero (fechado); sem streaming no menu (é filtro). Todo botão tem (N)."""
        r = self.rotulos_do_menu()
        lista = 'Minha Lista de Séries' if tipo == 'Séries' else 'Minha Lista de Filmes'
        fixos = ['Continuar assistindo', lista, 'Adicionados recentemente', 'Todos', 'Gênero']
        if not all(re.search(r'\(\d[\d.]*\)$', x) for x in r):
            raise AssertionError(f'Todo botão deve ter a contagem (N): {r}')
        nomes = [re.sub(r'\s*\(\d[\d.]*\)$', '', x) for x in r]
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
        nomes = [re.sub(r'\s*\(\d[\d.]*\)$', '', t.strip()) for t in loc.all_inner_texts()]
        if nomes[:len(esperado)] != esperado:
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
            self.page.wait_for_function("(n) => { const e = document.querySelector('.previa__nome'); return e && e.textContent.trim() === n; }", arg=titulo, timeout=10000)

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
        self.page.locator('.tvc__cat', has=self.page.locator('span', has_text=re.compile('^' + re.escape(nome) + '$'))).first.click()
        self.page.wait_for_timeout(200)

    def abrir_canal(self, nome):
        """Na lista da TV ao Vivo (#118) o 1º clique abre a prévia e o 2º no mesmo canal abre em tela cheia;
        dentro do player (colunas por cima do vídeo) um clique já troca de canal."""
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

    def escolher_programa(self, quando):
        """quando: passado | agora | futuro — escolhe o primeiro programa assim na coluna Programação."""
        alvo = self.page.locator(f'.tvc__programa.is-{quando}').first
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
        self.page.wait_for_selector(sel)
        self.evidencias.marcar(self.page.locator(sel.split(' span')[0].split(',')[0]))
        return [t.strip() for t in self.page.locator(sel).all_inner_texts()]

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
        return self.page.locator('.previa__nome').inner_text().strip()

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
        self.page.locator('.cl-season', has_text=f'Temporada {int(temporada):02d}').first.click()
        self.page.wait_for_selector('.cl-ep')
        self.page.locator('.cl-ep').nth(int(numero) - 1).evaluate('e => e.click()')
        self.esperar_pagina('player.html')

    def titulo_do_player(self):
        return self.page.locator('#ttl').inner_text().strip()

    def esperar_titulo_do_player(self, trecho, tempo_ms=30000):
        self.page.wait_for_function("(t) => (document.getElementById('ttl') || {}).textContent.includes(t)", arg=trecho, timeout=int(tempo_ms))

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

    # ---------- voltar para a lista no mesmo lugar ----------
    def rolar_para(self, y):
        self.page.evaluate("(y) => window.scrollTo(0, y)", int(y))
        self.page.wait_for_timeout(300)

    def posicao_da_rolagem(self):
        return self.page.evaluate("() => Math.round(window.scrollY)")

    def esperar_rolagem_em(self, y, tolerancia=3, tempo_ms=8000):
        """Espera a lista voltar para a altura `y` (a restauração leva um instante depois de a página abrir)."""
        self.page.wait_for_function("([y, t]) => Math.abs(window.scrollY - y) <= t", arg=[int(y), int(tolerancia)], timeout=tempo_ms)

    def valor_do_campo(self, indice=0):
        return self.page.locator('.cl-field__input').nth(int(indice)).input_value()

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

    def pagina_atual(self):
        return self.page.url.split('/')[-1].split('?')[0]

    def ver_texto(self, texto):
        alvo = self.page.get_by_text(texto, exact=False).first
        alvo.wait_for(state='visible', timeout=15000)
        self.evidencias.marcar(alvo)

    def nao_ver_texto(self, texto):
        if self.page.get_by_text(texto, exact=False).count() > 0:
            raise AssertionError(f'O texto "{texto}" não deveria aparecer')
        self.evidencias.provar(f'Prova: o texto "{texto}" não aparece nesta tela')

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
