@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KORVIL - Conectar cameras (Wi-Fi + Bluetooth)
echo KORVIL - Conector de cameras
echo Deixe o notebook no mesmo Wi-Fi das cameras e na tomada.
echo.
where py >nul 2>nul
if %errorlevel%==0 (
  py conectar-cameras.py %*
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    python conectar-cameras.py %*
  ) else (
    echo Python nao encontrado. Instale em https://www.python.org/downloads/
    echo marcando a opcao "Add python.exe to PATH" e rode de novo.
  )
)
pause
