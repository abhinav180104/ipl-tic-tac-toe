import { TEAMS } from './teams.js';

export const TEAM_CRITERIA = Object.values(TEAMS).map((team) => ({
  id: `team:${team.code}`,
  type: 'team',
  code: team.code,
  label: team.name,
  shortLabel: team.code,
  isDefunct: team.isDefunct,
  years: team.years,
  primaryColor: team.primaryColor,
  secondaryColor: team.secondaryColor,
  accentColor: team.accentColor,
  glowColor: team.glowColor,
  match: (player) => player.teams.includes(team.code),
}));

export const COUNTRY_CRITERIA = [
  {
    id: 'country:India',
    type: 'country',
    code: 'IND',
    label: 'India',
    shortLabel: 'IND',
    flag: '🇮🇳',
    accentColor: '#38BDF8',
    match: (p) => p.country === 'India',
  },
  {
    id: 'country:Australia',
    type: 'country',
    code: 'AUS',
    label: 'Australia',
    shortLabel: 'AUS',
    flag: '🇦🇺',
    accentColor: '#FACC15',
    match: (p) => p.country === 'Australia',
  },
  {
    id: 'country:England',
    type: 'country',
    code: 'ENG',
    label: 'England',
    shortLabel: 'ENG',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    accentColor: '#60A5FA',
    match: (p) => p.country === 'England',
  },
  {
    id: 'country:South Africa',
    type: 'country',
    code: 'RSA',
    label: 'South Africa',
    shortLabel: 'RSA',
    flag: '🇿🇦',
    accentColor: '#34D399',
    match: (p) => p.country === 'South Africa',
  },
  {
    id: 'country:West Indies',
    type: 'country',
    code: 'WI',
    label: 'West Indies',
    shortLabel: 'WI',
    flag: '🌴',
    accentColor: '#F472B6',
    match: (p) => p.country === 'West Indies',
  },
  {
    id: 'country:New Zealand',
    type: 'country',
    code: 'NZ',
    label: 'New Zealand',
    shortLabel: 'NZ',
    flag: '🇳🇿',
    accentColor: '#CBD5E1',
    match: (p) => p.country === 'New Zealand',
  },
  {
    id: 'country:Sri Lanka',
    type: 'country',
    code: 'SL',
    label: 'Sri Lanka',
    shortLabel: 'SL',
    flag: '🇱🇰',
    accentColor: '#818CF8',
    match: (p) => p.country === 'Sri Lanka',
  },
  {
    id: 'country:Afghanistan',
    type: 'country',
    code: 'AFG',
    label: 'Afghanistan',
    shortLabel: 'AFG',
    flag: '🇦🇫',
    accentColor: '#38BDF8',
    match: (p) => p.country === 'Afghanistan',
  },
];

export const STAT_CRITERIA = [
  {
    id: 'stat:4000-runs',
    type: 'stat',
    statGroup: 'runs',
    code: '4000+ RUNS',
    label: '4000+ Career Runs',
    shortLabel: '4000+ Runs',
    accentColor: '#FBBF24',
    match: (p) => (p.stats?.runs || 0) >= 4000,
  },
  {
    id: 'stat:2000-runs',
    type: 'stat',
    statGroup: 'runs',
    code: '2000+ RUNS',
    label: '2000+ Career Runs',
    shortLabel: '2000+ Runs',
    accentColor: '#F59E0B',
    match: (p) => (p.stats?.runs || 0) >= 2000,
  },
  {
    id: 'stat:500-season',
    type: 'stat',
    statGroup: 'season-runs',
    code: '500+ / SSN',
    label: '500+ Runs in a Season',
    shortLabel: '500+ Runs (Ssn)',
    accentColor: '#FB923C',
    match: (p) => (p.stats?.bestSeasonRuns || 0) >= 500,
  },
  {
    id: 'stat:century',
    type: 'stat',
    statGroup: 'centuries',
    code: '100+ SCORE',
    label: 'IPL Century',
    shortLabel: 'IPL Century',
    accentColor: '#FDE047',
    match: (p) => (p.stats?.hundreds || 0) >= 1,
  },
  {
    id: 'stat:2-centuries',
    type: 'stat',
    statGroup: 'centuries',
    code: '2+ 100s',
    label: '2+ IPL Centuries',
    shortLabel: '2+ Centuries',
    accentColor: '#FDE047',
    match: (p) => (p.stats?.hundreds || 0) >= 2,
  },
  {
    id: 'stat:15-fifties',
    type: 'stat',
    statGroup: 'fifties',
    code: '15+ 50s',
    label: '15+ IPL Fifties',
    shortLabel: '15+ Fifties',
    accentColor: '#F59E0B',
    match: (p) => (p.stats?.fifties || 0) >= 15,
  },
  {
    id: 'stat:100-sixes',
    type: 'stat',
    statGroup: 'sixes',
    code: '100+ SIXES',
    label: '100+ Career Sixes',
    shortLabel: '100+ Sixes',
    accentColor: '#F472B6',
    match: (p) => (p.stats?.sixes || 0) >= 100,
  },
  {
    id: 'stat:100-wickets',
    type: 'stat',
    statGroup: 'wickets',
    code: '100+ WKTS',
    label: '100+ Career Wickets',
    shortLabel: '100+ Wkts',
    accentColor: '#34D399',
    match: (p) => (p.stats?.wickets || 0) >= 100,
  },
  {
    id: 'stat:50-wickets',
    type: 'stat',
    statGroup: 'wickets',
    code: '50+ WKTS',
    label: '50+ Career Wickets',
    shortLabel: '50+ Wkts',
    accentColor: '#2DD4BF',
    match: (p) => (p.stats?.wickets || 0) >= 50,
  },
  {
    id: 'stat:20-wickets-season',
    type: 'stat',
    statGroup: 'season-wickets',
    code: '20+ WKTS / SSN',
    label: '20+ Wickets in a Season',
    shortLabel: '20+ Wkts (Ssn)',
    accentColor: '#22D3EE',
    match: (p) => (p.stats?.bestSeasonWickets || 0) >= 20,
  },
  {
    id: 'stat:100-matches',
    type: 'stat',
    statGroup: 'matches',
    code: '100+ MATCHES',
    label: '100+ IPL Matches',
    shortLabel: '100+ Matches',
    accentColor: '#A78BFA',
    match: (p) => (p.matches || 0) >= 100,
  },
  {
    id: 'stat:10-seasons',
    type: 'stat',
    statGroup: 'seasons',
    code: '10+ SEASONS',
    label: '10+ IPL Seasons',
    shortLabel: '10+ Seasons',
    accentColor: '#A78BFA',
    match: (p) => (p.seasons || 0) >= 10,
  },
  {
    id: 'stat:500r-50w',
    type: 'stat',
    statGroup: 'allrounder',
    code: '500R+50W',
    label: '500+ Runs & 50+ Wickets',
    shortLabel: '500R & 50W',
    accentColor: '#14B8A6',
    match: (p) => (p.stats?.runs || 0) >= 500 && (p.stats?.wickets || 0) >= 50,
  },
  {
    id: 'stat:4-franchises',
    type: 'stat',
    statGroup: 'franchises',
    code: '4+ TEAMS',
    label: 'Played for 4+ Franchises',
    shortLabel: '4+ Franchises',
    accentColor: '#60A5FA',
    match: (p) => (p.teams?.length || 0) >= 4,
  },
  {
    id: 'stat:ipl-2008',
    type: 'stat',
    statGroup: 'era',
    code: 'IPL 2008',
    label: 'Played in IPL 2008',
    shortLabel: 'IPL 2008 OG',
    accentColor: '#F59E0B',
    match: (p) => p.firstSeason != null && p.firstSeason <= 2008,
  },
];

export const AWARD_CRITERIA = [
  {
    id: 'award:orange-cap',
    type: 'award',
    code: 'ORANGE CAP',
    label: 'Orange Cap Winner',
    shortLabel: 'Orange Cap',
    primaryColor: '#EA580C',
    match: (p) => (p.awards?.orangeCap?.length || 0) > 0,
  },
  {
    id: 'award:purple-cap',
    type: 'award',
    code: 'PURPLE CAP',
    label: 'Purple Cap Winner',
    shortLabel: 'Purple Cap',
    primaryColor: '#7C3AED',
    match: (p) => (p.awards?.purpleCap?.length || 0) > 0,
  },
  {
    id: 'award:mvp',
    type: 'award',
    code: 'IPL MVP',
    label: 'IPL MVP Winner',
    shortLabel: 'IPL MVP',
    primaryColor: '#D97706',
    match: (p) => (p.awards?.mvp?.length || 0) > 0,
  },
];

export const ALL_CRITERIA = [
  ...TEAM_CRITERIA,
  ...COUNTRY_CRITERIA,
  ...STAT_CRITERIA,
  ...AWARD_CRITERIA,
];

export function getPairKey(rowId, colId) {
  return `${rowId}||${colId}`;
}

/**
 * Precomputes a Map<"rowId||colId", Player[]> sorted by matches descending.
 */
export function buildCriteriaPairIndex(criteria, players) {
  const index = new Map();
  const sortedPlayers = [...players].sort((a, b) => b.matches - a.matches);

  for (let i = 0; i < criteria.length; i++) {
    const c1 = criteria[i];
    const p1 = sortedPlayers.filter((p) => c1.match(p));
    for (let j = 0; j < criteria.length; j++) {
      if (i === j) continue;
      const c2 = criteria[j];
      if (c1.type === 'country' && c2.type === 'country') continue;
      const overlap = p1.filter((p) => c2.match(p));
      index.set(getPairKey(c1.id, c2.id), overlap);
    }
  }
  return index;
}
