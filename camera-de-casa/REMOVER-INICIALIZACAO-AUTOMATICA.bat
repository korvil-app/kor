@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KORVIL - Remover inicializacao automatica
where py >nul 2>nul && (py conectar-cameras.py --remover-inicializacao) || (python conectar-cameras.py --remover-inicializacao)
pause
