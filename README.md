# IPL Games — Grid, Bingo, Tenable, Contexto, Career Path & Missing XI

A responsive cricket trivia web app featuring **six standalone IPL games** sharing a single dataset (updated through **IPL 2026**), Warm Pavilion Beige Light & Floodlit Dark themes, a collapsible desktop sidebar (`⌘B`) / mobile slide-out drawer, `⌘K` Quick Switch Command Palette, hash URL routing, spoiler-free Share cards, and a built-in SemVer Changelog.

**Live Demo:** https://abhinav180104.github.io/ipl-tic-tac-toe/ · **Version:** `v2.0.0` · [Changelog](./CHANGELOG.md) · [Contributing](./CONTRIBUTING.md)

---

## Games

### 1. IPL Grid (Tic-Tac-Toe · 3×3)
Claim squares on a 3×3 grid by naming an IPL cricketer who matches both the intersecting row and column criteria:
- **vs. CPU**: Play against AI across **Easy** (~25% miss rate, top-tier players), **Medium** (~10% miss rate, tactical wins/blocks), and **Hard** (~2% miss rate, optimal Minimax + deeper squad knowledge).
- **Online 2P**: Real-time 2-device multiplayer powered by **PeerJS (WebRTC DataChannels)** with zero backend required — create a 5-character room code or share a `?room=XXXXX` invite link.
- **2P Pass & Play**: Local head-to-head on the same device.
- **Solo Grid**: Fill all 9 squares within 9 or 12 guesses.

### 2. IPL Bingo (4×4 Card Matching)
Match a stream of randomly drawn IPL cricketers to fill all 16 tiles (**Full House**) on a 4×4 grid:
- **Difficulty Tiers**: **Easy** (48-card star pool), **Medium** (42-card regulars), and **Hard** (38-card full archive).
- **Guaranteed Solvable**: Every 4×4 board (`Mixed`, `All Teams`, or `Active Teams Only`) guarantees every tile matches multiple players in the deck.
- **Pre-Draw Board Preview**: Inspect all 16 tiles first (**Shuffle Board** for a fresh layout), then click **Draw First Player** to start.
- **Risk/Reward & Shot Clock**: **Skip** safely discards 1 card, while a **Wrong Guess** burns **-2 cards** total. Includes a 4-stop Shot Clock slider (`15s` / `30s` / `45s` / `∞`).
- **Separate Stats & Reveal**: Per-difficulty `localStorage` records (`Wins`, `Losses`, `Streak`, `Best Cards Left`) and post-game **Reveal Matching Players** modal.

### 3. IPL Tenable (Top-10 Trivia · 3 Wickets)
Test your IPL memory across **45 ranked Top-10 lists**:
- **Categories**: **All-Time Records** (7), **Country Leaders** (18), and **Franchise Leaders** (20 — true per-franchise runs & wickets).
- **3 Wickets (Lives)**: Guess players in the Top 10 before losing all 3 wickets; duplicate guesses never cost a wicket.
- **Progress Tracking**: Fuzzy autocomplete without spoilers, Give Up / Replay / Next Puzzle controls, and `localStorage` completion tracking.

### 4. IPL Contexto (Similarity Hunt · 3 Tiers)
A *Contextinho*-inspired IPL player guessing game where you hunt down the secret cricketer (**Rank `#1`**) with unlimited guesses:
- **3 Difficulty Pools**: **Superstars** (`85+ matches` or Orange/Purple Cap / MVP winner, 119 players), **Stars** (`35+ matches`, 237 players), and **Hard** (`15+ matches`, 389 players). All 808 players remain guessable in every tier.
- **Teammate & Era Similarity Ranking**: Ranks all 808 players `#1..#808` using direct **teammate seasons** (`TEAM:YEAR`), shared franchises, active era overlap, IDF-weighted nationality, playing role (`Batter` / `Bowler` / `All-Rounder`), and career stats/awards.
- **Temperature Bars & Hints**: Color-coded proximity feedback (*Scorching / Hot / Warm / Cool / Cold*), a **Hint** button that reveals a player ranked halfway closer to `#1` (`x/2` or `(x+1)/2`), inline Rules toggle, emoji **Share** summary, and post-game **Top 15 Closest Cricketers** reveal.

### 5. IPL Career Path (Timeline · 3 Wickets)
Guess the IPL cricketer from their chronological franchise timeline (verified **100% unique** across all 808 players):
- **Evolving 3-Wicket Clues**: Start with franchises only → **Wicket 1** unlocks exact stint years → **Wicket 2** unlocks **Country & Playing Role**.
- **3 Difficulty Pools**: **Superstars** (`3+ teams & 60+ matches`), **Stars** (`2+ teams & 40+ matches`), and **Hard** (`2+ teams & 15+ matches`).
- **Post-Game Breakdown**: Reveals per-franchise runs & wickets on each stint plus streak tracking in `localStorage`.

### 6. IPL Missing XI (Iconic Lineups · 5 Wickets)
Guess the full lineups from **34 iconic IPL matches** (68 verified Playing XIs from [Cricsheet](https://cricsheet.org/)):
- **Categories**: **All 19 IPL Finals (2008–2026)**, **6 Playoff Classics**, and **9 League Classics**.
- **22 Players, One Search Box**: Name all 22 players from both Playing XIs together using upfront clues — batting order (`#1`–`#11`), role (`BAT`/`WK`/`AR`/`BOWL`), overseas badge, and exact match stat line.
- **5 Wickets & Country Hints**: Duplicates are free; after **3 wickets fall**, Country clues unlock for every remaining slot.
- **Progress Tracking**: Category progress bars, global match search, random unsolved picker, and `localStorage` best-score / completion tracking.

---

## Shared Criteria & Dataset
Data is updated through **IPL 2026** (**808 deduplicated players** from 1,243 [Cricsheet](https://cricsheet.org/) matches, enriched with [Wikidata](https://www.wikidata.org/) full names, `firstSeason`, `lastSeason`, `teamSeasons`, and fuzzy search aliases):
- **15 IPL Franchises**: 10 active (`CSK`, `MI`, `RCB`, `KKR`, `SRH`, `RR`, `DC`, `PBKS`, `GT`, `LSG`) + 5 classic/defunct (`DCH`, `PWI`, `KTK`, `RPS`, `GL`).
- **8 Nationalities**: `India`, `Australia`, `England`, `South Africa`, `West Indies`, `New Zealand`, `Sri Lanka`, `Afghanistan`.
- **15 Stat Milestones**: `4000+/2000+ Runs`, `500+ Runs in a Season`, `IPL Century`, `2+ Centuries`, `15+ Fifties`, `100+ Sixes`, `100+/50+ Wickets`, `20+ Wickets in a Season`, `100+ Matches`, `10+ Seasons`, `500+ Runs & 50+ Wickets`, `4+ Franchises`, and `Played in IPL 2008`.
- **3 IPL Awards**: **Orange Cap**, **Purple Cap**, and **IPL MVP** winners (2008–2026).

---

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS v4, Lucide Icons
- **Multiplayer**: PeerJS (WebRTC)
- **Testing**: Vitest (51 unit tests across 8 suites)
- **CI/CD & Hosting**: GitHub Pages with GitHub Actions CI, test-gated deploys & tag-triggered GitHub Releases

---

## Data Pipeline
- **Re-run scraper** (fetches Cricsheet IPL match archive + Wikidata full names & awards):
  ```bash
  npm run scrape
  ```
- **Validate dataset** (checks 808 unique players, zero duplicates/vandalism, ground-truth teams/awards, and solvable boards):
  ```bash
  npm run validate-data
  ```
- **Extract Missing XI matches** (builds `src/data/missingXiMatches.json` from Cricsheet match data):
  ```bash
  node scripts/extract_missing_xi.js
  ```

---

## Versioning & Releases
This project uses [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`) with `package.json` as the single source of truth, synced automatically with `src/data/version.js`, `src/data/changelog.js`, and [CHANGELOG.md](./CHANGELOG.md):

```bash
npm run version:check                                # Verify all version & changelog files match
npm run version:sync                                 # Re-sync version.js and CHANGELOG.md
npm run version:minor -- --from-git --title "Title"  # Bump version & draft notes from commits
node scripts/bump_version.js patch --dry-run --from-git  # Preview bump without writing files
```

Pushing a `vX.Y.Z` tag triggers `.github/workflows/release.yml` to verify checks and publish a GitHub Release automatically. See [CONTRIBUTING.md](./CONTRIBUTING.md) for branching, commit conventions, and the full release checklist.

---

## Local Development
```bash
npm install
npm run dev            # Start dev server
npm run version:check  # Verify version & changelog sync
npm test               # Run unit tests
npm run build          # Production build
```
