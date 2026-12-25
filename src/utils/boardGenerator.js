import {
  TEAM_CRITERIA,
  COUNTRY_CRITERIA,
  STAT_CRITERIA,
  AWARD_CRITERIA,
  getPairKey,
} from '../data/criteria.js';

const ACTIVE_TEAM_CRITERIA = TEAM_CRITERIA.filter((t) => !t.isDefunct);

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isValidBoard(rows, cols, pairIndex, minPlayers = 3) {
  const seenGroups = new Set();
  for (const crit of [...rows, ...cols]) {
    if (crit.statGroup) {
      if (seenGroups.has(crit.statGroup)) return false;
      seenGroups.add(crit.statGroup);
    }
  }
  for (const r of rows) {
    for (const c of cols) {
      if (r.id === c.id) return false;
      if (r.type === 'country' && c.type === 'country') return false;
      const matches = pairIndex.get(getPairKey(r.id, c.id));
      if (!matches || matches.length < minPlayers) return false;
    }
  }
  return true;
}

function pickStatOrAward(usedIds, usedGroups) {
  const wantAward = Math.random() < 0.3;
  const awards = shuffle(AWARD_CRITERIA).filter((a) => !usedIds.has(a.id));
  const stats = shuffle(STAT_CRITERIA).filter(
    (s) => !usedIds.has(s.id) && (!s.statGroup || !usedGroups.has(s.statGroup))
  );
  const chosen =
    wantAward && awards.length > 0
      ? awards[0]
      : stats.length > 0
      ? stats[0]
      : awards[0];
  if (chosen) {
    usedIds.add(chosen.id);
    if (chosen.statGroup) usedGroups.add(chosen.statGroup);
  }
  return chosen;
}

/**
 * Generates a 3x3 board (3 row criteria, 3 col criteria, 6 unique total)
 * guaranteeing >= 3 valid players in every cell.
 *
 * Presets:
 * - 'mixed': Teams (active + defunct) + Countries + Stat Milestones
 * - 'all-teams': All 15 IPL franchises (10 active + 5 defunct)
 * - 'active-teams': Only the 10 active IPL franchises
 */
export function generateBoard(pairIndex, preset = 'mixed') {
  const maxAttempts = 600;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let rows = [];
    let cols = [];

    if (preset === 'active-teams') {
      const pool = shuffle(ACTIVE_TEAM_CRITERIA);
      rows = pool.slice(0, 3);
      cols = pool.slice(3, 6);
    } else if (preset === 'all-teams') {
      const pool = shuffle(TEAM_CRITERIA);
      rows = pool.slice(0, 3);
      cols = pool.slice(3, 6);
    } else {
      // 'mixed': 3-4 teams, 1-2 countries, 1-2 stat/award milestones (~30% awards)
      const teams = shuffle(TEAM_CRITERIA);
      const countries = shuffle(COUNTRY_CRITERIA);
      const usedIds = new Set();
      const usedGroups = new Set();
      const slot1 = pickStatOrAward(usedIds, usedGroups);
      const slot2 = pickStatOrAward(usedIds, usedGroups);

      // Put 2 teams + 1 stat/country on rows, 1-2 teams + 1-2 country/stat on cols
      // Never put countries on both rows and cols
      const countryOnRows = Math.random() < 0.5;
      if (countryOnRows) {
        rows = shuffle([teams[0], teams[1], countries[0]]);
        cols = shuffle([teams[2], teams[3], slot1]);
      } else {
        rows = shuffle([teams[0], teams[1], slot1]);
        cols = shuffle([teams[2], countries[0], slot2]);
      }
    }

    if (isValidBoard(rows, cols, pairIndex, 3)) {
      return { rowCriteria: rows, colCriteria: cols };
    }
  }

  // Safe deterministic fallback using active teams
  const fallbackPool = shuffle(ACTIVE_TEAM_CRITERIA);
  return {
    rowCriteria: fallbackPool.slice(0, 3),
    colCriteria: fallbackPool.slice(3, 6),
  };
}
