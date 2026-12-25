@echo off
chcp 65001 >nul
title Evolve Workspace — Bật Web Online
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"

echo ============================================================
echo   BAT MAY CHU EVOLVE (WEB ONLINE + MOBILE APK)
echo   Web Online : https://desktop-99g4oqt.tail958814.ts.net
echo   Web Local  : http://localhost:4000
echo   Swagger API: https://desktop-99g4oqt.tail958814.ts.net/api/docs-ui
echo ============================================================
echo.

"C:\Program Files\Tailscale\tailscale.exe" funnel --bg 4000
echo.
echo [INFO] Dang khoi dong may chu Evolve tren cong 4000...
echo [INFO] De tat web: nhan Ctrl+C o cua so nay hoac chay stop-evolve-server.bat
echo.

cd /d "%~dp0server"
node dist\index.js
pause
