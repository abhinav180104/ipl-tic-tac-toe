# IPL Tic-Tac-Toe

A sleek, responsive **IPL Tic-Tac-Toe** web app (inspired by Immaculate Grid / Tiki-Taka-Toe) featuring all **10 active** and **5 defunct** IPL franchises, **nationalities**, and **career/season stat milestones**.

## Features
- **Game Modes**:
  - **vs. CPU (Default)**: Easy (~25% miss rate, top-tier players), Medium (~10% miss rate, tactical blocks/wins), and Hard (~2% miss rate, optimal minimax + deeper squad knowledge).
  - **2-Player Pass & Play**: Local 2P head-to-head.
  - **Solo Grid**: Fill all 9 cells within 9 or 12 guesses.
- **Board Mix Presets**:
  - **Mixed**: Teams (Active + Defunct) + Countries + Stat Milestones (`4000+ Runs`, `20+ Wickets in a Season`, `IPL Century`, `100+ Sixes`, etc.).
  - **All Teams**: All 15 IPL franchises (`CSK`, `MI`, `RCB`, `KKR`, `SRH`, `RR`, `DC`, `PBKS`, `GT`, `LSG`, `DCH`, `PWI`, `KTK`, `RPS`, `GL`).
  - **Active Teams**: The 10 current IPL franchises.
- **Post-Game Answer Reveal**: Click any cell after the game ends to inspect all valid cricketers with their country, matches, runs, wickets, and best season stats.

## Data Pipeline
- **Re-run scraper**:
  ```bash
  npm run scrape
  ```
- **Validate dataset**:
  ```bash
  npm run validate-data
  ```

## Development
```bash
npm install
npm run dev
```
