/**
 * Electron Main Process Entry Point
 *
 * This is the main entry point for the Electron application.
 * It creates the main window and handles application lifecycle.
 */

import { app, BrowserWindow, ipcMain, shell } from 'electron';
import * as path from 'path';

// Chromium flags — must be set BEFORE app.whenReady()
// NOTE: --no-sandbox is passed as a CLI arg in run-source-linux.sh only when needed.
// Do NOT hardcode it here — it disables OS-level sandbox for packaged builds globally.
if (process.platform === 'linux') {
  app.commandLine.appendSwitch('enable-transparent-visuals');
  app.commandLine.appendSwitch('disable-gpu-compositing');
}

const isDev = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow | null = null;

/**
 * Create the main application window
 */
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 1024,
    minHeight: 720,
    // FRAMELESS CONFIGURATION
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: true,
    roundedCorners: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false, // Don't show until ready
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL(`http://localhost:${process.env.VITE_PORT || 5173}`);
    // DevTools available manually via Ctrl+Shift+I (Linux/Windows) or Cmd+Option+I (macOS)
  } else {
    mainWindow.loadFile(
      path.join(__dirname, '../renderer/index.html')
    );
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * App lifecycle: Ready
 */
app.whenReady().then(() => {
  createWindow();

  // macOS: create new window when clicking dock icon
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

/**
 * App lifecycle: Window all closed
 */
app.on('window-all-closed', () => {
  // On macOS, keep app running even when all windows closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/**
 * App lifecycle: Before quit
 */
app.on('before-quit', () => {
  // Cleanup before quitting
});

// Register IPC handlers
import { registerIpcHandlers } from './ipc/handlers';
registerIpcHandlers();

// Window control IPC handlers (for frameless window)
ipcMain.handle('window-minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  win?.minimize();
});

ipcMain.handle('window-maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win?.isMaximized()) {
    win.unmaximize();
  } else {
    win?.maximize();
  }
});

ipcMain.handle('window-close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  win?.close();
});

// Open external URL with protocol validation
ipcMain.handle('open-external', async (_event, url: unknown) => {
  if (typeof url !== 'string') return;
  try {
    const parsed = new URL(url);
    if (['http:', 'https:', 'mailto:'].includes(parsed.protocol)) {
      await shell.openExternal(url);
    }
  } catch {
    // invalid URL — silently ignore
  }
});
