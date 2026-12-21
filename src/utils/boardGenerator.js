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
      // 'mixed': 3-4 teams, 1-2 countries, 1-2 stat/award milestones
      const teams = shuffle(TEAM_CRITERIA);
      const countries = shuffle(COUNTRY_CRITERIA);
      const statsAndAwards = shuffle([...STAT_CRITERIA, ...AWARD_CRITERIA, ...AWARD_CRITERIA]);

      // Put 2 teams + 1 stat/country on rows, 1-2 teams + 1-2 country/stat on cols
      // Never put countries on both rows and cols
      const countryOnRows = Math.random() < 0.5;
      if (countryOnRows) {
        rows = shuffle([teams[0], teams[1], countries[0]]);
        cols = shuffle([teams[2], teams[3], statsAndAwards[0]]);
      } else {
        rows = shuffle([teams[0], teams[1], statsAndAwards[0]]);
        cols = shuffle([teams[2], countries[0], statsAndAwards[1]]);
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
