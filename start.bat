@echo off
title ApexPlay Gaming Cafe Management Operating System
color 0b
cls
echo ======================================================================
echo    🎮  APEXPLAY GAMING CAFE MANAGEMENT OPERATING SYSTEM
echo ======================================================================
echo.

set PATH=C:\Users\ASUS\AppData\Local\Programs\nodejs\node-v20.18.0-win-x64;%PATH%

cd /d "%~dp0"

echo [1/2] Initializing SQLite database and background services...
start /b "" node server/index.js

echo [2/2] Waiting for local server to spin up on port 5000...
timeout /t 2 /nobreak > nul

echo.
echo Launching ApexPlay Dashboard in your browser...
start http://localhost:5000

echo.
echo ======================================================================
echo    System is ACTIVE!
echo.
echo    [This Host PC]:     http://localhost:5000
echo    [Client Laptop/Tab]: http://192.168.1.6:5000
echo.
echo    Open the Client Laptop URL on any laptop or tablet
echo    connected to the same Wi-Fi network!
echo.
echo    Keep this window open while the cafe is operating.
echo    Press Ctrl+C to stop the server when closing the cafe.
echo ======================================================================
echo.
pause
