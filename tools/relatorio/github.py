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

    # ---------- Discussões (o relatório da rodada; o GitHub avisa por e-mail quem acompanha o repositório) ----------
    def _graphql(self, consulta, variaveis):
        req = urllib.request.Request(f'{self.api}/graphql', method='POST',
                                     data=json.dumps({'query': consulta, 'variables': variaveis}).encode(),
                                     headers={'Authorization': f'Bearer {self.token}', 'User-Agent': 'cinehometv-relatorio'})
        with urllib.request.urlopen(req, timeout=30) as r:
            resposta = json.loads(r.read().decode())
        if resposta.get('errors'):
            # erro do GitHub não pode sumir calado: sobe com a mensagem dele
            raise RuntimeError('GitHub GraphQL: ' + '; '.join(e.get('message', '') for e in resposta['errors']))
        return resposta['data']

    def _dono_e_nome(self):
        return self.repo.split('/', 1)

    def categoria_de_discussao(self, preferidas):
        """Id do repositório e da categoria de Discussões (a primeira das preferidas que existir)."""
        dono, nome = self._dono_e_nome()
        d = self._graphql('query($o:String!,$n:String!){repository(owner:$o,name:$n){id hasDiscussionsEnabled '
                          'discussionCategories(first:25){nodes{id name}}}}', {'o': dono, 'n': nome})['repository']
        if not d['hasDiscussionsEnabled']:
            raise RuntimeError('As Discussões estão desligadas no repositório (Settings → General → Features → Discussions).')
        categorias = {c['name']: c['id'] for c in d['discussionCategories']['nodes']}
        for p in preferidas:
            if p in categorias:
                return d['id'], categorias[p]
        return d['id'], next(iter(categorias.values()))

    def criar_discussao(self, repo_id, categoria_id, titulo, corpo):
        return self._graphql('mutation($r:ID!,$c:ID!,$t:String!,$b:String!){createDiscussion(input:'
                             '{repositoryId:$r,categoryId:$c,title:$t,body:$b}){discussion{id number url}}}',
                             {'r': repo_id, 'c': categoria_id, 't': titulo, 'b': corpo})['createDiscussion']['discussion']

    def discussoes(self, categoria_id, quantidade=100):
        dono, nome = self._dono_e_nome()
        d = self._graphql('query($o:String!,$n:String!,$c:ID!,$q:Int!){repository(owner:$o,name:$n){discussions('
                          'first:$q,categoryId:$c,orderBy:{field:CREATED_AT,direction:DESC}){nodes{id number title url createdAt}}}}',
                          {'o': dono, 'n': nome, 'c': categoria_id, 'q': quantidade})
        return d['repository']['discussions']['nodes']

    def apagar_discussao(self, discussao_id):
        self._graphql('mutation($i:ID!){deleteDiscussion(input:{id:$i}){clientMutationId}}', {'i': discussao_id})
