# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Universal File Converter** is a cross-platform desktop application for converting files between various formats (images, documents, audio, video). All processing happens locally - no files are uploaded to external servers.

## Development Commands

```bash
# Development
npm install                    # Install dependencies
npm run dev                    # Start Electron app in dev mode (Vite + Electron)
npm run vite:dev               # Start Vite dev server only

# Build
npm run build                  # Build for production (TypeScript + Vite)
npm run electron:build         # Build Electron app for current platform
npm run electron:build:mac     # Build for macOS (Intel + Apple Silicon)
npm run electron:build:win     # Build for Windows
npm run electron:build:linux   # Build for Linux

# Code Quality
npm run lint                   # Run ESLint
npm run lint:fix               # Fix ESLint issues
npm run format                 # Format with Prettier
npm run typecheck              # TypeScript type checking

# Testing
npm test                       # Run tests (Vitest)
npm run test:ui                # Run tests with UI
npm run test:coverage          # Run tests with coverage

# Cross-platform run scripts (at repo root)
./run-source-linux.sh          # Linux
./run-source-mac.sh            # macOS
./run-source-windows.bat       # Windows
```

## Architecture

### Electron Process Model

```
Main Process (src/main/)
  index.ts     - App lifecycle, window creation
  preload.ts   - Secure IPC bridge (contextBridge)
  ipc/         - IPC handlers
  services/    - Conversion services

Renderer Process (src/renderer/)
  App.tsx      - Root React component
  components/  - UI components
  hooks/       - React hooks
  store/       - State management
```

### Source Structure

| Directory | Purpose |
|-----------|---------|
| `src/main/` | Electron main process (Node.js, file system access) |
| `src/renderer/` | React frontend (Vite bundled, runs in Chromium) |
| `src/shared/` | Shared types, constants, utilities |

### IPC API (Preload Bridge)

The `window.electronAPI` exposes these methods to the renderer:

| Method | Purpose |
|--------|---------|
| `selectFiles()` | Open file picker dialog |
| `convertFile(inputPath, outputFormat, options)` | Trigger conversion |
| `saveFile(defaultPath, filters)` | Save dialog |
| `getSupportedFormats(category)` | Query supported formats |
| `onProgress(callback)` | Subscribe to conversion progress |
| `onComplete(callback)` | Subscribe to conversion complete |
| `onError(callback)` | Subscribe to conversion errors |

### Path Aliases (Vite)

```typescript
'@'         -> ./src
'@main'     -> ./src/main
'@renderer' -> ./src/renderer
'@shared'   -> ./src/shared
```

## Supported Formats

| Category | Input | Output |
|----------|-------|--------|
| **Images** | PNG, JPG, GIF, WEBP, TIFF, BMP, SVG, HEIC | PNG, JPG, WEBP, ICO, ICNS, PDF |
| **Documents** | PDF, DOCX, PAGES, TXT, RTF, MD | PDF, DOCX, TXT, HTML |
| **Audio** | MP3, WAV, M4A, FLAC, AAC | MP3, WAV, M4A, AAC |
| **Video** | MP4, MOV, AVI, MKV | MP4, MOV, GIF |

## Tech Stack

- **Framework**: Electron 28 + React 18
- **Language**: TypeScript 5.3
- **Bundler**: Vite 5
- **Testing**: Vitest
- **Linting**: ESLint + Prettier
- **Build**: electron-builder

## Platform Requirements

- **macOS**: 11 (Big Sur) or newer
- **Windows**: 10+
- **Linux**: Ubuntu 20.04+ (requires --no-sandbox or sysctl fix)
- **Node.js**: 18+

## Security Model

- `contextIsolation: true` - Renderer cannot access Node.js
- `nodeIntegration: false` - No Node.js in renderer
- `sandbox: true` - Full sandboxing enabled
- All Node.js access via IPC through preload script
