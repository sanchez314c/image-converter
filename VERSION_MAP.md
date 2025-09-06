# VERSION_MAP.md

## Repository: image-converter

**Project Name:** Image Converter
**Description:** Cross-platform Electron desktop application for converting images between various formats, locally and privately.
**Author:** J. Michaels (https://github.com/sanchez314c)
**GitHub:** https://github.com/sanchez314c/image-convertor

## Active Version

Source code lives at the **repository root** (flattened from previous `ImageConverter_v0.0.1/` structure).

| Version | Location | Status | Technology | Build Status |
|---------|----------|--------|------------|--------------|
| v1.0.0 | `/` (root) | **Active** | Electron + React + TypeScript | Ready (`npm run dev`) |

## Version Details

### v1.0.0 (Active)

- **Version:** 1.0.0
- **Created:** 2024-08-23
- **Last Updated:** 2026-03-14
- **Platform:** macOS 11+, Windows 10+, Linux
- **Node:** 24 (see `.nvmrc`)
- **Status:** Active Development

#### Key Features
- Multi-format image conversion (PNG, JPG, WEBP, TIFF, BMP, SVG, HEIC, GIF)
- Local processing — no uploads, fully private
- Batch conversion with queue management
- Drag-and-drop interface
- Frameless transparent window (neo-noir glass UI)
- Background removal via @imgly/background-removal

#### Port Assignments
| Purpose | Port |
|---------|------|
| Vite Dev Server | 51916 |
| Electron Dev | 50057 |
| Dev Server Alt | 50928 |

#### Run Scripts
- `./run-source-linux.sh` — Linux (includes sandbox fix)
- `./run-source-mac.sh` — macOS
- `./run-source-windows.bat` — Windows

#### Build Commands
```bash
npm install
npm run build
npm run electron:build        # Full distribution package
npm run electron:build:linux  # Linux AppImage + deb
npm run electron:build:mac    # macOS DMG (universal)
npm run electron:build:win    # Windows NSIS installer
```

## Legacy Versions

| Version | Location | Status |
|---------|----------|--------|
| v0.0.1 (original) | `legacy/ImageConverter_v0.0.1/` | Archived (gitignored) |

---
*Updated: 2026-03-14*
