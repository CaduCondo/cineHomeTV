"""Cliente mínimo da API REST do GitHub (só o que o relatório usa). Usa o GITHUB_TOKEN do próprio Actions."""
import json
import urllib.error
import urllib.parse
import urllib.request


class GitHub:
    def __init__(self, repo, token, api='https://api.github.com'):
        self.repo, self.token, self.api = repo, token, api

    def _pedir(self, metodo, caminho, corpo=None):
        url = caminho if caminho.startswith('http') else f'{self.api}/repos/{self.repo}/{caminho}'
        dados = json.dumps(corpo).encode() if corpo is not None else None
        req = urllib.request.Request(url, data=dados, method=metodo, headers={
            'Authorization': f'Bearer {self.token}', 'Accept': 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'cinehometv-relatorio'})
        with urllib.request.urlopen(req, timeout=30) as r:
            texto = r.read().decode()
            return json.loads(texto) if texto else None

    def issues_abertas(self, etiqueta):
        q = urllib.parse.urlencode({'state': 'open', 'labels': etiqueta, 'per_page': 100})
        return [i for i in self._pedir('GET', f'issues?{q}') if 'pull_request' not in i]

    def criar_issue(self, titulo, corpo, etiquetas):
        return self._pedir('POST', 'issues', {'title': titulo, 'body': corpo, 'labels': etiquetas})

    def comentar(self, numero, corpo):
        return self._pedir('POST', f'issues/{numero}/comments', {'body': corpo})

    def garantir_etiqueta(self, nome, cor, descricao=''):
        """Cria a etiqueta se ainda não existe (422 = já existe, tudo bem)."""
        try:
            self._pedir('POST', 'labels', {'name': nome, 'color': cor, 'description': descricao})
        except urllib.error.HTTPError as e:
            if e.code != 422:
                raise

    def rodada(self, run_id):
        return self._pedir('GET', f'actions/runs/{run_id}')
