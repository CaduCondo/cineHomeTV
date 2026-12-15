"""Sanity: escolhe o caminho principal (tag `sanity`) das áreas que o Pull Request mexeu.

Smoke = o mínimo que nunca pode quebrar, roda sempre. Sanity = o caminho mais importante de cada área alterada
(cada funcionalidade tem 1 cenário com a tag `sanity`). Os dois juntos são o primeiro portão do CI (até 5 min).
"""
import os
import re

TODAS = '*'

# Arquivo alterado -> tags das áreas que ele afeta. A primeira regra que casar vale.
REGRAS = [
    (r'^app/(css/|js/(bundle|app|rules|catalog|listing|react[^/]*)\.js|index\.html)', [TODAS]),  # base de todas as telas
    (r'^(servidor\.py|vercel\.json|index\.html)$', [TODAS]),
    (r'^app/(player|trailer)\.html|^app/js/(player|fonte-video|hls\.min)\.js', ['player']),
    (r'^app/(entrar|recuperar)\.html|^app/js/(auth[^/]*|firebase-config)\.js|^(api|lib)/', ['login', 'firebase', 'admin']),
    (r'^app/(criar-usuario|contas)\.html', ['usuarios', 'admin']),
    (r'^(app/admin\.html|admin/)', ['admin']),  # painel do administrador (issue #95)
    (r'^app/lista\.html', ['lista']),
    (r'^app/(filmes|series)\.html|^app/js/listagem\.js', ['listagem', 'catalogo']),
    (r'^app/tv\.html', ['tvaovivo']),
    (r'^app/(detalhe|favoritos)\.html', ['catalogo']),
    (r'^app/js/demo\.js', ['demonstracao']),
    (r'^app/(js/regras-assistir\.js|preferencia\.html)', ['assistir', 'configuracoes']),  # issue #119
    (r'^app/(home|embreve)\.html', ['home']),
    (r'^app/(perfis|perfil)\.html', ['perfis']),
    (r'^app/plano\.html', ['plano']),
    (r'^app/(configuracoes|versao|minhas-informacoes)\.html|^app/version\.json', ['configuracoes']),
    (r'^tests/(robot/(resources|libs)|mock)/', [TODAS]),
    (r'^\.github/workflows/', [TODAS]),  # mudou o próprio CI: confere todos os caminhos principais
]


def tags_da_funcionalidade(caminho):
    """Lê o `Force Tags` de um .robot alterado: mexeu no teste de uma área, roda o sanity dela."""
    try:
        with open(caminho, encoding='utf-8') as f:
            for linha in f:
                if re.match(r'^(Force Tags|Test Tags)\s', linha):
                    return linha.split()[2:]
    except OSError:
        pass
    return []


def areas_alteradas(arquivos, raiz='.'):
    tags = set()
    for a in arquivos:
        if a.startswith('tests/robot/features/') and a.endswith('.robot'):
            tags.update(tags_da_funcionalidade(os.path.join(raiz, a)))
            continue
        for padrao, alvo in REGRAS:
            if re.search(padrao, a):
                tags.update(alvo)
                break
    return tags


def argumentos_do_robot(arquivos, raiz='.'):
    """Argumentos `--include` do primeiro portão: smoke sempre + sanity das áreas mexidas (OU entre eles)."""
    args = ['--include', 'smoke']
    tags = areas_alteradas(arquivos, raiz)
    if TODAS in tags:
        args += ['--include', 'sanity']
    else:
        for t in sorted(tags):
            args += ['--include', f'sanityAND{t}']
    return args


def argumentos_da_regressao(arquivos, raiz='.'):
    """A regressão roda todo o resto: tira o que já rodou no primeiro portão (smoke e o sanity escolhido),
    para não gastar tempo rodando o mesmo cenário duas vezes."""
    portao = argumentos_do_robot(arquivos, raiz)
    return ['--exclude' if a == '--include' else a for a in portao]
