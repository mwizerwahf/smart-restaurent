@echo off
title IKORO RMS - Setup
color 0A
echo.
echo  ============================================
echo   IKORO Resort RMS - Windows Setup
echo  ============================================
echo.

REM ── Check Python ──────────────────────────────
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found.
    echo         Download from https://www.python.org/downloads/
    echo         Make sure to check "Add Python to PATH" during install.
    pause
    exit /b 1
)
echo [OK] Python found.

REM ── Check Node ────────────────────────────────
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found.
    echo         Download from https://nodejs.org/  (LTS version)
    pause
    exit /b 1
)
echo [OK] Node.js found.

REM ── Backend virtual environment ───────────────
echo.
echo [1/4] Setting up Python virtual environment...
cd /d "%~dp0backend"
if not exist ".venv" (
    python -m venv .venv
)
call .venv\Scripts\activate.bat
echo [1/4] Installing Python packages (this may take a minute)...
pip install --quiet --upgrade pip
pip install --quiet -r requirements.txt
if errorlevel 1 (
    echo [ERROR] pip install failed. Check your internet connection.
    pause
    exit /b 1
)
echo [OK] Python packages installed.

REM ── Seed database ─────────────────────────────
echo.
echo [2/4] Creating database and seeding demo data...
python seed.py
if errorlevel 1 (
    echo [ERROR] Seed failed. See error above.
    pause
    exit /b 1
)

REM ── Frontend dependencies ─────────────────────
echo.
echo [3/4] Installing frontend packages (this may take a minute)...
cd /d "%~dp0frontend"
call npm install --silent
if errorlevel 1 (
    echo [ERROR] npm install failed. Check your internet connection.
    pause
    exit /b 1
)
echo [OK] Frontend packages installed.

echo.
echo  ============================================
echo   Setup complete!
echo   Run  start.bat  to launch the application.
echo  ============================================
echo.
pause
