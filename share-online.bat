@echo off
title ApexPlay - Share Live Cafe Online over Internet
color 0a
cls
echo ======================================================================
echo    🌐 APEXPLAY GAMING CAFE - SHARE ONLINE OVER THE INTERNET
echo ======================================================================
echo.
echo  This tool creates a secure public HTTPS link so your clients
echo  can open the Live Station Tracker or Lounge from ANYWHERE in the
echo  world on mobile data (4G/5G) or from home!
echo.
echo  Make sure your main server (start.bat) is running on port 5000.
echo.

set PATH=C:\Users\ASUS\AppData\Local\Programs\nodejs\node-v20.18.0-win-x64;%PATH%

cd /d "%~dp0"

echo [1/1] Generating public internet tunnel link...
echo.
echo ----------------------------------------------------------------------
call npx --yes localtunnel --port 5000
echo ----------------------------------------------------------------------
echo.
pause
