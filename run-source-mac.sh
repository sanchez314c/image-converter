#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== Image Converter — Run from Source (macOS) ==="

# Random port assignments
export VITE_PORT=51916
export ELECTRON_PORT=50057
export DEV_SERVER_PORT=50928

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Compile main process TypeScript
npx tsc -p tsconfig.main.json

# Launch dev server and electron
npx concurrently \
  "npx vite --port $VITE_PORT" \
  "npx wait-on http://localhost:$VITE_PORT && npx electron . --dev --enable-transparent-visuals"
