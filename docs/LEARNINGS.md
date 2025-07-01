# Development Learnings

Hard-won gotchas and discoveries from building this app.

---

## Electron IPC

**Two IPC patterns coexist — don't mix them up.**
Window controls (minimize/maximize/close) use `ipcMain.on` (fire-and-forget). Everything else (file selection, conversion, save) uses `ipcMain.handle` with `ipcRenderer.invoke` for async request/response. Using `ipcRenderer.invoke` against an `ipcMain.on` handler silently hangs.

**Blob transfer across the bridge is a two-step conversion.**
`contextBridge` can't pass `Blob` or `ArrayBuffer` objects directly. The preload converts the Blob to a `Uint8Array`, then `Array.from()` to a plain JS array before `invoke`. On the main side, `Buffer.from(blobBuffer)` reconstructs it. Skipping either conversion produces corrupted files or serialization errors.

**IPC listener cleanup must be explicit.**
`ipcRenderer.on` for progress/complete/error events accumulates listeners if not removed. The preload exposes each `on*` method as a factory that returns an unsubscribe function — callers must call it on component unmount or listeners stack up across hot reloads in dev.

**Getting the `BrowserWindow` from inside a handler.**
`ipcMain.handle` receives an `event` object. Use `BrowserWindow.fromWebContents(event.sender)` to get the window reference needed to push progress events back with `win.webContents.send(...)`. Caching the window reference at creation time works too but breaks multi-window apps.

---

## Frameless Window

**`sandbox: false` is required on Linux for backdrop-filter.**
`experimentalFeatures: true` enables CSS `backdrop-filter` in the renderer. On Linux, the Electron sandbox blocks the GPU process needed for it — set `sandbox: false` to allow it. This is already noted in `index.ts`.

**Transparent windows need `backgroundColor: '#00000000'`.**
Setting `transparent: true` alone isn't enough on all platforms. The explicit ARGB transparent color prevents a white flash on window creation.

**`show: false` + `ready-to-show` prevents visual jank.**
Creating the window hidden and showing it only after `ready-to-show` fires avoids the grey rectangle that appears while the renderer is still loading.

---

## Background Removal (ONNX / @imgly)

**Model loading is triggered by an actual inference call, not a separate init.**
`@imgly/background-removal` doesn't expose a standalone "download models" API. The workaround in `backgroundRemoval.ts` is to run inference on a 1x1 transparent canvas — this forces the library to download and cache the ~80MB WASM + model files without visibly processing anything.

**Models are cached by the browser, not the app.**
Electron's Chromium uses a browser cache for CDN-fetched resources. On first launch the user waits for the download; after that it's instant. Clearing browser data wipes the cache. There's no way to bundle the models into the app without a custom webpack/Vite config to copy them into `public/`.

**Background removal is 100% renderer-side.**
The ONNX runtime runs in the Chromium process via WASM. The main process is not involved until the output Blob needs to be saved. This means progress tracking for model loading goes through React state, not IPC.

**Output format is locked to PNG.**
Background removal produces a transparent image. JPG/WEBP don't support alpha. When the checkbox is enabled, the format selector is disabled and forced to `png`. This lock is enforced in both the `onChange` handler and the `select` element's `value` prop.

**The singleton pattern for the service is load-order sensitive.**
`getBackgroundRemovalService()` returns a singleton. If the hook passes a `progress` callback at construction time, a second call without a callback returns the already-constructed instance — the original callback is preserved. Don't rely on updating config after first construction.

---

## File Handling

**Drag-and-drop gives `file.path` in Electron, not in the browser.**
`DataTransfer.files` items in a browser don't expose a filesystem path. In Electron's renderer, the `File` object has a non-standard `.path` property with the real OS path. This is Electron-only behavior — don't expect it in web builds.

**Output path collisions.**
The convert handler appends `_converted` to the base name and writes to the same directory as the input. If you run the same file twice you get `file_converted.png` overwritten silently. No uniqueness check exists yet.

**`convert-file` IPC handler is a demo stub.**
The current implementation reads the input buffer and writes it back out unchanged after a 500ms delay. A real implementation needs `sharp` (images), `ffmpeg` (audio/video), or `pandoc` (documents) wired in. The IPC plumbing is correct; only the conversion logic is missing.

---

## TypeScript / Build

**Two tsconfig files for two processes.**
`tsconfig.json` covers the renderer (targets ES2020, DOM libs). `tsconfig.main.json` covers the main process (targets Node, no DOM). Vite uses the renderer config; `tsc` for the main process uses `tsconfig.main.json`. Mixing them causes missing `document`/`window` errors in main or missing `fs`/`path` in renderer.

**`src/shared/` is imported by both processes — no DOM or Node APIs allowed there.**
Types and pure functions only. Any Node or browser API in `shared/` will break one side at build time.

---

## Dev Workflow

**Hot reload only works for the renderer.**
Vite HMR updates React components without restarting Electron. Changes to `src/main/` (index.ts, preload.ts, handlers.ts) require a full `npm run dev` restart since the main process is compiled separately by `tsc`.

**DevTools aren't auto-opened in dev mode.**
`mainWindow.webContents.openDevTools()` was intentionally removed to keep the window clean. Use `Ctrl+Shift+I` (Linux/Windows) or `Cmd+Option+I` (macOS) to open them manually.
