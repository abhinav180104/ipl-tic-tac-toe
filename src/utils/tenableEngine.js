import { ACTIVE_TEAM_CODES, TEAMS } from '../data/teams.js';

export const TENABLE_MAX_LIVES = 3;
export const TENABLE_PROGRESS_STORAGE_KEY = 'ipl-tenable-progress';

const COUNTRY_META = {
  India: { flag: '🇮🇳', code: 'IND' },
  Australia: { flag: '🇦🇺', code: 'AUS' },
  England: { flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', code: 'ENG' },
  'South Africa': { flag: '🇿🇦', code: 'RSA' },
  'West Indies': { flag: '🌴', code: 'WI' },
  'New Zealand': { flag: '🇳🇿', code: 'NZ' },
  'Sri Lanka': { flag: '🇱🇰', code: 'SL' },
};

const ALL_TIME_PUZZLES = [
  {
    id: 'all-time-runs',
    title: 'All-Time IPL Run-Scorers',
    subtitle: 'Top 10 career run-scorers (2008–2026)',
    category: 'all-time',
    statLabel: 'runs',
    filter: () => true,
    getValue: (p) => p.stats?.runs || 0,
  },
  {
    id: 'all-time-wickets',
    title: 'All-Time IPL Wicket-Takers',
    subtitle: 'Top 10 career wicket-takers (2008–2026)',
    category: 'all-time',
    statLabel: 'wkts',
    filter: () => true,
    getValue: (p) => p.stats?.wickets || 0,
  },
  {
    id: 'most-sixes',
    title: 'Most IPL Sixes',
    subtitle: 'Top 10 career six-hitters (2008–2026)',
    category: 'all-time',
    statLabel: 'sixes',
    filter: () => true,
    getValue: (p) => p.stats?.sixes || 0,
  },
  {
    id: 'most-matches',
    title: 'Most IPL Matches Played',
    subtitle: 'Top 10 players by career appearances',
    category: 'all-time',
    statLabel: 'matches',
    filter: () => true,
    getValue: (p) => p.matches || 0,
  },
  {
    id: 'most-fifties',
    title: 'Most IPL Fifties',
    subtitle: 'Top 10 players by career half-centuries',
    category: 'all-time',
    statLabel: '50s',
    filter: () => true,
    getValue: (p) => p.stats?.fifties || 0,
  },
  {
    id: 'overseas-runs',
    title: 'Top Overseas Run-Scorers',
    subtitle: 'Most career IPL runs by non-Indian players',
    category: 'all-time',
    statLabel: 'runs',
    filter: (p) => p.country !== 'India',
    getValue: (p) => p.stats?.runs || 0,
  },
  {
    id: 'overseas-sixes',
    title: 'Most Sixes (Overseas)',
    subtitle: 'Most career IPL sixes by non-Indian players',
    category: 'all-time',
    statLabel: 'sixes',
    filter: (p) => p.country !== 'India',
    getValue: (p) => p.stats?.sixes || 0,
  },
];

const COUNTRY_CONFIG = [
  { country: 'India', stats: ['runs', 'wickets', 'sixes'] },
  { country: 'Australia', stats: ['runs', 'wickets', 'sixes'] },
  { country: 'England', stats: ['runs', 'wickets', 'sixes'] },
  { country: 'South Africa', stats: ['runs', 'wickets', 'sixes'] },
  { country: 'West Indies', stats: ['runs', 'wickets'] },
  { country: 'New Zealand', stats: ['runs', 'sixes'] },
  { country: 'Sri Lanka', stats: ['runs', 'wickets'] },
];

const STAT_META = {
  runs: { title: 'Run-Scorers', subtitle: 'career IPL runs', label: 'runs', getValue: (p) => p.stats?.runs || 0 },
  wickets: { title: 'Wicket-Takers', subtitle: 'career IPL wickets', label: 'wkts', getValue: (p) => p.stats?.wickets || 0 },
  sixes: { title: 'Six-Hitters', subtitle: 'career IPL sixes', label: 'sixes', getValue: (p) => p.stats?.sixes || 0 },
};

const COUNTRY_PUZZLES = COUNTRY_CONFIG.flatMap(({ country, stats }) =>
  stats.map((statKey) => {
    const meta = STAT_META[statKey];
    const cMeta = COUNTRY_META[country];
    return {
      id: `country-${cMeta.code.toLowerCase()}-${statKey}`,
      title: `${country}: Top ${meta.title}`,
      subtitle: `Most ${meta.subtitle} by ${country} players`,
      category: 'country',
      country,
      flag: cMeta.flag,
      statLabel: meta.label,
      filter: (p) => p.country === country,
      getValue: meta.getValue,
    };
  })
);

const FRANCHISE_PUZZLES = ACTIVE_TEAM_CODES.flatMap((code) => {
  const team = TEAMS[code];
  return [
    {
      id: `franchise-${code.toLowerCase()}-runs`,
      title: `${code}: Top Run-Scorers`,
      subtitle: `Most IPL runs scored for ${team.name}`,
      category: 'franchise',
      teamCode: code,
      statLabel: 'runs',
      filter: (p) => (p.teamStats?.[code]?.runs || 0) > 0,
      getValue: (p) => p.teamStats?.[code]?.runs || 0,
    },
    {
      id: `franchise-${code.toLowerCase()}-wickets`,
      title: `${code}: Top Wicket-Takers`,
      subtitle: `Most IPL wickets taken for ${team.name}`,
      category: 'franchise',
      teamCode: code,
      statLabel: 'wkts',
      filter: (p) => (p.teamStats?.[code]?.wickets || 0) > 0,
      getValue: (p) => p.teamStats?.[code]?.wickets || 0,
    },
  ];
});

export const TENABLE_PUZZLES = [
  ...ALL_TIME_PUZZLES,
  ...COUNTRY_PUZZLES,
  ...FRANCHISE_PUZZLES,
];

export function getTenableTop10(puzzle, players) {
  return [...players]
    .filter((p) => puzzle.filter(p))
    .sort((a, b) => {
      const diff = puzzle.getValue(b) - puzzle.getValue(a);
      if (diff !== 0) return diff;
      const matchDiff = (b.matches || 0) - (a.matches || 0);
      if (matchDiff !== 0) return matchDiff;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 10)
    .map((player, idx) => ({
      rank: idx + 1,
      player,
      value: puzzle.getValue(player),
    }));
}

export function createInitialTenableState(puzzle, players) {
  const answers = getTenableTop10(puzzle, players);
  const top10Ids = new Set(answers.map((a) => a.player.id));
  const tenthValue = answers[9]?.value;
  const tiedForTenth =
    tenthValue != null
      ? players.filter(
          (p) =>
            !top10Ids.has(p.id) &&
            puzzle.filter(p) &&
            puzzle.getValue(p) === tenthValue
        )
      : [];
  return {
    puzzle,
    answers,
    tiedForTenth,
    foundIds: [],
    missedPlayers: [],
    livesLeft: TENABLE_MAX_LIVES,
    maxLives: TENABLE_MAX_LIVES,
    status: 'playing', // 'playing' | 'won' | 'lost'
  };
}

export function applyTenableGuess(state, player) {
  if (!state || state.status !== 'playing' || !player) {
    return { state, outcome: 'ignored' };
  }

  if (
    state.foundIds.includes(player.id) ||
    state.missedPlayers.some((p) => p.id === player.id)
  ) {
    return { state, outcome: 'duplicate' };
  }

  const hit = state.answers.find((a) => a.player.id === player.id);
  if (hit) {
    const nextFoundIds = [...state.foundIds, player.id];
    const nextStatus = nextFoundIds.length === state.answers.length ? 'won' : 'playing';
    return {
      state: {
        ...state,
        foundIds: nextFoundIds,
        status: nextStatus,
      },
      outcome: 'correct',
      rank: hit.rank,
      value: hit.value,
      player: hit.player,
    };
  }

  // Allow any player tied for #10 to claim the 10th slot if #10 is still open
  const tenthSlot = state.answers[9];
  const isTiedForTenth =
    tenthSlot &&
    !state.foundIds.includes(tenthSlot.player.id) &&
    (state.tiedForTenth || []).some((p) => p.id === player.id);
  if (isTiedForTenth) {
    const nextAnswers = [...state.answers];
    nextAnswers[9] = { rank: 10, player, value: tenthSlot.value };
    const nextFoundIds = [...state.foundIds, player.id];
    const nextStatus = nextFoundIds.length === nextAnswers.length ? 'won' : 'playing';
    return {
      state: {
        ...state,
        answers: nextAnswers,
        foundIds: nextFoundIds,
        status: nextStatus,
      },
      outcome: 'correct',
      rank: 10,
      value: tenthSlot.value,
      player,
    };
  }

  const nextMissed = [...state.missedPlayers, player];
  const nextLives = Math.max(0, state.livesLeft - 1);
  const nextStatus = nextLives <= 0 ? 'lost' : 'playing';

  return {
    state: {
      ...state,
      missedPlayers: nextMissed,
      livesLeft: nextLives,
      status: nextStatus,
    },
    outcome: 'wrong',
    player,
  };
}

export function getTenableRungHint(player, puzzleCategory, wicketsLost = 0, teamCode = null) {
  if (wicketsLost <= 0 || !player) {
    return { showValue: false, clues: [] };
  }

  const era =
    player.firstSeason && player.lastSeason
      ? player.firstSeason === player.lastSeason
        ? String(player.firstSeason)
        : `${player.firstSeason}–${player.lastSeason}`
      : null;

  let franchiseEra = era;
  if (puzzleCategory === 'franchise' && teamCode && Array.isArray(player.teamSeasons)) {
    const prefix = `${teamCode}:`;
    const yrs = player.teamSeasons
      .filter((ts) => ts.startsWith(prefix))
      .map((ts) => Number(ts.slice(prefix.length)))
      .filter((y) => Number.isFinite(y) && y > 0)
      .sort((a, b) => a - b);
    if (yrs.length === 1) franchiseEra = String(yrs[0]);
    else if (yrs.length > 1) franchiseEra = `${yrs[0]}–${yrs[yrs.length - 1]}`;
  }

  const primaryTeam = player.teams?.[0] || null;

  const clues = [];
  if (puzzleCategory === 'country') {
    if (era) clues.push(era);
    if (wicketsLost >= 2 && primaryTeam) clues.push(primaryTeam);
  } else {
    if (player.country) clues.push(player.country);
    if (wicketsLost >= 2) {
      const targetEra = puzzleCategory === 'franchise' ? franchiseEra : era;
      if (targetEra) clues.push(targetEra);
    }
  }

  return { showValue: true, clues };
}

export function giveUpTenable(state) {
  if (!state || state.status !== 'playing') return state;
  return {
    ...state,
    status: 'lost',
  };
}

export function loadTenableProgress() {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(TENABLE_PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveTenableProgress(progress) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(TENABLE_PROGRESS_STORAGE_KEY, JSON.stringify(progress || {}));
  } catch {
    // Ignore storage quota or security errors
  }
}
