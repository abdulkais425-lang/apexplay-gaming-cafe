@echo off
title Push ApexPlay to GitHub
color 0b
cls
echo ======================================================================
echo    🎮  PUSHING APEXPLAY TO GITHUB
echo    Repo: https://github.com/abdulkais425-lang/apexplay-gaming-cafe
echo ======================================================================
echo.
cd /d "%~dp0"

echo [1/2] Verifying git branch and remote...
git remote -v
echo.

echo [2/2] Pushing code to GitHub (main branch)...
echo (If a GitHub login window pops up, click 'Sign in with your browser')
echo.
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ======================================================================
    echo    ✅ SUCCESS! Your code is now live on GitHub!
    echo    View it at: https://github.com/abdulkais425-lang/apexplay-gaming-cafe
    echo ======================================================================
) else (
    echo.
    echo ======================================================================
    echo    ❌ Push failed or authentication was cancelled.
    echo ======================================================================
)
echo.
pause
