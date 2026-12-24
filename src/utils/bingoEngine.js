import {
  TEAM_CRITERIA,
  COUNTRY_CRITERIA,
  STAT_CRITERIA,
  AWARD_CRITERIA,
  ALL_CRITERIA,
} from '../data/criteria.js';

export const BINGO_LINES = [
  // 4 rows
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  // 4 cols
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
  // 2 diagonals
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];

export const DEFAULT_DECK_SIZE = 40;
export const WRONG_GUESS_EXTRA_BURN = 1;
export const BINGO_STATS_STORAGE_KEY = 'ipl-bingo-stats';

const EMPTY_MODE_STATS = {
  wins: 0,
  losses: 0,
  streak: 0,
  bestRemaining: null,
};

function normalizeModeStats(raw) {
  return {
    wins: Number.isFinite(raw?.wins) ? raw.wins : 0,
    losses: Number.isFinite(raw?.losses) ? raw.losses : 0,
    streak: Number.isFinite(raw?.streak) ? raw.streak : 0,
    bestRemaining: typeof raw?.bestRemaining === 'number' ? raw.bestRemaining : null,
  };
}

function emptyAllStats() {
  return {
    'full-house': { ...EMPTY_MODE_STATS },
    line: { ...EMPTY_MODE_STATS },
  };
}

const FULL_HOUSE_INDICES = Array.from({ length: 16 }, (_, i) => i);

export function loadBingoStats() {
  if (typeof localStorage === 'undefined') {
    return emptyAllStats();
  }
  try {
    const raw = localStorage.getItem(BINGO_STATS_STORAGE_KEY);
    if (!raw) return emptyAllStats();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return emptyAllStats();
    return {
      'full-house': normalizeModeStats(parsed['full-house']),
      line: normalizeModeStats(parsed.line),
    };
  } catch {
    return emptyAllStats();
  }
}

export function saveBingoStats(stats) {
  if (typeof localStorage === 'undefined') return;
  try {
    const normalized = {
      'full-house': normalizeModeStats(stats?.['full-house']),
      line: normalizeModeStats(stats?.line),
    };
    localStorage.setItem(BINGO_STATS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota or security errors
  }
}

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickUnique(items, count) {
  return shuffle(items).slice(0, count);
}

function buildComboTile(teamA, teamB) {
  const [first, second] = [teamA, teamB].sort((a, b) =>
    a.code.localeCompare(b.code)
  );
  return {
    id: `combo:${first.code}+${second.code}`,
    type: 'combo',
    code: `${first.code} + ${second.code}`,
    label: `Played for ${first.code} & ${second.code}`,
    shortLabel: `${first.code} + ${second.code}`,
    teamCodes: [first.code, second.code],
    primaryColor: '#166534',
    match: (p) =>
      Array.isArray(p.teams) &&
      p.teams.includes(first.code) &&
      p.teams.includes(second.code),
  };
}

function getEligibleComboTiles(teams, players, minMatches) {
  const combos = [];
  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const tile = buildComboTile(teams[i], teams[j]);
      const matchCount = players.reduce(
        (acc, p) => (tile.match(p) ? acc + 1 : acc),
        0
      );
      if (matchCount >= minMatches) {
        combos.push(tile);
      }
    }
  }
  return combos;
}

function hasEnoughMatches(tile, players, minMatches) {
  let count = 0;
  for (let i = 0; i < players.length; i++) {
    if (tile.match(players[i])) {
      count++;
      if (count >= minMatches) return true;
    }
  }
  return false;
}

function selectTiles(players, preset, minMatchesPerTile) {
  if (preset === 'all-teams') {
    const teamTiles = TEAM_CRITERIA.slice(0, 15);
    const combos = getEligibleComboTiles(
      TEAM_CRITERIA,
      players,
      minMatchesPerTile
    );
    const chosenCombo = pickUnique(combos, 1);
    return shuffle([...teamTiles, ...chosenCombo]);
  }

  if (preset === 'active-teams') {
    const activeTeams = TEAM_CRITERIA.filter((t) => !t.isDefunct);
    const combos = getEligibleComboTiles(
      activeTeams,
      players,
      minMatchesPerTile
    );
    const chosenCombos = pickUnique(combos, Math.max(0, 16 - activeTeams.length));
    return shuffle([...activeTeams, ...chosenCombos]);
  }

  // 'mixed': 16 unique tiles drawn from ALL_CRITERIA
  // Balanced: 6-8 teams, 3-4 countries, 4-5 stats, 1-2 awards
  const eligibleTeams = TEAM_CRITERIA.filter((t) =>
    hasEnoughMatches(t, players, minMatchesPerTile)
  );
  const eligibleCountries = COUNTRY_CRITERIA.filter((t) =>
    hasEnoughMatches(t, players, minMatchesPerTile)
  );
  const eligibleStats = STAT_CRITERIA.filter((t) =>
    hasEnoughMatches(t, players, minMatchesPerTile)
  );
  const eligibleAwards = AWARD_CRITERIA.filter((t) =>
    hasEnoughMatches(t, players, minMatchesPerTile)
  );

  const selected = [
    ...pickUnique(eligibleTeams, Math.min(7, eligibleTeams.length)),
    ...pickUnique(eligibleCountries, Math.min(3, eligibleCountries.length)),
    ...pickUnique(eligibleStats, Math.min(4, eligibleStats.length)),
    ...pickUnique(eligibleAwards, Math.min(2, eligibleAwards.length)),
  ];

  // Top up from ALL_CRITERIA if any bucket was short
  if (selected.length < 16) {
    const usedIds = new Set(selected.map((t) => t.id));
    const remaining = shuffle(
      ALL_CRITERIA.filter(
        (t) =>
          !usedIds.has(t.id) && hasEnoughMatches(t, players, minMatchesPerTile)
      )
    );
    for (const tile of remaining) {
      if (selected.length >= 16) break;
      selected.push(tile);
      usedIds.add(tile.id);
    }
  }

  return shuffle(selected.slice(0, 16));
}

function buildDeckMatchesByTile(tiles, deck) {
  const map = {};
  for (const tile of tiles) {
    map[tile.id] = deck.filter((p) => tile.match(p));
  }
  return map;
}

export function generateBingoBoardAndDeck(
  players,
  { preset = 'mixed', deckSize = DEFAULT_DECK_SIZE, minMatchesPerTile = 2 } = {}
) {
  const maxAttempts = 25;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const tiles = selectTiles(players, preset, minMatchesPerTile);
    if (tiles.length !== 16) continue;

    const chosenPlayers = [];
    const chosenIds = new Set();

    // Order tiles by rarest match pool first so constrained tiles get seeded cleanly
    const tileOrder = [...tiles]
      .map((tile) => ({
        tile,
        pool: players.filter((p) => tile.match(p)),
      }))
      .sort((a, b) => a.pool.length - b.pool.length);

    let solvable = true;
    for (const { tile, pool } of tileOrder) {
      // Reuse already-picked players that match this tile first
      let matchCount = chosenPlayers.filter((p) => tile.match(p)).length;
      if (matchCount >= minMatchesPerTile) continue;

      const available = shuffle(pool.filter((p) => !chosenIds.has(p.id)));
      for (const candidate of available) {
        if (matchCount >= minMatchesPerTile) break;
        if (chosenPlayers.length >= deckSize) break;
        chosenPlayers.push(candidate);
        chosenIds.add(candidate.id);
        matchCount++;
      }

      if (matchCount < minMatchesPerTile) {
        solvable = false;
        break;
      }
    }

    if (!solvable) continue;

    // Fill remaining deck slots with random unique players
    const fillers = shuffle(players.filter((p) => !chosenIds.has(p.id)));
    for (const p of fillers) {
      if (chosenPlayers.length >= deckSize) break;
      chosenPlayers.push(p);
      chosenIds.add(p.id);
    }

    const deck = shuffle(chosenPlayers);
    const deckMatchesByTile = buildDeckMatchesByTile(tiles, deck);

    // Final verification: every tile has >= minMatchesPerTile in deck
    const allCovered = tiles.every(
      (t) => (deckMatchesByTile[t.id]?.length || 0) >= minMatchesPerTile
    );
    if (allCovered) {
      return { tiles, deck, deckMatchesByTile };
    }
  }

  throw new Error(
    `Unable to generate solvable bingo board for preset "${preset}"`
  );
}

export function createInitialBingoState(
  players,
  { preset = 'mixed', winMode = 'line', deckSize = DEFAULT_DECK_SIZE } = {}
) {
  const { tiles, deck, deckMatchesByTile } = generateBingoBoardAndDeck(
    players,
    { preset, deckSize }
  );

  return {
    preset,
    winMode,
    tiles,
    deck,
    deckMatchesByTile,
    deckIndex: 0,
    claimed: Array(16).fill(null),
    wrongGuesses: 0,
    skippedCount: 0,
    burnedCards: 0,
    status: 'playing',
    winningLine: null,
  };
}

export function checkBingoWin(claimed, winMode = 'line') {
  if (winMode === 'full-house') {
    return claimed.length === 16 && claimed.every(Boolean)
      ? [...FULL_HOUSE_INDICES]
      : null;
  }

  for (const line of BINGO_LINES) {
    if (line.every((idx) => Boolean(claimed[idx]))) {
      return line;
    }
  }
  return null;
}

export function applyBingoClaim(state, tileIndex) {
  if (
    !state ||
    state.status !== 'playing' ||
    typeof tileIndex !== 'number' ||
    tileIndex < 0 ||
    tileIndex >= state.tiles.length ||
    state.claimed[tileIndex] != null ||
    state.deckIndex >= state.deck.length
  ) {
    return { state, outcome: 'ignored', player: null };
  }

  const currentPlayer = state.deck[state.deckIndex];
  if (!currentPlayer) {
    return { state, outcome: 'ignored', player: null };
  }

  const alreadyClaimed = state.claimed.some(
    (entry) => entry?.player?.id === currentPlayer.id
  );
  if (alreadyClaimed) {
    return { state, outcome: 'ignored', player: null };
  }

  const tile = state.tiles[tileIndex];
  const nextDeckIndex = state.deckIndex + 1;

  if (tile.match(currentPlayer)) {
    const nextClaimed = [...state.claimed];
    nextClaimed[tileIndex] = { player: currentPlayer };
    const winningLine = checkBingoWin(nextClaimed, state.winMode);

    let nextStatus = 'playing';
    if (winningLine) {
      nextStatus = 'won';
    } else if (nextDeckIndex >= state.deck.length) {
      nextStatus = 'lost';
    }

    return {
      state: {
        ...state,
        claimed: nextClaimed,
        deckIndex: nextDeckIndex,
        status: nextStatus,
        winningLine,
      },
      outcome: 'correct',
      player: currentPlayer,
    };
  }

  const wrongDeckIndex = Math.min(
    state.deck.length,
    state.deckIndex + 1 + WRONG_GUESS_EXTRA_BURN
  );
  const actualExtraBurned = Math.max(0, wrongDeckIndex - state.deckIndex - 1);
  const nextStatus = wrongDeckIndex >= state.deck.length ? 'lost' : 'playing';
  return {
    state: {
      ...state,
      deckIndex: wrongDeckIndex,
      wrongGuesses: state.wrongGuesses + 1,
      burnedCards: (state.burnedCards || 0) + actualExtraBurned,
      status: nextStatus,
    },
    outcome: 'wrong',
    extraBurned: actualExtraBurned,
    burnedPlayer:
      actualExtraBurned > 0 ? state.deck[state.deckIndex + 1] || null : null,
    player: currentPlayer,
  };
}

export function applyBingoSkip(state) {
  if (
    !state ||
    state.status !== 'playing' ||
    state.deckIndex >= state.deck.length
  ) {
    return { state, outcome: 'ignored' };
  }

  const nextDeckIndex = state.deckIndex + 1;
  const nextStatus = nextDeckIndex >= state.deck.length ? 'lost' : 'playing';

  return {
    state: {
      ...state,
      deckIndex: nextDeckIndex,
      skippedCount: state.skippedCount + 1,
      status: nextStatus,
    },
    outcome: 'skipped',
  };
}
