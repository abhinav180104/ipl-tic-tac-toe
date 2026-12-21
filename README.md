# IPL Grid — Cricket Tic-Tac-Toe

A responsive **IPL Tic-Tac-Toe** web app (inspired by Immaculate Grid / Tiki-Taka-Toe) built with React, Vite, Tailwind CSS, and PeerJS. Claim squares on the 3×3 grid by naming an IPL cricketer who matches both the intersecting row and column criteria.

**Live Demo:** https://abhinav180104.github.io/ipl-tic-tac-toe/

---

## Features

### 4 Game Modes
- **vs. CPU**: Play against an AI opponent across **Easy** (~25% miss rate, top-tier players), **Medium** (~10% miss rate, tactical wins/blocks), and **Hard** (~2% miss rate, optimal Minimax + deeper squad knowledge).
- **Online 2P**: Real-time 2-device multiplayer powered by **PeerJS (WebRTC DataChannels)** with zero backend required — create a 5-character room code or share a 1-click `?room=XXXXX` invite link.
- **2P Pass & Play**: Local head-to-head on the same device.
- **Solo Grid**: Fill all 9 squares within 9 or 12 guesses.

### Rich Axis Criteria & Board Mixes
- **15 IPL Franchises**: All 10 active teams (`CSK`, `MI`, `RCB`, `KKR`, `SRH`, `RR`, `DC`, `PBKS`, `GT`, `LSG`) plus 5 classic/defunct franchises (`DCH`, `PWI`, `KTK`, `RPS`, `GL`).
- **8 Nationalities**: `India`, `Australia`, `England`, `South Africa`, `West Indies`, `New Zealand`, `Sri Lanka`, `Afghanistan`.
- **Stat Milestones**: `4000+ Runs`, `2000+ Runs`, `500+ Runs in a Season`, `IPL Century`, `100+ Sixes`, `100+ Wickets`, `50+ Wickets`, `20+ Wickets in a Season`, and `100+ Matches`.
- **IPL Awards**: **Orange Cap**, **Purple Cap**, and **IPL MVP** winners (2008–2025).
- **Board Presets**: **Mixed** (Teams + Countries + Stats + Awards), **All Teams**, and **Active Teams Only** — every generated board guarantees ≥ 3 valid players per cell.

### Gameplay & UI
- **Full-Name Fuzzy Search**: 811 IPL cricketers (774 enriched with full names via Cricsheet + Wikidata, plus short-name and nickname aliases) with hint-free autocomplete and duplicate-player prevention.
- **Light & Dark Mode**: Cricket-ground themed Home Page, clean editorial 4×4 grid, optional 30s turn timer, and post-game **Reveal Possible Answers** with career/season stats and award badges.

---

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS v4, Lucide Icons
- **Multiplayer**: PeerJS (WebRTC)
- **Testing**: Vitest
- **Hosting**: GitHub Pages via GitHub Actions

---

## Data Pipeline
- **Re-run scraper** (fetches Cricsheet IPL match archive 2008–present + Wikidata full names & awards):
  ```bash
  npm run scrape
  ```
- **Validate dataset** (checks 811 players, ground-truth teams/awards, and 150 generated boards):
  ```bash
  npm run validate-data
  ```

---

## Local Development
```bash
npm install
npm run dev      # Start dev server
npm test         # Run unit tests
npm run build    # Production build
```
