export const CONTEXTO_STORAGE_KEY = 'ipl-contexto-stats';

export function inferPlayerRole(player) {
  const matches = Math.max(player.matches || 1, 1);
  const runsPerMatch = (player.stats?.runs || 0) / matches;
  const wicketsPerMatch = (player.stats?.wickets || 0) / matches;
  if (wicketsPerMatch >= 0.55 && runsPerMatch < 12) return 'bowler';
  if (wicketsPerMatch >= 0.35 && runsPerMatch >= 10) return 'allrounder';
  return 'batter';
}

export function formatRoleLabel(role) {
  if (role === 'bowler') return 'Bowler';
  if (role === 'allrounder') return 'All-Rounder';
  return 'Batter';
}

export function computeSimilarity(target, candidate, options = {}) {
  if (!target || !candidate) return 0;
  if (target.id === candidate.id) return 1e9;

  // 1. Direct Teammate Seasons (teamSeasons intersection: 0..44)
  const targetTS = new Set(target.teamSeasons || []);
  const candTS = candidate.teamSeasons || [];
  let sharedTS = 0;
  for (const ts of candTS) {
    if (targetTS.has(ts)) sharedTS += 1;
  }
  let teammateScore = 0;
  if (sharedTS > 0) {
    const tsRecall = sharedTS / Math.max(targetTS.size, 1);
    const tsLogBonus = Math.min(1, Math.log1p(sharedTS) / Math.log1p(6));
    teammateScore = 44 * (0.18 + 0.42 * tsRecall + 0.4 * tsLogBonus);
  }

  // 2. Shared Franchise Any Era (0..14)
  const ta = new Set(target.teams || []);
  const tb = candidate.teams || [];
  let sharedTeams = 0;
  for (const t of tb) {
    if (ta.has(t)) sharedTeams += 1;
  }
  const franchiseScore =
    sharedTeams > 0 ? 14 * (0.45 + 0.55 * (sharedTeams / Math.max(ta.size, 1))) : 0;

  // 3. Active Era Overlap (firstSeason..lastSeason: 0..14)
  let eraScore = 0;
  if (
    target.firstSeason &&
    target.lastSeason &&
    candidate.firstSeason &&
    candidate.lastSeason
  ) {
    const overlapStart = Math.max(target.firstSeason, candidate.firstSeason);
    const overlapEnd = Math.min(target.lastSeason, candidate.lastSeason);
    const overlap = Math.max(0, overlapEnd - overlapStart + 1);
    const unionSpan =
      Math.max(target.lastSeason, candidate.lastSeason) -
      Math.min(target.firstSeason, candidate.firstSeason) +
      1;
    const midA = (target.firstSeason + target.lastSeason) / 2;
    const midB = (candidate.firstSeason + candidate.lastSeason) / 2;
    const midSim = Math.max(0, 1 - Math.abs(midA - midB) / 14);
    eraScore = 14 * (0.6 * (overlap / Math.max(unionSpan, 1)) + 0.4 * midSim);
  }

  // 4. IDF-Weighted Nationality (0..14)
  let countryScore = 0;
  if (target.country === candidate.country) {
    const countryCounts = options.countryCounts;
    const totalPlayers = options.totalPlayers || 808;
    const freq = countryCounts
      ? (countryCounts.get(target.country) || 1) / Math.max(totalPlayers, 1)
      : 0.15;
    const idf = Math.min(1, Math.max(0.38, 1 - freq * 1.1));
    countryScore = 14 * idf;
  }

  // 5. Playing Role & Profile (0..10)
  const ra = inferPlayerRole(target);
  const rb = inferPlayerRole(candidate);
  let roleCat = 0;
  if (ra === rb) roleCat = 1;
  else if (ra === 'allrounder' || rb === 'allrounder') roleCat = 0.45;

  const ma = Math.max(target.matches || 1, 1);
  const mb = Math.max(candidate.matches || 1, 1);
  const rpmA = Math.min((target.stats?.runs || 0) / ma, 45);
  const rpmB = Math.min((candidate.stats?.runs || 0) / mb, 45);
  const wpmA = Math.min((target.stats?.wickets || 0) / ma, 1.8);
  const wpmB = Math.min((candidate.stats?.wickets || 0) / mb, 1.8);
  const rpmDiff = Math.abs(rpmA - rpmB) / 45;
  const wpmDiff = Math.abs(wpmA - wpmB) / 1.8;
  const profileSim = Math.max(0, 1 - 0.5 * (rpmDiff + wpmDiff));
  const roleScore = 10 * (0.6 * roleCat + 0.4 * profileSim);

  // 6. Career Stature & Awards (0..8)
  const mSim = Math.max(
    0,
    1 - Math.abs(Math.log1p(target.matches || 0) - Math.log1p(candidate.matches || 0)) / Math.log1p(300)
  );
  const sSim = Math.max(
    0,
    1 - Math.abs((target.seasons || 0) - (candidate.seasons || 0)) / 19
  );
  const rSim = Math.max(
    0,
    1 - Math.abs(Math.log1p(target.stats?.runs || 0) - Math.log1p(candidate.stats?.runs || 0)) / Math.log1p(9500)
  );
  const wSim = Math.max(
    0,
    1 - Math.abs(Math.log1p(target.stats?.wickets || 0) - Math.log1p(candidate.stats?.wickets || 0)) / Math.log1p(250)
  );
  const statureScore = 5 * (0.35 * mSim + 0.25 * sSim + 0.2 * rSim + 0.2 * wSim);

  const awardKeys = ['orangeCap', 'purpleCap', 'mvp'];
  const awA = awardKeys.filter((k) => (target.awards?.[k] || []).length > 0);
  const awB = awardKeys.filter((k) => (candidate.awards?.[k] || []).length > 0);
  let awardScore = 0;
  if (awA.length > 0 && awB.length > 0) {
    const awASet = new Set(awA);
    let awInter = 0;
    for (const k of awB) {
      if (awASet.has(k)) awInter += 1;
    }
    const awUnion = awA.length + awB.length - awInter;
    awardScore = 3 * (awInter / awUnion);
  }

  return teammateScore + franchiseScore + eraScore + countryScore + roleScore + statureScore + awardScore;
}

export function buildRankingsForTarget(target, players) {
  const countryCounts = new Map();
  for (const p of players) {
    countryCounts.set(p.country, (countryCounts.get(p.country) || 0) + 1);
  }
  const options = { countryCounts, totalPlayers: players.length };

  const scored = players.map((player) => ({
    player,
    score: computeSimilarity(target, player, options),
  }));

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const matchDiff = (b.player.matches || 0) - (a.player.matches || 0);
    if (matchDiff !== 0) return matchDiff;
    return a.player.name.localeCompare(b.player.name);
  });

  const rankById = new Map();
  const orderedIds = [];
  for (let i = 0; i < scored.length; i += 1) {
    const id = scored[i].player.id;
    rankById.set(id, i + 1);
    orderedIds.push(id);
  }

  return {
    target,
    rankById,
    orderedIds,
    total: players.length,
  };
}

export function getRankTier(rank, total = 808) {
  if (rank === 1) {
    return { key: 'found', label: 'Found!', emoji: '🏆', barPct: 100 };
  }
  if (rank <= 15) {
    const t = 1 - (rank - 2) / 13;
    return { key: 'scorching', label: 'Scorching', emoji: '🟩', barPct: Math.round(82 + t * 14) };
  }
  if (rank <= 50) {
    const t = 1 - (rank - 16) / 34;
    return { key: 'hot', label: 'Hot', emoji: '🟩', barPct: Math.round(66 + t * 15) };
  }
  if (rank <= 150) {
    const t = 1 - (rank - 51) / 99;
    return { key: 'warm', label: 'Warm', emoji: '🟨', barPct: Math.round(45 + t * 20) };
  }
  if (rank <= 350) {
    const t = 1 - (rank - 151) / 199;
    return { key: 'cool', label: 'Cool', emoji: '🟧', barPct: Math.round(22 + t * 22) };
  }
  const denom = Math.max(total - 351, 1);
  const t = Math.max(0, 1 - (rank - 351) / denom);
  return { key: 'cold', label: 'Cold', emoji: '🟥', barPct: Math.round(6 + t * 15) };
}

function hasAnyAward(player) {
  const awards = player?.awards;
  if (!awards) return false;
  return (
    (awards.orangeCap?.length || 0) > 0 ||
    (awards.purpleCap?.length || 0) > 0 ||
    (awards.mvp?.length || 0) > 0
  );
}

export function getTargetPool(players, poolMode = 'superstars') {
  if (poolMode === 'superstars') {
    return [...players]
      .filter((p) => (p.matches || 0) >= 85 || hasAnyAward(p))
      .sort((a, b) => a.id.localeCompare(b.id));
  }
  const minMatches = poolMode === 'hard' ? 15 : 35;
  return [...players]
    .filter((p) => (p.matches || 0) >= minMatches)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function getTodayDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyPuzzleNumber(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const start = Date.UTC(2026, 0, 1);
  const current = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((current - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

function hashDateKey(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getDailyTarget(players, dateKey = getTodayDateKey()) {
  const pool = getTargetPool(players, 'standard');
  if (pool.length === 0) return players[0];
  const idx = hashDateKey(`ipl-contexto:${dateKey}`) % pool.length;
  return pool[idx];
}

export function getRandomTarget(players, poolMode = 'superstars', excludeIds = new Set()) {
  const pool = getTargetPool(players, poolMode);
  const available = pool.filter((p) => !excludeIds.has(p.id));
  const source = available.length > 0 ? available : pool;
  if (source.length === 0) return players[0];
  const idx = Math.floor(Math.random() * source.length);
  return source[idx];
}

export function getNextHintPlayerId(rankings, guessedIds, bestRank) {
  const { orderedIds, total } = rankings;
  if (!orderedIds || orderedIds.length < 2) return null;
  if (bestRank === 2) return null;

  const upperBound = bestRank ? Math.min(total, bestRank - 1) : total;
  const desiredRank = !bestRank
    ? Math.min(300, total)
    : Math.max(2, Math.ceil(bestRank / 2));

  for (let offset = 0; offset <= upperBound; offset += 1) {
    const closerRank = desiredRank - offset;
    if (closerRank >= 2 && closerRank <= upperBound) {
      const id = orderedIds[closerRank - 1];
      if (!guessedIds.has(id)) return id;
    }
    if (offset > 0) {
      const fartherRank = desiredRank + offset;
      if (fartherRank >= 2 && fartherRank <= upperBound) {
        const id = orderedIds[fartherRank - 1];
        if (!guessedIds.has(id)) return id;
      }
    }
  }

  return null;
}

export function buildShareText({ mode, puzzleNumber, won, guessCount, hintCount, guesses }) {
  let green = 0;
  let yellow = 0;
  let orange = 0;
  let red = 0;
  for (const g of guesses) {
    if (g.rank <= 50) green += 1;
    else if (g.rank <= 150) yellow += 1;
    else if (g.rank <= 350) orange += 1;
    else red += 1;
  }

  const header =
    mode === 'daily' ? `🏏 IPL Contexto #${puzzleNumber}` : '🏏 IPL Contexto (Unlimited)';
  const status = won
    ? `Solved in ${guessCount} guess${guessCount === 1 ? '' : 'es'}${
        hintCount > 0 ? ` (${hintCount} hint${hintCount === 1 ? '' : 's'})` : ''
      }!`
    : `Gave up after ${guessCount} guess${guessCount === 1 ? '' : 'es'}.`;
  const counts = `🟩${green} 🟨${yellow} 🟧${orange} 🟥${red}`;

  return `${header}\n${status}\n${counts}`;
}

export function loadContextoStats() {
  const empty = {
    dailyCompleted: {},
    totalWins: 0,
    bestGuesses: null,
    dailyStreak: 0,
    lastDailyDate: null,
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(CONTEXTO_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      dailyCompleted: parsed.dailyCompleted || {},
      totalWins: parsed.totalWins || 0,
      bestGuesses: parsed.bestGuesses ?? null,
      dailyStreak: parsed.dailyStreak || 0,
      lastDailyDate: parsed.lastDailyDate || null,
    };
  } catch {
    return empty;
  }
}

export function saveContextoStats(stats) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONTEXTO_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}
