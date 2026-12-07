"""Publica o relatório: grava o histórico na branch historico-ci e cria a Discussão da rodada.

A Discussão é o "e-mail": o GitHub avisa por e-mail quem acompanha o repositório, sem precisar de senha nem
segredo. Uma Discussão por rodada = um e-mail por rodada. Ficam só as 5 últimas de cada ambiente; as mais antigas
são apagadas (apagar não manda e-mail).
"""
import subprocess
import time

CATEGORIAS = ['Relatórios do CI', 'General', 'Geral']


class RepositorioDoHistorico:
    """A pasta do histórico é um "worktree" git da branch historico-ci. Gravar = commit + push (com nova tentativa,
    porque DEV e PROD podem gravar ao mesmo tempo, cada um na sua pasta)."""

    def __init__(self, pasta, branch='historico-ci', executar=subprocess.run, esperar=time.sleep):
        self.pasta, self.branch, self._run, self._esperar = pasta, branch, executar, esperar

    def _git(self, *args, checar=True):
        return self._run(['git', '-C', self.pasta, *args], check=checar, capture_output=True, text=True)

    def gravar(self, mensagem, tentativas=4):
        self._git('add', '-A')
        if self._git('diff', '--cached', '--quiet', checar=False).returncode == 0:
            return False  # nada novo
        self._git('commit', '-q', '-m', mensagem)
        for i in range(1, tentativas + 1):
            if self._git('push', 'origin', self.branch, checar=False).returncode == 0:
                return True
            self._esperar(i * 3)
            self._git('pull', '--rebase', '-q', 'origin', self.branch, checar=False)
        raise RuntimeError(f'Não consegui gravar o histórico na branch {self.branch} depois de {tentativas} tentativas.')


class PublicadorDeDiscussao:
    """Cria a Discussão da rodada e apaga as antigas do mesmo ambiente além das MAX últimas."""
    MAX = 5

    def __init__(self, github):
        self.github = github

    def publicar(self, ambiente, titulo, corpo):
        repo_id, categoria = self.github.categoria_de_discussao(CATEGORIAS)
        nova = self.github.criar_discussao(repo_id, categoria, titulo, corpo)
        marca = f'- {ambiente} -'
        do_ambiente = [d for d in self.github.discussoes(categoria) if marca in d['title'] and 'Projeto CineHomeTV' in d['title']]
        apagadas = []
        for d in do_ambiente[self.MAX:]:  # já vem da mais nova para a mais antiga
            self.github.apagar_discussao(d['id'])
            apagadas.append(d['number'])
        return nova, apagadas
