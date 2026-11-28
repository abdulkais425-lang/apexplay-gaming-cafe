@echo off
title ApexPlay - High Reliability Free Live Tunnel (No 503)
color 0b
cls
echo ======================================================================
echo    🎮  APEXPLAY - 100%% FREE STABLE LIVE LINK (NO 503 ERRORS)
echo ======================================================================
echo.
echo  This launcher uses built-in Windows OpenSSH to create a stable,
echo  direct public HTTPS link without the 503 drops of localtunnel.
echo.

set PATH=C:\Users\ASUS\AppData\Local\Programs\nodejs\node-v20.18.0-win-x64;%PATH%
cd /d "%~dp0"

:: Check if server is running on port 5000
netstat -ano | findstr :5000 > nul
if %errorlevel% neq 0 (
    echo [1/2] Starting ApexPlay local server in the background...
    start /b "" node server/index.js
    timeout /t 2 /nobreak > nul
) else (
    echo [1/2] ApexPlay server is running on port 5000.
)

echo.
echo [2/2] Generating your secure public HTTPS link...
echo.
echo ======================================================================
echo  IMPORTANT: KEEP THIS WINDOW OPEN!
echo  If you close this window, the public link will stop working.
echo.
echo  YOUR PUBLIC HTTPS LINK WILL BE PRINTED BELOW (copy and share it):
echo ======================================================================
echo.

ssh -p 443 -R0:localhost:5000 -o StrictHostKeyChecking=no -o ServerAliveInterval=30 a.pinggy.io

echo.
echo Tunnel closed. Press any key to exit.
pause > nul
