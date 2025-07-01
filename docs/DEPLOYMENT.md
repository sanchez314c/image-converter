# Deployment Guide

This guide covers deploying Universal File Converter for distribution.

## Pre-Deployment Checklist

### Code Quality
- [ ] All tests passing: `npm test`
- [ ] Linting clean: `npm run lint`
- [ ] Type checking: `npm run typecheck`
- [ ] No console.log statements in production code
- [ ] Error handling implemented

### Documentation
- [ ] CHANGELOG.md updated
- [ ] Version bumped in package.json
- [ ] README.md current
- [ ] Release notes prepared

### Build Verification
- [ ] Build succeeds locally
- [ ] App launches and runs correctly
- [ ] Key features tested
- [ ] No obvious bugs

## macOS Deployment

### Prerequisites

1. **Apple Developer Account** ($99/year)
2. **Developer Certificate** (for code signing)
3. **Application Specific Password** (for notarization)

### Build Process

```bash
# 1. Clean build
rm -rf dist/ node_modules/
npm install

# 2. Build universal binary
npm run electron:build:mac

# 3. Verify output
ls -la dist/
```

Expected output:
- `Universal File Converter-{version}.dmg`
- `Universal File Converter-{version}-mac.zip`

### Code Signing

The build process automatically signs if configured in `electron-builder.yml`:

```yaml
mac:
  identity: "Developer ID Application: Your Name (TEAM_ID)"
  hardenedRuntime: true
  gatekeeperAssess: false
```

### Notarization

```bash
# Notarize the DMG
xcrun notarytool submit \
  "dist/Universal File Converter-{version}.dmg" \
  --apple-id "your@email.com" \
  --password "app-specific-password" \
  --team-id "TEAM_ID" \
  --wait

# Staple the notarization ticket
xcrun stapler staple "dist/Universal File Converter-{version}.dmg"
```

### Verification

```bash
# Verify code signature
codesign --verify --deep \
  "dist/Universal File Converter.app"

# Verify notarization
xcrun stapler validate \
  "dist/Universal File Converter-{version}.dmg"
```

## GitHub Release

### Create Release

```bash
# 1. Tag version
git tag -a v0.1.0 -m "Release v0.1.0"
git push origin v0.1.0

# 2. GitHub will automatically build and attach artifacts
# (if using GitHub Actions)
```

### Manual Release (if no CI)

1. Go to GitHub repo → Releases
2. Click "Draft a new release"
3. Enter tag version (e.g., `v0.1.0`)
4. Add release notes from CHANGELOG.md
5. Attach built DMG file
6. Publish release

## Automated Deployment

### GitHub Actions Workflow

Create `.github/workflows/release.yml`:

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3

      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - run: npm install

      - name: Build and notarize
        env:
          APPLE_ID: ${{ secrets.APPLE_ID }}
          APPLE_PASSWORD: ${{ secrets.APPLE_PASSWORD }}
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
        run: |
          npm run electron:build:mac
          xcrun notarytool submit "dist/Universal File Converter-${{ github.ref_name }}.dmg" \
            --apple-id "$APPLE_ID" \
            --password "$APPLE_PASSWORD" \
            --team-id "$APPLE_TEAM_ID" \
            --wait
          xcrun stapler staple "dist/Universal File Converter-${{ github.ref_name }}.dmg"

      - uses: softprops/action-gh-release@v1
        with:
          files: dist/*.dmg
          draft: false
          prerelease: false
```

### GitHub Secrets

Configure these in GitHub repo settings:
- `APPLE_ID`: Your Apple ID email
- `APPLE_PASSWORD`: App-specific password
- `APPLE_TEAM_ID`: Your Apple Developer Team ID

## Distribution Channels

### Direct Download
- Host on GitHub Releases
- Provide SHA256 checksums for verification

### Homebrew Cask
Create tap formula:

```ruby
# universal-file-converter.rb
cask "universal-file-converter" do
  version "0.1.0"
  sha256 "checksum"

  url "https://github.com/username/universal-file-converter/releases/download/v#{version}/Universal-File-Converter-#{version}.dmg"
  name "Universal File Converter"
  desc "Convert files between formats locally"
  homepage "https://github.com/username/universal-file-converter"

  app "Universal File Converter.app"
end
```

### macOS App Store (Future)
- Requires sandbox compliance
- Requires additional privacy features
- Separate build target needed

## Post-Deployment

### Monitoring

- Track download stats from GitHub
- Monitor crash reports (if implemented)
- Collect user feedback

### Support

- Respond to GitHub Issues promptly
- Document common issues
- Update FAQ as needed

### Updates

When releasing updates:

1. Increment version in package.json
2. Update CHANGELOG.md
3. Create release tag
4. Build and notarize
5. Create GitHub release
6. Announce update

## Rollback Procedure

If critical bug is found:

1. Delete or unpublish release
2. Issue security advisory if needed
3. Fix bug in separate branch
4. Release patched version quickly
5. Communicate transparently with users

## Security Considerations

- Never commit signing certificates
- Use environment variables for secrets
- Rotate app-specific passwords regularly
- Keep dependencies updated
- Monitor for security vulnerabilities

---

*Last updated: December 2024*
