"""Linha de comando do relatório do CI.

  python -m tools.relatorio sanity <arquivos alterados...>      -> imprime os --include do primeiro portão
  python -m tools.relatorio relatorio --ambiente DEV ...         -> relatório, histórico, issues e e-mail

Usado pelos workflows em .github/workflows/. Funciona também no computador (sem enviar e-mail nem abrir issue).
"""
import argparse
import glob
import os
import shutil
import subprocess
import sys
from datetime import datetime, timezone

from . import formato
from .email_relatorio import EnviadorDeEmail, MontadorDoEmail, novos_cids
from .github import GitHub
from .historico import Comparacao, Historico, RegistroDaRodada
from .issues import AbridorDeIssues, Contexto, GeradorDeIssue
from .resultados import LeitorRobot, ResultadoDaRodada
from .sanity import argumentos_da_regressao, argumentos_do_robot
# Os gráficos (matplotlib) só são carregados dentro de relatorio(): o comando `sanity` roda no job do portão,
# que não instala o matplotlib. Já aconteceu de esse import quebrar o `sanity` e o portão rodar TUDO (PR #78).

# Ordem das etapas no relatório: (nome mostrado, pasta do output.xml dentro de --resultados)
ETAPAS_ROBOT = [('Smoke/Sanity', 'smoke'), ('Regressão', 'regressao'), ('Produção', 'producao')]


def _commits(base, sha, limite=40):
    """Commits do pacote: do último commit testado neste ambiente até o atual (sem os de merge)."""
    faixa = f'{base}..{sha}' if base and base != sha else f'-{10} {sha}'
    try:
        saida = subprocess.run(['git', 'log', '--no-merges', '--format=%H%x1f%s', *faixa.split()],
                               capture_output=True, text=True, check=True).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        return []
    return [dict(zip(('sha', 'assunto'), l.split('\x1f', 1))) for l in saida.splitlines()[:limite] if '\x1f' in l]


def _duracao_total(gh, run_id, padrao):
    """Tempo de parede do CI: do começo da rodada no Actions até agora. Sem acesso, usa o tempo dos testes."""
    if gh and run_id:
        try:
            inicio = gh.rodada(run_id)['run_started_at']
            ini = datetime.fromisoformat(inicio.replace('Z', '+00:00'))
            return (datetime.now(timezone.utc) - ini).total_seconds()
        except Exception as e:  # sem quebrar o relatório por causa disso, mas sem esconder
            print(f'Aviso: não consegui ler o início da rodada ({e}); uso o tempo dos testes.')
    return padrao


def _copiar_evidencias(resultados, destino):
    """Copia print e vídeo dos cenários que falharam para a pasta de evidências (linkada nas issues)."""
    os.makedirs(destino, exist_ok=True)
    for arq in glob.glob(os.path.join(resultados, '**', 'FALHOU-*'), recursive=True):
        shutil.copy2(arq, destino)


def relatorio(a):
    from .graficos import Graficos
    etapas_sem_robot = dict(e.split('=', 1) for e in a.etapa)
    leitor = LeitorRobot()
    etapas = []
    for nome, pasta in ETAPAS_ROBOT:
        xml = os.path.join(a.resultados, pasta, 'output.xml')
        if os.path.exists(xml):
            etapas.append(leitor.ler(xml, nome))
    resultado = ResultadoDaRodada(etapas, etapas_sem_robot)

    repo = os.environ.get('GITHUB_REPOSITORY', 'CaduCondo/cineHomeTV')
    servidor = os.environ.get('GITHUB_SERVER_URL', 'https://github.com')
    run_id = os.environ.get('GITHUB_RUN_ID', '')
    token = os.environ.get('GITHUB_TOKEN', '')
    gh = GitHub(repo, token) if token else None
    sha = a.sha or os.environ.get('GITHUB_SHA', '')
    data = formato.agora_iso()

    historico = Historico(a.historico, a.ambiente)
    anterior = historico.ultima()
    registro = RegistroDaRodada.de_resultado(resultado, a.ambiente, run_id or 'local', data, sha,
                                             _duracao_total(gh, run_id, resultado.duracao_dos_testes))
    rodadas = (historico.anteriores() + [registro])[-Historico.MAX:]
    comparacao = Comparacao(registro, historico.anteriores())

    links = {
        'repo': f'{servidor}/{repo}',
        'rodada': f'{servidor}/{repo}/actions/runs/{run_id}' if run_id else '',
        'issues_ci': f'{servidor}/{repo}/issues?q=is%3Aissue+is%3Aopen+label%3Aci%3Afalha',
        'kanban': a.kanban or f'{servidor}/{repo}/issues?q=is%3Aissue+is%3Aopen+sort%3Acreated-desc',
    }

    # Evidências e issues (só quando pedido: DEV na main e PROD; nunca em Pull Request)
    pasta_ev = os.path.join(a.historico, 'evidencias', a.ambiente, f'{data[:10]}-{run_id or "local"}')
    issues = []
    if resultado.falhas and a.abrir_issues:
        _copiar_evidencias(a.resultados, pasta_ev)
        ctx = Contexto(a.ambiente, sha, data, links['rodada'],
                       f'{servidor}/{repo}/blob/{a.branch_historico}/' + os.path.relpath(pasta_ev, a.historico).replace(os.sep, '/'), repo)
        if gh:
            issues = AbridorDeIssues(gh, GeradorDeIssue(ctx)).abrir(resultado.falhas)
            for c, n, url, nova in issues:
                print(f'Issue {"aberta" if nova else "comentada"}: #{n} {c.nome_curto}')
        else:
            print('Aviso: sem GITHUB_TOKEN, não abri issues.')

    # Gráficos
    g = Graficos(os.path.join(a.saida, 'graficos'))
    caminhos = {'tempo_total': g.tempo_total(rodadas), 'resultado_rodadas': g.resultado_das_rodadas(rodadas)}
    var = g.variacao_por_cenario(comparacao.variacoes())
    if var:
        caminhos['variacao_cenarios'] = var

    commits = _commits(anterior.sha if anterior else '', sha) if sha else []
    montador = MontadorDoEmail(a.ambiente, resultado, registro, comparacao, issues, commits, links, novos_cids(caminhos))
    os.makedirs(a.saida, exist_ok=True)
    with open(os.path.join(a.saida, 'email.html'), 'w', encoding='utf-8') as f:
        f.write(montador.html())
    with open(os.path.join(a.saida, 'tempos.csv'), 'w', encoding='utf-8') as f:
        f.write(montador.csv_de_tempos())
    print(montador.assunto)

    # Resumo na própria página da rodada do Actions (aparece também em Pull Request, sem e-mail)
    resumo = os.environ.get('GITHUB_STEP_SUMMARY')
    if resumo:
        with open(resumo, 'a', encoding='utf-8') as f:
            f.write(f'## {montador.assunto}\n\n{resultado.aprovados}/{resultado.total} cenários passaram · '
                    f'tempo total {formato.tempo(registro.duracao_total)}\n\n')
            for c in resultado.falhas:
                f.write(f'- ❌ **{c.nome_curto}** ({c.etapa}): `{(c.mensagem or "")[:200]}`\n')

    if a.guardar_historico:
        apagados = historico.guardar(registro)
        for v in apagados:
            print(f'Histórico: apaguei a rodada mais antiga ({v}).')

    if a.enviar_email:
        env = EnviadorDeEmail()
        if not env.configurado:
            print('::warning::E-mail não enviado: faltam os segredos EMAIL_USUARIO e EMAIL_SENHA_APP (ver docs/TESTES.md).')
        else:
            env.enviar(montador.mensagem(env.usuario, env.para, caminhos))
            print(f'E-mail enviado para {len(env.para)} destinatário(s).')
    return 0


def main(argv=None):
    p = argparse.ArgumentParser(prog='python -m tools.relatorio')
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('sanity', help='imprime os --include do primeiro portão para os arquivos alterados')
    s.add_argument('--regressao', action='store_true', help='imprime os --exclude da regressão (o resto)')
    s.add_argument('arquivos', nargs='*')
    r = sub.add_parser('relatorio', help='gera o relatório da rodada')
    r.add_argument('--ambiente', choices=['DEV', 'PROD'], required=True)
    r.add_argument('--resultados', default='results')
    r.add_argument('--historico', default='historico')
    r.add_argument('--branch-historico', default='historico-ci')
    r.add_argument('--saida', default='results/relatorio')
    r.add_argument('--sha', default='')
    r.add_argument('--kanban', default='')
    r.add_argument('--etapa', action='append', default=[], help='"Nome=success|failure|skipped" de cada job')
    r.add_argument('--abrir-issues', action='store_true')
    r.add_argument('--guardar-historico', action='store_true')
    r.add_argument('--enviar-email', action='store_true')
    a = p.parse_args(argv)
    if a.cmd == 'sanity':
        f = argumentos_da_regressao if a.regressao else argumentos_do_robot
        print(' '.join(f(a.arquivos)))
        return 0
    return relatorio(a)


if __name__ == '__main__':
    sys.exit(main())
