# FAQ

## General Questions

### What is Universal File Converter?

Universal File Converter is a macOS desktop application that converts files between different formats. It supports images, documents, audio, and video files.

### Is it free?

Yes! Universal File Converter is open-source and free to use.

### Does it work on Windows/Linux?

Currently, it's macOS only (Intel and Apple Silicon). Windows and Linux versions are planned for the future.

### Do I need an internet connection?

No. All conversions happen locally on your machine. No files are ever uploaded to external servers.

---

## Privacy & Security

### Is my data safe?

Yes. All file processing happens locally on your Mac. Your files never leave your computer.

### Are there any telemetry or tracking?

No. The app does not collect, send, or track any data.

### Why is local processing important?

Many online converters upload your files to external servers, which poses privacy risks. Universal File Converter processes everything locally, ensuring your sensitive data stays private.

---

## Supported Formats

### What image formats are supported?

**Input**: PNG, JPG/JPEG, GIF, WEBP, TIFF, BMP, SVG, HEIC
**Output**: PNG, JPG, WEBP, ICO, ICNS, PDF

### What document formats are supported?

**Input**: PDF, DOCX, PAGES, TXT, RTF, MD
**Output**: PDF, DOCX, TXT, HTML

### What audio/video formats are supported?

**Input**: MP4, MOV, AVI, MKV, MP3, WAV, M4A, FLAC
**Output**: MP4 (H.264), MP3, WAV, GIF (from video)

### Can you add support for [format]?

Please open a GitHub issue with the format request. We prioritize commonly-used formats.

---

## Usage

### How do I convert a file?

1. Drag and drop a file onto the app, or click "Add Files"
2. Select the desired output format from the dropdown
3. Click "Convert"
4. Click "Save" when conversion is complete

### Can I convert multiple files at once?

Yes! You can add multiple files to the queue and convert them all.

### Where do converted files go?

You choose the save location when you click "Save" after conversion completes.

### Can I change the quality/size?

This feature is planned for v2.0. Currently, conversions use default quality settings.

---

## Technical

### What are the system requirements?

- macOS 11 (Big Sur) or newer
- Intel or Apple Silicon Mac
- 500MB free disk space

### Why is the app size large?

The app includes conversion libraries and tools (ffmpeg, ImageMagick, etc.) which increase the download size but enable offline, local conversions.

### Does the app work on older macOS versions?

The minimum is macOS 11 (Big Sur). Earlier versions are not supported.

### Will there be an Apple Silicon native version?

Yes! The app is built as a universal binary supporting both Intel and Apple Silicon Macs.

---

## Troubleshooting

### The app won't open

See [Troubleshooting Guide](TROUBLESHOOTING.md) for detailed solutions.

### Conversion failed with error

- Ensure the input file is valid and not corrupted
- Check that the format is supported
- Verify you have disk space for output
- See [Troubleshooting Guide](TROUBLESHOOTING.md) for more help

### App is slow during conversion

This is normal for large files or many conversions. The app prioritizes conversion quality over speed.

---

## Development

### Is the app open source?

Yes! Source code is available on GitHub: https://github.com/yourusername/universal-file-converter

### How can I contribute?

See [Contributing Guidelines](../CONTRIBUTING.md) for details.

### What's the tech stack?

- Electron + React + TypeScript
- Vite for building
- Conversion libraries: sharp, ffmpeg, pandoc

See [tech-stack.md](../tech-stack.md) for full details.

---

## Future Plans

### What's coming in v2.0?

- Batch conversion settings (apply one format to all)
- Quality and compression options
- In-app file preview
- Watch folder for automatic conversion
- More format support

### When will v2.0 be released?

Check [GitHub Issues](https://github.com/yourusername/universal-file-converter/issues) or [CHANGELOG.md](../CHANGELOG.md) for roadmap updates.

---

## Support

### How do I report a bug?

Open an issue on GitHub with:
- Steps to reproduce
- Expected vs actual behavior
- Error messages
- Console logs (if applicable)

### How do I request a feature?

Open a GitHub issue with the "enhancement" label and describe the feature.

### Can I contact you directly?

For bug reports and feature requests, please use GitHub Issues. For other inquiries, email your.email@example.com.

---

*Last updated: December 2024*
