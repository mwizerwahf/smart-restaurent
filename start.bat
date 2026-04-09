@echo off
title IKORO RMS - Launcher
color 0A
echo.
echo  ============================================
echo   IKORO Resort RMS - Starting...
echo  ============================================
echo.

REM ── Start Backend in a new window ─────────────
echo [1/2] Starting backend API on http://localhost:8000 ...
start "IKORO Backend" cmd /k "cd /d "%~dp0backend" && call .venv\Scripts\activate.bat && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

REM ── Wait a moment for backend to boot ─────────
timeout /t 3 /nobreak >nul

REM ── Start Frontend in a new window ────────────
echo [2/2] Starting frontend on http://localhost:3000 ...
start "IKORO Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo  ============================================
echo   Both servers are starting in new windows.
echo.
echo   Frontend  ->  http://localhost:3000
echo   API Docs  ->  http://localhost:8000/api/docs
echo.
echo   Demo logins:
echo     admin@ikoro.com    / Admin1234
echo     manager@ikoro.com  / Manager1234
echo     kitchen@ikoro.com  / Kitchen1234
echo     staff@ikoro.com    / Staff1234
echo     guest@ikoro.com    / Guest1234
echo  ============================================
echo.

REM ── Open browser after a short delay ──────────
timeout /t 5 /nobreak >nul
start http://localhost:3000

pause
