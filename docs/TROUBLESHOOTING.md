# Troubleshooting

## Common Issues and Solutions

### Installation Issues

#### App Won't Open (macOS Security Warning)

**Problem**: macOS shows "cannot be opened because the developer cannot be verified"

**Solution**:
1. Right-click (or Control-click) the app icon
2. Select **Open** from the menu
3. Click **Open** in the confirmation dialog

Alternatively:
1. Open **System Settings** → **Privacy & Security**
2. Find the message about the app
3. Click **Open Anyway**

---

#### Installation Fails

**Problem**: DMG won't open or installer fails

**Solution**:
1. Verify you're on macOS 11 (Big Sur) or newer
2. Check you have at least 500MB free disk space
3. Re-download the DMG from the releases page
4. Verify the download wasn't corrupted (check file size)

---

### Conversion Issues

#### Conversion Fails with Error

**Problem**: File conversion fails with error message

**Solutions**:
- **Invalid file**: Ensure the input file is not corrupted
- **Unsupported format**: Check that the format is supported (see README)
- **Disk space**: Verify you have space for the output file
- **Permissions**: Ensure you have write access to the output location

---

#### App Crashes During Conversion

**Problem**: App crashes while converting large files

**Solutions**:
- Reduce batch size (convert fewer files at once)
- Close other applications to free memory
- Check Console.app for crash logs
- Report the issue with crash log attached

---

#### Conversion is Slow

**Problem**: Conversions take longer than expected

**Solutions**:
- Large files naturally take longer
- Close other CPU-intensive applications
- For images, try reducing resolution
- For videos, consider using faster codec (H.264)

---

### UI Issues

#### Drag and Drop Doesn't Work

**Problem**: Files can't be dropped onto the app

**Solutions**:
1. Use "Add Files" button instead
2. Ensure the app window is focused
3. Try restarting the app
4. Check macOS permissions for the app

---

#### Progress Bar Stuck

**Problem**: Progress indicator doesn't update

**Solutions**:
- Wait longer (some conversions appear stuck but are working)
- Restart the app
- Check the file isn't locked by another application
- Try with a different file to isolate the issue

---

### File Management Issues

#### Can't Find Converted File

**Problem**: Conversion succeeded but file isn't visible

**Solutions**:
1. Check the save location you specified
2. Look in Downloads folder if you didn't specify
3. Use Finder's search to find the file by name
4. Check file extension visibility in Finder preferences

---

#### Can't Save File

**Problem**: Save dialog doesn't open or fails

**Solutions**:
1. Choose a different save location
2. Check you have write permissions
3. Ensure filename doesn't contain invalid characters
4. Verify there's enough disk space

---

### Performance Issues

#### App Uses Too Much Memory

**Problem**: High memory usage in Activity Monitor

**Solutions**:
- Reduce the number of files in queue
- Close and reopen the app periodically
- Avoid converting very large files (100MB+)
- Reduce image dimensions before conversion

---

#### App Laggy During Conversion

**Problem**: UI becomes unresponsive

**Solutions**:
- This is normal for heavy conversions
- Let the conversion complete before interacting
- Consider running conversions in smaller batches

---

## Getting Help

### Console Logs (macOS)

To find detailed error messages:

1. Open **Console.app** (Cmd+Space, type "Console")
2. Select "Current Log" in sidebar
3. Filter by "Universal File Converter"
4. Reproduce the issue
5. Copy relevant log entries

### Crash Reports

If the app crashes:

1. Open **Console.app**
2. Click "User Reports" in sidebar
3. Find "Universal File Converter" crash reports
4. Include crash log when reporting issue

### Reporting Issues

When reporting an issue, include:

1. **macOS version**: (System Settings → General → About)
2. **App version**: (Universal File Converter → About)
3. **Steps to reproduce**: What you did before the issue
4. **Expected behavior**: What you expected to happen
5. **Actual behavior**: What actually happened
6. **Error messages**: Any error text or screenshots
7. **Console logs**: Relevant log entries (if applicable)

## Known Limitations

- **Large files**: Files over 1GB may cause issues
- **Batch size**: Converting more than 50 files at once may slow down
- **Complex formats**: Some obscure formats may not be supported
- **DRM files**: Protected files cannot be converted

## FAQ

### Q: Is my data safe?
A: Yes. All conversions happen locally on your machine. No files are uploaded anywhere.

### Q: Why does conversion take so long?
A: Conversion speed depends on file size, format complexity, and your Mac's performance.

### Q: Can I convert password-protected files?
A: No. DRM-protected files cannot be converted.

### Q: Will this work on my Intel Mac from 2015?
A: Yes, as long as it's running macOS 11 (Big Sur) or later.

### Q: Do I need an internet connection?
A: No. The app works completely offline.

## Contact

For additional help:
- **GitHub Issues**: https://github.com/yourusername/universal-file-converter/issues
- **Email**: your.email@example.com
