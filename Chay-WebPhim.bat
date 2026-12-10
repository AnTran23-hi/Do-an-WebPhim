@echo off
chcp 65001 >nul
title CineStream WebPhim - Server (http://localhost:3000)
cd /d "%~dp0"

echo ========================================================
echo    CINESTREAM - KHOI DONG WEB PHIM (KHONG CAN VSCODE)
echo ========================================================
echo.

set "NODE_EXE="
for /f "delims=" %%I in ('where node 2^>nul') do (
  if not defined NODE_EXE set "NODE_EXE=%%I"
)
if not defined NODE_EXE if exist "C:\Program Files\nodejs\node.exe" set "NODE_EXE=C:\Program Files\nodejs\node.exe"
if not defined NODE_EXE if exist "%LocalAppData%\Programs\node\node.exe" set "NODE_EXE=%LocalAppData%\Programs\node\node.exe"

if not defined NODE_EXE (
  echo [LOI] Khong tim thay Node.js tren may tinh!
  echo Vui long tai va cai dat Node.js tu https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules\express" (
  echo [*] Dang cai dat thu vien node_modules...
  call npm.cmd install
  if errorlevel 1 (
    echo [LOI] Cai dat thu vien that bai.
    pause
    exit /b 1
  )
)

echo [*] Dang khoi dong may chu tai http://localhost:3000 ...
echo [*] Trinh duyet se tu dong mo khi server san sang.
echo [*] Luu y: Giu cua so nay mo khi dang xem phim. Nhan Ctrl+C hoac dong cua so de tat.
echo.

"%NODE_EXE%" server.js --open
set "EXIT_CODE=%ERRORLEVEL%"

if "%EXIT_CODE%"=="0" (
  echo.
  echo Da mo trinh duyet den http://localhost:3000
  timeout /t 3 /nobreak >nul
  exit /b 0
) else (
  echo.
  echo [LOI] Khong the khoi dong server. Ma loi: %EXIT_CODE%
  pause
  exit /b %EXIT_CODE%
)
