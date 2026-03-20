#!/usr/bin/env pwsh

# BuildAtlas Startup Script
# Starts both backend and frontend servers

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "   BuildAtlas - Full App Startup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Get script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootDir = $scriptDir

Write-Host "📁 Root Directory: $rootDir" -ForegroundColor Yellow
Write-Host ""

# Kill any existing processes
Write-Host "🛑 Cleaning up existing processes..." -ForegroundColor Yellow
Get-Process | Where-Object {$_.ProcessName -eq 'python' -or $_.ProcessName -eq 'node'} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500
Write-Host "✅ Processes cleaned" -ForegroundColor Green
Write-Host ""

# Start Backend
Write-Host "🚀 Starting Backend API Server..." -ForegroundColor Yellow
$backendCmd = @'
cd "{0}\backend" ; & "{0}\.venv\Scripts\python.exe" "-m" "uvicorn" "main:app" "--host" "127.0.0.1" "--port" "8000"
'@ -f $rootDir

Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $backendCmd -WindowStyle Normal
Write-Host "✅ Backend started on http://127.0.0.1:8000" -ForegroundColor Green
Write-Host ""

# Wait for backend to start
Write-Host "⏳ Waiting for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "🚀 Starting Frontend Dev Server..." -ForegroundColor Yellow
$frontendCmd = @'
cd "{0}\frontend" ; npm run dev
'@ -f $rootDir

Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $frontendCmd -WindowStyle Normal
Write-Host "✅ Frontend started on http://localhost:5173 (or next available port)" -ForegroundColor Green
Write-Host ""

Write-Host "==================================" -ForegroundColor Green
Write-Host "     🎉 BuildAtlas is Running!" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Access the app:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "   Backend:  http://127.0.0.1:8000" -ForegroundColor White
Write-Host "   Docs:     http://127.0.0.1:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Yellow
Write-Host ""

# Keep this window open
while ($true) {
    Start-Sleep -Seconds 60
}
