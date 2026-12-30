export const MISSING_XI_MAX_LIVES = 5;
const STORAGE_KEY = 'ipl-missing-xi-progress-v2';

export function createInitialMissingXiState(match) {
  return {
    match,
    teams: match.teams,
    foundIds: [],
    missedPlayers: [],
    livesLeft: MISSING_XI_MAX_LIVES,
    maxLives: MISSING_XI_MAX_LIVES,
    status: 'playing', // 'playing' | 'won' | 'lost'
  };
}

export function applyMissingXiGuess(state, player) {
  if (!state || state.status !== 'playing' || !player) {
    return { outcome: 'ignored', state };
  }

  const alreadyFound = state.foundIds.includes(player.id);
  const alreadyMissed = state.missedPlayers.some((p) => p.id === player.id);
  if (alreadyFound || alreadyMissed) {
    return { outcome: 'duplicate', state };
  }

  const totalPlayers = state.teams.reduce((sum, t) => sum + t.xi.length, 0);

  for (const team of state.teams) {
    const slot = team.xi.find((entry) => entry.id === player.id);
    if (slot) {
      const foundIds = [...state.foundIds, player.id];
      const won = foundIds.length >= totalPlayers;
      return {
        outcome: 'correct',
        slot,
        teamCode: team.code,
        state: {
          ...state,
          foundIds,
          status: won ? 'won' : 'playing',
        },
      };
    }
  }

  const missedPlayers = [...state.missedPlayers, player];
  const livesLeft = Math.max(0, state.livesLeft - 1);
  return {
    outcome: 'wrong',
    state: {
      ...state,
      missedPlayers,
      livesLeft,
      status: livesLeft === 0 ? 'lost' : 'playing',
    },
  };
}

export function giveUpMissingXi(state) {
  if (!state || state.status !== 'playing') return state;
  return {
    ...state,
    livesLeft: 0,
    status: 'lost',
  };
}

export function loadMissingXiProgress() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveMissingXiProgress(progress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy errors
  }
}
