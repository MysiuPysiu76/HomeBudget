@echo off
setlocal
cd /d "%~dp0"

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

echo Installing frontend packages...
call npm install
if errorlevel 1 exit /b 1

echo Installing backend packages...
call npm install --prefix backend
if errorlevel 1 exit /b 1

echo.
echo Packages installed. Run start.bat to start HomeBudget.
endlocal
