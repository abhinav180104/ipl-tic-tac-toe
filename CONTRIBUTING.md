# Contributing & Release Workflow

Thank you for contributing to **IPL Games**! This repository follows standard GitHub Flow, Conventional Commits, and Semantic Versioning (`MAJOR.MINOR.PATCH`).

## Branching

- `main` is always clean, verified, and deployable to GitHub Pages.
- Create short-lived branches for changes:
  - `feat/<short-name>` — new features or game modes
  - `fix/<short-name>` — bug fixes
  - `refactor/<short-name>` — internal cleanup
  - `docs/<short-name>` — documentation updates
  - `chore/<short-name>` — tooling, CI, or dependency updates

## Commit Messages (Conventional Commits)

Format: `<type>: <concise imperative summary>`

| Prefix | Meaning | SemVer Bump |
| --- | --- | --- |
| `feat:` | New user-facing feature | `minor` |
| `fix:` | Bug fix | `patch` |
| `perf:` | Performance improvement | `patch` |
| `refactor:` | Code restructuring (no behavior change) | `none` / `patch` |
| `style:` | Visual/CSS polish | `patch` |
| `docs:` | Documentation only | `none` |
| `test:` | Tests only | `none` |
| `chore:` | Tooling, CI, dependencies | `none` |

Add `!` after the type (e.g., `feat!: redesign hub navigation`) for breaking changes (`major`).

## Local Verification

Before opening a pull request or cutting a release:

```bash
npm run version:check   # Ensure package.json, version.js, changelog.js & CHANGELOG.md match
npm run validate-data   # Verify dataset integrity
npm test                # Run Vitest unit suites
npm run build           # Confirm clean production bundle
```

## Cutting a Release

1. Preview the next version and auto-parsed Conventional Commit notes (no files changed):
   ```bash
   node scripts/bump_version.js minor --dry-run --from-git
   ```
2. Bump the version and sync `package.json`, `src/data/version.js`, `src/data/changelog.js`, and `CHANGELOG.md`:
   ```bash
   npm run version:minor -- --from-git --title "Short release headline"
   # Or specify entries explicitly:
   npm run version:patch -- --title "Hotfix title" --fixed "Describe bug fix"
   ```
3. Review the generated diff (`src/data/changelog.js` and `CHANGELOG.md`), then run `npm run version:sync` if you edited `changelog.js` manually.
4. Commit, tag, and push (pushing a `vX.Y.Z` tag automatically runs `.github/workflows/release.yml` and publishes a GitHub Release):
   ```bash
   git commit -am "chore(release): vX.Y.Z"
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin main --tags
   ```
