# Installation Guide

## Prerequisites

Before installing Universal File Converter, ensure you have:

- **macOS 11 (Big Sur)** or newer
- **Apple Silicon (M1/M2)** or **Intel** Mac
- At least **500MB** free disk space
- Administrator access (for app installation)

## Installation Methods

### Method 1: Download DMG (Recommended)

1. Download the latest `.dmg` file from the [Releases](https://github.com/yourusername/universal-file-converter/releases) page
2. Double-click the downloaded DMG file to open it
3. Drag **Universal File Converter** to the **Applications** folder
4. Eject the DMG and delete it to save space

### Method 2: Homebrew Cask

```bash
brew install --cask universal-file-converter
```

## First Launch

### macOS Security Warning

When you first launch the app, macOS may show a security warning:

> "Universal File Converter" cannot be opened because the developer cannot be verified.

**To bypass this warning:**

1. Right-click (or Control-click) the app icon
2. Select **Open** from the context menu
3. Click **Open** in the confirmation dialog

The app will launch and remember your preference for future launches.

### Alternative: Allow from System Settings

1. Open **System Settings** → **Privacy & Security**
2. Find the message about Universal File Converter
3. Click **Open Anyway**

## Development Installation

If you want to run from source:

```bash
# Clone repository
git clone https://github.com/yourusername/universal-file-converter.git
cd universal-file-converter/image-converter_v0.0.1

# Install Node.js dependencies
npm install

# Run in development mode
npm run electron:dev
```

## Updating

### DMG Users

1. Download the new version from the [Releases](https://github.com/yourusername/universal-file-converter/releases) page
2. Replace the old app in Applications folder
3. Launch to verify

### Homebrew Users

```bash
brew upgrade --cask universal-file-converter
```

## Uninstallation

To completely remove Universal File Converter:

1. Quit the app if running
2. Delete the app from Applications folder
3. Optionally, remove app data:

```bash
# Remove app data
rm -rf ~/Library/Application\ Support/UniversalFileConverter
rm -rf ~/Library/Preferences/com.example.universalfileconverter.plist
rm -rf ~/Library/Caches/UniversalFileConverter
```

## Troubleshooting

### App won't open

- Verify you're on macOS 11 or newer
- Try right-clicking and selecting "Open"
- Check Console.app for crash logs

### Conversions fail

- Ensure you have disk space for output files
- Verify input files are not corrupted
- Check file permissions

### For more help

See [Troubleshooting](TROUBLESHOOTING.md) or [open an issue](https://github.com/yourusername/universal-file-converter/issues).
