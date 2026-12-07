"""Publica o relatório: grava o histórico na branch historico-ci e avisa o dono por e-mail pelo próprio GitHub.

Como chega o e-mail SEM senha nem segredo: cada ambiente tem UMA issue fixa de relatórios (etiqueta `relatorio-ci`).
A cada rodada, o título dela vira o resultado ("✅ Projeto CineHomeTV - DEV - PASSOU") e o relatório entra como
comentário, mencionando o dono. O GitHub manda o e-mail do comentário com esse título no assunto: um e-mail por
rodada. Mudar o título e apagar comentário antigo não geram e-mail. Ficam só os 5 últimos relatórios.
"""
import subprocess
import time

ETIQUETA = 'relatorio-ci'


def _marca(ambiente):
    # marcador invisível no texto da issue: é assim que a gente reencontra a issue de cada ambiente
    return f'<!-- relatorio-ci:{ambiente} -->'


class RepositorioDoHistorico:
    """A pasta do histórico é um "worktree" git da branch historico-ci. Gravar = commit + push.

    A branch guarda só o retrato ATUAL (5 rodadas por ambiente, com as fotos de evidência): cada gravação vira um
    commit único, sem os commits antigos. Sem isso, toda foto já apagada continuaria pesando no git para sempre.
    Por isso o push é forçado; DEV e PROD não gravam ao mesmo tempo porque o job do relatório usa o mesmo grupo
    de `concurrency` (historico-ci) nos dois workflows: um espera o outro terminar."""

    def __init__(self, pasta, branch='historico-ci', executar=subprocess.run, esperar=time.sleep):
        self.pasta, self.branch, self._run, self._esperar = pasta, branch, executar, esperar

    def _git(self, *args, checar=True):
        return self._run(['git', '-C', self.pasta, *args], check=checar, capture_output=True, text=True)

    def gravar(self, mensagem, tentativas=4):
        self._git('add', '-A')
        if self._git('diff', '--cached', '--quiet', checar=False).returncode == 0:
            return False  # nada novo
        self._git('commit', '-q', '-m', mensagem)
        # troca o histórico inteiro por um commit só com o conteúdo de agora
        arvore = self._git('rev-parse', 'HEAD^{tree}').stdout.strip()
        unico = self._git('commit-tree', arvore, '-m', mensagem).stdout.strip()
        self._git('reset', '-q', '--soft', unico)
        for i in range(1, tentativas + 1):
            if self._git('push', '--force', 'origin', self.branch, checar=False).returncode == 0:
                return True
            self._esperar(i * 3)  # falha de rede: espera e tenta de novo
        raise RuntimeError(f'Não consegui gravar o histórico na branch {self.branch} depois de {tentativas} tentativas.')


class PublicadorNaIssue:
    """Publica o relatório na issue fixa do ambiente. Um relatório = um comentário = um e-mail."""
    MAX = 5

    def __init__(self, github):
        self.github = github

    @staticmethod
    def apresentacao(ambiente):
        return (f'{_marca(ambiente)}\n**Relatórios do CI — ambiente {ambiente}.** Cada comentário abaixo é o relatório de uma '
                f'rodada (o GitHub manda por e-mail). O título desta issue mostra o resultado da última rodada. '
                f'Ficam só os {PublicadorNaIssue.MAX} últimos. Não é um defeito: não entra na fila do quadro.')

    def _issue_do_ambiente(self, ambiente):
        for i in self.github.issues_com_etiqueta(ETIQUETA):
            if _marca(ambiente) in (i.get('body') or ''):
                return i
        return None

    def publicar(self, ambiente, titulo, relatorio):
        """Devolve (url do relatório, números/ids dos relatórios antigos apagados)."""
        self.github.garantir_etiqueta(ETIQUETA, '0e8a16', 'Issue fixa onde o CI publica os relatórios (um e-mail por rodada)')
        issue = self._issue_do_ambiente(ambiente)
        if issue is None:
            # primeira vez: a criação da issue já é o e-mail, com o relatório no corpo
            nova = self.github.criar_issue(titulo, self.apresentacao(ambiente) + '\n\n---\n\n' + relatorio, [ETIQUETA])
            return nova['html_url'], []
        # ordem importa: primeiro o título (vira o assunto do e-mail), depois o comentário (que gera o e-mail)
        self.github.editar_issue(issue['number'], title=titulo, state='open', body=self.apresentacao(ambiente))
        comentario = self.github.comentar(issue['number'], relatorio)
        antigos = sorted(self.github.comentarios(issue['number']), key=lambda c: c['created_at'], reverse=True)[self.MAX:]
        for c in antigos:
            self.github.apagar_comentario(c['id'])
        return comentario['html_url'], [c['id'] for c in antigos]
