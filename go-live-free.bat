@echo off
title ApexPlay - Go Live Free
color 0a
cls
echo ======================================================================
echo    🎮  APEXPLAY GAMING CAFE - 100%% FREE LIVE ONLINE LAUNCHER
echo ======================================================================
echo.
echo  This script creates a secure public HTTPS link for your cafe
echo  completely FREE without paying for hosting, domain, or servers!
echo.

set PATH=C:\Users\ASUS\AppData\Local\Programs\nodejs\node-v20.18.0-win-x64;%PATH%
cd /d "%~dp0"

:: Check if server is running on port 5000
netstat -ano | findstr :5000 > nul
if %errorlevel% neq 0 (
    echo [1/2] Starting ApexPlay server in the background...
    start /b "" node server/index.js
    timeout /t 2 /nobreak > nul
) else (
    echo [1/2] ApexPlay server is already running on port 5000.
)

echo.
echo [2/2] Generating your secure public HTTPS link...
echo.
echo ======================================================================
echo  YOUR FREE LIVE LINK WILL APPEAR BELOW:
echo  Copy and share this link with your clients on WhatsApp / SMS!
echo ======================================================================
echo.

call npx --yes localtunnel --port 5000

echo.
echo Tunnel closed. Press any key to exit.
pause > nul
