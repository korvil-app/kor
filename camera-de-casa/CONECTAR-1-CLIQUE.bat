@echo off
chcp 65001 >nul
cd /d "%~dp0"
title K-O.R APP - Conectar cameras em 1 clique
echo ============================================================
echo  K-O.R APP - CONECTAR ENTRADA E VARANDA EM 1 CLIQUE
echo ============================================================
echo.
echo Voce so faz isto:
echo  1. Deixe notebook e cameras ligados na mesma Wi-Fi 2.4 GHz.
echo  2. Se pedir senha, digite so aqui no notebook.
echo  3. Espere aparecer IMAGEM OK.
echo.
echo Nao aperte reset. Eu procuro sozinho: rede Wi-Fi, ONVIF,
echo Bluetooth perto e rede de instalacao da camera.
echo.
call INICIAR-TUDO-KOR-APP.bat
