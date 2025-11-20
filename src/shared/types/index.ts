/**
 * Shared TypeScript Types
 *
 * These types are used across main, renderer, and shared code.
 */

/**
 * Conversion status for a file.
 * NOTE: 'completed' (not 'done') aligns with the renderer's FileItem status.
 */
export type ConversionStatus = 'pending' | 'converting' | 'completed' | 'error';

/**
 * File category
 */
export type FileCategory = 'image' | 'document' | 'audio' | 'video' | 'unknown';

/**
 * File queue item
 */
export interface FileQueueItem {
  id: string;
  name: string;
  path: string;
  size: number;
  inputFormat: string;
  outputFormat: string;
  status: ConversionStatus;
  progress: number;
  outputPath?: string;
  error?: string;
}

/**
 * Conversion options
 */
export interface ConversionOptions {
  quality?: number;      // 1-100 for images
  bitrate?: string;      // For audio/video (e.g., '320k', '128k')
  width?: number;        // Image resize
  height?: number;       // Image resize
  fps?: number;          // Video frame rate
  codec?: string;        // Video codec
  removeBackground?: boolean; // AI-powered background removal (renderer-side)
}

/**
 * File filter for save dialog
 */
export interface FileFilter {
  name: string;
  extensions: string[];
}

/**
 * Conversion result
 */
export interface ConversionResult {
  success: boolean;
  outputPath?: string;
  error?: string;
}

/**
 * Progress update data
 */
export interface ProgressUpdate {
  conversionId: string;
  progress: number;      // 0-100
  status: ConversionStatus;
}

/**
 * Supported formats for a category
 */
export interface SupportedFormats {
  input: string[];
  output: string[];
}

/**
 * Format mapping
 */
export const FILE_CATEGORIES: Record<string, FileCategory> = {
  // Images
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  tiff: 'image',
  bmp: 'image',
  svg: 'image',
  heic: 'image',
  ico: 'image',
  icns: 'image',

  // Documents
  pdf: 'document',
  docx: 'document',
  doc: 'document',
  pages: 'document',
  txt: 'document',
  rtf: 'document',
  md: 'document',
  html: 'document',

  // Audio
  mp3: 'audio',
  wav: 'audio',
  m4a: 'audio',
  flac: 'audio',
  aac: 'audio',
  ogg: 'audio',

  // Video
  mp4: 'video',
  mov: 'video',
  avi: 'video',
  mkv: 'video',
  webm: 'video',
};

/**
 * Get file category from extension
 */
export function getFileCategory(extension: string): FileCategory {
  return FILE_CATEGORIES[extension.toLowerCase()] || 'unknown';
}

/**
 * Get file extension from path (without leading dot, lower-cased).
 * Returns empty string if no extension exists.
 */
export function getFileExtension(filePath: string): string {
  // Use the basename only to ignore directory separators
  const base = filePath.split('/').pop()?.split('\\').pop() ?? '';
  const dotIndex = base.lastIndexOf('.');
  if (dotIndex <= 0) return ''; // no dot, or dot is first char (hidden file)
  return base.slice(dotIndex + 1).toLowerCase();
}
