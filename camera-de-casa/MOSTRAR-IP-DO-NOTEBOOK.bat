@echo off
chcp 65001 >nul
title K-O.R APP - IP do notebook
echo ============================================================
echo  K-O.R APP - IP DESTE NOTEBOOK
echo ============================================================
echo.
set "IP="
for /f "usebackq delims=" %%A in (`powershell -NoProfile -Command "$ip=(Get-NetIPAddress -AddressFamily IPv4 ^| Where-Object {$_.IPAddress -notlike '169.254*' -and $_.IPAddress -ne '127.0.0.1'} ^| Sort-Object {$_.InterfaceAlias -notmatch 'Wi-Fi^|Wireless^|WLAN'} ^| Select-Object -First 1).IPAddress; $ip"`) do set "IP=%%A"
if defined IP (
  echo.
  echo        IP DO NOTEBOOK:  %IP%
  echo.
  echo  Digite so esse numero no campo "IP do notebook"
  echo  no topo do K-O.R APP no celular e toque em Conectar.
  echo  O IP ja foi copiado: e so colar com Ctrl+V.
  echo %IP%| clip
) else (
  echo Nao achei o IP automaticamente. Abaixo estao os enderecos:
  echo procure a linha "Endereco IPv4" do adaptador Wi-Fi.
  echo.
  ipconfig | findstr /i "IPv4"
)
echo.
echo No proprio notebook, o campo do IP pode ficar vazio.
echo Celular e notebook precisam estar na mesma Wi-Fi.
echo.
pause
