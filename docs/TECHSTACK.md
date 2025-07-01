# Technology Stack

## Core Technologies
- **Language**: JavaScript/TypeScript
- **Framework**: Electron + React
- **Runtime**: Node.js 18+
- **Package Manager**: npm

## Key Dependencies (Planned)
- **Electron**: Desktop app framework
- **React**: Frontend UI framework
- **Vite**: Build tool and development server
- **png2icons**: Image to icon conversion
- **sharp/imagemagick**: Image processing
- **ffmpeg**: Audio/video processing
- **pandoc**: Document conversion

## Development Tools
- **Linter**: ESLint
- **Formatter**: Prettier
- **Testing**: Jest/Vitest
- **Build Tool**: Electron Builder
- **Bundler**: Vite

## Project Type
**Desktop Application** - Universal File Converter for macOS

## Architecture
- **Main Process**: Electron main process for file system access
- **Renderer Process**: React frontend for user interface
- **Preload Script**: Secure bridge between main and renderer

## Target Platform
- **Primary**: macOS 11 (Big Sur) and newer
- **Architecture**: Intel x64 + Apple Silicon ARM64
- **Packaging**: Signed and notarized .dmg installer

## File Conversion Capabilities
- **Images**: PNG, JPG, WEBP, ICO, ICNS, SVG, etc.
- **Documents**: PDF, DOCX, TXT, HTML, MD
- **Audio/Video**: MP4, MOV, MP3, WAV, etc.