import {
  TEAM_CRITERIA,
  COUNTRY_CRITERIA,
  STAT_CRITERIA,
  AWARD_CRITERIA,
  ALL_CRITERIA,
} from '../data/criteria.js';

export const BINGO_DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: 'Easy',
    description: '237 IPL stars · 48-card deck',
    minMatches: 35,
    deckSize: 48,
    minMatchesPerTile: 3,
    extraBurn: 1,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    description: '389 regulars · 42-card deck',
    minMatches: 15,
    deckSize: 42,
    minMatchesPerTile: 2,
    extraBurn: 1,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    description: 'All 808 players · 38-card deck',
    minMatches: 0,
    deckSize: 38,
    minMatchesPerTile: 2,
    extraBurn: 1,
  },
};

export const DEFAULT_DECK_SIZE = 42;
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
    easy: { ...EMPTY_MODE_STATS },
    medium: { ...EMPTY_MODE_STATS },
    hard: { ...EMPTY_MODE_STATS },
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
      easy: normalizeModeStats(parsed.easy),
      medium: normalizeModeStats(parsed.medium),
      hard: normalizeModeStats(parsed.hard),
    };
  } catch {
    return emptyAllStats();
  }
}

export function saveBingoStats(stats) {
  if (typeof localStorage === 'undefined') return;
  try {
    const normalized = {
      easy: normalizeModeStats(stats?.easy),
      medium: normalizeModeStats(stats?.medium),
      hard: normalizeModeStats(stats?.hard),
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

  const usedStatGroups = new Set();
  const chosenStats = [];
  for (const stat of shuffle(eligibleStats)) {
    if (chosenStats.length >= 4) break;
    if (stat.statGroup && usedStatGroups.has(stat.statGroup)) continue;
    chosenStats.push(stat);
    if (stat.statGroup) usedStatGroups.add(stat.statGroup);
  }

  const selected = [
    ...pickUnique(eligibleTeams, Math.min(7, eligibleTeams.length)),
    ...pickUnique(eligibleCountries, Math.min(3, eligibleCountries.length)),
    ...chosenStats,
    ...pickUnique(eligibleAwards, Math.min(2, eligibleAwards.length)),
  ];

  // Top up from ALL_CRITERIA if any bucket was short
  if (selected.length < 16) {
    const usedIds = new Set(selected.map((t) => t.id));
    const remaining = shuffle(
      ALL_CRITERIA.filter(
        (t) =>
          !usedIds.has(t.id) &&
          (!t.statGroup || !usedStatGroups.has(t.statGroup)) &&
          hasEnoughMatches(t, players, minMatchesPerTile)
      )
    );
    for (const tile of remaining) {
      if (selected.length >= 16) break;
      if (tile.statGroup && usedStatGroups.has(tile.statGroup)) continue;
      selected.push(tile);
      usedIds.add(tile.id);
      if (tile.statGroup) usedStatGroups.add(tile.statGroup);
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
  { preset = 'mixed', difficulty = 'medium', deckSize, minMatchesPerTile } = {}
) {
  const cfg = BINGO_DIFFICULTIES[difficulty] || BINGO_DIFFICULTIES.medium;
  const effectiveDeckSize = deckSize ?? cfg.deckSize;
  const effectiveMinMatches = minMatchesPerTile ?? cfg.minMatchesPerTile;
  const filteredPool = players.filter((p) => (p.matches || 0) >= cfg.minMatches);
  const playerPool = filteredPool.length >= effectiveDeckSize ? filteredPool : players;
  const maxAttempts = 25;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let tiles = selectTiles(playerPool, preset, effectiveMinMatches);
    if (tiles.length !== 16) {
      tiles = selectTiles(playerPool, preset, Math.min(2, effectiveMinMatches));
    }
    if (tiles.length !== 16) continue;

    const chosenPlayers = [];
    const chosenIds = new Set();

    // Order tiles by rarest match pool first so constrained tiles get seeded cleanly
    const tileOrder = [...tiles]
      .map((tile) => ({
        tile,
        pool: playerPool.filter((p) => tile.match(p)),
      }))
      .sort((a, b) => a.pool.length - b.pool.length);

    let solvable = true;
    for (const { tile, pool } of tileOrder) {
      const targetForTile = Math.min(effectiveMinMatches, pool.length);
      if (targetForTile < 2) {
        solvable = false;
        break;
      }

      // Reuse already-picked players that match this tile first
      let matchCount = chosenPlayers.filter((p) => tile.match(p)).length;
      if (matchCount >= targetForTile) continue;

      const available = shuffle(pool.filter((p) => !chosenIds.has(p.id)));
      for (const candidate of available) {
        if (matchCount >= targetForTile) break;
        if (chosenPlayers.length >= effectiveDeckSize) break;
        chosenPlayers.push(candidate);
        chosenIds.add(candidate.id);
        matchCount++;
      }

      if (matchCount < targetForTile) {
        solvable = false;
        break;
      }
    }

    if (!solvable) continue;

    // Fill remaining deck slots with random unique players
    const fillers = shuffle(playerPool.filter((p) => !chosenIds.has(p.id)));
    for (const p of fillers) {
      if (chosenPlayers.length >= effectiveDeckSize) break;
      chosenPlayers.push(p);
      chosenIds.add(p.id);
    }

    const deck = shuffle(chosenPlayers);
    const deckMatchesByTile = buildDeckMatchesByTile(tiles, deck);

    // Final verification: every tile has >= 2 matches in deck
    const allCovered = tiles.every(
      (t) => (deckMatchesByTile[t.id]?.length || 0) >= 2
    );
    if (allCovered) {
      return { tiles, deck, deckMatchesByTile };
    }
  }

  throw new Error(
    `Unable to generate solvable bingo board for preset "${preset}" and difficulty "${difficulty}"`
  );
}

export function createInitialBingoState(
  players,
  { preset = 'mixed', difficulty = 'medium', deckSize } = {}
) {
  const { tiles, deck, deckMatchesByTile } = generateBingoBoardAndDeck(
    players,
    { preset, difficulty, deckSize }
  );

  return {
    preset,
    difficulty,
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

export function checkBingoWin(claimed) {
  return claimed.length === 16 && claimed.every(Boolean)
    ? [...FULL_HOUSE_INDICES]
    : null;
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
    const winningLine = checkBingoWin(nextClaimed);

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
