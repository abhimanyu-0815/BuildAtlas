@echo off
REM BuildAtlas Startup Script for Windows Command Prompt

color 0B
cls
echo ==================================
echo    BuildAtlas - Full App Startup
echo ==================================
echo.

REM Kill existing processes
echo Cleaning up existing processes...
taskkill /F /IM python.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
timeout /t 1 /nobreak >nul
echo Done!
echo.

REM Start Backend
echo Starting Backend API Server...
start "BuildAtlas Backend" cmd /k cd /d "%~dp0backend" ^& "%~dp0.venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000
timeout /t 3 /nobreak >nul
echo Backend started on http://127.0.0.1:8000
echo.

REM Start Frontend
echo Starting Frontend Dev Server...
start "BuildAtlas Frontend" cmd /k cd /d "%~dp0frontend" ^& npm run dev
echo.

echo ==================================
echo     BuildAtlas is Running!
echo ==================================
echo.
echo Access the app:
echo   Frontend: http://localhost:5173
echo   Backend:  http://127.0.0.1:8000
echo   Docs:     http://127.0.0.1:8000/docs
echo.
pause
