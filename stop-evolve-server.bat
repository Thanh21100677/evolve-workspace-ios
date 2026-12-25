@echo off
chcp 65001 >nul
title Evolve Workspace — Tắt Web Online

echo ============================================================
echo   TAT MAY CHU EVOLVE & NGAT TRUY CAP ONLINE
echo ============================================================
echo.

echo [1/2] Dang tat Tailscale Funnel (ngat link HTTPS online)...
"C:\Program Files\Tailscale\tailscale.exe" funnel --https=443 off

echo [2/2] Dang dung may chu Node.js tren cong 4000...
powershell -NoProfile -Command "$conns = Get-NetTCPConnection -LocalPort 4000 -State Listen -ErrorAction SilentlyContinue; if ($conns) { $conns.OwningProcess | Sort-Object -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue; Write-Output ('Da dung tien trinh PID ' + $_) } } else { Write-Output 'Khong co may chu nao dang chay tren cong 4000.' }"

echo.
echo Hoan tat! Web Evolve da tat.
pause
