/**
 * Supported format constants
 */

import { SupportedFormats } from '../types';

/**
 * All supported input/output formats
 */
export const SUPPORTED_FORMATS: Record<string, SupportedFormats> = {
  image: {
    input: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'tiff', 'bmp', 'svg', 'heic'],
    output: ['png', 'jpg', 'webp', 'ico', 'icns', 'pdf'],
  },
  document: {
    input: ['pdf', 'docx', 'pages', 'txt', 'rtf', 'md'],
    output: ['pdf', 'docx', 'txt', 'html'],
  },
  audio: {
    input: ['mp3', 'wav', 'm4a', 'flac', 'aac'],
    output: ['mp3', 'wav', 'm4a', 'aac'],
  },
  video: {
    input: ['mp4', 'mov', 'avi', 'mkv'],
    output: ['mp4', 'mov', 'gif'],
  },
};

/**
 * Format display names
 */
export const FORMAT_NAMES: Record<string, string> = {
  png: 'PNG Image',
  jpg: 'JPEG Image',
  jpeg: 'JPEG Image',
  gif: 'GIF Image',
  webp: 'WebP Image',
  tiff: 'TIFF Image',
  bmp: 'Bitmap Image',
  svg: 'SVG Vector',
  heic: 'HEIC Image',
  ico: 'ICO Icon',
  icns: 'ICNS Icon',
  pdf: 'PDF Document',
  docx: 'Word Document',
  pages: 'Pages Document',
  txt: 'Text File',
  rtf: 'Rich Text',
  md: 'Markdown',
  html: 'HTML Document',
  mp3: 'MP3 Audio',
  wav: 'WAV Audio',
  m4a: 'M4A Audio',
  flac: 'FLAC Audio',
  aac: 'AAC Audio',
  mp4: 'MP4 Video',
  mov: 'MOV Video',
  avi: 'AVI Video',
  mkv: 'MKV Video',
};

/**
 * MIME types
 */
export const MIME_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  tiff: 'image/tiff',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  html: 'text/html',
  md: 'text/markdown',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
};
