@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KORVIL - Ponte de video das cameras

if not exist go2rtc.exe (
  echo Baixando a ponte de video oficial go2rtc...
  powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://github.com/AlexxIT/go2rtc/releases/latest/download/go2rtc_win64.zip' -OutFile 'go2rtc_win64.zip'; Expand-Archive -Force 'go2rtc_win64.zip' '.'"
)
if not exist go2rtc.exe (
  echo Nao consegui baixar o go2rtc. Confira a internet e tente de novo.
  pause
  exit /b 1
)

if not exist go2rtc.yaml (
  echo Primeira vez: vamos configurar as cameras.
  where py >nul 2>nul && (py configurar-cameras.py) || (python configurar-cameras.py)
)
if not exist go2rtc.yaml (
  echo Configuracao nao concluida.
  pause
  exit /b 1
)

echo.
echo Ligando a ponte de video KORVIL...
echo Deixe esta janela aberta enquanto usa o painel.
echo Painel neste computador: abra o arquivo painel.html
echo No celular, use o IP deste computador no botao Configurar do painel.
echo.
start "" painel.html
go2rtc.exe
pause
