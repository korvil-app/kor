@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KORVIL - Inicializacao automatica das cameras
where py >nul 2>nul && (py conectar-cameras.py --instalar-inicializacao) || (python conectar-cameras.py --instalar-inicializacao)
pause
