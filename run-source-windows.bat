@echo off
REM Run script for Image Converter on Windows
cd /d "%~dp0"

echo === Image Converter — Run from Source (Windows) ===

REM Port assignments
set VITE_PORT=51916
set ELECTRON_PORT=50057
set DEV_SERVER_PORT=50928

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Compile main process TypeScript
npx tsc -p tsconfig.main.json

REM Run the app from source (dev mode)
npx concurrently "npx vite --port %VITE_PORT%" "npx wait-on http://localhost:%VITE_PORT% && npx electron . --dev --no-sandbox --enable-transparent-visuals"
