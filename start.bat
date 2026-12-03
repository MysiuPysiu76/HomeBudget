@echo off
setlocal
cd /d "%~dp0"

if not exist "backend\.env" (
    echo File backend\.env was not found. Create it with your MySQL settings first.
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo Node.js is not installed or is not in PATH.
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo npm is not installed or is not in PATH.
    exit /b 1
)

start "HomeBudget Backend" /D "%~dp0backend" cmd /k "npm run dev"
start "HomeBudget Frontend" /D "%~dp0" cmd /k "npm run dev"

echo HomeBudget started in two Command Prompt windows.
endlocal
