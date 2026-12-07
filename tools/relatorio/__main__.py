"""Linha de comando do relatório do CI.

  python -m tools.relatorio sanity <arquivos alterados...>      -> imprime os --include do primeiro portão
  python -m tools.relatorio relatorio --ambiente DEV ...         -> relatório, histórico, issues e aviso por e-mail do GitHub

Usado pelos workflows em .github/workflows/. Funciona também no computador (sem --publicar não grava nem avisa ninguém).
"""
import argparse
import glob
import os
import shutil
import subprocess
import sys
from datetime import datetime, timezone

from . import formato
from .github import GitHub
from .historico import Comparacao, Historico, RegistroDaRodada
from .issues import AbridorDeIssues, Contexto, GeradorDeIssue
from .publicacao import PublicadorNaIssue, RepositorioDoHistorico
from .relatorio_md import MontadorDoRelatorio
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
    if a.publicar and not gh:
        raise SystemExit('Para publicar o relatório é preciso o GITHUB_TOKEN (o próprio Actions fornece).')
    sha = a.sha or os.environ.get('GITHUB_SHA', '')
    data = formato.agora_iso()

    historico = Historico(a.historico, a.ambiente)
    anterior = historico.ultima()
    rodada = run_id or 'local'
    registro = RegistroDaRodada.de_resultado(resultado, a.ambiente, rodada, data, sha,
                                             _duracao_total(gh, run_id, resultado.duracao_dos_testes))
    rodadas = (historico.anteriores() + [registro])[-Historico.MAX:]
    comparacao = Comparacao(registro, historico.anteriores())

    links = {
        'repo': f'{servidor}/{repo}',
        'rodada': f'{servidor}/{repo}/actions/runs/{run_id}' if run_id else '',
        'issues_ci': f'{servidor}/{repo}/issues?q=is%3Aissue+is%3Aopen+label%3Aci%3Afalha',
        'kanban': a.kanban or f'{servidor}/{repo}/issues?q=is%3Aissue+is%3Aopen+sort%3Acreated-desc',
    }
    raw = f'https://raw.githubusercontent.com/{repo}/{a.branch_historico}/'

    # Gráficos: na rodada publicada vão para o histórico (o relatório no GitHub aponta para eles)
    pasta_graficos = historico.pasta_dos_graficos(rodada) if a.publicar else os.path.join(a.saida, 'graficos')
    g = Graficos(pasta_graficos)
    caminhos = {'tempo_total': g.tempo_total(rodadas), 'resultado_rodadas': g.resultado_das_rodadas(rodadas)}
    var = g.variacao_por_cenario(comparacao.variacoes())
    if var:
        caminhos['variacao_cenarios'] = var

    issues, urls_graficos = [], {}
    pasta_ev = os.path.join(a.historico, 'evidencias', a.ambiente, f'{data[:10]}-{rodada}')
    if a.publicar:
        # 1) grava histórico, gráficos e evidências ANTES de abrir issue/relatório, para as imagens já existirem
        if resultado.falhas:
            _copiar_evidencias(a.resultados, pasta_ev)
        for v in historico.guardar(registro):
            print(f'Histórico: apaguei a rodada mais antiga ({v}).')
        RepositorioDoHistorico(a.historico, a.branch_historico).gravar(f'Histórico {a.ambiente}: rodada {rodada}')
        urls_graficos = {k: raw + os.path.relpath(c, a.historico).replace(os.sep, '/') for k, c in caminhos.items()}
        # 2) uma issue por cenário que falhou (ou comentário na que já existe)
        if resultado.falhas:
            ctx = Contexto(a.ambiente, sha, data, links['rodada'],
                           f'{servidor}/{repo}/blob/{a.branch_historico}/' + os.path.relpath(pasta_ev, a.historico).replace(os.sep, '/'), repo)
            issues = AbridorDeIssues(gh, GeradorDeIssue(ctx)).abrir(resultado.falhas)
            for c, n, url, nova in issues:
                print(f'Issue {"aberta" if nova else "comentada"}: #{n} {c.nome_curto}')

    commits = _commits(anterior.sha if anterior else '', sha) if sha else []
    montador = MontadorDoRelatorio(a.ambiente, resultado, registro, comparacao, issues, commits, links, urls_graficos)
    os.makedirs(a.saida, exist_ok=True)
    with open(os.path.join(a.saida, 'relatorio.md'), 'w', encoding='utf-8') as f:
        f.write(montador.markdown())
    with open(os.path.join(a.saida, 'tempos.csv'), 'w', encoding='utf-8') as f:
        f.write(montador.csv_de_tempos())
    print(montador.titulo)

    # Resumo na própria página da rodada do Actions (aparece também em Pull Request, sem e-mail)
    resumo = os.environ.get('GITHUB_STEP_SUMMARY')
    if resumo:
        with open(resumo, 'a', encoding='utf-8') as f:
            f.write(f'# {montador.titulo}\n\n' + montador.markdown(mencionar=False))

    # 3) o relatório entra na issue fixa do ambiente: o GitHub manda o e-mail (um por rodada) sem precisar de segredo
    if a.publicar:
        url, apagados = PublicadorNaIssue(gh).publicar(a.ambiente, montador.titulo, f'# {montador.titulo}\n\n' + montador.markdown())
        print(f'Relatório publicado: {url}')
        if apagados:
            print(f'Relatórios antigos apagados (ficam só os 5 últimos): {len(apagados)}')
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
    r.add_argument('--publicar', action='store_true',
                   help='grava o histórico, abre issues das falhas e publica o relatório (o GitHub manda o e-mail)')
    a = p.parse_args(argv)
    if a.cmd == 'sanity':
        f = argumentos_da_regressao if a.regressao else argumentos_do_robot
        print(' '.join(f(a.arquivos)))
        return 0
    return relatorio(a)


if __name__ == '__main__':
    sys.exit(main())
