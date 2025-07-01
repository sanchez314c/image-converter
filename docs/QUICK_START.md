# Quick Start Guide

Get Universal File Converter running in under 5 minutes.

## Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Git** ([Download](https://git-scm.com/))

## 1. Clone & Install

```bash
git clone https://github.com/sanchez314c/image-convertor.git
cd image-convertor
npm install
```

## 2. Run from Source

### Linux
```bash
./run-source-linux.sh
```

### macOS
```bash
./run-source-mac.sh
```

### Windows
```batch
run-source-windows.bat
```

### Or manually:
```bash
npm run dev
```

## 3. What You'll See

1. The Vite dev server starts on `http://localhost:5173`
2. Electron launches with the converter UI
3. Drag and drop files to convert them

## Supported Formats

| Category | Formats |
|----------|---------|
| Images | PNG, JPG, GIF, WEBP, TIFF, BMP, SVG, HEIC |
| Documents | PDF, DOCX, PAGES, TXT, RTF, MD |
| Audio | MP3, WAV, M4A, FLAC, AAC |
| Video | MP4, MOV, AVI, MKV |

## Building for Distribution

```bash
# Build for current platform
npm run electron:build

# Platform-specific
npm run electron:build:mac
npm run electron:build:win
npm run electron:build:linux
```

## Next Steps

- [Full Installation Guide](INSTALLATION.md)
- [Development Setup](DEVELOPMENT.md)
- [Architecture Overview](ARCHITECTURE.md)

---
*Generated: 2026-02-07*
