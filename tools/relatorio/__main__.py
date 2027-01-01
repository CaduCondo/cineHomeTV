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
from urllib.parse import quote

from . import formato
from .github import GitHub
import json

from .historico import Comparacao, Historico, RegistroDaRodada
from .issues import AbridorDeIssues, Contexto, GeradorDeIssue
from .publicacao import PublicadorNaIssue, RepositorioDoHistorico
from .dados import DadosDoRelatorio
from .pagina import FotografoDaPagina, PaginaDoRelatorio
from .relatorio_md import ComentarioDoRelatorio, RelatorioCompleto
from .resultados import LeitorRobot, ResultadoDaRodada
from .sanity import argumentos_da_regressao, argumentos_do_robot
# Nada pesado é importado aqui em cima (o Playwright só dentro de FotografoDaPagina): o comando `sanity` roda no
# job do portão antes de instalar tudo. Já aconteceu de um import quebrar o `sanity` e o portão rodar TUDO (PR #78).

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


def _tempo_das_etapas(gh, run_id):
    """Segundos de cada job já terminado da rodada (o do próprio relatório fica de fora: ainda está rodando).
    Sem acesso à API devolve vazio: o relatório sai sem a tabela de etapas, mas sai (e o motivo aparece no log)."""
    if not (gh and run_id):
        return {}
    try:
        jobs = gh.jobs(run_id)
    except Exception as e:
        print(f'Aviso: não consegui ler os jobs da rodada ({e}); o relatório sai sem o tempo de cada etapa.')
        return {}
    saida = {}
    for j in jobs:
        if not (j.get('started_at') and j.get('completed_at')) or j.get('conclusion') in ('skipped', 'cancelled'):
            continue
        ini = datetime.fromisoformat(j['started_at'].replace('Z', '+00:00'))
        fim = datetime.fromisoformat(j['completed_at'].replace('Z', '+00:00'))
        saida[j['name']] = round((fim - ini).total_seconds(), 1)
    return saida


def _ler_desempenho(resultados):
    """Medidas de desempenho da rodada (results/desempenho/desempenho.json), ou None se esta rodada não mediu."""
    caminho = os.path.join(resultados, 'desempenho', 'desempenho.json')
    if not os.path.exists(caminho):
        return None
    with open(caminho, encoding='utf-8') as f:
        return json.load(f)


def _copiar_evidencias(resultados, destino):
    """Copia print e vídeo dos cenários que falharam para a pasta de evidências (linkada nas issues)."""
    os.makedirs(destino, exist_ok=True)
    for arq in glob.glob(os.path.join(resultados, '**', 'FALHOU-*'), recursive=True):
        shutil.copy2(arq, destino)


def _ligar_evidencias(resultado, resultados, destino, url_base):
    """Liga cada passo de conferência às fotos que o teste tirou (results/**/evidencias/<cenario>/passo-NN*.jpg).
    Copia as fotos para `destino` (pasta da rodada no histórico) e guarda no passo o endereço público delas.
    Ordem: as fotos de cada tela percorrida (passo-NN-01, -02...) e por último a do fim do passo (passo-NN)."""
    for c in resultado.cenarios:
        pastas = glob.glob(os.path.join(resultados, '**', 'evidencias', c.slug), recursive=True)
        if not pastas:
            continue
        for p in c.passos:
            if not p.validacao:
                continue
            for foto in sorted(glob.glob(os.path.join(pastas[0], f'passo-{p.indice:02d}*.jpg'))):
                alvo = os.path.join(destino, c.slug)
                os.makedirs(alvo, exist_ok=True)
                shutil.copy2(foto, alvo)
                p.evidencias.append(f'{url_base}/{quote(c.slug)}/{os.path.basename(foto)}')


def relatorio(a):
    etapas_sem_robot = dict(e.split('=', 1) for e in a.etapa)
    leitor = LeitorRobot()
    etapas = []
    for nome, pasta in ETAPAS_ROBOT:
        xml = os.path.join(a.resultados, pasta, 'output.xml')
        if os.path.exists(xml):
            etapas.append(leitor.ler(xml, nome))
    resultado = ResultadoDaRodada(etapas, etapas_sem_robot)

    desempenho = _ler_desempenho(a.resultados)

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
    branch = a.branch or os.environ.get('GITHUB_HEAD_REF') or os.environ.get('GITHUB_REF_NAME', '')
    registro = RegistroDaRodada.de_resultado(resultado, a.ambiente, rodada, data, sha,
                                             _duracao_total(gh, run_id, resultado.duracao_dos_testes),
                                             os.environ.get('GITHUB_RUN_NUMBER', ''), branch,
                                             _tempo_das_etapas(gh, run_id), desempenho)
    rodadas = (historico.anteriores() + [registro])[-Historico.MAX:]
    comparacao = Comparacao(registro, historico.anteriores())
    links = {
        'repo': f'{servidor}/{repo}',
        'rodada': f'{servidor}/{repo}/actions/runs/{run_id}' if run_id else '',
        'issues_ci': f'{servidor}/{repo}/issues?q=is%3Aissue+is%3Aopen+label%3Aci%3Afalha',
        'kanban': a.kanban or f'{servidor}/{repo}/issues?q=is%3Aissue+is%3Aopen+-label%3Arelatorio-ci+sort%3Acreated-desc',
    }
    commits = _commits(anterior.sha if anterior else '', sha) if sha else []
    dados = DadosDoRelatorio(a.ambiente, resultado, registro, comparacao, rodadas, [], commits, links)

    # Na rodada publicada, imagem e relatório completo vão para o histórico (o e-mail aponta para eles)
    pasta = historico.pasta_da_rodada(rodada) if a.publicar else a.saida
    os.makedirs(pasta, exist_ok=True)
    os.makedirs(a.saida, exist_ok=True)
    rel = lambda caminho: os.path.relpath(caminho, a.historico).replace(os.sep, '/')
    pasta_ev = os.path.join(a.historico, 'evidencias', a.ambiente, f'{data[:10]}-{rodada}')
    url_ev = f'{servidor}/{repo}/blob/{a.branch_historico}/{rel(pasta_ev)}' if a.publicar and resultado.falhas else ''

    if a.publicar and resultado.falhas:
        # 1) issues primeiro (o relatório lista o número delas); as imagens das issues sobem logo em seguida
        _copiar_evidencias(a.resultados, pasta_ev)
        ctx = Contexto(a.ambiente, sha, data, links['rodada'], url_ev, repo)
        dados.issues = AbridorDeIssues(gh, GeradorDeIssue(ctx)).abrir(resultado.falhas)
        for c, n, url, nova in dados.issues:
            print(f'Issue {"aberta" if nova else "comentada"}: #{n} {c.nome_curto}')

    if a.publicar:
        # evidência de TODOS os cenários (passo de conferência) ao lado do relatório completo, que mostra cada uma
        pasta_fotos = os.path.join(pasta, 'evidencias')
        _ligar_evidencias(resultado, a.resultados, pasta_fotos,
                          f'https://raw.githubusercontent.com/{repo}/{a.branch_historico}/{quote(rel(pasta_fotos))}')

    # 2) a página do relatório (layout do modelo do Cadu) vira imagem; o relatório completo vira Markdown
    pagina = PaginaDoRelatorio(dados).html()
    caminho_html = os.path.join(a.saida, 'relatorio.html')
    with open(caminho_html, 'w', encoding='utf-8') as f:
        f.write(pagina)
    caminho_png = os.path.join(pasta, 'relatorio.png')
    FotografoDaPagina().fotografar(pagina, caminho_png)
    completo = RelatorioCompleto(dados, url_ev)
    caminho_md = os.path.join(pasta, 'relatorio-completo.md')
    with open(caminho_md, 'w', encoding='utf-8') as f:
        f.write(completo.markdown())
    with open(os.path.join(a.saida, 'tempos.csv'), 'w', encoding='utf-8') as f:
        f.write(completo.csv_de_tempos())
    print(dados.titulo)

    # Resumo na própria página da rodada do Actions (Pull Request também vê, sem e-mail)
    resumo = os.environ.get('GITHUB_STEP_SUMMARY')
    if resumo:
        with open(resumo, 'a', encoding='utf-8') as f:
            f.write(completo.markdown())

    if a.publicar:
        # 3) grava histórico, imagem, relatório completo e evidências ANTES de avisar, para tudo já existir no e-mail
        for v in historico.guardar(registro):
            print(f'Histórico: apaguei a rodada mais antiga ({v}).')
        Historico.escrever_indice(a.historico)  # o painel do administrador lê este resumo (um arquivo só)
        RepositorioDoHistorico(a.historico, a.branch_historico).gravar(f'Histórico {a.ambiente}: rodada {rodada}')
        raw = f'https://raw.githubusercontent.com/{repo}/{a.branch_historico}/'
        comentario = ComentarioDoRelatorio(dados, raw + rel(caminho_png),
                                           f'{servidor}/{repo}/blob/{a.branch_historico}/{rel(caminho_md)}')
        # 4) o relatório entra na issue fixa do ambiente: o GitHub manda o e-mail (um por rodada) sem segredo
        url, apagados = PublicadorNaIssue(gh).publicar(a.ambiente, dados.titulo, comentario.markdown())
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
    r.add_argument('--branch', default='')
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
