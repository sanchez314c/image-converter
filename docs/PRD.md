# Product Requirements Document

**Project:** Image Converter
**Version:** 1.0.0
**Stack:** Electron 28, React 18, TypeScript 5.3, Vite

---

## What It Is

A cross-platform desktop app for converting files between formats, entirely offline. No uploads, no accounts, no external API calls during conversion. Built as a portfolio piece demonstrating Electron architecture, ONNX-based ML in the renderer, and the Neo Noir Glass Monitor design system.

---

## Target Users

- Developers and designers who need quick format conversions without uploading files to cloud tools
- Privacy-conscious users who don't want to send files to third-party services
- Anyone working with images who needs background removal without a subscription

---

## Core Features

### 1. File Queue with Drag-and-Drop
Users drop files onto the app or use a native file picker. Files enter a queue showing name, status (pending / converting / completed / error), and progress bar during conversion. Individual files can be removed; the whole queue can be cleared.

### 2. Format Conversion
Select a target format from a dropdown and convert all queued files. Output is saved via the native OS save dialog to a user-chosen location.

**Supported input:** PNG, JPG, JPEG, GIF, WEBP, TIFF, BMP, SVG, HEIC (images), PDF/DOCX/PAGES/TXT/RTF/MD (documents), MP3/WAV/M4A/FLAC/AAC (audio), MP4/MOV/AVI/MKV (video)

**Supported output:** PNG, JPG, WEBP, ICO, ICNS, PDF (images), PDF/DOCX/TXT/HTML (documents), MP3/WAV/M4A/AAC (audio), MP4/MOV/GIF (video)

### 3. AI Background Removal
A checkbox enables ONNX-based background removal using `@imgly/background-removal`. The ML model (~80MB) is downloaded from jsDelivr CDN on first use and cached by Electron's Chromium engine. Subsequent uses are instant. Output is always PNG (alpha transparency required). Processing happens entirely in the renderer via WebAssembly — no server involved.

### 4. Frameless Window with Custom Controls
The window is frameless with a transparent background and CSS backdrop-filter blur. Window controls (close/minimize/maximize) are custom-rendered in the renderer and communicate with the main process over IPC.

### 5. Privacy Guarantees
- No network requests during conversion
- No telemetry or analytics
- CDN fetch for background removal models is the only outbound request, and only on first use

---

## Non-Goals (v1.0)

- Batch rename or output path templating
- Image editing (crop, resize, color adjustment)
- Cloud sync or history
- CLI interface
- Mobile / web versions
- Bundled offline models (would add 80MB+ to the installer)
- Real-time preview of conversion output

---

## Known Gaps in Current Implementation

The `convert-file` IPC handler is a demo stub — it copies the input buffer to the output path unchanged. A production implementation needs `sharp` for images, `ffmpeg` for audio/video, and `pandoc` or LibreOffice headless for documents wired into the handler. The IPC plumbing and progress event flow are complete; only the actual codec integration is missing.

---

## Success Criteria

| Criterion | Target |
|-----------|--------|
| App launches on macOS, Windows, Linux | All 3 platforms |
| File drag-and-drop populates queue | < 100ms response |
| Background removal on a typical photo | < 10s on modern hardware |
| No files transmitted to external servers during conversion | 0 bytes |
| Model cache hit on second use | Instant (< 500ms) |
| App installer size | < 150MB (excl. bundled models) |

---

## Architecture Summary

```
Renderer (Chromium/React)
  └── ONNX background removal via WASM
  └── File queue UI, drag-and-drop
  └── IPC calls via contextBridge

Main Process (Node.js)
  └── Native file dialogs
  └── Filesystem read/write
  └── Conversion logic (stub — needs sharp/ffmpeg)
  └── Progress events pushed back to renderer

Preload (contextBridge)
  └── Secure surface: selectFiles, convertFile, saveFile, saveBlobFile, getSupportedFormats
  └── Event subscriptions: onProgress, onComplete, onError
```

---

## Constraints

- `contextIsolation: true`, `nodeIntegration: false` — renderer has zero Node.js access
- Background removal is renderer-side only (WASM, no Node native module needed)
- `sandbox: false` required on Linux for CSS backdrop-filter GPU compositing
- Output format locked to PNG when background removal is enabled (alpha channel requirement)
