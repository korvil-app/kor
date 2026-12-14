@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KORVIL - Controladores ENTRADA e VARANDA
echo Abrindo o painel de controle das cameras...
start "" http://127.0.0.1:1985/
where py >nul 2>nul && (py controlador-cameras.py %*) || (python controlador-cameras.py %*)
pause
