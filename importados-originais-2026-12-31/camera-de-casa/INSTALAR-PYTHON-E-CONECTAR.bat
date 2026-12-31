@echo off
chcp 65001 >nul
cd /d "%~dp0"
title K-O.R APP - Instalar Python e conectar cameras
echo O Python nao esta instalado neste notebook.
echo Vou instalar automaticamente e depois conectar as cameras.
echo.
where winget >nul 2>nul
if %errorlevel%==0 (
  winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements
) else (
  echo Instalador automatico nao achado. Abrindo a pagina oficial do Python...
  start https://www.python.org/downloads/
  echo Instale marcando "Add python.exe to PATH" e rode este arquivo de novo.
  pause
  exit /b 1
)
echo.
echo Python instalado. Feche e abra de novo o CONECTAR-AUTOMATICO.bat
echo ou aperte uma tecla para tentar agora.
pause
call CONECTAR-AUTOMATICO.bat
