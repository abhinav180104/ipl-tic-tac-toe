import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PLAYERS_PATH = path.join(ROOT_DIR, 'src', 'data', 'players.json');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'missingXiMatches.json');
const CRICSHEET_DIR = '/tmp/cricsheet_ipl';

// Curated iconic IPL matches to extract from Cricsheet
const CURATED_MATCHES = [
  // FINALS
  { id: '2008-final-rr-csk', category: 'finals', date: '2008-06-01', headline: 'Sohail Tanvir hits winning runs as RR win inaugural title' },
  { id: '2009-final-dch-rcb', category: 'finals', date: '2009-05-24', headline: 'Kumble takes 4/16 in vain as Deccan Chargers defend 143' },
  { id: '2010-final-csk-mi', category: 'finals', date: '2010-04-25', headline: 'Raina 57* powers CSK to their maiden IPL trophy' },
  { id: '2011-final-csk-rcb', category: 'finals', date: '2011-05-28', headline: 'Murali Vijay 95 leads CSK to back-to-back titles' },
  { id: '2012-final-kkr-csk', category: 'finals', date: '2012-05-27', headline: 'Bisla 89* stuns CSK as KKR chase 191 for first crown' },
  { id: '2013-final-mi-csk', category: 'finals', date: '2013-05-26', headline: 'Pollard 60* rescues MI from 52/4 to win first title' },
  { id: '2014-final-kkr-kxip', category: 'finals', date: '2014-06-01', headline: 'Manish Pandey 94 chases down Saha’s 115* thriller' },
  { id: '2015-final-mi-csk', category: 'finals', date: '2015-05-24', teams: ['MI', 'CSK'], headline: 'Rohit 50 (26) & Simmons 68 power MI to 202/5 and 2nd title' },
  { id: '2016-final-srh-rcb', category: 'finals', date: '2016-05-29', headline: 'SRH defend 208 against Gayle, Kohli & ABD at Chinnaswamy' },
  { id: '2017-final-mi-rps', category: 'finals', date: '2017-05-21', headline: 'MI defend 129 to beat RPS by 1 run in final-ball drama' },
  { id: '2018-final-csk-srh', category: 'finals', date: '2018-05-27', teams: ['CSK', 'SRH'], headline: 'Shane Watson blasts 117* (57) in CSK’s fairy-tale comeback' },
  { id: '2019-final-mi-csk', category: 'finals', date: '2019-05-12', headline: 'Malinga traps Shardul LBW last ball — MI win by 1 run' },
  { id: '2020-final-mi-dc', category: 'finals', date: '2020-11-10', teams: ['MI', 'DC'], headline: 'Boult 3/30 & Rohit 68 seal MI’s dominant 5th IPL crown' },
  { id: '2021-final-csk-kkr', category: 'finals', date: '2021-10-15', teams: ['CSK', 'KKR'], headline: 'Faf du Plessis 86 (59) powers CSK to their 4th IPL trophy' },
  { id: '2022-final-gt-rr', category: 'finals', date: '2022-05-29', headline: 'Hardik 3/17 & 34 guides debutants GT to the trophy' },
  { id: '2023-final-csk-gt', category: 'finals', date: '2023-05-29', headline: 'Jadeja smashes 6, 4 off Mohit Sharma on final 2 balls' },
  { id: '2024-final-kkr-srh', category: 'finals', date: '2024-05-26', headline: 'Starc & Russell bowl out SRH for 113 in one-sided final' },
  { id: '2025-final', category: 'finals', season: '2025', stage: 'Final', headline: 'RCB lift their maiden IPL trophy with a 6-run win over PBKS' },
  { id: '2026-final-rcb-gt', category: 'finals', date: '2026-05-31', teams: ['RCB', 'GT'], headline: 'RCB chase 156 with 12 balls to spare for back-to-back titles' },

  // PLAYOFF CLASSICS
  { id: '2014-q2-kxip-csk', category: 'playoffs', date: '2014-05-30', headline: 'Sehwag 122 vs Raina’s ferocious 87 (25) at Wankhede' },
  { id: '2016-q1-rcb-gl', category: 'playoffs', date: '2016-05-24', headline: 'AB de Villiers 79* pulls off heist from 29/5' },
  { id: '2018-q1-csk-srh', category: 'playoffs', date: '2018-05-22', headline: 'Faf du Plessis 67* takes CSK home from 92/7' },
  { id: '2022-q2-rr-rcb', category: 'playoffs', date: '2022-05-27', headline: 'Jos Buttler 106* powers RR into the final' },
  { id: '2023-q2-gt-mi', category: 'playoffs', date: '2023-05-26', headline: 'Shubman Gill blasts 129 (60) to knock out MI' },
  { id: '2021-q2-kkr-dc', category: 'playoffs', date: '2021-10-13', headline: 'KKR survive final-over chaos against DC at Sharjah' },

  // LEAGUE CLASSICS
  { id: '2008-opener-kkr-rcb', category: 'league', date: '2008-04-18', headline: 'Brendon McCullum 158* lights up the first-ever IPL match' },
  { id: '2013-rcb-pwi-263', category: 'league', date: '2013-04-23', headline: 'Chris Gayle smashes record 175* (66) as RCB post 263/5' },
  { id: '2014-mi-rr-190', category: 'league', date: '2014-05-25', teams: ['MI', 'RR'], headline: 'Corey Anderson 95* & Tare last-ball six qualify MI' },
  { id: '2017-kkr-rcb-49', category: 'league', date: '2017-04-23', teams: ['KKR', 'RCB'], headline: 'KKR bowl out RCB for the lowest-ever IPL total: 49' },
  { id: '2020-rr-kxip-tewatia', category: 'league', date: '2020-09-27', teams: ['RR', 'PBKS'], headline: 'Tewatia hits 5 sixes off Cottrell in record 224 chase' },
  { id: '2020-mi-kxip-dso', category: 'league', date: '2020-10-18', teams: ['MI', 'PBKS'], headline: 'Historic Double Super Over thriller in Dubai' },
  { id: '2023-kkr-gt-rinku', category: 'league', date: '2023-04-09', headline: 'Rinku Singh hits 5 consecutive sixes to stun GT' },
  { id: '2024-srh-rcb-287', category: 'league', date: '2024-04-15', headline: 'Head 102 powers SRH to record 287/3 vs RCB 262/7' },
  { id: '2024-pbks-kkr-262', category: 'league', date: '2024-04-26', headline: 'Bairstow 108* leads PBKS to highest T20 chase: 262' },
];

function normalizeTeam(rawName = '', seasonYear = 0) {
  const name = rawName.trim().toLowerCase();
  if (name.includes('deccan')) return 'DCH';
  if (name.includes('delhi')) return 'DC';
  if (name.includes('chennai')) return 'CSK';
  if (name.includes('mumbai')) return 'MI';
  if (name.includes('bangalore') || name.includes('bengaluru')) return 'RCB';
  if (name.includes('kolkata')) return 'KKR';
  if (name.includes('sunrisers')) return 'SRH';
  if (name.includes('rajasthan')) return 'RR';
  if (name.includes('punjab')) return 'PBKS';
  if (name.includes('gujarat titans')) return 'GT';
  if (name.includes('lucknow')) return 'LSG';
  if (name.includes('pune warriors')) return 'PWI';
  if (name.includes('kochi')) return 'KTK';
  if (name.includes('rising pune')) return 'RPS';
  if (name.includes('gujarat lions')) return 'GL';
  return rawName.slice(0, 3).toUpperCase();
}

function norm(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferRole(player, keptInMatch) {
  if (keptInMatch) return 'WK';
  const r = (player.role || '').toLowerCase();
  if (r.includes('keeper') || r.includes('wk')) return 'WK';
  if (r.includes('all')) return 'AR';
  if (r.includes('bowl')) return 'BOWL';
  if (r.includes('bat')) return 'BAT';
  const runs = player.stats?.runs || 0;
  const wkts = player.stats?.wickets || 0;
  if (wkts >= 35 && runs >= 800) return 'AR';
  if (wkts >= 25 && runs < wkts * 12) return 'BOWL';
  if (runs >= 400 && wkts >= 15) return 'AR';
  return 'BAT';
}

function formatStatLine(bat, bowl) {
  const parts = [];
  if (bat.batted) {
    parts.push(`${bat.runs}${bat.notOut ? '*' : ''} (${bat.balls})`);
  }
  if (bowl.ballsBowled > 0) {
    parts.push(`${bowl.wickets}/${bowl.runsConceded}`);
  }
  if (parts.length === 0) return 'DNB';
  if (!bat.batted && bowl.ballsBowled > 0) return `DNB · ${bowl.wickets}/${bowl.runsConceded}`;
  return parts.join(' · ');
}

function buildPlayerMatcher(players) {
  const byExactName = new Map();
  const byAlias = new Map();
  for (const p of players) {
    byExactName.set(norm(p.name), p);
    for (const a of p.aliases || []) {
      const key = norm(a);
      if (!byAlias.has(key)) byAlias.set(key, []);
      byAlias.get(key).push(p);
    }
  }

  return function matchPlayer(rawName, teamCode) {
    const n = norm(rawName);
    if (byExactName.has(n)) return byExactName.get(n);

    if (byAlias.has(n)) {
      const list = byAlias.get(n);
      if (list.length === 1) return list[0];
      const byTeam = list.find((p) => (p.teams || []).includes(teamCode));
      if (byTeam) return byTeam;
      return list[0];
    }

    // Try initial + last name matching
    const tokens = n.split(' ').filter(Boolean);
    if (tokens.length >= 2) {
      const firstInit = tokens[0][0];
      const last = tokens[tokens.length - 1];
      const candidates = players.filter((p) => {
        const pt = norm(p.name).split(' ').filter(Boolean);
        return pt.length >= 2 && pt[pt.length - 1] === last && pt[0][0] === firstInit;
      });
      if (candidates.length === 1) return candidates[0];
      if (candidates.length > 1) {
        const byTeam = candidates.find((p) => (p.teams || []).includes(teamCode));
        if (byTeam) return byTeam;
      }
    }

    return null;
  };
}

async function main() {
  const players = JSON.parse(await fs.readFile(PLAYERS_PATH, 'utf8'));
  const matchPlayer = buildPlayerMatcher(players);

  const files = (await fs.readdir(CRICSHEET_DIR)).filter((f) => f.endsWith('.json'));
  const allMatches = [];
  for (const file of files) {
    const raw = await fs.readFile(path.join(CRICSHEET_DIR, file), 'utf8');
    allMatches.push(JSON.parse(raw));
  }

  const output = [];
  for (const spec of CURATED_MATCHES) {
    const found = allMatches.find((m) => {
      const date = m.info?.dates?.[0];
      if (spec.date && date === spec.date) {
        if (spec.teams) {
          const mTeams = (m.info?.teams || []).map((t) => normalizeTeam(t));
          return spec.teams.every((code) => mTeams.includes(code));
        }
        return true;
      }
      if (spec.season && spec.stage) {
        return (
          String(m.info?.season) === String(spec.season) &&
          (m.info?.event?.stage || '').toLowerCase() === spec.stage.toLowerCase()
        );
      }
      return false;
    });

    if (!found) {
      console.warn(`SKIP (not found in Cricsheet): ${spec.id}`);
      continue;
    }

    const date = found.info.dates[0];
    const seasonNum = Number(date.slice(0, 4));
    const stage = found.info.event?.stage || (spec.category === 'league' ? 'League' : 'Playoff');
    const venue = found.info.venue || '';
    const outcome = found.info.outcome || {};
    let result = '';
    if (outcome.winner) {
      const wCode = normalizeTeam(outcome.winner, seasonNum);
      if (outcome.by?.runs) result = `${wCode} won by ${outcome.by.runs} run${outcome.by.runs === 1 ? '' : 's'}`;
      else if (outcome.by?.wickets) result = `${wCode} won by ${outcome.by.wickets} wkt${outcome.by.wickets === 1 ? '' : 's'}`;
      else result = `${wCode} won`;
    } else if (outcome.eliminator) {
      result = `${normalizeTeam(outcome.eliminator, seasonNum)} won Super Over`;
    } else {
      result = outcome.result || 'Match Tied';
    }

    // Track batting & bowling stats from main innings (exclude super overs)
    const battingOrder = {};
    const batStats = {};
    const bowlStats = {};
    const keptSet = new Set();
    const teamScores = {};

    for (const rawTeam of found.info.teams) {
      battingOrder[rawTeam] = [];
      batStats[rawTeam] = {};
      bowlStats[rawTeam] = {};
      teamScores[rawTeam] = { runs: 0, wickets: 0, balls: 0 };
    }

    for (const inn of found.innings || []) {
      if (inn.super_over) continue;
      const bTeam = inn.team;
      const fTeam = found.info.teams.find((t) => t !== bTeam);
      for (const ov of inn.overs || []) {
        for (const d of ov.deliveries || []) {
          const isWide = Boolean(d.extras?.wides);
          const isNoBall = Boolean(d.extras?.noballs);
          const legalBall = !isWide && !isNoBall;

          // Team score
          teamScores[bTeam].runs += d.runs?.total || 0;
          if (legalBall) teamScores[bTeam].balls += 1;

          // Batting order
          if (d.batter && !battingOrder[bTeam].includes(d.batter)) {
            battingOrder[bTeam].push(d.batter);
          }
          if (d.non_striker && !battingOrder[bTeam].includes(d.non_striker)) {
            battingOrder[bTeam].push(d.non_striker);
          }

          // Batter stats
          if (!batStats[bTeam][d.batter]) {
            batStats[bTeam][d.batter] = { batted: true, runs: 0, balls: 0, notOut: true };
          }
          batStats[bTeam][d.batter].batted = true;
          batStats[bTeam][d.batter].runs += d.runs?.batter || 0;
          if (!isWide) batStats[bTeam][d.batter].balls += 1;

          // Bowler stats
          if (!bowlStats[fTeam][d.bowler]) {
            bowlStats[fTeam][d.bowler] = { wickets: 0, runsConceded: 0, ballsBowled: 0 };
          }
          if (legalBall) bowlStats[fTeam][d.bowler].ballsBowled += 1;
          const bowlerRuns = (d.runs?.batter || 0) + (d.extras?.wides || 0) + (d.extras?.noballs || 0);
          bowlStats[fTeam][d.bowler].runsConceded += bowlerRuns;

          // Wickets
          for (const w of d.wickets || []) {
            teamScores[bTeam].wickets += 1;
            const outBatter = w.player_out;
            if (!batStats[bTeam][outBatter]) {
              batStats[bTeam][outBatter] = { batted: true, runs: 0, balls: 0, notOut: false };
            }
            batStats[bTeam][outBatter].notOut = false;

            if (!['run out', 'retired hurt', 'retired out', 'obstructing the field'].includes(w.kind)) {
              bowlStats[fTeam][d.bowler].wickets += 1;
            }
            if (w.kind === 'stumped' && w.fielders?.[0]?.name) {
              keptSet.add(w.fielders[0].name);
            }
          }
        }
      }
    }

    const teamsOut = [];
    let unmapped = [];

    for (const rawTeam of found.info.teams) {
      const code = normalizeTeam(rawTeam, seasonNum);
      const roster = (found.info.players?.[rawTeam] || []).slice(0, 11);
      if (roster.length !== 11) {
        unmapped.push(`${code}: roster length ${roster.length}`);
        break;
      }

      const mapped = roster.map((rawName) => {
        const p = matchPlayer(rawName, code);
        if (!p) unmapped.push(`${code}: ${rawName}`);
        return { rawName, player: p };
      });

      if (unmapped.length > 0) break;

      // Dedupe check
      const idSet = new Set(mapped.map((m) => m.player.id));
      if (idSet.size !== 11) {
        unmapped.push(`${code}: duplicate mapped IDs`);
        break;
      }

      const orderIdx = new Map();
      (battingOrder[rawTeam] || []).forEach((n, i) => orderIdx.set(n, i));

      mapped.sort((a, b) => {
        const ia = orderIdx.has(a.rawName) ? orderIdx.get(a.rawName) : 999;
        const ib = orderIdx.has(b.rawName) ? orderIdx.get(b.rawName) : 999;
        if (ia !== ib) return ia - ib;
        return (b.player.stats?.runs || 0) - (a.player.stats?.runs || 0);
      });

      const ts = teamScores[rawTeam];
      const ovStr = `${Math.floor(ts.balls / 6)}${ts.balls % 6 ? `.${ts.balls % 6}` : ''}`;

      const xi = mapped.map(({ rawName, player }, idx) => {
        const b = batStats[rawTeam][rawName] || { batted: false, runs: 0, balls: 0, notOut: true };
        const bw = bowlStats[rawTeam][rawName] || { wickets: 0, runsConceded: 0, ballsBowled: 0 };
        return {
          pos: idx + 1,
          id: player.id,
          name: player.name,
          role: inferRole(player, keptSet.has(rawName)),
          country: player.country || 'India',
          isOverseas: (player.country || 'India') !== 'India',
          statLine: formatStatLine(b, bw),
        };
      });

      teamsOut.push({
        code,
        score: `${ts.runs}/${ts.wickets} (${ovStr})`,
        xi,
      });
    }

    if (unmapped.length > 0) {
      console.warn(`SKIP (${spec.id}): unmapped ->`, unmapped.join(', '));
      continue;
    }

    const headline = spec.headline;

    output.push({
      id: spec.id,
      season: seasonNum,
      date,
      category: spec.category,
      stage,
      venue,
      headline,
      result,
      teams: teamsOut,
    });
  }

  await fs.writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf8');
  console.log(`Extracted ${output.length} iconic matches (${output.length * 2} XIs) to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
