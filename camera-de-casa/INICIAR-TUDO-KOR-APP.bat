@echo off
chcp 65001 >nul
cd /d "%~dp0"
title K-O.R APP - Cameras de Casa (ENTRADA e VARANDA)
echo ============================================================
echo  K-O.R APP - CAMERAS DE CASA
echo  Um clique liga: ponte de video + controladores + voz/sons
echo ============================================================
echo.
echo Deixe o notebook na tomada, no mesmo Wi-Fi das cameras,
echo sem suspender. Nao aperte reset nas cameras.
echo.

where py >nul 2>nul
if %errorlevel%==0 (set "PY=py") else (set "PY=python")
where %PY% >nul 2>nul
if not %errorlevel%==0 (
  echo Python nao encontrado. Instale em https://www.python.org/downloads/
  echo marcando "Add python.exe to PATH" e rode de novo.
  pause
  exit /b 1
)

echo [1/3] Ligando controladores de movimento/luz/foto (porta 1985)...
start "KOR Controladores" /min cmd /c "cd /d "%~dp0controladores" && %PY% controlador-cameras.py"

echo [2/3] Ligando voz do Kor, sons e despertador (porta 1986)...
start "KOR Voz e Sons" /min cmd /c "cd /d "%~dp0controladores" && %PY% kor-voz-sons.py"

echo [3/3] Ligando a ponte de video ENTRADA/VARANDA (porta 1984)...
echo O app abre em alguns segundos. Se a imagem estiver preta,
echo espere aparecer IMAGEM OK aqui e atualize a pagina do app.
start /min cmd /c "timeout /t 20 >nul && start "" "%~dp0index.html""

if exist "%~dp0config-conexao.json" if exist "%~dp0go2rtc.yaml" (
  echo Conexao salva encontrada: usando ENTRADA/VARANDA sem pedir senha.
  %PY% conectar-cameras.py --automatico --sem-bluetooth --sem-abrir
) else (
  echo Primeira vez: modo renovar, procurando as duas sem reset.
  echo Se uma esta offline, desligue o disjuntor dela por 30s e religue.
  %PY% conectar-cameras.py --renovar --sem-abrir
)

echo.
echo Ponte encerrada. As janelas minimizadas de controladores/voz
echo continuam abertas; feche-as na barra de tarefas se quiser desligar tudo.
pause
