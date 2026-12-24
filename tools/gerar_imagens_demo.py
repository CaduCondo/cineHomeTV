"""Gera os pôsteres e as fotos de elenco da demonstração.

Todos os títulos e pessoas são fictícios: o repositório não guarda pôster de filme
comercial nem foto de ator. Rodar: python tools/gerar_imagens_demo.py
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'assets')
FONTE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
if not os.path.exists(FONTE):
    FONTE = None

POSTERES = [  # arquivo, título, ano, cor de cima, cor de baixo
    ('horizonte-partido', 'Horizonte Partido', 2010, (24, 40, 92), (210, 120, 60)),
    ('guardiao-da-meia-noite', 'Guardião da Meia-Noite', 2012, (10, 12, 24), (70, 80, 110)),
    ('estrada-de-poeira', 'Estrada de Poeira', 2015, (230, 140, 50), (90, 40, 20)),
    ('gelo-e-silencio', 'Gelo e Silêncio', 2015, (200, 220, 235), (60, 80, 100)),
    ('mare-baixa', 'Maré Baixa', 2017, (40, 90, 120), (190, 170, 130)),
    ('simbionte', 'Simbionte', 2018, (5, 5, 8), (60, 10, 30)),
    ('teia-partida', 'Teia Partida', 2021, (150, 20, 30), (20, 30, 80)),
    ('terra-da-mafia', 'Terra da Máfia', 2025, (30, 25, 20), (120, 90, 50)),
]
PESSOAS = [  # arquivo, nome, cor
    ('marcos-albuquerque', 'Marcos Albuquerque', (70, 90, 140)),
    ('paulo-bastos', 'Paulo Bastos', (120, 80, 60)),
    ('helena-martins', 'Helena Martins', (140, 70, 100)),
    ('ricardo-teles', 'Ricardo Teles', (60, 110, 90)),
    ('joana-freitas', 'Joana Freitas', (150, 110, 60)),
    ('laura-pires', 'Laura Pires', (90, 70, 140)),
    ('andre-bonfim', 'André Bonfim', (50, 100, 130)),
    ('jessica-moura', 'Jéssica Moura', (130, 60, 60)),
]


def fonte(tam):
    return ImageFont.truetype(FONTE, tam) if FONTE else ImageFont.load_default()


def degrade(w, h, c1, c2):
    img = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        t = y / (h - 1)
        d.line([(0, y), (w, y)], fill=tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
    return img


def quebrar(texto, f, largura, d):
    linhas, atual = [], ''
    for p in texto.split():
        teste = (atual + ' ' + p).strip()
        if d.textlength(teste, font=f) <= largura:
            atual = teste
        else:
            linhas.append(atual)
            atual = p
    linhas.append(atual)
    return linhas


def poster(arq, titulo, ano, c1, c2):
    w, h = 500, 750
    img = degrade(w, h, c1, c2)
    luz = Image.new('L', (w, h), 0)
    ImageDraw.Draw(luz).ellipse([w * 0.15, h * 0.18, w * 0.85, h * 0.62], fill=110)
    luz = luz.filter(ImageFilter.GaussianBlur(60))
    img = Image.composite(Image.new('RGB', (w, h), (255, 240, 220)), img, luz)
    d = ImageDraw.Draw(img)
    f = fonte(54)
    linhas = quebrar(titulo.upper(), f, w - 70, d)
    y = h - 90 - 62 * len(linhas)
    for l in linhas:
        d.text(((w - d.textlength(l, font=f)) / 2 + 2, y + 2), l, font=f, fill=(0, 0, 0))
        d.text(((w - d.textlength(l, font=f)) / 2, y), l, font=f, fill=(250, 245, 235))
        y += 62
    f2 = fonte(24)
    s = str(ano)
    d.text(((w - d.textlength(s, font=f2)) / 2, h - 70), s, font=f2, fill=(230, 220, 200))
    img.save(os.path.join(RAIZ, 'Demo', arq + '.jpg'), quality=86)


def pessoa(arq, nome, cor):
    w, h = 500, 750
    img = degrade(w, h, tuple(min(255, c + 60) for c in cor), cor)
    d = ImageDraw.Draw(img)
    pele = (235, 225, 215)
    d.ellipse([w / 2 - 210, h * 0.58, w / 2 + 210, h * 1.2], fill=pele)   # ombros
    d.ellipse([w / 2 - 95, h * 0.2, w / 2 + 95, h * 0.2 + 220], fill=pele)  # cabeça
    f = fonte(80)
    ini = ''.join(p[0] for p in nome.split()[:2])
    d.text(((w - d.textlength(ini, font=f)) / 2, h * 0.2 + 65), ini, font=f, fill=cor)
    img.save(os.path.join(RAIZ, 'Pessoas', arq + '.jpg'), quality=86)


if __name__ == '__main__':
    for p in POSTERES:
        poster(*p)
    for p in PESSOAS:
        pessoa(*p)
