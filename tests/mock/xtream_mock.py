"""Provedor de lista FALSO (painel Xtream + M3U) usado só nos testes.

Uso: python tests/mock/xtream_mock.py PORTA
Usuário "test", senha "123". Nenhum dado real.
Volume (teste de carga): MOCK_FILMES, MOCK_SERIES, MOCK_CANAIS. Ex.: o provedor real de 08/dez/2026 tinha
~43 mil filmes, ~10 mil séries e ~5 mil canais.
Usuário "serie-quebra", senha "123": igual ao "test", mas a lista de séries dá erro 500 (issue #88).
Usuário "vence-agora", senha "123": importa normal (conta ativa, canais em .ts); ao abrir o 1º vídeo a
assinatura "vence" e o provedor faz como o painel real: canal vira um vídeo curto de aviso (mp4 de 30 s),
filme é recusado (403) e o player_api passa a dizer "Expired" (pedido do Cadu, 13/dez/2026).
"""
import http.server
import json
import os
import random
import re
import socketserver
import sys
import time
import urllib.parse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 9100
BASE = f"http://127.0.0.1:{PORT}"
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "Demo") + os.sep
POSTERS = ["inception.jpg", "batman-cavaleiro-das-trevas-ressurge.jpg", "mad-max-estrada-da-furia.jpg", "o-regresso.jpg", "dunkirk.jpg", "terra-da-mafia.jpg", "sintel.jpg", "elephants-dream.jpg", "big-buck-bunny.jpg"]
W = ["Noite", "Rio", "Cidade", "Último", "Verão", "Sombras", "Ponte", "Casa", "Farol", "Cartas", "Maré", "Fronteira", "Vale", "Ouro", "Segredo"]

random.seed(7)
vcats = [{"category_id": str(i), "category_name": n} for i, n in enumerate(["Ação", "Comédia", "Drama", "Terror", "Ficção científica", "Lançamentos 2025", "Clássicos"], 1)]
scats = [{"category_id": str(i), "category_name": n} for i, n in enumerate(["Drama", "Crime", "Comédia", "Documentário"], 20)]
lcats = [{"category_id": str(i), "category_name": n} for i, n in enumerate(["Abertos", "Esportes", "Notícias"], 40)]


def data_do_filme(vod_id):
    """Data de lançamento (AAAA-MM-DD) com o ano que está no nome do filme: o detalhe mostra 05/10/AAAA."""
    v = next((x for x in VOD if str(x["stream_id"]) == str(vod_id)), None)
    m = re.search(r"\((\d{4})\)", v["name"]) if v else None
    return f"{m.group(1)}-10-05" if m else ""


_USADOS = set()
_EXTRA = random.Random(12345)  # só para refazer nomes repetidos: não mexe na sequência do random principal (categorias, notas, pôsteres)


def nome():
    """Nome aleatório, mas nunca repetido: o app junta títulos de mesmo nome e ano (dublado/legendado), então
    repetir por sorte faria a contagem do teste (300 filmes) diminuir sem ser defeito.
    A 1ª tentativa usa o random de sempre (os dados dos outros cenários não mudam); só nomes repetidos são refeitos,
    com 3 palavras e, no fim, um número (são só 15 palavras)."""
    n = " ".join(random.sample(W, 2))
    for tentativa in range(200):
        if n not in _USADOS:
            break
        n = " ".join(_EXTRA.sample(W, 3))
    else:
        n = f"Filme {len(_USADOS) + 1}"
    _USADOS.add(n)
    return n


VOD = [{"stream_id": 1000 + i, "name": f"{nome()} ({random.randint(1995, 2025)})", "stream_icon": f"{BASE}/img/{random.choice(POSTERS)}", "rating": str(round(random.uniform(4, 9.4), 1)), "rating_5based": 3, "added": str(1700000000 + i * 1000), "category_id": str(random.randint(1, 7)), "container_extension": "mp4"} for i in range(int(os.environ.get("MOCK_FILMES", 300)))]
SER = [{"series_id": 5000 + i, "name": f"{nome()} ({random.randint(2005, 2025)})", "cover": f"{BASE}/img/{random.choice(POSTERS)}", "rating": str(round(random.uniform(5, 9.2), 1)), "last_modified": str(1700000000 + i * 5000), "category_id": str(random.randint(20, 23)), "releaseDate": "2021-05-01"} for i in range(int(os.environ.get("MOCK_SERIES", 40)))]
LIVE = [{"stream_id": 9000 + i, "name": f"Canal {i + 1} HD", "stream_icon": "", "category_id": str(random.randint(40, 42)), "added": "1700000000"} for i in range(int(os.environ.get("MOCK_CANAIS", 20)))]
# títulos fixos para os cenários procurarem
VOD[0]["name"] = "Título Único (1996)"
VOD[0]["category_id"] = "1"
# um filme em formato que o navegador não toca (.avi) e um canal fora do ar, para os cenários do player
VOD[1]["name"] = "Formato Estranho (2001)"
VOD[1]["container_extension"] = "avi"
LIVE[1]["name"] = "Canal Fora do Ar"
# issue #94: filme 4K que o navegador não toca + a versão comum do mesmo título; e um filme que o provedor recusa (403)
# (índices 5 a 7: os 3 e 4 são do "Duas Versões", issue #119)
VOD[5].update(name="Morro Teste 4K [HDR]", container_extension="avi")
VOD[6].update(name="Morro Teste (2020)", container_extension="mp4")
VOD[7].update(name="Filme Recusado (2010)", container_extension="mp4")
# o mesmo filme em duas versões (issue #119): o player começa na 4K, que está fora do ar, e passa sozinho para a outra.
# Troca o nome de dois filmes já existentes: a contagem de "Todos" (300) não muda.
VOD[3]["name"], VOD[3]["category_id"] = "Duas Versões (2010)", "1"
VOD[4]["name"], VOD[4]["category_id"] = "Duas Versões 4K (2010)", "1"
# Filme sem sinopse nem elenco no provedor (outras fontes, 30/dez/2026): o nome traz " - 2026", como o "Jean-Michel Basquiat - 2026" real
VOD[20].update(name="Filme Sem Sinopse - 2026", category_id="1", container_extension="mp4")  # reaproveita um existente: a contagem de filmes da lista não muda
FILME_FORA_DO_AR = {"1004.mp4"}
for _c in LIVE[:3]:
    _c["category_id"] = "40"  # os 3 primeiros canais ficam na mesma categoria (cenário de trocar de canal)
LIVE[0]["tv_archive"] = 1  # "Canal 1 HD" guarda gravações (assistir o que já passou, issue #99)
LIVE[0]["tv_archive_duration"] = 3
# O mesmo canal em 4 qualidades (issue #101): a lista mostra um só "Esporte Max".
# A versão 4K está fora do ar (404) para o cenário da qualidade que desce sozinha.
# Escritas do jeito bagunçado de lista real (issue #190): letrinhas "ˢᴰ", etiqueta de codec "H.265" e colchetes. O app tem de juntar tudo em "Esporte Max".
for _i, _q in enumerate(["Esporte Max ˢᴰ H265", "Esporte Max HD", "Esporte Max FHD [H.265]", "Esporte Max 4K"]):
    LIVE.append({"stream_id": 9020 + _i, "name": _q, "stream_icon": "", "category_id": "41", "added": "1700000000"})
FORA_DO_AR = {"9001.m3u8", "9023.m3u8"}
# "Sujeira" de lista real (issue #116): categoria que não é conteúdo, categorias com o mesmo começo
# e categorias adultas "XXX". O app esconde, agrupa e junta em "Canais Adulto"; a contagem de "Todos"
# não muda com o adulto (fica só na própria categoria).
lcats += [{"category_id": "50", "category_name": "AREA DO CLIENTE"}, {"category_id": "51", "category_name": "Regionais | Capitais"},
          {"category_id": "52", "category_name": "Regionais | Sudeste"}, {"category_id": "53", "category_name": "XXX | Noite A"},
          {"category_id": "54", "category_name": "XXX: Noite B"}]
for _sid, _nome, _cat in [(9030, "Renove Sua Assinatura", "50"), (9031, "Regional Capital", "51"), (9032, "Regional Sudeste", "52"),
                          (9033, "Noite A Um", "53"), (9034, "Noite B Um", "54")]:
    LIVE.append({"stream_id": _sid, "name": _nome, "stream_icon": "", "category_id": _cat, "added": "1700000000"})
vcats.append({"category_id": "60", "category_name": "XXX | Filmes Adultos"})
VOD.append({"stream_id": 1999, "name": "Filme Adulto Teste (2020)", "stream_icon": "", "rating": "5", "rating_5based": 2, "added": "1800000000", "category_id": "60", "container_extension": "mp4"})

# Senha de Bloqueio e árvore da TV ao Vivo (issue #118): subcategoria adulta de filme com o nome do
# provedor ("Filmes I Adultos LGBTQ+") e categorias com o símbolo na frente (⏰ 24 Horas, ▶ Outros Países, ✨ especial).
vcats.append({"category_id": "61", "category_name": "Filmes I Adultos LGBTQ+"})
VOD.append({"stream_id": 1998, "name": "Filme LGBTQ Teste (2021)", "stream_icon": "", "rating": "6", "rating_5based": 3, "added": "1800000001", "category_id": "61", "container_extension": "mp4"})
# Streaming e ano atual (issues #186 e #187, 20/dez/2026): categorias "Netflix" e "Disney+" com filmes, dois deles de 2026
# (o ano do botão do menu). Trocamos só a categoria e o ano de filmes que já existem: a contagem de "Todos" não muda.
vcats += [{"category_id": "62", "category_name": "Netflix"}, {"category_id": "63", "category_name": "Disney+"}]
for _i, (_cat, _ano) in enumerate([("62", 2026), ("63", 2026), ("62", 2025)], 10):
    VOD[_i]["name"], VOD[_i]["category_id"] = f"Filme Streaming {_i} ({_ano})", _cat
lcats += [{"category_id": "55", "category_name": "⏰ Desenhos"}, {"category_id": "56", "category_name": "▶ Portugal"}, {"category_id": "57", "category_name": "✨ BBB"}]
for _sid, _nome, _cat in [(9035, "Desenho Sem Parar", "55"), (9036, "Canal Portugal", "56"), (9037, "BBB Câmera 1", "57")]:
    LIVE.append({"stream_id": _sid, "name": _nome, "stream_icon": "", "category_id": _cat, "added": "1700000000"})

# Nomes reais da lista do Cadu (15/dez/2026): "⚽ Canais - X" (Esportes) e "⛔ Canais - X" (adulto)
lcats += [{"category_id": "58", "category_name": "⚽ Canais - ESPN"}, {"category_id": "59", "category_name": "⛔ Canais - Noite C"}]
for _sid, _nome, _cat in [(9038, "ESPN Brasil", "58"), (9039, "Noite C Um", "59")]:
    LIVE.append({"stream_id": _sid, "name": _nome, "stream_icon": "", "category_id": _cat, "added": "1700000000"})

# Prefixos repetidos da lista real (issue #125): "⏰ 24 Horas - X" e "▶ Canais - X" viram só "X" dentro do grupo.
lcats += [{"category_id": "62", "category_name": "⏰ 24 Horas - Animes"}, {"category_id": "63", "category_name": "▶ Canais - Argentina"}]
for _sid, _nome, _cat in [(9040, "Anime Sem Fim", "62"), (9041, "Canal Buenos Aires", "63")]:
    LIVE.append({"stream_id": _sid, "name": _nome, "stream_icon": "", "category_id": _cat, "added": "1700000000"})

# Eventos do Dia (issue #126): canais da categoria "Jogos do Dia" do provedor
lcats += [{"category_id": "64", "category_name": "⚽ Jogos Do Dia"}]
LIVE.append({"stream_id": 9042, "name": "Jogo Da Rodada", "stream_icon": "", "category_id": "64", "added": "1700000000"})

# Lista grande (medir performance, issue #348): MOCK_CANAIS_EXTRAS=150 junta 150 canais na categoria do primeiro canal
for _i in range(int(os.environ.get("MOCK_CANAIS_EXTRAS", "0"))):
    LIVE.append({"stream_id": 20000 + _i, "name": f"Canal Extra {_i:03d}", "stream_icon": "", "category_id": LIVE[0]["category_id"], "added": "1700000000"})

PROG_MIN = 30  # programação falsa: um programa a cada 30 min, de 3 h atrás até 3 h na frente


def b64(t):
    import base64
    return base64.b64encode(t.encode("utf-8")).decode()


# Jogos do dia (issue #367): canais de esporte têm programação com jogos de vários esportes.
# (minutos a partir de agora em que começa, duração em minutos, título). Perto de agora para continuar "hoje" quase o dia todo.
JOGOS_MOCK = {
    "9038": [(-30, 120, "NBA: Lakers x Celtics"), (-20, 100, "NHL: Bruins x Rangers"), (15, 120, "Reprise: Lakers x Celtics")],
    "9042": [(10, 120, "Brasileirão: Flamengo x Palmeiras"), (25, 90, "Tigres x Leões"), (-15, 60, "Mesa Redonda")],
}


def programacao_de_jogos(stream_id, so_futuro, limite):
    """Jogos de hoje que continuam "hoje" mesmo se a rodada de testes cruzar a meia-noite (issue #447):
    jogo em andamento nunca começa antes das 00:00 de hoje; jogo futuro começa antes das 24:00 de hoje (mínimo 1 min à frente)."""
    agora = int(time.time())
    lt = time.localtime(agora)
    meia_noite = int(time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, 0, 0, 0, 0, 0, -1)))
    fim_do_dia = meia_noite + 86400
    out = []
    for k, (ini_min, dur_min, nome) in enumerate(JOGOS_MOCK[str(stream_id)]):
        if ini_min <= 0:
            ini = max(agora + ini_min * 60, meia_noite)
        else:
            ini = min(agora + ini_min * 60, agora + max((fim_do_dia - agora) // 2, 60))
        fim = max(ini + dur_min * 60, agora + 60) if ini_min <= 0 else ini + dur_min * 60
        if so_futuro and fim <= agora:
            continue
        out.append({"id": f"j{k}", "title": b64(nome), "description": b64(""),
                    "start": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(ini)), "start_timestamp": str(ini), "stop_timestamp": str(fim), "has_archive": 0})
    return {"epg_listings": out[:limite] if limite else out}


def programacao(stream_id, so_futuro=False, limite=None, dias_extra=False):
    """Programação inventada (mesma para todo canal). Títulos/resumos em base64, como o Xtream manda."""
    if str(stream_id) in JOGOS_MOCK:
        return programacao_de_jogos(stream_id, so_futuro, limite)
    agora = int(time.time())
    base = agora - agora % (PROG_MIN * 60)
    grava = any(str(c["stream_id"]) == str(stream_id) and c.get("tv_archive") for c in LIVE)
    out = []
    for k in range(-6, 7):
        ini = base + k * PROG_MIN * 60
        fim = ini + PROG_MIN * 60
        if so_futuro and fim <= agora:
            continue
        nome = "Programa de agora" if k == 0 else (f"Programa passado {-k}" if k < 0 else f"Programa futuro {k}")
        out.append({"id": str(k), "title": b64(nome), "description": b64(f"Resumo do {nome.lower()}."),
                    "start": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(ini)), "start_timestamp": str(ini), "stop_timestamp": str(fim),
                    "has_archive": 1 if (grava and fim <= agora) else 0})
    if dias_extra:  # a tabela completa traz também um programa de ontem e um de amanhã (controle de data, issue #346)
        for d, nome in ((-5, "Programa de 5 dias atrás"), (-1, "Programa de ontem"), (1, "Programa de amanhã")):
            ini = base + d * 86400
            out.append({"id": f"d{d}", "title": b64(nome), "description": b64(f"Resumo do {nome.lower()}."),
                        "start": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(ini)), "start_timestamp": str(ini), "stop_timestamp": str(ini + PROG_MIN * 60),
                        "has_archive": 0})
    return {"epg_listings": out[:limite] if limite else out}


# "Série Longa" tem 12 temporadas: cenário das abas que quebram de linha (issue #106)
SER[1]["name"] = "Série Longa (2010)"
# Logomarca do streaming (#239): a série "Série Streaming Max" fica na categoria "Max" (só troca a categoria de uma que já existe)
scats.append({"category_id": "24", "category_name": "Max"})
SER[2]["name"], SER[2]["category_id"] = "Série Streaming Max (2020)", "24"
# série com datas de episódio e de temporada (issue #254): o TMDB de teste dá a data da série e de cada temporada
SER[0]["name"] = "Série Datada (2022)"
SER[4]["name"] = "Série Lenta (2020)"  # o provedor demora a mandar os detalhes (#340): a tela não pode esperar por ele para aparecer
SER[3]["name"] = "Série Sem Elenco (2019)"  # sem nenhum ator na lista: o bloco Elenco continua na tela (#255)


def info_serie(sid=""):
    if sid == str(SER[3]["series_id"]):
        return {"info": {"plot": "Sem elenco.", "cast": "", "genre": "Drama", "rating": "6.0"}, "episodes": {"1": [{"id": "79001", "episode_num": 1, "title": "Único", "container_extension": "mp4", "info": {}}]}}
    if sid == str(SER[1]["series_id"]):
        temporadas = {str(t): [{"id": str(80000 + t * 100 + i), "episode_num": i, "title": f"Capítulo {i}", "container_extension": "mp4", "info": {}} for i in range(1, 3)] for t in range(1, 13)}
        return {"info": {"plot": "Série com muitas temporadas.", "cast": "Ana Souza", "genre": "Drama", "rating": "7.0"}, "episodes": temporadas}
    # temporada 1 com nota em cada episódio (7.1 a 7.6); a temporada 2 vem sem nota, como acontece em muitos provedores
    ep1 = [{"id": str(70000 + i), "episode_num": i, "title": f"Episódio {i}", "container_extension": "mp4", "info": {"plot": "Resumo do episódio.", "movie_image": f"{BASE}/img/{POSTERS[i % 9]}", "rating": f"7.{i}", "releasedate": f"2022-03-{9 + i:02d}"}} for i in range(1, 7)]
    ep2 = [{"id": str(70100 + i), "episode_num": i, "title": f"Ep {i} da T2", "container_extension": "mp4", "info": {"releasedate": f"2023-08-{i:02d}"}} for i in range(1, 4)]
    return {"info": {"plot": "Sinopse da série vinda do provedor.", "cast": "Diego Rocha, Elisa Prado", "genre": "Crime, Drama", "rating": "8.1"}, "episodes": {"1": ep1, "2": ep2}}


VENCIDOS = set()  # usuários cuja assinatura "venceu" durante o teste

MEDIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "media") + os.sep


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, body, ctype="application/json", code=200):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        p = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(p.query)
        if p.path.startswith("/img/"):
            f = IMG + os.path.basename(p.path)
            if not os.path.exists(f):
                f = MEDIA + os.path.basename(p.path)  # fotos promocionais de teste (fundo-claro.jpg, fundo-escuro.jpg), #193
            if os.path.exists(f):
                return self._send(open(f, "rb").read(), "image/jpeg")
        if p.path == "/player_api.php":
            usuario = q.get("username", [""])[0]
            if usuario not in ("test", "serie-quebra", "vence-logo", "vence-agora") or q.get("password", [""])[0] != "123":
                return self._send(json.dumps({"user_info": {"auth": 0}}).encode())
            a = q.get("action", [""])[0]
            if usuario == "serie-quebra" and a == "get_series":  # provedor falhando só numa parte do catálogo
                return self._send(b"erro interno", "text/plain", 500)
            out = {"get_vod_categories": vcats, "get_series_categories": scats, "get_live_categories": lcats, "get_vod_streams": VOD, "get_series": SER, "get_live_streams": LIVE}.get(a)
            if a == "":
                out = {"user_info": {"auth": 1, "status": "Active", "exp_date": str(int(time.time()) + (3 * 3600 if usuario == "vence-logo" else 86400 * 200))}, "server_info": {}}
                if usuario == "vence-agora":
                    out["user_info"]["allowed_output_formats"] = ["ts"]
                    if usuario in VENCIDOS:
                        out["user_info"].update(status="Expired", exp_date=str(int(time.time()) - 60))
            if a == "get_vod_info":
                out = {"info": {"plot": "Sinopse do filme vinda do provedor.", "cast": "Ana Souza, Bruno Lima, Clara Reis", "genre": "Ação, Drama", "rating": "7.4", "releasedate": data_do_filme(q.get("vod_id", [""])[0])}}
                if q.get("vod_id", [""])[0] == "1020":  # provedor sem sinopse e sem elenco
                    out["info"].update(plot="", cast="")
                if q.get("vod_id", [""])[0] == "1000":  # só o "Título Único" tem trailer (cenários do botão Assistir trailer)
                    out["info"]["youtube_trailer"] = "aqz-KE-bpKQ"
            if a == "get_series_info":
                if q.get("series_id", [""])[0] == str(SER[4]["series_id"]):
                    time.sleep(float(os.environ.get("MOCK_ATRASO_DETALHE", 4)))  # provedor lento de verdade (#340)
                out = info_serie(q.get("series_id", [""])[0])
            sid = q.get("stream_id", [""])[0]
            if a in ("get_simple_data_table", "get_short_epg"):  # provedor lento de verdade (medir performance, issue #348); 0 = sem atraso
                time.sleep(float(os.environ.get("MOCK_ATRASO_" + ("TABELA" if a == "get_simple_data_table" else "EPG") + "_MS", "0")) / 1000)
            if a == "get_simple_data_table":
                out = programacao(sid, dias_extra=True)
            if a == "get_short_epg":
                out = programacao(sid, so_futuro=True, limite=int(q.get("limit", ["4"])[0]))
            return self._send(json.dumps(out).encode())
        if p.path == "/lista.m3u":
            t = "#EXTM3U\n"
            t += "".join(f'#EXTINF:-1 tvg-logo="" group-title="Filmes",Filme {i} ({2000 + i})\n{BASE}/movie/x/y/{i}.mp4\n' for i in range(5))
            t += "".join(f'#EXTINF:-1 group-title="Séries",Minha Série S01E0{e}\n{BASE}/series/x/y/{e}.mp4\n' for e in range(1, 4))
            t += f'#EXTINF:-1 group-title="Canais",Canal Teste\n{BASE}/live/x/y/1.m3u8\n'
            return self._send(t.encode(), "text/plain")
        partes = p.path.split("/")
        if len(partes) > 2 and partes[2] == "vence-agora" and partes[1] in ("live", "movie", "series"):
            VENCIDOS.add("vence-agora")  # venceu agora: daqui em diante o painel diz "Expired"
            if partes[1] == "live":  # como o painel real: no lugar do canal, um vídeo curto de "serviço expirado"
                return self._arquivo(MEDIA + "video.mp4", "video/mp4")
            return self._send(b"", "text/plain", 403)
        if p.path.startswith("/movie/") and os.path.basename(p.path).startswith(f"{VOD[7]['stream_id']}."):
            return self._send(b"", "text/plain", 403)  # provedor recusou (conta vencida / conexão em uso)
        if p.path.startswith(("/movie/", "/series/")):
            if p.path.rsplit("/", 1)[-1] in FILME_FORA_DO_AR:  # versão do filme fora do ar (issue #119)
                return self._send(b"", "text/plain", 404)
            if p.path.endswith(".avi"):  # formato que o navegador não toca
                return self._send(os.urandom(2048), "video/x-msvideo")
            return self._arquivo(MEDIA + "video.mp4", "video/mp4")
        if p.path.startswith("/live/"):
            nome = os.path.basename(p.path)
            if nome in FORA_DO_AR:  # canal (ou versão do canal) fora do ar
                return self._send(b"", "text/plain", 404)
            if nome.endswith(".m3u8"):
                return self._arquivo(MEDIA + "index.m3u8", "application/vnd.apple.mpegurl")
            if nome.endswith(".ts") and nome.startswith("seg"):
                return self._arquivo(MEDIA + nome, "video/mp2t")
        if p.path.startswith("/timeshift/"):  # gravação de programa que já passou (catch-up do Xtream)
            nome = os.path.basename(p.path)
            if nome.endswith(".m3u8"):
                return self._arquivo(MEDIA + "index.m3u8", "application/vnd.apple.mpegurl")
            if nome.endswith(".ts") and nome.startswith("seg"):
                return self._arquivo(MEDIA + nome, "video/mp2t")
        self._send(b"", "text/plain", 404)

    def _arquivo(self, caminho, ctype):
        """Entrega um arquivo com suporte a Range (o navegador pede pedaços do vídeo)."""
        if not os.path.exists(caminho):
            return self._send(b"", "text/plain", 404)
        dados = open(caminho, "rb").read()
        faixa = self.headers.get("Range")
        if faixa and faixa.startswith("bytes="):
            ini, _, fim = faixa[6:].partition("-")
            a = int(ini or 0)
            b = int(fim) if fim else len(dados) - 1
            parte = dados[a:b + 1]
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {a}-{a + len(parte) - 1}/{len(dados)}")
        else:
            parte = dados
            self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(len(parte)))
        self.end_headers()
        self.wfile.write(parte)


class S(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    S(("127.0.0.1", PORT), H).serve_forever()
