import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const PKG_PATH = path.join(ROOT, 'package.json');
const VERSION_PATH = path.join(ROOT, 'src/data/version.js');
const CHANGELOG_DATA_PATH = path.join(ROOT, 'src/data/changelog.js');
const CHANGELOG_MD_PATH = path.join(ROOT, 'CHANGELOG.md');

function parseArgs(argv) {
  const mode = (argv[0] || 'sync').toLowerCase();
  const flags = {};
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--') && i + 1 < argv.length) {
      flags[arg.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return { mode, flags };
}

function splitItems(val) {
  if (!val) return [];
  return val
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

function bumpSemver(version, type) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) {
    throw new Error(`Invalid SemVer in package.json: "${version}"`);
  }
  let [major, minor, patch] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (type === 'major') {
    major += 1;
    minor = 0;
    patch = 0;
  } else if (type === 'minor') {
    minor += 1;
    patch = 0;
  } else if (type === 'patch') {
    patch += 1;
  } else {
    throw new Error(`Unknown bump type "${type}". Use patch, minor, major, or sync.`);
  }
  return `${major}.${minor}.${patch}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function escapeSingleQuotes(str) {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function formatEntryJS(entry) {
  const sections = [];
  for (const key of ['added', 'changed', 'fixed']) {
    const list = entry.changes?.[key];
    if (Array.isArray(list) && list.length > 0) {
      const items = list.map((item) => `        '${escapeSingleQuotes(item)}',`).join('\n');
      sections.push(`      ${key}: [\n${items}\n      ],`);
    }
  }
  return [
    '  {',
    `    version: '${escapeSingleQuotes(entry.version)}',`,
    `    date: '${escapeSingleQuotes(entry.date)}',`,
    `    title: '${escapeSingleQuotes(entry.title)}',`,
    '    changes: {',
    sections.join('\n'),
    '    },',
    '  },',
  ].join('\n');
}

function renderMarkdown(entries) {
  const lines = [
    '# Changelog',
    '',
    'All notable changes to **IPL Games** are documented in this file.',
    'This project follows [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`), synced with `package.json`, `src/data/version.js`, and `src/data/changelog.js`.',
    '',
  ];

  for (const entry of entries) {
    lines.push(`## [${entry.version}] - ${entry.date} — ${entry.title}`);
    lines.push('');
    for (const [key, heading] of [
      ['added', 'Added'],
      ['changed', 'Changed'],
      ['fixed', 'Fixed'],
    ]) {
      const list = entry.changes?.[key];
      if (Array.isArray(list) && list.length > 0) {
        lines.push(`### ${heading}`);
        for (const item of list) {
          lines.push(`- ${item}`);
        }
        lines.push('');
      }
    }
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

async function main() {
  const { mode, flags } = parseArgs(process.argv.slice(2));
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));

  let nextVersion = pkg.version;
  let releaseDate = null;

  if (mode === 'patch' || mode === 'minor' || mode === 'major') {
    nextVersion = bumpSemver(pkg.version, mode);
    releaseDate = flags.date || todayISO();
    pkg.version = nextVersion;
    fs.writeFileSync(PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
    console.log(`Bumped package.json → ${nextVersion}`);
  } else if (mode !== 'sync') {
    throw new Error(`Unknown mode "${mode}". Use patch, minor, major, or sync.`);
  }

  // Load current changelog entries via cache-busted dynamic import
  const mod = await import(`${pathToFileURL(CHANGELOG_DATA_PATH).href}?t=${Date.now()}`);
  let entries = Array.isArray(mod.CHANGELOG_ENTRIES) ? [...mod.CHANGELOG_ENTRIES] : [];

  if (mode !== 'sync' && !entries.some((e) => e.version === nextVersion)) {
    const added = splitItems(flags.added);
    const changed = splitItems(flags.changed);
    const fixed = splitItems(flags.fixed);

    const changes = {};
    if (added.length) changes.added = added;
    if (changed.length) changes.changed = changed;
    if (fixed.length) changes.fixed = fixed;
    if (Object.keys(changes).length === 0) {
      changes.changed = ['Describe your release updates in src/data/changelog.js'];
    }

    const newEntry = {
      version: nextVersion,
      date: releaseDate,
      title: flags.title || `Release v${nextVersion}`,
      changes,
    };

    const raw = fs.readFileSync(CHANGELOG_DATA_PATH, 'utf8');
    const marker = 'export const CHANGELOG_ENTRIES = [\n';
    const idx = raw.indexOf(marker);
    if (idx === -1) {
      throw new Error('Could not find CHANGELOG_ENTRIES marker in src/data/changelog.js');
    }
    const updated =
      raw.slice(0, idx + marker.length) +
      `${formatEntryJS(newEntry)}\n` +
      raw.slice(idx + marker.length);
    fs.writeFileSync(CHANGELOG_DATA_PATH, updated, 'utf8');
    entries = [newEntry, ...entries];
    console.log(`Added v${nextVersion} stub to src/data/changelog.js`);
  }

  const effectiveDate =
    releaseDate || entries.find((e) => e.version === nextVersion)?.date || todayISO();

  const versionFileContent = [
    '// Auto-synced with package.json by scripts/bump_version.js — do not edit manually.',
    '',
    '/** @type {string} */',
    `export const APP_VERSION = '${nextVersion}';`,
    '',
    '/** @type {string} */',
    `export const RELEASE_DATE = '${effectiveDate}';`,
    '',
  ].join('\n');
  fs.writeFileSync(VERSION_PATH, versionFileContent, 'utf8');
  console.log(`Synced src/data/version.js → v${nextVersion} (${effectiveDate})`);

  fs.writeFileSync(CHANGELOG_MD_PATH, renderMarkdown(entries), 'utf8');
  console.log(`Synced CHANGELOG.md (${entries.length} releases)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
