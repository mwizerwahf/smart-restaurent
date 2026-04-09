@echo off
title IKORO RMS - Stop
echo Closing IKORO RMS servers...
taskkill /FI "WINDOWTITLE eq IKORO Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq IKORO Frontend*" /F >nul 2>&1
echo Done.
timeout /t 2 /nobreak >nul
