# Development Workflow

## Branching Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Stable, production-ready code |
| `develop` | Integration branch for features |
| `feature/*` | New features and enhancements |
| `fix/*` | Bug fixes |
| `release/*` | Release preparation |

## Development Flow

### 1. Start a Feature
```bash
git checkout develop
git pull origin develop
git checkout -b feature/my-feature
```

### 2. Develop & Test
```bash
npm run dev          # Start dev server + Electron
npm run lint         # Check code quality
npm run typecheck    # Verify TypeScript types
npm test             # Run test suite
```

### 3. Commit Changes
Follow [Conventional Commits](https://www.conventionalcommits.org/):
```bash
git commit -m "feat: add batch conversion support"
git commit -m "fix: handle HEIC format detection on Linux"
git commit -m "docs: update API reference for new endpoints"
```

### 4. Create Pull Request
```bash
git push origin feature/my-feature
gh pr create --title "feat: batch conversion" --body "Description of changes"
```

## Scripts Reference

| Command | When to Use |
|---------|-------------|
| `npm run dev` | Daily development |
| `npm run build` | Before testing production build |
| `npm run lint:fix` | Before committing |
| `npm run typecheck` | After TypeScript changes |
| `npm test` | Before pushing |
| `npm run electron:build` | Creating distributable |

## Code Style

- **TypeScript** for all source files
- **ESLint + Prettier** for formatting
- **Path aliases** (`@/`, `@main/`, `@renderer/`, `@shared/`)
- **Strict mode** enabled in tsconfig

## Release Process

1. Create `release/vX.Y.Z` branch from `develop`
2. Update version in `package.json`
3. Update `CHANGELOG.md`
4. Build and test all platforms
5. Merge to `main` and tag
6. Merge back to `develop`

---
*Generated: 2026-02-07*
