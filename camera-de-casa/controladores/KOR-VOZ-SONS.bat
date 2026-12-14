@echo off
chcp 65001 >nul
cd /d "%~dp0"
title K-O.R APP casa - voz, sons e despertador
where py >nul 2>nul && (py kor-voz-sons.py %*) || (python kor-voz-sons.py %*)
pause
