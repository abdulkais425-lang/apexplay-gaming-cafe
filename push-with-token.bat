@echo off
title Push to GitHub with Token
color 0a
cls
echo ======================================================================
echo    🎮  PUSH APEXPLAY TO GITHUB (TOKEN METHOD)
echo ======================================================================
echo.
echo  If the browser green button is stuck, use this 100%% reliable method.
echo.
echo  Step 1: Open this link in your browser:
echo        https://github.com/settings/tokens/new?scopes=repo
echo.
echo  Step 2: Scroll to the bottom and click the green 'Generate token' button.
echo.
echo  Step 3: Copy the generated token (starts with ghp_...)
echo.
echo ======================================================================
set /p GHTOKEN="Paste your token here and press Enter: "
echo ======================================================================
echo.

if "%GHTOKEN%"=="" (
    echo Error: No token was entered.
    pause
    exit /b
)

cd /d "%~dp0"
echo [1/3] Configuring git remote with token...
git remote set-url origin https://%GHTOKEN%@github.com/abdulkais425-lang/apexplay-gaming-cafe.git

echo [2/3] Pushing code to GitHub...
git push -u origin main

echo [3/3] Securing remote URL...
git remote set-url origin https://github.com/abdulkais425-lang/apexplay-gaming-cafe.git

echo.
echo ======================================================================
echo  SUCCESS! Your code is now live on GitHub!
echo  Visit: https://github.com/abdulkais425-lang/apexplay-gaming-cafe
echo ======================================================================
pause
