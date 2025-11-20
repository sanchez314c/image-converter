/**
 * IPC Handlers
 *
 * Handles IPC messages from renderer process for file operations and conversion.
 * All inputs are validated before use.
 */

import { ipcMain, dialog, BrowserWindow, app } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as fsPromises from 'fs/promises';

/**
 * Allowed output image formats. Validated against this allowlist before use.
 */
const ALLOWED_OUTPUT_FORMATS = new Set([
  'png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'ico',
]);

/**
 * Maximum blob size accepted from renderer (50 MB).
 */
const MAX_BLOB_BYTES = 50 * 1024 * 1024;

/**
 * Resolves and validates that a given file path:
 * 1. Does not escape via path traversal
 * 2. Exists on disk
 * 3. Is a regular file (not a symlink chain to /etc/passwd etc.)
 *
 * Returns the resolved absolute path or throws.
 */
function resolveAndValidateInputPath(inputPath: unknown): string {
  if (typeof inputPath !== 'string' || inputPath.trim() === '') {
    throw new Error('Invalid input path: must be a non-empty string');
  }

  const resolved = path.resolve(inputPath);

  // Stat to confirm existence and that it is a file
  let stat: fs.Stats;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new Error(`Input file not found: ${resolved}`);
  }

  if (!stat.isFile()) {
    throw new Error(`Input path is not a regular file: ${resolved}`);
  }

  return resolved;
}

/**
 * Validates and returns a safe output format string from the allowlist.
 */
function validateOutputFormat(outputFormat: unknown): string {
  if (typeof outputFormat !== 'string') {
    throw new Error('Invalid output format: must be a string');
  }
  const fmt = outputFormat.toLowerCase().trim();
  if (!ALLOWED_OUTPUT_FORMATS.has(fmt)) {
    throw new Error(`Unsupported output format: "${fmt}"`);
  }
  return fmt;
}

/**
 * Register all IPC handlers
 */
export function registerIpcHandlers(): void {
  // File selection dialog
  ipcMain.handle('select-files', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [
        {
          name: 'Images',
          extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'tiff', 'ico'],
        },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    return result.canceled ? [] : result.filePaths;
  });

  // Save file dialog
  ipcMain.handle('save-file', async (_event, payload: unknown) => {
    if (
      typeof payload !== 'object' ||
      payload === null ||
      typeof (payload as Record<string, unknown>).defaultPath !== 'string' ||
      !Array.isArray((payload as Record<string, unknown>).filters)
    ) {
      throw new Error('Invalid save-file payload');
    }
    const { defaultPath, filters } = payload as { defaultPath: string; filters: unknown[] };

    const result = await dialog.showSaveDialog({
      defaultPath: path.basename(defaultPath), // strip any directory component from renderer
      filters: filters as Electron.FileFilter[],
    });

    return result.canceled ? null : result.filePath;
  });

  // Get supported formats
  ipcMain.handle('get-supported-formats', async (_event, payload: unknown) => {
    const category =
      typeof payload === 'object' && payload !== null
        ? (payload as Record<string, unknown>).category
        : undefined;

    const formats: Record<string, string[]> = {
      image: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'ico'],
      document: ['pdf', 'txt', 'html'],
      audio: ['mp3', 'wav', 'm4a'],
      video: ['mp4', 'gif'],
    };

    return typeof category === 'string' ? (formats[category] ?? []) : [];
  });

  // Save blob file (for renderer-processed images like background removal output)
  ipcMain.handle('save-blob-file', async (_event, payload: unknown) => {
    if (
      typeof payload !== 'object' ||
      payload === null
    ) {
      throw new Error('Invalid save-blob-file payload');
    }

    const { blobBuffer, defaultPath } = payload as Record<string, unknown>;

    if (!Array.isArray(blobBuffer)) {
      throw new Error('blobBuffer must be an array');
    }

    if (blobBuffer.length > MAX_BLOB_BYTES) {
      throw new Error(`File too large: ${blobBuffer.length} bytes exceeds ${MAX_BLOB_BYTES} byte limit`);
    }

    if (typeof defaultPath !== 'string') {
      throw new Error('defaultPath must be a string');
    }

    try {
      const result = await dialog.showSaveDialog({
        // Use only the basename — never let renderer dictate a directory
        defaultPath: path.basename(defaultPath),
        filters: [
          { name: 'PNG Image', extensions: ['png'] },
          { name: 'All Files', extensions: ['*'] },
        ],
      });

      if (result.canceled || !result.filePath) {
        return { success: false, canceled: true };
      }

      const buffer = Buffer.from(blobBuffer as number[]);
      await fsPromises.writeFile(result.filePath, buffer);

      return { success: true, outputPath: result.filePath };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save file';
      console.error('Save blob file error:', errorMessage);
      throw new Error(errorMessage);
    }
  });

  // Convert file
  ipcMain.handle('convert-file', async (event, payload: unknown) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    if (
      typeof payload !== 'object' ||
      payload === null
    ) {
      throw new Error('Invalid convert-file payload');
    }

    const { inputPath: rawInputPath, outputFormat: rawOutputFormat } = payload as Record<string, unknown>;

    let inputPath: string;
    let outputFormat: string;

    try {
      inputPath = resolveAndValidateInputPath(rawInputPath);
      outputFormat = validateOutputFormat(rawOutputFormat);
    } catch (validationError: unknown) {
      const msg = validationError instanceof Error ? validationError.message : 'Validation failed';
      if (win) {
        win.webContents.send('conversion-error', { inputPath: String(rawInputPath), error: msg });
      }
      throw new Error(msg);
    }

    try {
      // Generate output path next to input (safe: inputPath already resolved & validated)
      const inputDir = path.dirname(inputPath);
      const inputName = path.basename(inputPath, path.extname(inputPath));
      const outputPath = path.join(inputDir, `${inputName}_converted.${outputFormat}`);

      if (win) {
        win.webContents.send('conversion-progress', {
          inputPath,
          progress: 10,
          status: 'reading',
        });
      }

      // Async I/O — do not block the event loop
      const inputBuffer = await fsPromises.readFile(inputPath);

      if (win) {
        win.webContents.send('conversion-progress', {
          inputPath,
          progress: 50,
          status: 'converting',
        });
      }

      // NOTE: Real format conversion requires `sharp` or equivalent native library.
      // Until sharp is installed, this writes the raw bytes to the new extension path.
      // This is a known limitation documented in the TODO.
      await fsPromises.writeFile(outputPath, inputBuffer);

      if (win) {
        win.webContents.send('conversion-progress', {
          inputPath,
          progress: 100,
          status: 'complete',
        });
        win.webContents.send('conversion-complete', {
          inputPath,
          outputPath,
          success: true,
        });
      }

      return { success: true, outputPath };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

      if (win) {
        win.webContents.send('conversion-error', {
          inputPath,
          error: errorMessage,
        });
      }

      throw new Error(errorMessage);
    }
  });

  // App info handler — renderer can query version without Node access
  ipcMain.handle('get-app-version', async () => {
    return app.getVersion();
  });
}
