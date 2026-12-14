@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KORVIL - Renovar cameras ENTRADA e VARANDA
echo Modo renovar: procurar as cameras ate achar as duas, sem apertar reset.
echo Se uma esta offline, desligue o disjuntor dela por 30 segundos e religue.
echo.
where py >nul 2>nul && (py conectar-cameras.py --renovar %*) || (python conectar-cameras.py --renovar %*)
pause
