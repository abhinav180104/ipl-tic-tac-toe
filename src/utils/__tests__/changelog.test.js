import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { APP_VERSION, BUILD_SHA, RELEASE_DATE } from '../../data/version.js';
import { CHANGELOG_ENTRIES } from '../../data/changelog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../..');

function compareSemver(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

describe('Version tracker & changelog', () => {
  it('keeps APP_VERSION synced with package.json as valid SemVer', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    expect(APP_VERSION).toBe(pkg.version);
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(RELEASE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeof BUILD_SHA).toBe('string');
    expect(BUILD_SHA.length).toBeGreaterThan(0);
  });

  it('orders changelog entries descending with no duplicates', () => {
    expect(CHANGELOG_ENTRIES.length).toBeGreaterThan(0);
    expect(CHANGELOG_ENTRIES[0].version).toBe(APP_VERSION);
    expect(CHANGELOG_ENTRIES[0].date).toBe(RELEASE_DATE);

    const seen = new Set();
    for (let i = 0; i < CHANGELOG_ENTRIES.length; i++) {
      const entry = CHANGELOG_ENTRIES[i];
      expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(seen.has(entry.version)).toBe(false);
      seen.add(entry.version);

      const count =
        (entry.changes?.added?.length || 0) +
        (entry.changes?.changed?.length || 0) +
        (entry.changes?.fixed?.length || 0);
      expect(count).toBeGreaterThan(0);

      if (i > 0) {
        expect(compareSemver(CHANGELOG_ENTRIES[i - 1].version, entry.version)).toBeGreaterThan(0);
      }
    }
  });

  it('keeps root CHANGELOG.md synced with the latest version and compare links', () => {
    const md = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
    expect(md).toContain(`## [${APP_VERSION}]`);
    expect(md).toContain(`[${APP_VERSION}]: https://github.com/abhinav180104/ipl-tic-tac-toe/compare/`);
    expect(md).toContain('/releases/tag/v1.0.0');
  });
});
