# Image Converter

![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Platform](https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey)
![Electron](https://img.shields.io/badge/Electron-28-47848F)
![React](https://img.shields.io/badge/React-18-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6)

A cross-platform desktop application for converting images between formats — completely offline, no uploads, no tracking. Built with Electron, React, and TypeScript. Styled with the Neo Noir Glass Monitor design system.

<p align="center">
  <img src="resources/screenshots/main-app-window.png" alt="Image Converter" width="700">
</p>

## What it does

Drop image files onto the app, pick an output format, click Convert. Converted files are saved wherever you choose via the native save dialog. Everything runs locally — no data leaves your machine.

**AI background removal** is built in: enable the checkbox and the app loads an ONNX-based ML model (~80MB, cached after first download) that strips backgrounds and outputs transparent PNGs — no external API, no upload.

## Supported Formats

| Category | Input | Output |
|----------|-------|--------|
| Images | PNG, JPG, JPEG, GIF, WEBP, TIFF, BMP, SVG, HEIC | PNG, JPG, WEBP, ICO, ICNS, PDF |
| Documents | PDF, DOCX, PAGES, TXT, RTF, MD | PDF, DOCX, TXT, HTML |
| Audio | MP3, WAV, M4A, FLAC, AAC | MP3, WAV, M4A, AAC |
| Video | MP4, MOV, AVI, MKV | MP4, MOV, GIF |

## Quick Start

```bash
git clone https://github.com/sanchez314c/image-convertor.git
cd image-convertor
npm install
./run-source-linux.sh    # Linux
./run-source-mac.sh      # macOS
run-source-windows.bat   # Windows
```

Or just `npm run dev` to start the Vite dev server and Electron together.

## Build

```bash
npm run electron:build            # current platform
npm run electron:build:mac        # macOS — universal binary (Intel + Apple Silicon)
npm run electron:build:win        # Windows — NSIS installer
npm run electron:build:linux      # Linux — AppImage + .deb
```

Output lands in `dist/`.

## Project Structure

```
src/
├── main/                  Electron main process (Node.js)
│   ├── index.ts           App lifecycle, window creation (frameless)
│   ├── preload.ts         Secure contextBridge IPC bridge
│   └── ipc/handlers.ts    IPC: select-files, convert-file, save-file, save-blob-file
├── renderer/              React frontend (Vite-bundled, runs in Chromium)
│   ├── App.tsx            Root component, file queue, drag-and-drop
│   ├── components/        BackgroundRemovalOption.tsx
│   ├── hooks/             useBackgroundRemoval.ts
│   └── services/          backgroundRemoval.ts (ONNX ML service)
└── shared/                Code shared between processes
    ├── types/index.ts     FileQueueItem, ConversionOptions, ConversionResult, etc.
    └── constants/formats.ts  SUPPORTED_FORMATS, FORMAT_NAMES, MIME_TYPES
```

## Key Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start Electron in dev mode (Vite hot-reload + Electron) |
| `npm run build` | TypeScript compile + Vite bundle |
| `npm run lint` | ESLint check |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format |
| `npm run typecheck` | TypeScript type check (no emit) |
| `npm test` | Vitest test suite |
| `npm run test:coverage` | Vitest with coverage report |

## Security Model

- `contextIsolation: true` — renderer has no access to Node.js APIs
- `nodeIntegration: false` — no Node.js in the renderer process
- All filesystem and native dialog access goes through the preload IPC bridge
- No network requests during file conversion; background removal models load from CDN on first use only

## Documentation

| File | Purpose |
|------|---------|
| [docs/QUICK_START.md](docs/QUICK_START.md) | Clone to running in under 10 steps |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Process model, IPC flow, component map |
| [docs/API.md](docs/API.md) | IPC channel reference, events, types |
| [docs/INSTALLATION.md](docs/INSTALLATION.md) | Prerequisites, setup, platform notes |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Dev environment, coding standards |
| [docs/BUILD_COMPILE.md](docs/BUILD_COMPILE.md) | Build system, signing, distribution |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Release process, GitHub Actions |
| [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) | Common issues and fixes |
| [docs/FAQ.md](docs/FAQ.md) | Frequently asked questions |
| [docs/TECHSTACK.md](docs/TECHSTACK.md) | Full dependency list with versions |
| [docs/TODO.md](docs/TODO.md) | Roadmap and tech debt |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [SECURITY.md](SECURITY.md) | Security policy and reporting |

## License

MIT — see [LICENSE](LICENSE).

All conversions happen locally. No files are uploaded. No data is collected.

---

Built with Electron + React + TypeScript by [J. Michaels](https://github.com/sanchez314c)
