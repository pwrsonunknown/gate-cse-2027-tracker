@echo off
title GATE CSE 2027 Desktop App & Widget
echo ========================================================
echo   GATE CSE 2027 Tracker - Native Desktop App
echo   with Home Screen Floating Widget & Browser Sync
echo ========================================================
echo.
echo [1/2] Verifying application bundle...
call npm.cmd run build
if %errorlevel% neq 0 (
    echo Build failed! Check errors above.
    pause
    exit /b %errorlevel%
)
echo.
echo [2/2] Launching Native Desktop App & Floating Widget...
taskkill /F /IM electron.exe /IM GATE-CSE-2027-Tracker.exe >nul 2>&1
call npm.cmd run start
pause
