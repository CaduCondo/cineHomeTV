"""Baixa uma AMOSTRA do catálogo de um painel Xtream e salva SEM usuário/senha.

Por que existe: contas de teste de provedor vencem em poucas horas. Este script tira
uma "foto" do formato e do volume do catálogo (quantos canais, filmes, séries,
categorias, quais campos vêm) para desenvolvermos o importador sem depender da conta.

Onde fica o resultado: pasta amostras/ (ignorada pelo git — nunca vai para o GitHub,
porque nomes de canais e categorias são conteúdo do provedor).

Credenciais: NUNCA no código. O script lê, nesta ordem:
  1. variáveis de ambiente XTREAM_SERVIDOR, XTREAM_USUARIO, XTREAM_SENHA; ou
  2. XTREAM_LINK = o link M3U inteiro (get.php?username=...&password=...); ou
  3. o arquivo .env na raiz do projeto (também ignorado pelo git), com as mesmas chaves.

Uso: python tools/amostra_xtream.py      (ou duplo clique em tools/amostra_xtream.bat)
Só usa a biblioteca padrão do Python.
"""
import datetime
import json
import os
import sys
import urllib.parse
import urllib.request
from collections import Counter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUANTOS_DETALHES = 3   # quantos filmes/séries ganham a consulta de detalhe (episódios, elenco)
QUANTOS_ITENS = 30     # quantos itens de cada tipo entram no arquivo de amostra


def ler_env():
    """Junta .env (se existir) com as variáveis de ambiente; o ambiente ganha."""
    cfg = {}
    caminho = os.path.join(RAIZ, ".env")
    if os.path.exists(caminho):
        for linha in open(caminho, encoding="utf-8"):
            linha = linha.strip()
            if linha and not linha.startswith("#") and "=" in linha:
                k, v = linha.split("=", 1)
                cfg[k.strip()] = v.strip().strip('"').strip("'")
    for k in ("XTREAM_SERVIDOR", "XTREAM_USUARIO", "XTREAM_SENHA", "XTREAM_LINK"):
        if os.environ.get(k):
            cfg[k] = os.environ[k]
    return cfg


def credenciais(cfg):
    """Devolve (servidor, usuario, senha). Aceita o link M3U inteiro, como o provedor manda."""
    if cfg.get("XTREAM_LINK"):
        u = urllib.parse.urlparse(cfg["XTREAM_LINK"])
        q = urllib.parse.parse_qs(u.query)
        return f"{u.scheme}://{u.netloc}", q.get("username", [""])[0], q.get("password", [""])[0]
    return cfg.get("XTREAM_SERVIDOR", "").rstrip("/"), cfg.get("XTREAM_USUARIO", ""), cfg.get("XTREAM_SENHA", "")


class Limpador:
    """Tira usuário e senha de QUALQUER texto antes de gravar (inclusive dentro de URLs)."""

    def __init__(self, *segredos):
        self.segredos = [s for s in segredos if s]

    def texto(self, s):
        for seg in self.segredos:
            s = s.replace(seg, "***")
        return s

    def objeto(self, o):
        return json.loads(self.texto(json.dumps(o, ensure_ascii=False)))


def baixar(url, tempo=60):
    req = urllib.request.Request(url, headers={"User-Agent": "CineHomeTV-amostra/1.0"})
    with urllib.request.urlopen(req, timeout=tempo) as r:
        return r.read().decode("utf-8", "replace")


def campos(lista):
    """Quais campos aparecem nos itens (para saber o que o provedor manda)."""
    c = Counter()
    for x in lista[:500]:
        if isinstance(x, dict):
            c.update(x.keys())
    return sorted(c)


def main():
    servidor, usuario, senha = credenciais(ler_env())
    if not (servidor and usuario and senha):
        print("Faltam as credenciais. Crie o arquivo .env na pasta do projeto com:")
        print("  XTREAM_LINK=<cole aqui o link M3U principal que o provedor mandou>")
        return 1
    limpa = Limpador(usuario, senha, urllib.parse.quote(usuario), urllib.parse.quote(senha))
    base = f"{servidor}/player_api.php?username={urllib.parse.quote(usuario)}&password={urllib.parse.quote(senha)}"

    def api(acao=""):
        url = base + (f"&action={acao}" if acao else "")
        try:
            return json.loads(baixar(url, 180))
        except Exception as e:  # mostra o erro, sem a senha, e segue com o resto
            print(f"  ! {acao or 'login'} falhou: {limpa.texto(str(e))}")
            return None

    print("Conferindo a conta…")
    auth = api()
    if not auth or not auth.get("user_info") or str(auth["user_info"].get("auth")) == "0":
        print("O servidor não aceitou usuário/senha (ou está fora do ar).")
        return 2

    dados = {"conta": auth}
    for tipo, acoes in {"live": ("get_live_categories", "get_live_streams"),
                        "vod": ("get_vod_categories", "get_vod_streams"),
                        "series": ("get_series_categories", "get_series")}.items():
        print(f"Baixando {tipo}…")
        dados[f"cat_{tipo}"] = api(acoes[0]) or []
        dados[tipo] = api(acoes[1]) or []

    detalhes = {"vod": [], "series": []}
    for x in dados["vod"][:QUANTOS_DETALHES]:
        detalhes["vod"].append(api(f"get_vod_info&vod_id={x.get('stream_id')}"))
    for x in dados["series"][:QUANTOS_DETALHES]:
        detalhes["series"].append(api(f"get_series_info&series_id={x.get('series_id')}"))

    # Começo do M3U (para ver o formato das linhas #EXTINF)
    try:
        m3u = baixar(f"{servidor}/get.php?username={urllib.parse.quote(usuario)}&password={urllib.parse.quote(senha)}&type=m3u_plus&output=m3u8", 300)
        cabeca_m3u = "\n".join(m3u.splitlines()[:60])
        linhas_m3u = m3u.count("#EXTINF")
    except Exception as e:
        cabeca_m3u, linhas_m3u = f"(falhou: {limpa.texto(str(e))})", 0

    pasta = os.path.join(RAIZ, "amostras", datetime.datetime.now().strftime("%Y-%m-%d_%H%M"))
    os.makedirs(pasta, exist_ok=True)
    ui, si = auth.get("user_info", {}), auth.get("server_info", {})
    resumo = {
        "quando": datetime.datetime.now().isoformat(timespec="seconds"),
        "conta": {"status": ui.get("status"), "vence_em": ui.get("exp_date"), "conexoes_max": ui.get("max_connections"),
                  "conexoes_ativas": ui.get("active_cons"), "teste": ui.get("is_trial"), "formatos": ui.get("allowed_output_formats")},
        "servidor": {"fuso": si.get("timezone"), "https_porta": si.get("https_port"), "protocolo": si.get("server_protocol")},
        "totais": {"canais": len(dados["live"]), "filmes": len(dados["vod"]), "series": len(dados["series"]), "linhas_m3u": linhas_m3u,
                   "categorias": {k: len(dados[f"cat_{k}"]) for k in ("live", "vod", "series")}},
        "por_categoria": {k: Counter(str(x.get("category_id")) for x in dados[k]).most_common(15) for k in ("live", "vod", "series")},
        "nomes_categorias": {k: {str(c.get("category_id")): c.get("category_name") for c in dados[f"cat_{k}"]} for k in ("live", "vod", "series")},
        "campos": {k: campos(dados[k]) for k in ("live", "vod", "series")},
        "extensoes_filmes": Counter(x.get("container_extension") for x in dados["vod"]).most_common(),
    }
    amostra = {k: dados[k][:QUANTOS_ITENS] for k in ("live", "vod", "series")}
    amostra["categorias"] = {k: dados[f"cat_{k}"] for k in ("live", "vod", "series")}
    amostra["detalhes"] = detalhes

    for nome, obj in (("resumo.json", resumo), ("amostra.json", amostra)):
        with open(os.path.join(pasta, nome), "w", encoding="utf-8") as f:
            json.dump(limpa.objeto(obj), f, ensure_ascii=False, indent=1)
    with open(os.path.join(pasta, "m3u_inicio.txt"), "w", encoding="utf-8") as f:
        f.write(limpa.texto(cabeca_m3u))

    t = resumo["totais"]
    print(f"\nPronto: {t['canais']} canais, {t['filmes']} filmes, {t['series']} séries.")
    print(f"Arquivos em: {pasta}  (sem usuário/senha; a pasta amostras/ não vai para o GitHub)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
