#!/bin/bash
# Run script for Electron app on Linux
# Generated automatically during repository standardization

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

echo "Starting Universal File Converter (Linux)..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Compile main process TypeScript
echo "Compiling main process..."
npx tsc -p tsconfig.main.json
if [ $? -ne 0 ]; then
    echo "ERROR: Main process compilation failed"
    exit 1
fi
echo "Main process compiled successfully"

# Export flag to disable Electron sandbox (required for Linux without SUID helper)
export ELECTRON_DISABLE_SANDBOX=1
export NODE_ENV=development

# Run the Vite dev server in background
npm run dev &
DEV_PID=$!

# Wait for Vite to be ready
echo "Waiting for Vite dev server..."
sleep 3

# Find the actual port Vite is running on
VITE_PORT=$(ss -tlnp 2>/dev/null | grep node | grep -oP ':\K517[0-9]' | head -1)
if [ -z "$VITE_PORT" ]; then
    VITE_PORT=5173
fi

echo "Vite running on port $VITE_PORT"

# Wait for the server to be fully ready
npx wait-on "http://localhost:$VITE_PORT" --timeout 30000

# Launch Electron with --no-sandbox flag
echo "Launching Electron..."
npx electron . --no-sandbox

# Cleanup
kill $DEV_PID 2>/dev/null
