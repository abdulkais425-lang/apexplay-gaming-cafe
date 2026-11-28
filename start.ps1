# ApexPlay Gaming Café Management Operating System Launcher
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "🎮 Launching ApexPlay Gaming Café Management System..." -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

$nodeDir = "C:\Users\ASUS\AppData\Local\Programs\nodejs\node-v20.18.0-win-x64"
if (Test-Path $nodeDir) {
    $env:Path = "$nodeDir;$env:Path"
}

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $projectDir

# Start server
Write-Host "🚀 Starting Backend Server on http://localhost:5000..." -ForegroundColor Yellow
$proc = Start-Process -FilePath "node" -ArgumentList "server/index.js" -PassThru

Start-Sleep -Seconds 2

# Open browser
Write-Host "🌐 Opening ApexPlay Dashboard in default browser..." -ForegroundColor Green
Start-Process "http://localhost:5000"

Write-Host "`n✅ System is running! Press Ctrl+C in this console or close the window to stop.`n" -ForegroundColor Cyan

# Wait for process
$proc.WaitForExit()
