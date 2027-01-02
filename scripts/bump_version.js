import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const REPO_URL = 'https://github.com/abhinav180104/ipl-tic-tac-toe';
const PKG_PATH = path.join(ROOT, 'package.json');
const VERSION_PATH = path.join(ROOT, 'src/data/version.js');
const CHANGELOG_DATA_PATH = path.join(ROOT, 'src/data/changelog.js');
const CHANGELOG_MD_PATH = path.join(ROOT, 'CHANGELOG.md');

function parseArgs(argv) {
  const mode = (argv[0] || 'sync').toLowerCase();
  const flags = {};
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run' || arg === '--from-git') {
      flags[arg.slice(2)] = true;
    } else if (arg.startsWith('--') && i + 1 < argv.length) {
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
    throw new Error(`Unknown bump type "${type}". Use patch, minor, major, sync, or check.`);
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

function parseCommitsFromGit() {
  let rangeArg = '-n 15';
  try {
    const latestTag = execSync('git describe --tags --abbrev=0', {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (latestTag) {
      rangeArg = `${latestTag}..HEAD`;
    }
  } catch {
    // No tags yet — fall back to last 15 commits
  }

  let raw = '';
  try {
    raw = execSync(`git log ${rangeArg} --pretty=format:%s`, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return { added: [], changed: [], fixed: [] };
  }

  const added = [];
  const changed = [];
  const fixed = [];

  for (const line of raw.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const match = /^([a-z]+)(?:\([^)]+\))?!?:\s*(.+)$/i.exec(line);
    if (!match) {
      changed.push(line);
      continue;
    }
    const type = match[1].toLowerCase();
    const subject = match[2].trim();
    if (type === 'feat') added.push(subject);
    else if (type === 'fix') fixed.push(subject);
    else if (['refactor', 'perf', 'style', 'docs'].includes(type)) changed.push(subject);
  }

  return { added, changed, fixed };
}

function renderVersionFile(version, releaseDate) {
  return [
    '// Auto-synced with package.json by scripts/bump_version.js — do not edit manually.',
    '',
    '/** @type {string} */',
    `export const APP_VERSION = '${version}';`,
    '',
    '/** @type {string} */',
    `export const RELEASE_DATE = '${releaseDate}';`,
    '',
    '/** @type {string} */',
    `export const REPO_URL = '${REPO_URL}';`,
    '',
    '/** @type {string} */',
    "export const BUILD_SHA = typeof __APP_GIT_SHA__ !== 'undefined' ? __APP_GIT_SHA__ : 'dev';",
    '',
  ].join('\n');
}

function renderMarkdown(entries) {
  const lines = [
    '# Changelog',
    '',
    'All notable changes to **IPL Games** are documented in this file.',
    'This project follows [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`) and [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), synced with `package.json`, `src/data/version.js`, and `src/data/changelog.js`.',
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

  // Standard Keep a Changelog GitHub compare / release links
  for (let i = 0; i < entries.length; i++) {
    const curr = entries[i].version;
    const prev = entries[i + 1]?.version;
    if (prev) {
      lines.push(`[${curr}]: ${REPO_URL}/compare/v${prev}...v${curr}`);
    } else {
      lines.push(`[${curr}]: ${REPO_URL}/releases/tag/v${curr}`);
    }
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

async function runCheck(pkg) {
  const errors = [];

  if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) {
    errors.push(`package.json version "${pkg.version}" is not valid SemVer (MAJOR.MINOR.PATCH).`);
  }

  const versionMod = await import(`${pathToFileURL(VERSION_PATH).href}?t=${Date.now()}`);
  if (versionMod.APP_VERSION !== pkg.version) {
    errors.push(
      `src/data/version.js APP_VERSION (${versionMod.APP_VERSION}) !== package.json (${pkg.version}).`
    );
  }

  const changelogMod = await import(`${pathToFileURL(CHANGELOG_DATA_PATH).href}?t=${Date.now()}`);
  const entries = Array.isArray(changelogMod.CHANGELOG_ENTRIES) ? changelogMod.CHANGELOG_ENTRIES : [];
  if (entries.length === 0) {
    errors.push('src/data/changelog.js CHANGELOG_ENTRIES is empty.');
  } else {
    if (entries[0].version !== pkg.version) {
      errors.push(
        `Latest changelog entry (${entries[0].version}) !== package.json (${pkg.version}).`
      );
    }
    if (entries[0].date !== versionMod.RELEASE_DATE) {
      errors.push(
        `src/data/version.js RELEASE_DATE (${versionMod.RELEASE_DATE}) !== latest changelog date (${entries[0].date}).`
      );
    }
  }

  const expectedVersionFile = renderVersionFile(pkg.version, versionMod.RELEASE_DATE);
  const actualVersionFile = fs.existsSync(VERSION_PATH) ? fs.readFileSync(VERSION_PATH, 'utf8') : '';
  if (actualVersionFile !== expectedVersionFile) {
    errors.push('src/data/version.js is out of sync with generator output.');
  }

  const expectedMd = renderMarkdown(entries);
  const actualMd = fs.existsSync(CHANGELOG_MD_PATH) ? fs.readFileSync(CHANGELOG_MD_PATH, 'utf8') : '';
  if (actualMd !== expectedMd) {
    errors.push('CHANGELOG.md is out of sync with src/data/changelog.js.');
  }

  if (errors.length > 0) {
    console.error('Version check failed:');
    for (const err of errors) console.error(`  - ${err}`);
    console.error('Fix by running: npm run version:sync');
    process.exit(1);
  }

  console.log(`Version check passed: v${pkg.version} (${entries.length} releases in sync)`);
}

async function main() {
  const { mode, flags } = parseArgs(process.argv.slice(2));
  const dryRun = Boolean(flags['dry-run']);
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));

  if (mode === 'check') {
    await runCheck(pkg);
    return;
  }

  let nextVersion = pkg.version;
  let releaseDate = null;

  if (mode === 'patch' || mode === 'minor' || mode === 'major') {
    nextVersion = bumpSemver(pkg.version, mode);
    releaseDate = flags.date || todayISO();
    pkg.version = nextVersion;
  } else if (mode !== 'sync') {
    throw new Error(`Unknown mode "${mode}". Use patch, minor, major, sync, or check.`);
  }

  const mod = await import(`${pathToFileURL(CHANGELOG_DATA_PATH).href}?t=${Date.now()}`);
  let entries = Array.isArray(mod.CHANGELOG_ENTRIES) ? [...mod.CHANGELOG_ENTRIES] : [];

  let newEntry = null;
  if (mode !== 'sync' && !entries.some((e) => e.version === nextVersion)) {
    const gitParsed = flags['from-git']
      ? parseCommitsFromGit()
      : { added: [], changed: [], fixed: [] };

    const added = [...splitItems(flags.added), ...gitParsed.added];
    const changed = [...splitItems(flags.changed), ...gitParsed.changed];
    const fixed = [...splitItems(flags.fixed), ...gitParsed.fixed];

    const changes = {};
    if (added.length) changes.added = added;
    if (changed.length) changes.changed = changed;
    if (fixed.length) changes.fixed = fixed;
    if (Object.keys(changes).length === 0) {
      changes.changed = ['Describe your release updates in src/data/changelog.js'];
    }

    newEntry = {
      version: nextVersion,
      date: releaseDate,
      title: flags.title || `Release v${nextVersion}`,
      changes,
    };
    entries = [newEntry, ...entries];
  }

  const effectiveDate =
    releaseDate || entries.find((e) => e.version === nextVersion)?.date || todayISO();

  if (dryRun) {
    console.log(`[dry-run] Target version: v${nextVersion} (${effectiveDate})`);
    if (newEntry) {
      console.log('[dry-run] Proposed changelog entry:');
      console.log(formatEntryJS(newEntry));
    } else {
      console.log('[dry-run] No new changelog entry needed (sync only).');
    }
    return;
  }

  if (mode === 'patch' || mode === 'minor' || mode === 'major') {
    fs.writeFileSync(PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
    console.log(`Bumped package.json → ${nextVersion}`);
  }

  if (newEntry) {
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
    console.log(`Added v${nextVersion} entry to src/data/changelog.js`);
  }

  fs.writeFileSync(VERSION_PATH, renderVersionFile(nextVersion, effectiveDate), 'utf8');
  console.log(`Synced src/data/version.js → v${nextVersion} (${effectiveDate})`);

  fs.writeFileSync(CHANGELOG_MD_PATH, renderMarkdown(entries), 'utf8');
  console.log(`Synced CHANGELOG.md (${entries.length} releases)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
