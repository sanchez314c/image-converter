#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== Image Converter — Run from Source (Linux) ==="

# Fix Electron sandbox permission issue on Linux
sudo sysctl -w kernel.unprivileged_userns_clone=1 2>/dev/null || true

# Random port assignments (regenerate if conflicts)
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

# Launch with Chromium sandbox flags for Linux compatibility
npx concurrently \
  "npx vite --port $VITE_PORT" \
  "npx wait-on http://localhost:$VITE_PORT && npx electron . --dev --no-sandbox --enable-transparent-visuals --disable-gpu-compositing"
