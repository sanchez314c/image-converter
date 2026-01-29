# Changelog

All notable changes to Image Converter are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Restyled — 2026-03-14T17:42:00Z
**Neo-Noir Glass Monitor Design System Applied**

- Applied Neo-Noir Glass Monitor design system (canonical spec)
- Frameless floating window: `frame: false`, `transparent: true`, `hasShadow: false`, `resizable: true`
- Linux flags: `no-sandbox`, `enable-transparent-visuals`, `disable-gpu-compositing` (platform-gated)
- `sandbox: false` restored in `webPreferences` (required for preload IPC on Linux)
- IPC handlers converted from `.on` to `.handle` (window-minimize/maximize/close)
- Added `open-external` IPC handler with http/https/mailto protocol validation
- Preload bridge: added `windowMinimize`, `windowMaximize`, `windowClose`, `openExternal`
- Canonical title bar: 18px icon, teal app name, muted tagline, flat About icon (no circle bg), circular 28px min/max/close controls
- About modal: dark overlay, glass card, 64px icon, version (teal mono), MIT license, GitHub pill badge, email
- Status bar footer: left = status dot + "Status: Ready | N files", right = version-only in teal
- Design token system: complete `:root` CSS variables (bg-void, bg-surface, bg-card, accent-teal, glass-border, shadow-card, etc.)
- Global styles: `body padding: 16px` float gap, `background: transparent !important`, `border-radius: 20px` on app container
- Scrollbars: invisible at rest, visible on hover (6px, transparent track)
- Drop zone: hero card with ambient teal + purple radial-gradient mesh + dot particle grid overlay
- All cards: `::before` inner 1px highlight, `hover: translateY(-2px)` + shadow escalation
- File items: mini glass cards with `glass-border` + `glass-bg` (not flat rows)
- Replaced all hardcoded hex/rgb with CSS custom properties
- Removed old single-button window control, replaced with full three-button IPC-wired set
- Removed emoji from file status indicators

### Security — 2026-03-14T21:15:00Z
**Forensic Code Quality Audit — All 16 findings fixed**

- **[CRITICAL]** Removed global `--no-sandbox` Chromium switch from `app.commandLine.appendSwitch` (`src/main/index.ts`)
- **[CRITICAL]** Removed `sandbox: false` from `webPreferences` — Electron sandbox re-enabled (`src/main/index.ts`)
- **[HIGH]** Added `resolveAndValidateInputPath()` to prevent path traversal in `convert-file` IPC handler
- **[HIGH]** Added `validateOutputFormat()` allowlist to prevent extension injection in `convert-file`
- **[HIGH]** Added 50MB size limit on `blobBuffer` in `save-blob-file` to prevent memory DoS
- **[MEDIUM]** Removed `experimentalFeatures: true` from webPreferences
- **[MEDIUM]** Fixed `file://` URL encoding for dropped files with special chars in paths (`encodeURI`)
- **[MEDIUM]** Fixed stale-closure race in `handleConvert` — replaced array-index iteration with stable `fileId` + `filesRef`
- **[MEDIUM]** Replaced `any` types in preload IPC bridge with `Record<string, unknown>` and typed filter arrays
- **[LOW]** Fixed `ConversionStatus` type mismatch: `'done'` → `'completed'` in shared types
- **[LOW]** Fixed `key={index}` → `key={file.id}` for React file list (added stable `id` field)
- **[LOW]** Removed duplicate local `getFileType()` — now uses shared `getFileCategory()`
- **[LOW]** Fixed `tsconfig.node.json` reference to non-existent `electron-builder.yml`
- **[LOW]** Added `File.path` Electron extension type to `vite-env.d.ts`
- **[LOW]** Fixed `getFileExtension()` edge cases (hidden files, no-extension files, Windows paths)
- **[LOW]** Removed unnecessary `export type {}` from `preload.ts`
- **Deps:** Upgraded `electron` 28→41, `electron-builder`→latest, `vite`→latest, `vitest`→latest, `@typescript-eslint/*`→latest
- **Deps:** Removed `electron-icon-maker` (carried critical `phantomjs-prebuilt` CVEs; icon assets already pre-generated)
- **Deps:** Total vulnerabilities: 42 → 4 (remaining 4 are dev-time only in electron binary downloader)

### Added — 2026-03-14
**Documentation Standardization**
- Created full 27-file documentation standard across root, .github/, and docs/
- Added `CODE_OF_CONDUCT.md`, `SECURITY.md`, `VERSION_MAP.md` at root
- Added `docs/LEARNINGS.md`, `docs/PRD.md`, `docs/WORKFLOW.md`
- Added GitHub issue templates and PR template
- Merged `docs/DOCUMENTATION_INDEX.md` content into `docs/README.md`
- Moved `docs/STANDARDIZATION_REPORT.md` to `archive/`
- Merged `changelog.md` (Neo Noir UI) into `CHANGELOG.md`
- Updated all stale references (URLs, paths, contact info)

---

## [0.2.0] — 2026-02-07

### Changed — UI: Neo Noir Glass Monitor Theme

**Complete UI reskin** to the Neo Noir Glass Monitor design system — a glassmorphic dark-mode aesthetic with teal accent lighting and frosted-glass surfaces.

- `src/renderer/styles/index.css` — Full Neo Noir token system: 100+ CSS custom properties
  covering backgrounds, text, borders, accents, shadows, blur/glass, typography, spacing,
  transitions, and component tokens. Inter font via Google Fonts. Custom scrollbar, noise texture
  overlay via SVG `feTurbulence` at 2.5% opacity. Global focus ring with teal glow.
- `src/renderer/App.css` — Complete component reskin (277 to 522 lines). Glassmorphic header
  with `backdrop-blur(24px)`, glass drop zone, teal gradient primary button, ghost secondary
  button, glass file list panel. All status states (pending/converting/completed/error) mapped
  to semantic colors with animations.
- `src/main/index.ts` — Added `experimentalFeatures: true` in BrowserWindow webPreferences for
  `backdrop-filter` support in Electron/Chromium.

**Design Token Summary**: 91 tokens total covering backgrounds (9), text (5), borders (8),
accents/semantic (7), interactive states (5), shadows (5), glass/blur (4), typography (17),
spacing (14), border radius (5), transitions (4), component-specific (8). Zero hardcoded colors.

---

## [Unreleased — Pre-0.2.0]

### Added — 2026-02-07 15:30 CST
**AI-Powered Background Removal Feature**

- Added `@imgly/background-removal@^1.5.8` and `onnxruntime-web@^1.21.0` for browser-based ML
- Created `src/renderer/services/backgroundRemoval.ts` — singleton service managing model state
  and wrapping the `@imgly/background-removal` library
- Created `src/renderer/hooks/useBackgroundRemoval.ts` — React hook exposing `modelState`,
  `progress`, `preloadModel()`, `removeBackground()`, `clearError()`
- Created `src/renderer/components/BackgroundRemovalOption.tsx` and its CSS
- Added `saveBlobFile()` to preload API; added `save-blob-file` IPC handler in
  `src/main/ipc/handlers.ts` for saving renderer-processed blobs to disk
- Extended `ConversionOptions` interface with `removeBackground?: boolean`
- Configured Vite COOP/COEP headers for SharedArrayBuffer (required by ONNX Runtime)
- Models download ~80MB on first use, then are cached by the browser for offline use
- GPU acceleration via WebGL/WebGPU when available

### Changed — 2026-02-07 02:44 CST
**Full Repository Compliance Audit**

- Flattened `ImageConverter_v0.0.1/` version folder to project root
- Moved legacy version to `legacy/ImageConverter_v0.0.1/`
- Renamed `build-resources/` to `resources/`
- Fixed `package.json`: author, repository URL, homepage, bugs URL, appId
- Fixed `LICENSE` copyright holder to "J. Michaels"
- Added win/linux build targets to electron-builder config
- Added `start`, `dev`, `vite:dev` npm scripts with correct `--no-sandbox` flags
- Created `run-source-linux.sh` (with sysctl sandbox fix), `run-source-mac.sh`,
  `run-source-windows.bat` at project root
- Created `AGENTS.md`, updated `CLAUDE.md`
- Created `docs/DOCUMENTATION_INDEX.md`, `docs/QUICK_START.md`, `docs/WORKFLOW.md`
- Renamed `docs/BUILD_COMPILE_DIST.md` to `docs/BUILD_COMPILE.md`
- Updated `.gitignore` with full patterns; created `.nvmrc` (Node.js 18)

---

## [0.1.0] — 2024-12-25

### Added
**Initial Repository Standardization**

- Project structure established: `src/main/`, `src/renderer/`, `src/shared/`
- Electron + React + TypeScript + Vite skeleton
- `src/main/index.ts` — frameless window, app lifecycle
- `src/main/preload.ts` — contextBridge IPC bridge
- `src/main/ipc/handlers.ts` — file select, convert-file, save-file, get-supported-formats
- `src/renderer/App.tsx` — drag-and-drop UI, file queue, format selector, convert button
- `src/shared/types/index.ts` — `FileQueueItem`, `ConversionOptions`, `ConversionResult`,
  `ProgressUpdate`, `FILE_CATEGORIES` map, `getFileCategory()`, `getFileExtension()`
- `src/shared/constants/formats.ts` — `SUPPORTED_FORMATS`, `FORMAT_NAMES`, `MIME_TYPES`
- Full GitHub Actions CI workflow (lint, typecheck, test, build)
- GitHub Actions release workflow
- `.github/ISSUE_TEMPLATE/bug_report.md` and `feature_request.md`
- `.github/PULL_REQUEST_TEMPLATE/default.md`
- Complete documentation suite: `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `LICENSE`,
  `CLAUDE.md`, `AGENTS.md`, all `docs/` files
- Configuration: `tsconfig.json`, `tsconfig.main.json`, `tsconfig.node.json`,
  `vite.config.ts`, `.eslintrc.json`, `.prettierrc.json`, `.editorconfig`,
  `.gitignore`, `.gitattributes`, `.nvmrc`
- MIT License, Copyright (c) 2025 Jason Paul Michaels
