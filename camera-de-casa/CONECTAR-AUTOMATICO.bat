@echo off
chcp 65001 >nul
cd /d "%~dp0"
title K-O.R APP - Conectar automatico sem QR sem reset
where py >nul 2>nul && (set "PY=py") || (set "PY=python")
%PY% conectar-automatico.py
if %errorlevel%==0 call INICIAR-TUDO-KOR-APP.bat
pause
