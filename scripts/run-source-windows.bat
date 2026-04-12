@echo off
REM Run script for Electron app on Windows
REM Generated automatically during repository standardization

set SCRIPT_DIR=%~dp0
set PROJECT_ROOT=%SCRIPT_DIR%..

cd /d "%PROJECT_ROOT%"

echo Starting Universal File Converter (Windows)...

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Run the application
npm run electron:dev
