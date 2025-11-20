#!/bin/bash
# Build script for Universal File Converter - Linux
# Generated: 2026-01-30

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

echo "=== UNIVERSAL FILE CONVERTER - LINUX BUILD ==="
echo "Project: $PROJECT_DIR"
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed"
    echo "Install with: sudo apt install nodejs npm"
    exit 1
fi

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo ""

# Step 1: Purge existing build artifacts
echo "=== PURGING EXISTING BUILD ARTIFACTS ==="
rm -rf dist/ build/ out/ release/ dist-electron/ 2>/dev/null || true
echo "Purged."

# Step 2: Install dependencies
echo ""
echo "=== INSTALLING DEPENDENCIES ==="
npm install

# Step 3: Build
echo ""
echo "=== BUILDING APPLICATION ==="
npm run build

# Step 4: Build Electron for Linux
echo ""
echo "=== BUILDING ELECTRON FOR LINUX ==="
if grep -q "electron-builder" package.json; then
    npx electron-builder --linux deb AppImage tar.gz
else
    echo "electron-builder not configured, using npm run electron:build:linux"
    npm run electron:build:linux 2>/dev/null || npm run electron:build || echo "No Electron Linux build script found"
fi

# Step 5: Verify output
echo ""
echo "=== BUILD COMPLETE ==="
if [ -d "dist" ] && [ "$(ls -A dist 2>/dev/null)" ]; then
    echo "Build output in dist/:"
    ls -la dist/
elif [ -d "release" ] && [ "$(ls -A release 2>/dev/null)" ]; then
    echo "Build output in release/:"
    ls -la release/
else
    echo "WARNING: No build output found in dist/ or release/"
fi

echo ""
echo "Build completed at: $(date)"
