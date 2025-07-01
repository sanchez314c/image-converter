# Build, Compile & Distribution Guide

This guide covers building the Universal File Converter for distribution.

## Build Overview

The build process involves:
1. TypeScript compilation
2. React frontend bundling with Vite
3. Electron packaging with electron-builder
4. Code signing (macOS)
5. Notarization (macOS)

## Prerequisites

### For Development Builds
- Node.js 18+
- npm 9+

### For Production Builds
- **macOS**: Xcode Command Line Tools
- **Windows**: Visual Studio Build Tools
- **Linux**: build-essential, libnss3

### For Code Signing (macOS)
- Apple Developer Account ($99/year)
- Certificate Signing Certificate
- Application Specific Password

## Local Development Build

```bash
# Install dependencies
npm install

# Run development build
npm run dev
```

This runs the app in development mode with hot reload.

## Production Build

### Quick Build

```bash
# Build for current platform
npm run build
```

### Platform-Specific Builds

#### macOS

```bash
# Build universal binary (Intel + Apple Silicon)
npm run electron:build:mac

# Build Intel only
npm run electron:build:mac -- --x64

# Build Apple Silicon only
npm run electron:build:mac -- --arm64
```

Output: `dist/Universal File Converter-[version].dmg`

#### Windows

```bash
# Build for Windows
npm run electron:build:win
```

Output: `dist/Universal File Converter Setup [version].exe`

#### Linux

```bash
# Build for Linux
npm run electron:build:linux
```

Output: `dist/universal-file-converter-[version].AppImage`

## Build Configuration

### electron-builder.yml

Build configuration is in `electron-builder.yml`:

```yaml
appId: com.example.universalfileconverter
productName: Universal File Converter
directories:
  buildResources: build-resources
  output: dist
mac:
  category: public.app-category.utilities
  target: [dmg, zip]
  icon: build-resources/icon.icns
```

### Environment-Specific Builds

```bash
# Development build (faster, larger)
npm run build -- --config.development

# Production build (optimized, smaller)
npm run build -- --config.production
```

## Code Signing (macOS)

### Setup

1. Install certificate from Apple Developer portal
2. Import certificate to Keychain Access

### Signing Configuration

Add to `electron-builder.yml`:

```yaml
mac:
  identity: "Developer ID Application: Your Name (TEAM_ID)"
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
```

### Entitlements

Create `build/entitlements.mac.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>com.apple.security.cs.allow-jit</key>
  <true/>
  <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
  <true/>
  <key>com.apple.security.cs.disable-library-validation</key>
  <true/>
</dict>
</plist>
```

## Notarization (macOS)

### Setup

Create an app-specific password:
1. Go to appleid.apple.com
2. Sign in → Security → App-Specific Passwords
3. Generate password for notarization

### Notarize Build

```bash
# Notarize after building
npm run notarize -- --apple-id="your@email.com" \
  --password="app-specific-password" \
  --team-id="TEAM_ID"
```

### Stapling

```bash
# Staple notarization to DMG
xcrun stapler staple "dist/Universal File Converter-[version].dmg"
```

## Automated Builds

### GitHub Actions

Create `.github/workflows/build.yml`:

```yaml
name: Build

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [macos-latest, windows-latest, ubuntu-latest]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run build
      - uses: actions/upload-artifact@v3
        with:
          name: build-${{ matrix.os }}
          path: dist/*
```

## Troubleshooting

### Build Fails

```bash
# Clean build
rm -rf dist/ node_modules/
npm install
npm run build
```

### Code Signing Errors

- Verify certificate is in Keychain Access
- Check certificate hasn't expired
- Ensure Team ID matches

### Notarization Fails

- Verify Apple ID and password
- Check app-specific password is correct
- Ensure package ID matches app bundle ID

### Windows Build Issues

- Install Visual Studio Build Tools
- Run as Administrator
- Disable antivirus during build

## Release Checklist

- [ ] Version updated in package.json
- [ ] CHANGELOG.md updated
- [ ] All tests passing
- [ ] Build tested on target OS
- [ ] Code signed (if applicable)
- [ ] Notarized (macOS)
- [ ] DMG/EXE/AppImage tested
- [ ] GitHub release created
- [ ] Release notes added
