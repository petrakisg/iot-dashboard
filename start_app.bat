@echo off
REM =====================================================
REM start_app.bat - IoT Dashboard Startup Script
REM Runs Backend and Frontend in parallel
REM =====================================================

echo =============================================
echo   IoT Dashboard - Starting Application...
echo =============================================
echo.

echo [1/2] Starting Backend (http://localhost:5000)...
start "IoT Backend" cmd /k "cd backend && npm install --silent 2>nul && node server.js"

echo [2/2] Starting Frontend (http://localhost:5173)...
start "IoT Frontend" cmd /k "cd frontend && npm install --silent 2>nul && npm run dev"

echo.
echo Application started in two new windows!
echo Open your browser at: http://localhost:5173
echo.
echo Demo Accounts:
echo   admin / admin123 (Administrator)
echo   user1 / user123  (Standard User)
echo.
echo You can close this window.
pause
