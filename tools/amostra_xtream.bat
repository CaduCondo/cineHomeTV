@echo off
REM Baixa uma amostra do catalogo da lista (sem usuario/senha) para a pasta amostras\
REM Antes: crie o arquivo .env na pasta do projeto com a linha XTREAM_LINK=link-que-o-provedor-mandou
cd /d "%~dp0.."
python tools\amostra_xtream.py
pause
