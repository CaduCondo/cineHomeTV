"""Relatório do CI do CineHomeTV.

Lê o resultado dos testes Robot (output.xml), guarda as 5 últimas rodadas de cada ambiente (DEV e PROD),
desenha os gráficos de KPI, abre uma issue para cada cenário que falhou e manda UM e-mail por rodada.
Cada parte é uma classe pequena, para dar para testar e reusar separado (ver tests/relatorio/).
"""
