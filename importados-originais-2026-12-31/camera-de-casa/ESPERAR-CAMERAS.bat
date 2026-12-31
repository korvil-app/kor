@echo off
chcp 65001 >nul
cd /d "%~dp0"
title K-O.R APP - Esperar cameras voltarem (energia)
where py >nul 2>nul && (set "PY=py") || (set "PY=python")
%PY% esperar-cameras.py
pause
