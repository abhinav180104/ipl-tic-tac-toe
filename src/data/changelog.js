/**
 * @typedef {Object} ChangelogSections
 * @property {string[]} [added]
 * @property {string[]} [changed]
 * @property {string[]} [fixed]
 */

/**
 * @typedef {Object} ChangelogRelease
 * @property {string} version - Semantic version string (MAJOR.MINOR.PATCH)
 * @property {string} date - ISO release date (YYYY-MM-DD)
 * @property {string} title - Short headline for the release
 * @property {ChangelogSections} changes - Changes grouped by Added, Changed, Fixed
 */

/** @type {ChangelogRelease[]} */
export const CHANGELOG_ENTRIES = [
  {
    version: '2.0.0',
    date: '2027-01-02',
    title: 'Editorial Redesign, World-Class UX & Collapsible Sidebar',
    changes: {
      added: [
        'Collapsible desktop sidebar rail (w-64 ↔ 68px, ⌘B) with unclipped floating tooltips and animated mobile drawer',
        'Quick Switch Command Palette (⌘K / Ctrl+K) and high-contrast Random Game action',
        'Hash URL routing (#grid–#missingxi) with native Browser Back/Forward support',
        'Two-step Give Up → Confirm? protection across Tenable, Missing XI, Career Path & Contexto',
        'Spoiler-free emoji Share cards across all 6 games with clipboard fallback',
        'Keyboard shortcuts (/, ?, S in Bingo, ESC to close modals and drawers)',
        'SemVer Version Tracker & interactive Changelog modal synced with package.json',
      ],
      changed: [
        'Upgraded typography to Playfair Display, Plus Jakarta Sans & JetBrains Mono with Open Editorial Masthead',
        'Upgraded frosted glass elevation, subtle studio grain overlay, spring-lift hover physics & unified floodlit hero banners',
        'Sharpened Home game descriptions and gave All Games a distinct neutral editorial-ink identity',
      ],
      fixed: [
        'Fixed 390px mobile navbar spacing between the brand mark and Help button',
        'Shortened Missing XI search placeholder to prevent truncation',
        'Kept Home Hub and sidebar 01–06 numbering clean and uniform by removing sporadic progress badges',
      ],
    },
  },
  {
    version: '1.6.0',
    date: '2026-12-31',
    title: 'IPL Missing XI (Game #6)',
    changes: {
      added: [
        'IPL Missing XI mode covering 34 iconic IPL matches (all 19 Finals 2008–2026, 6 Playoff Classics, 9 League Classics)',
        'Combined 22-player search across both Playing XIs with batting order, role, overseas flag & exact match stats',
        '5-wicket engine with free duplicates, Country hints after 3 wickets, and localStorage progress tracking',
      ],
      changed: [
        'Expanded Game Hub to a symmetric 3×2 grid and updated README.md for all 6 games and 43 tests',
      ],
      fixed: [
        'Resolved Cricsheet "2007/08" / "2009/10" season labels and double-header match mapping in extract_missing_xi.js',
      ],
    },
  },
  {
    version: '1.5.0',
    date: '2026-12-30',
    title: 'Warm Pavilion Beige Theme, Analytics & Mobile Optimization',
    changes: {
      added: [
        'Warm Pavilion Beige light theme (#E9E2D2 canvas, #FBF8F1 frosted surfaces)',
        'GoatCounter privacy-friendly visit and per-game analytics',
        'Bespoke SVG mini game-board previews on the Game Hub cards',
        'Collapsible mobile How to Play cards and auto-scroll-to-top navigation',
      ],
      changed: [
        'Redesigned games for zero-scroll side-by-side PC layouts, 3-tab Tenable picker & context-aware How to Play modal',
        'Replaced generic pill dots with broadcast-style scoreboard modules',
      ],
      fixed: [
        'Fixed Safari/mobile window.scrollTo(0, 0) crash and App.jsx TDZ view initialization error',
        'Polished mobile tap targets, truncation & layout stability at 390×844',
      ],
    },
  },
  {
    version: '1.4.0',
    date: '2026-12-27',
    title: 'IPL Career Path (Game #5)',
    changes: {
      added: [
        'IPL Career Path mode with 100% unique chronological franchise timelines across Superstars, Stars & Hard pools',
        'Evolving 3-wicket clues: stint years at Wicket 1, Country & Playing Role at Wicket 2',
        'Franchise-specific year clues inside IPL Tenable hints',
      ],
      changed: [
        'Unified card hover lift, layout geometry & How to Play cards across all 5 games',
      ],
    },
  },
  {
    version: '1.3.0',
    date: '2026-12-26',
    title: 'IPL Contexto (Game #4) & Sidebar Navigation',
    changes: {
      added: [
        'IPL Contexto similarity-ranking game (#1–#808) weighted by shared teammates (TEAM:YEAR), era, role, country & awards',
        'Superstars, Stars & Hard tiers, color-coded temperature bars, halfway Hint button & emoji Share summary',
        'Desktop left sidebar & mobile slide-out drawer game switcher',
        'Six new IPL Grid stat milestones with statGroup guards',
      ],
    },
  },
  {
    version: '1.2.0',
    date: '2026-12-25',
    title: 'IPL Tenable (Game #3)',
    changes: {
      added: [
        'IPL Tenable mode with 45 ranked Top-10 lists (All-Time Records, Country Leaders & true per-franchise Leaders)',
        '3-wicket lives, progressive wicket-fall hints & localStorage completion tracking',
      ],
    },
  },
  {
    version: '1.1.0',
    date: '2026-12-24',
    title: 'IPL Bingo (Game #2)',
    changes: {
      added: [
        'IPL Bingo 4×4 Full House card matching with Easy, Medium & Hard player pools',
        'Pre-draw board preview & shuffle, 4-stop Shot Clock (15s/30s/45s/∞) & -1 extra card burn on wrong guesses',
        'Per-difficulty localStorage records and Reveal Matching Players modal',
      ],
      fixed: [
        'Fixed stale phase closure blocking first-player tile clicks in IPL Bingo',
      ],
    },
  },
  {
    version: '1.0.0',
    date: '2026-12-22',
    title: 'Initial Release — IPL Grid',
    changes: {
      added: [
        'IPL Grid 3×3 Tic-Tac-Toe: vs. CPU (Minimax), Online 2P (PeerJS WebRTC), 2P Pass & Play & Solo Grid',
        'Cricsheet & Wikidata IPL 2008–2026 dataset (808 deduplicated players, 15 franchises, 8 nations & awards)',
        'Light & Dark themes, footer attribution & GitHub Pages CI/CD deployment',
      ],
      fixed: [
        'Cleaned vandalized and duplicate player names with scripts/validate_data.js hygiene checks',
      ],
    },
  },
];
