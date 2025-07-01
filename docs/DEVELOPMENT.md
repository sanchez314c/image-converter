# Development Guide

## Setting Up Development Environment

### Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm 9+** (comes with Node.js)
- **Git** - [Download](https://git-scm.com/)

### Clone and Install

```bash
# Clone repository
git clone https://github.com/yourusername/universal-file-converter.git
cd universal-file-converter/image-converter_v0.0.1

# Install dependencies
npm install
```

## Development Workflow

### Start Development Server

```bash
npm run electron:dev
```

This starts:
1. Vite dev server for React frontend (http://localhost:5173)
2. Electron main process with hot reload

### Project Structure

```
src/
├── main/               # Electron main process
│   ├── index.ts       # Main entry point
│   ├── ipc/           # IPC handlers
│   ├── services/      # Conversion services
│   └── utils/         # Utilities
├── renderer/          # React frontend
│   ├── App.tsx        # Root component
│   ├── components/    # React components
│   ├── hooks/         # Custom hooks
│   └── main.tsx       # Renderer entry
└── shared/            # Shared code
    ├── types/         # TypeScript types
    └── constants/     # Constants
```

### Coding Standards

#### TypeScript

```typescript
// Use interfaces for object shapes
interface FileConversion {
  id: string;
  inputPath: string;
  outputFormat: string;
}

// Use type aliases for unions
type ConversionStatus = 'pending' | 'converting' | 'done' | 'error';

// Use async/await over promises
async function convertFile(file: FileConversion): Promise<string> {
  // ... conversion logic
}
```

#### React

```tsx
// Use functional components with hooks
function ConverterApp() {
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    // Side effects
  }, [files]);

  return <div>{/* JSX */}</div>;
}

// Use TypeScript with props
interface Props {
  onConvert: (file: File) => void;
}
function ConvertButton({ onConvert }: Props) {
  return <button onClick={() => onConvert(file)}>Convert</button>;
}
```

### Testing

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Coverage report
npm run test:coverage
```

### Linting and Formatting

```bash
# Check code style
npm run lint

# Auto-fix issues
npm run lint:fix

# Format code
npm run format

# Type checking
npm run typecheck
```

## Building for Production

### Build All Platforms

```bash
npm run build
```

### Build Specific Platform

```bash
# macOS (Intel + Apple Silicon)
npm run electron:build:mac

# Windows
npm run electron:build:win

# Linux
npm run electron:build:linux
```

Build outputs are in `dist/` directory.

## Debugging

### Main Process (Electron)

Use VS Code with the following launch configuration (`.vscode/launch.json`):

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Electron: Main",
      "type": "node",
      "request": "launch",
      "cwd": "${workspaceFolder}",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "electron:dev"],
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

### Renderer Process (React)

1. Open Chrome DevTools in the app window (Cmd+Option+I)
2. Use React DevTools extension for component inspection

## Adding New Conversion Formats

1. Update `src/main/services/converter.ts`:
   ```typescript
   export async function convertToNewFormat(inputPath: string, outputPath: string): Promise<void> {
     // Implementation
   }
   ```

2. Update IPC handler in `src/main/ipc/handlers.ts`:
   ```typescript
   ipcMain.handle('convert-file', async (_, { inputPath, outputFormat }) => {
     if (outputFormat === 'newformat') {
       return await convertToNewFormat(inputPath, outputPath);
     }
   });
   ```

3. Update supported formats in `src/shared/constants/formats.ts`:
   ```typescript
   export const SUPPORTED_FORMATS = {
     // ...
     newformat: ['New Format Description'],
   };
   ```

## Performance Optimization

### Main Process

- Use worker threads for heavy conversions
- Cache conversion results
- Implement proper cleanup

### Renderer Process

- Memoize expensive computations
- Virtualize long lists
- Debounce user inputs

## Release Process

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Commit changes
4. Create git tag
5. Build for all platforms
6. Create GitHub release with assets
7. Notarize macOS builds

## Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
