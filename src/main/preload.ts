/**
 * Electron Preload Script
 *
 * This script acts as a secure bridge between the main process and renderer.
 * It exposes a limited API to the renderer via contextBridge.
 */

import { contextBridge, ipcRenderer } from 'electron';

/**
 * Exposed API for renderer process
 */
const electronAPI = {
  // Window controls (frameless window)
  minimizeWindow: () => ipcRenderer.invoke('window-minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window-maximize'),
  closeWindow: () => ipcRenderer.invoke('window-close'),
  windowMinimize: () => ipcRenderer.invoke('window-minimize'),
  windowMaximize: () => ipcRenderer.invoke('window-maximize'),
  windowClose: () => ipcRenderer.invoke('window-close'),
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),

  // File operations
  selectFiles: () => ipcRenderer.invoke('select-files'),
  convertFile: (inputPath: string, outputFormat: string, options?: Record<string, unknown>) =>
    ipcRenderer.invoke('convert-file', { inputPath, outputFormat, options }),
  saveFile: (defaultPath: string, filters: Array<{ name: string; extensions: string[] }>) =>
    ipcRenderer.invoke('save-file', { defaultPath, filters }),
  saveBlobFile: async (blob: Blob, defaultPath: string) => {
    const arrayBuffer = await blob.arrayBuffer();
    return ipcRenderer.invoke('save-blob-file', {
      blobBuffer: Array.from(new Uint8Array(arrayBuffer)),
      defaultPath,
    });
  },

  // Format support
  getSupportedFormats: (category: string) =>
    ipcRenderer.invoke('get-supported-formats', { category }),

  // Progress tracking
  onProgress: (callback: (data: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: unknown) => callback(data);
    ipcRenderer.on('conversion-progress', listener);
    return () => ipcRenderer.removeListener('conversion-progress', listener);
  },

  onComplete: (callback: (data: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: unknown) => callback(data);
    ipcRenderer.on('conversion-complete', listener);
    return () => ipcRenderer.removeListener('conversion-complete', listener);
  },

  onError: (callback: (data: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: unknown) => callback(data);
    ipcRenderer.on('conversion-error', listener);
    return () => ipcRenderer.removeListener('conversion-error', listener);
  },

  // App info
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
};

/**
 * Expose the API to renderer via contextBridge
 */
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

/**
 * TypeScript declarations for the exposed API
 */
declare global {
  interface Window {
    electronAPI: typeof electronAPI;
  }
}

