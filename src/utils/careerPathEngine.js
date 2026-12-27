import { formatRoleLabel, inferPlayerRole } from './contextoEngine.js';

export const CAREER_PATH_MAX_LIVES = 3;
export const CAREER_PATH_STORAGE_KEY = 'ipl-careerpath-stats';

export function buildCareerStints(player) {
  if (!player) return [];
  const rawList = Array.isArray(player.teamSeasons) ? player.teamSeasons : [];
  const seen = new Set();
  const entries = [];

  for (const item of rawList) {
    const [teamCode, rawYr] = String(item).split(':');
    const yrNum = Number(rawYr);
    if (!teamCode || !Number.isFinite(yrNum) || yrNum <= 0) continue;
    const year = yrNum === 2007 ? 2008 : yrNum;
    const key = `${year}:${teamCode}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({ year, teamCode });
  }

  entries.sort((a, b) => a.year - b.year || a.teamCode.localeCompare(b.teamCode));

  const stints = [];
  for (const { year, teamCode } of entries) {
    const prev = stints[stints.length - 1];
    if (prev && prev.teamCode === teamCode) {
      prev.endYear = year;
      prev.yearLabel =
        prev.startYear === prev.endYear
          ? String(prev.startYear)
          : `${prev.startYear}–${prev.endYear}`;
    } else {
      stints.push({
        teamCode,
        startYear: year,
        endYear: year,
        yearLabel: String(year),
      });
    }
  }

  return stints;
}

function getStintSignature(player) {
  return buildCareerStints(player)
    .map((s) => `${s.teamCode}:${s.startYear}-${s.endYear}`)
    .join('>');
}

export function getCareerPathPool(players, poolMode = 'superstars') {
  const sigCounts = new Map();
  for (const p of players) {
    const sig = getStintSignature(p);
    if (!sig) continue;
    sigCounts.set(sig, (sigCounts.get(sig) || 0) + 1);
  }

  let minTeams = 3;
  let minMatches = 60;
  if (poolMode === 'standard') {
    minTeams = 2;
    minMatches = 40;
  } else if (poolMode === 'hard') {
    minTeams = 2;
    minMatches = 15;
  }

  return [...players]
    .filter((p) => {
      if ((p.teams?.length || 0) < minTeams) return false;
      if ((p.matches || 0) < minMatches) return false;
      const sig = getStintSignature(p);
      return sig.length > 0 && sigCounts.get(sig) === 1;
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function getRandomCareerPathTarget(
  players,
  poolMode = 'superstars',
  excludeIds = new Set()
) {
  const pool = getCareerPathPool(players, poolMode);
  const available = pool.filter((p) => !excludeIds.has(p.id));
  const source = available.length > 0 ? available : pool;
  if (source.length === 0) return players[0];
  return source[Math.floor(Math.random() * source.length)];
}

export function createInitialCareerPathState(player) {
  return {
    target: player,
    stints: buildCareerStints(player),
    wrongGuesses: [],
    livesLeft: CAREER_PATH_MAX_LIVES,
    maxLives: CAREER_PATH_MAX_LIVES,
    status: 'playing', // 'playing' | 'won' | 'lost'
  };
}

export function applyCareerPathGuess(state, guessedPlayer) {
  if (!state || state.status !== 'playing' || !guessedPlayer) {
    return { state, outcome: 'ignored' };
  }

  if (state.wrongGuesses.some((p) => p.id === guessedPlayer.id)) {
    return { state, outcome: 'duplicate' };
  }

  if (guessedPlayer.id === state.target.id) {
    return {
      state: {
        ...state,
        status: 'won',
      },
      outcome: 'correct',
    };
  }

  const nextWrong = [...state.wrongGuesses, guessedPlayer];
  const nextLives = Math.max(0, state.livesLeft - 1);
  return {
    state: {
      ...state,
      wrongGuesses: nextWrong,
      livesLeft: nextLives,
      status: nextLives <= 0 ? 'lost' : 'playing',
    },
    outcome: 'wrong',
  };
}

export function giveUpCareerPath(state) {
  if (!state || state.status !== 'playing') return state;
  return {
    ...state,
    status: 'lost',
  };
}

export function getCareerPathClues(state) {
  if (!state) {
    return {
      wicketsLost: 0,
      showYears: false,
      showCountryAndRole: false,
      country: '',
      role: '',
    };
  }
  const wicketsLost = state.maxLives - state.livesLeft;
  const isFinished = state.status !== 'playing';
  return {
    wicketsLost,
    showYears: isFinished || wicketsLost >= 1,
    showCountryAndRole: isFinished || wicketsLost >= 2,
    country: state.target.country || '',
    role: formatRoleLabel(inferPlayerRole(state.target)),
  };
}

export function loadCareerPathStats() {
  const empty = {
    totalSolved: 0,
    totalPlayed: 0,
    currentStreak: 0,
    bestStreak: 0,
  };
  if (typeof localStorage === 'undefined') return empty;
  try {
    const raw = localStorage.getItem(CAREER_PATH_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      totalSolved: parsed.totalSolved || 0,
      totalPlayed: parsed.totalPlayed || 0,
      currentStreak: parsed.currentStreak || 0,
      bestStreak: parsed.bestStreak || 0,
    };
  } catch {
    return empty;
  }
}

export function saveCareerPathStats(stats) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CAREER_PATH_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}
