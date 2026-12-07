"""Abre (ou atualiza) uma issue para cada cenário que falhou, com passos, massa, esperado x obtido e evidências.

Regra anti-repetição: se já existe uma issue ABERTA para o mesmo cenário no mesmo ambiente, só comenta nela
("falhou de novo") em vez de abrir outra. Assim uma falha que se repete não vira dezenas de issues.
"""
from dataclasses import dataclass

from . import formato

ETIQUETA_CI = 'ci:falha'

# Tag do cenário -> etiqueta de área do quadro
AREAS = {
    'login': 'area:login', 'firebase': 'area:login', 'usuarios': 'area:login',
    'player': 'area:player', 'tvaovivo': 'area:player',
    'catalogo': 'area:catalogo', 'listagem': 'area:catalogo', 'demonstracao': 'area:catalogo',
    'lista': 'area:lista', 'perfis': 'area:perfis', 'home': 'area:home', 'plano': 'area:home',
    'configuracoes': 'area:home', 'responsivo': 'area:visual', 'producao': 'area:infra',
}

# Massa fixa de cada ambiente: o que existe antes de qualquer cenário rodar
MASSA_DO_AMBIENTE = {
    'DEV': ('- App local (`servidor.py`) num **navegador limpo** a cada cenário (sem lista, sem perfil).\n'
            '- Provedor de lista **falso** (`tests/mock/xtream_mock.py`): usuário `test`, senha `123`, 300 filmes, 40 séries, 20 canais, '
            'vídeos de teste em `tests/mock/media/`.\n'
            '- Contas de **teste** do modo local (só em localhost): administrador `010101`/`123456`, cliente `111111`/`222222`, '
            'plano vencido `333333`/`444444`, tela em uso `555555`/`666666`.'),
    'PROD': ('- Site publicado (https://cinehometv.vercel.app) num **navegador limpo**.\n'
             '- **Nenhum dado real** é lido ou criado: os cenários de produção só abrem telas, tentam um login que não existe '
             'e chamam a API sem permissão (ela tem de recusar). Tudo que um cenário guardar no navegador some quando ele fecha.'),
}


@dataclass
class Contexto:
    """Dados da rodada que vão em toda issue."""
    ambiente: str
    sha: str
    data: str
    url_da_rodada: str
    url_evidencias: str  # pasta da rodada na branch historico-ci (prints e vídeos)
    repo: str


class GeradorDeIssue:
    """Monta título, corpo e etiquetas da issue de um cenário que falhou (sem acessar a rede: fácil de testar)."""

    def __init__(self, ctx):
        self.ctx = ctx

    def titulo(self, c):
        return f'❌ [{self.ctx.ambiente}] Falhou: {c.nome_curto}'

    def etiquetas(self, c):
        if self.ctx.ambiente == 'PROD':
            prioridade = 'prioridade:p0'  # produção quebrada: quem usa o app sente agora
        elif 'smoke' in c.tags:
            prioridade = 'prioridade:p1'  # caminho crítico quebrado: o pacote não pode subir
        else:
            prioridade = 'prioridade:p2'
        areas = sorted({AREAS[t] for t in c.tags if t in AREAS})
        return [ETIQUETA_CI, 'tipo:bug', 'estado:todo', prioridade] + areas

    def _slug(self, c):
        # mesmo slug que tests/robot/libs/AppLib.py usa para o nome do print e do vídeo
        return ''.join(ch if ch.isalnum() else '_' for ch in c.nome)[:80]

    def evidencias(self, c):
        base = self.ctx.url_evidencias.rstrip('/')
        slug = self._slug(c)
        return (f'**Print do momento da falha:**\n\n![print da falha]({base}/FALHOU-{slug}.png?raw=true)\n\n'
                f'- [Vídeo do cenário (passo a passo)]({base}/FALHOU-{slug}.webm?raw=true)\n'
                f'- [Rodada no GitHub Actions, com relatório completo do Robot]({self.ctx.url_da_rodada})')

    def corpo(self, c):
        passos = []
        for p in c.passos:
            marca = '✅' if p.status == 'PASS' else ('❌' if p.status == 'FAIL' else '⏭️')
            linha = f'{marca} {p.nome}'
            if p.status == 'FAIL' and p.mensagem:
                linha += f'\n   ↳ `{p.mensagem.strip()[:300]}`'
            passos.append(linha)
        esperado = [p.nome for p in c.passos if p.nome.split(' ', 1)[0] in ('Então', 'E')] or [p.nome for p in c.passos[-1:]]
        valores = c.valores_da_massa()
        massa = '\n'.join(f'- `{v}`' for v in valores) if valores else '- (o cenário não usa valores específicos)'
        docs = '\n'.join(x for x in (c.documentacao, c.doc_funcionalidade) if x) or '—'
        reproduzir = f'python -m robot --test "{c.nome}" tests/robot/features' if self.ctx.ambiente == 'DEV' else \
            f'APP_URL=https://cinehometv.vercel.app python -m robot --include producao --test "{c.nome}" tests/robot/features'
        return f"""Aberta automaticamente pelo CI porque um teste falhou. Gravidade pela etiqueta `prioridade:*`.

## O que aconteceu
| | |
|---|---|
| **Ambiente** | {self.ctx.ambiente} |
| **Etapa** | {c.etapa} |
| **Funcionalidade** | {c.funcionalidade} (`{c.arquivo.split('tests/robot/')[-1]}`) |
| **Cenário** | {c.nome_curto} |
| **Quando** | {formato.data_hora(self.ctx.data)} (horário de Brasília) |
| **Commit** | [{self.ctx.sha[:7]}](https://github.com/{self.ctx.repo}/commit/{self.ctx.sha}) |
| **Tempo do cenário** | {formato.tempo(c.duracao)} |

## Passo a passo (BDD)
{chr(10).join(passos)}

## Resultado esperado
{chr(10).join('- ' + e for e in esperado)}

## Resultado obtido
```
{(c.mensagem or 'sem mensagem').strip()[:1500]}
```

## Massa usada
**Valores usados nos passos:**
{massa}

**Massa do ambiente (requisito para chegar no cenário):**
{MASSA_DO_AMBIENTE.get(self.ctx.ambiente, '—')}

**Descrição do cenário/funcionalidade:**
{docs}

## Evidências
{self.evidencias(c)}

## Como reproduzir
```
{reproduzir}
```

## Para fechar esta issue
Corrigir a causa (não o teste, a não ser que o defeito seja do teste), o cenário acima voltar a passar no CI e a correção chegar no ambiente {self.ctx.ambiente}.
"""

    def comentario_de_repeticao(self, c):
        return (f'Falhou de novo em {formato.data_hora(self.ctx.data)} (commit {self.ctx.sha[:7]}).\n\n'
                f'Motivo: `{(c.mensagem or "").strip()[:300]}`\n\n{self.evidencias(c)}')


class AbridorDeIssues:
    """Usa o GeradorDeIssue e o cliente do GitHub. Devolve [(cenario, numero, url, nova?)] para o e-mail."""

    def __init__(self, github, gerador):
        self.github, self.gerador = github, gerador

    def abrir(self, falhas):
        if not falhas:
            return []
        self.github.garantir_etiqueta(ETIQUETA_CI, 'b60205', 'Aberta automaticamente pelo CI quando um teste falha')
        self.github.garantir_etiqueta('prioridade:p0', 'b60205', 'Não entra/usa o app, perde dado ou vaza senha')
        abertas = {i['title']: i for i in self.github.issues_abertas(ETIQUETA_CI)}
        saida = []
        for c in falhas:
            titulo = self.gerador.titulo(c)
            if titulo in abertas:
                i = abertas[titulo]
                self.github.comentar(i['number'], self.gerador.comentario_de_repeticao(c))
                saida.append((c, i['number'], i['html_url'], False))
            else:
                i = self.github.criar_issue(titulo, self.gerador.corpo(c), self.gerador.etiquetas(c))
                abertas[titulo] = i
                saida.append((c, i['number'], i['html_url'], True))
        return saida
