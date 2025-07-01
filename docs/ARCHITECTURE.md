# Architecture

## Overview

Universal File Converter is built as a desktop application using Electron with a React frontend. All file conversions happen locally on the user's machine for maximum privacy.

## System Design

### Components

```
┌─────────────────────────────────────────────────────────────┐
│                     Electron Application                      │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────┐         ┌───────────────────────┐  │
│  │   Main Process      │         │   Renderer Process    │  │
│  │   (Node.js Context)  │◄────────┤   (React Frontend)    │  │
│  │                      │  IPC    │                       │  │
│  │  - File System       │         │  - UI Components      │  │
│  │  - Conversion Logic  │         │  - State Management   │  │
│  │  - Native Dialogs    │         │  - User Interaction   │  │
│  └─────────────────────┘         └───────────────────────┘  │
│              ▲                                                 │
│              │                                                 │
│  ┌───────────┴────────────┐                                  │
│  │   Preload Script       │                                  │
│  │   (Secure Bridge)      │                                  │
│  └────────────────────────┘                                  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User selects file → Add to queue → Select output format
       ↓
User clicks "Convert" → IPC request to Main Process
       ↓
Main Process executes conversion using native libraries
       ↓
Progress updates via IPC → Renderer updates UI
       ↓
Conversion complete → User saves file via native dialog
```

## Technology Stack

### Core Technologies
- **Electron**: Desktop application framework
- **React**: UI framework
- **TypeScript**: Type-safe JavaScript
- **Vite**: Build tool and dev server

### Conversion Libraries (Planned)
- **Sharp**: Image processing (PNG, JPG, WEBP, etc.)
- **ffmpeg**: Audio/video conversion
- **pandoc**: Document conversion
- **png2icons**: Icon generation (ICO, ICNS)

## Architecture Patterns

### IPC Communication

The application uses Electron's Inter-Process Communication (IPC) for secure communication between the renderer and main processes:

```typescript
// Renderer (React)
import { ipcRenderer } from 'electron';

const result = await ipcRenderer.invoke('convert-file', {
  inputPath: '/path/to/file.png',
  outputFormat: 'jpg'
});

// Main Process (Electron)
ipcMain.handle('convert-file', async (event, { inputPath, outputFormat }) => {
  // Conversion logic here
  return { success: true, outputPath: '/path/to/output.jpg' };
});
```

### Module Organization

```
src/
├── main/           # Electron main process
│   ├── ipc/        # IPC handlers
│   ├── services/   # Conversion services
│   └── utils/      # Main process utilities
├── renderer/       # React frontend
│   ├── components/ # React components
│   ├── hooks/      # Custom React hooks
│   ├── services/   # API client
│   ├── store/      # State management
│   └── utils/      # Frontend utilities
└── shared/         # Shared code
    ├── types/      # TypeScript types
    ├── constants/  # Constants
    └── utils/      # Shared utilities
```

## External Dependencies

### Native Dependencies
- **macOS APIs**: File system access, native dialogs
- **Conversion Tools**: Bundled binaries for ffmpeg, pandoc, etc.

### NPM Packages
- **electron**: Desktop framework
- **react**: UI framework
- **vite**: Build tool

## Security Considerations

1. **Preload Script**: All IPC communication goes through a secure preload script
2. **Context Isolation**: Enabled to prevent renderer access to Node.js APIs
3. **Local Only**: No network requests for file processing
4. **User-Initiated**: All file operations require explicit user action

## Performance Considerations

1. **Async Operations**: All file operations are non-blocking
2. **Worker Threads**: Heavy conversions run in separate processes
3. **Progress Updates**: Real-time progress feedback via IPC
4. **Queue Management**: Efficient handling of multiple files

## Scalability

### Current Limitations
- Single-user desktop application
- Concurrent conversions limited by system resources
- File size limited by available memory

### Future Scalability Options
- Queue prioritization
- Batch processing optimization
- Parallel conversion workers

## Deployment Architecture

### Build Process
1. TypeScript compilation
2. Vite bundling for renderer
3. Electron Builder packaging
4. Code signing (macOS)
5. Notarization (macOS)

### Distribution
- **Format**: .dmg for macOS
- **Architecture**: Universal (Intel + Apple Silicon)
- **Requirements**: macOS 11+ (Big Sur)
