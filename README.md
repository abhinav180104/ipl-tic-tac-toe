# IPL Games — IPL Grid & IPL Bingo

A responsive cricket trivia web app featuring **two standalone IPL games** sharing a single dataset (updated through **IPL 2026**), franchise crests, Light & Dark themes, and an editorial cricket-ground aesthetic.

**Live Demo:** https://abhinav180104.github.io/ipl-tic-tac-toe/

---

## Games

### 1. IPL Grid (Tic-Tac-Toe · 3×3)
Claim squares on a 3×3 grid by naming an IPL cricketer who matches both the intersecting row and column criteria:
- **vs. CPU**: Play against AI across **Easy** (~25% miss rate, top-tier players), **Medium** (~10% miss rate, tactical wins/blocks), and **Hard** (~2% miss rate, optimal Minimax + deeper squad knowledge).
- **Online 2P**: Real-time 2-device multiplayer powered by **PeerJS (WebRTC DataChannels)** with zero backend required — create a 5-character room code or share a `?room=XXXXX` invite link.
- **2P Pass & Play**: Local head-to-head on the same device.
- **Solo Grid**: Fill all 9 squares within 9 or 12 guesses.

### 2. IPL Bingo (4×4 Card Matching)
Match a stream of randomly drawn IPL cricketers to a 4×4 grid of 16 unique condition tiles:
- **Guaranteed Solvable**: Every 4×4 board (`Mixed`, `All Teams`, or `Active Teams Only`) comes with a shuffled **40-unique-player deck** where every tile matches at least 2 players in the deck.
- **Pre-Draw Board Preview**: Scan all 16 tiles first (**Shuffle Board** if you want a fresh layout), then click **Draw First Player** to start the deck and timer.
- **Hint-Free Player Card**: Shows only the cricketer's full name and deck progress (no teams, nationality, stats, or awards revealed).
- **Win Modes**: Toggle between **Line Bingo** (first 4-in-a-row) and **Full House** (all 16 tiles filled).
- **Controls & Stats**: Skip Player button, optional **15s shot clock** (auto-skips on timeout), separate `localStorage` stats (`Wins`, `Losses`, `Streak`, `Best Cards Left`), and post-game **Reveal Matching Players** modal.

---

## Shared Criteria & Dataset
Data is updated through **IPL 2026** (808 deduplicated players enriched via [Cricsheet](https://cricsheet.org/) and [Wikidata](https://www.wikidata.org/), with full-name and short-name fuzzy search aliases):
- **15 IPL Franchises**: 10 active (`CSK`, `MI`, `RCB`, `KKR`, `SRH`, `RR`, `DC`, `PBKS`, `GT`, `LSG`) + 5 classic/defunct (`DCH`, `PWI`, `KTK`, `RPS`, `GL`).
- **8 Nationalities**: `India`, `Australia`, `England`, `South Africa`, `West Indies`, `New Zealand`, `Sri Lanka`, `Afghanistan`.
- **9 Stat Milestones**: `4000+ Runs`, `2000+ Runs`, `500+ Runs in a Season`, `IPL Century`, `100+ Sixes`, `100+ Wickets`, `50+ Wickets`, `20+ Wickets in a Season`, `100+ Matches`.
- **3 IPL Awards**: **Orange Cap**, **Purple Cap**, and **IPL MVP** winners (2008–2026).

---

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS v4, Lucide Icons
- **Multiplayer**: PeerJS (WebRTC)
- **Testing**: Vitest
- **Hosting**: GitHub Pages via GitHub Actions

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

---

## Local Development
```bash
npm install
npm run dev      # Start dev server
npm test         # Run unit tests
npm run build    # Production build
```
