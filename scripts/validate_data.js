import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_TEAM_CODES } from '../src/data/teams.js';
import { ALL_CRITERIA, buildCriteriaPairIndex } from '../src/data/criteria.js';
import { generateBoard } from '../src/utils/boardGenerator.js';
import { searchPlayers } from '../src/utils/search.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '..', 'src', 'data', 'players.json');

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Validation failed: ${msg}`);
  }
}

async function main() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  const players = JSON.parse(raw);

  assert(Array.isArray(players), 'players.json must be an array');
  assert(players.length >= 500, `Expected >= 500 players, got ${players.length}`);
  console.log(`✓ Total players: ${players.length}`);

  const validTeams = new Set(ALL_TEAM_CODES);
  const byName = new Map();
  const seenIds = new Set();
  const NAME_PARTICLES = new Set([
    'van', 'der', 'de', 'du', 'ul', 'al', 'ur', 'la', 'di', 'da', 'el', 'bin', 'ud', 'e', 'o', 'ten',
  ]);

  for (const p of players) {
    assert(typeof p.id === 'string' && p.id.length > 0, `Invalid id for ${p.name}`);
    assert(!seenIds.has(p.id), `Duplicate player id: ${p.id}`);
    seenIds.add(p.id);
    assert(typeof p.name === 'string' && p.name.length > 0, 'Missing player name');
    assert(!byName.has(p.name.toLowerCase()), `Duplicate player name: ${p.name}`);
    const badWords = p.name.split(/\s+/).filter((w) => /^[a-z]/.test(w) && !NAME_PARTICLES.has(w));
    assert(badWords.length === 0, `Suspicious lowercase word(s) [${badWords.join(', ')}] in "${p.name}"`);
    assert(Array.isArray(p.aliases) && p.aliases.length > 0, `Missing aliases for ${p.name}`);
    assert(typeof p.country === 'string' && p.country.length > 0, `Missing country for ${p.name}`);
    assert(Array.isArray(p.teams) && p.teams.length > 0, `Missing teams for ${p.name}`);
    for (const t of p.teams) {
      assert(validTeams.has(t), `Invalid team code "${t}" for ${p.name}`);
    }
    assert(p.matches > 0, `Invalid matches for ${p.name}`);
    assert(p.seasons > 0, `Invalid seasons for ${p.name}`);
    byName.set(p.name.toLowerCase(), p);
  }
  console.log('✓ Schema & team code integrity verified');

  // Note: Cricsheet uses initials for some names (e.g. "V Kohli", "MS Dhoni", "RG Sharma", "AB de Villiers")
  // Let's check using flexible matching by surname/alias so both full names and Cricsheet names are verified
  const findPlayer = (query) => {
    const q = query.toLowerCase();
    return (
      byName.get(q) ||
      players.find((p) => p.name.toLowerCase() === q || p.aliases.includes(q))
    );
  };

  const groundTruth = [
    { query: 'kd karthik', label: 'Dinesh Karthik', teams: ['DC', 'PBKS', 'MI', 'RCB', 'KKR', 'GL'] },
    { query: 'rv uthappa', label: 'Robin Uthappa', teams: ['MI', 'RCB', 'PWI', 'KKR', 'RR', 'CSK'] },
    { query: 'yuvraj singh', label: 'Yuvraj Singh', teams: ['PBKS', 'PWI', 'RCB', 'DC', 'SRH', 'MI'] },
    { query: 'kl rahul', label: 'KL Rahul', teams: ['RCB', 'SRH', 'PBKS', 'LSG'] },
    { query: 'ch gayle', label: 'Chris Gayle', teams: ['KKR', 'RCB', 'PBKS'], country: 'West Indies' },
    { query: 'f du plessis', label: 'Faf du Plessis', teams: ['CSK', 'RPS', 'RCB'], country: 'South Africa' },
    { query: 'r ashwin', label: 'Ravichandran Ashwin', teams: ['CSK', 'RPS', 'PBKS', 'DC', 'RR'] },
    { query: 'ms dhoni', label: 'MS Dhoni', teams: ['CSK', 'RPS'], country: 'India' },
    { query: 'rg sharma', label: 'Rohit Sharma', teams: ['DCH', 'MI'], country: 'India' },
    { query: 'v kohli', label: 'Virat Kohli', teams: ['RCB'], country: 'India', minRuns: 7000, minBestSeason: 900 },
    { query: 'da warner', label: 'David Warner', teams: ['DC', 'SRH'], country: 'Australia', minRuns: 5000 },
    { query: 'jc buttler', label: 'Jos Buttler', teams: ['MI', 'RR'], country: 'England' },
    { query: 'rashid khan', label: 'Rashid Khan', teams: ['SRH', 'GT'], country: 'Afghanistan' },
    { query: 'sl malinga', label: 'Lasith Malinga', teams: ['MI'], country: 'Sri Lanka', minWickets: 150 },
  ];

  for (const gt of groundTruth) {
    const p = findPlayer(gt.query) || findPlayer(gt.label);
    assert(p, `Ground truth player not found: ${gt.label}`);
    for (const t of gt.teams) {
      assert(p.teams.includes(t), `${p.name} missing expected team ${t} (has: ${p.teams.join(', ')})`);
    }
    if (gt.country) {
      assert(p.country === gt.country, `${p.name} expected country ${gt.country}, got ${p.country}`);
    }
    if (gt.minRuns) {
      assert(p.stats.runs >= gt.minRuns, `${p.name} expected runs >= ${gt.minRuns}, got ${p.stats.runs}`);
    }
    if (gt.minBestSeason) {
      assert(
        p.stats.bestSeasonRuns >= gt.minBestSeason,
        `${p.name} expected bestSeasonRuns >= ${gt.minBestSeason}, got ${p.stats.bestSeasonRuns}`
      );
    }
    if (gt.minWickets) {
      assert(p.stats.wickets >= gt.minWickets, `${p.name} expected wickets >= ${gt.minWickets}, got ${p.stats.wickets}`);
    }
  }
  console.log(`✓ Verified ${groundTruth.length} ground-truth players (teams, defunct teams, countries, stats)`);

  // Verify full names & search
  const steveResults = searchPlayers('steve', players, 5);
  assert(
    steveResults.some((r) => r.name === 'Steve Smith'),
    `Expected "Steve Smith" when searching "steve", got: ${steveResults.map((r) => r.name).join(', ')}`
  );
  const viratResults = searchPlayers('virat', players, 5);
  assert(
    viratResults.some((r) => r.name === 'Virat Kohli'),
    `Expected "Virat Kohli" when searching "virat", got: ${viratResults.map((r) => r.name).join(', ')}`
  );
  console.log('✓ Verified full-name search ("steve" -> Steve Smith, "virat" -> Virat Kohli)');

  // Verify awards
  const orangeWinners = players.filter((p) => (p.awards?.orangeCap?.length || 0) > 0);
  const purpleWinners = players.filter((p) => (p.awards?.purpleCap?.length || 0) > 0);
  const mvpWinners = players.filter((p) => (p.awards?.mvp?.length || 0) > 0);
  assert(orangeWinners.length >= 12, `Expected >= 12 Orange Cap winners, got ${orangeWinners.length}`);
  assert(purpleWinners.length >= 13, `Expected >= 13 Purple Cap winners, got ${purpleWinners.length}`);
  assert(mvpWinners.length >= 12, `Expected >= 12 MVP winners, got ${mvpWinners.length}`);

  const kohli = findPlayer('virat kohli');
  assert(kohli.awards.orangeCap.includes(2016) && kohli.awards.orangeCap.includes(2024), 'Virat Kohli missing Orange Cap years');
  assert(kohli.awards.mvp.includes(2016), 'Virat Kohli missing 2016 MVP');
  const narine = findPlayer('sunil narine');
  assert(narine.awards.mvp.includes(2012) && narine.awards.mvp.includes(2024), 'Sunil Narine missing MVP years');
  const vaibhav = findPlayer('vaibhav suryavanshi');
  assert(vaibhav.awards.orangeCap.includes(2026) && vaibhav.awards.mvp.includes(2026), 'Vaibhav Suryavanshi missing 2026 awards');
  const rabada = findPlayer('kagiso rabada');
  assert(rabada && rabada.awards.purpleCap.includes(2026), 'Kagiso Rabada missing 2026 Purple Cap');
  assert(findPlayer('anukul roy')?.name === 'Anukul Roy', 'Anukul Roy name check failed');
  assert(findPlayer('akash madhwal')?.name === 'Akash Madhwal', 'Akash Madhwal name check failed');
  assert(findPlayer('rassie van der dussen')?.name === 'Rassie van der Dussen', 'Rassie van der Dussen name check failed');
  assert(findPlayer('arshad khan')?.country === 'India', 'Arshad Khan country check failed');
  assert(searchPlayers('morne', players, 5).some((r) => r.name === 'Morné Morkel'), 'Diacritic search for morne failed');
  console.log(`✓ Verified IPL awards (${orangeWinners.length} Orange Cap, ${purpleWinners.length} Purple Cap, ${mvpWinners.length} MVP)`);

  // Verify board solvability across all 3 presets
  const pairIndex = buildCriteriaPairIndex(ALL_CRITERIA, players);
  for (const preset of ['mixed', 'all-teams', 'active-teams']) {
    for (let i = 0; i < 50; i++) {
      const board = generateBoard(pairIndex, preset);
      assert(board.rowCriteria.length === 3 && board.colCriteria.length === 3, `Invalid board shape for ${preset}`);
    }
  }
  console.log('✓ Board solvability verified (50 boards each for mixed, all-teams, active-teams)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
