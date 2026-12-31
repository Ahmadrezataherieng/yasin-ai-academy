@echo off
chcp 65001 >nul
title آکادمی هوش مصنوعی یاسین
cd /d "%~dp0"
echo.
echo   ==========================================
echo     Yasin AI Academy  -  http://localhost:8765
echo     (Dieses Fenster offen lassen / keep open)
echo   ==========================================
echo.
start "" "http://localhost:8765/index.html"
python -m http.server 8765
if errorlevel 1 (
  echo Python nicht gefunden - oeffne index.html direkt...
  start "" "%~dp0index.html"
  pause
)
