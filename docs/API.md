# API Documentation

## Overview

This document describes the IPC (Inter-Process Communication) API used between the Electron main process and the React renderer process.

## IPC Channels

### File Operations

#### `select-files`

Open the native file picker dialog to select files for conversion.

**Parameters**: None

**Returns**: `string[]` - Array of selected file paths

```typescript
const files = await ipcRenderer.invoke('select-files');
// ['/path/to/file1.png', '/path/to/file2.jpg']
```

---

#### `convert-file`

Convert a single file from one format to another.

**Parameters**:
```typescript
{
  inputPath: string;      // Path to input file
  outputFormat: string;   // Desired output format
  options?: ConversionOptions;
}
```

**Returns**:
```typescript
{
  success: boolean;
  outputPath?: string;
  error?: string;
}
```

**Example**:
```typescript
const result = await ipcRenderer.invoke('convert-file', {
  inputPath: '/path/to/image.png',
  outputFormat: 'jpg'
});
// { success: true, outputPath: '/path/to/image.jpg' }
```

---

#### `get-conversion-progress`

Get the progress of an ongoing conversion.

**Parameters**:
```typescript
{
  conversionId: string;
}
```

**Returns**:
```typescript
{
  progress: number;        // 0-100
  status: 'pending' | 'converting' | 'done' | 'error';
  error?: string;
}
```

---

#### `save-file`

Open the native save dialog to save a converted file.

**Parameters**:
```typescript
{
  defaultPath: string;
  filters: FileFilter[];
}
```

**Returns**:
```typescript
{
  success: boolean;
  savedPath?: string;
  canceled?: boolean;
}
```

**Example**:
```typescript
const result = await ipcRenderer.invoke('save-file', {
  defaultPath: '/path/to/image.jpg',
  filters: [
    { name: 'JPEG Images', extensions: ['jpg', 'jpeg'] }
  ]
});
```

---

### Format Support

#### `get-supported-formats`

Get all supported input/output formats for a file type.

**Parameters**:
```typescript
{
  category: 'image' | 'document' | 'audio' | 'video';
}
```

**Returns**:
```typescript
{
  input: string[];
  output: string[];
}
```

**Example**:
```typescript
const formats = await ipcRenderer.invoke('get-supported-formats', {
  category: 'image'
});
// { input: ['png', 'jpg', 'webp'], output: ['png', 'jpg', 'webp', 'ico'] }
```

---

## Events

### Progress Updates

The main process emits progress updates during conversion.

**Event**: `conversion-progress`

**Payload**:
```typescript
{
  conversionId: string;
  progress: number;        // 0-100
  status: string;
}
```

**Example**:
```typescript
ipcRenderer.on('conversion-progress', (event, data) => {
  console.log(`Progress: ${data.progress}%`);
});
```

---

### Conversion Complete

Emitted when a conversion finishes successfully.

**Event**: `conversion-complete`

**Payload**:
```typescript
{
  conversionId: string;
  outputPath: string;
}
```

---

### Conversion Error

Emitted when a conversion fails.

**Event**: `conversion-error`

**Payload**:
```typescript
{
  conversionId: string;
  error: string;
}
```

---

## Type Definitions

```typescript
// Conversion options
interface ConversionOptions {
  quality?: number;        // 1-100 for images
  bitrate?: string;        // For audio/video
  width?: number;          // Image resize
  height?: number;         // Image resize
}

// File filter for save dialog
interface FileFilter {
  name: string;
  extensions: string[];
}

// Conversion status
type ConversionStatus = 'pending' | 'converting' | 'done' | 'error';

// File queue item
interface FileQueueItem {
  id: string;
  name: string;
  path: string;
  inputFormat: string;
  outputFormat: string;
  status: ConversionStatus;
  progress?: number;
  outputPath?: string;
  error?: string;
}
```

## Error Codes

| Code | Description |
|------|-------------|
| `INVALID_INPUT` | Input file not found or invalid |
| `UNSUPPORTED_FORMAT` | Format not supported |
| `CONVERSION_FAILED` | Conversion process failed |
| `WRITE_FAILED` | Failed to write output file |
| `OUT_OF_SPACE` | Insufficient disk space |

## Security Notes

1. **Context Isolation**: All IPC calls are proxied through the preload script
2. **Validation**: File paths are validated before processing
3. **Sandbox**: File system access is limited to user-selected files
4. **No Network**: All operations are local, no external API calls
