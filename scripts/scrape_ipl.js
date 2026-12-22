import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'players.json');

const FEEDS_BASE = 'https://ipl-stats-sports-mechanic.s3.ap-south-1.amazonaws.com/ipl/feeds';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Referer: 'https://www.iplt20.com/',
  Origin: 'https://www.iplt20.com',
};

/**
 * Parse a JSONP response like `oncomptetion({...});` or `ontoprunsscorers({...});`
 */
function parseJsonp(text) {
  const start = text.indexOf('(');
  const end = text.lastIndexOf(')');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Invalid JSONP payload');
  }
  const jsonStr = text.slice(start + 1, end);
  return JSON.parse(jsonStr);
}

async function fetchJsonp(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const text = await res.text();
  return parseJsonp(text);
}

/**
 * Normalize franchise codes & names into our 15 canonical codes:
 * 10 Active: CSK, MI, RCB, KKR, SRH, RR, DC, PBKS, GT, LSG
 * 5 Defunct: DCH, PWI, KTK, RPS, GL
 */
function normalizeTeam(rawCode, rawName = '', seasonYear = 0) {
  const code = (rawCode || '').trim().toUpperCase();
  const name = (rawName || '').trim().toLowerCase();

  // Check full name first to avoid DC (Deccan Chargers 2008-2012) vs DC (Delhi Capitals 2019+) ambiguity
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

  // Fallback to code
  if (code === 'DEC' || code === 'DCH') return 'DCH';
  if (code === 'DC') {
    return seasonYear > 0 && seasonYear <= 2012 ? 'DCH' : 'DC';
  }
  if (code === 'DD') return 'DC';
  if (code === 'KXIP' || code === 'PBKS') return 'PBKS';
  if (code === 'PW' || code === 'PWI') return 'PWI';
  if (code === 'RPSG' || code === 'RPS') return 'RPS';
  if (['CSK', 'MI', 'RCB', 'KKR', 'SRH', 'RR', 'GT', 'LSG', 'KTK', 'GL'].includes(code)) {
    return code;
  }

  return null;
}

const COMMON_ALIASES = {
  'virat kohli': ['vk', 'king kohli'],
  'ms dhoni': ['msd', 'mahendra singh dhoni', 'dhoni'],
  'rohit sharma': ['hitman', 'rohit'],
  'ab de villiers': ['abd', 'ab', 'de villiers'],
  'suryakumar yadav': ['sky', 'surya'],
  'kl rahul': ['kl', 'rahul'],
  'dinesh karthik': ['dk', 'karthik'],
  'ravichandran ashwin': ['ashwin', 'r ashwin'],
  'ravindra jadeja': ['jaddu', 'jadeja'],
  'jasprit bumrah': ['boom', 'bumrah'],
  'hardik pandya': ['hardik'],
  'krunal pandya': ['krunal'],
  'bhuvneshwar kumar': ['bhuvi'],
  'shikhar dhawan': ['gabbar', 'dhawan'],
  'yuzvendra chahal': ['yuzi', 'chahal'],
  'faf du plessis': ['faf'],
  'chris gayle': ['gayle', 'universe boss'],
  'andre russell': ['dre russ', 'russell'],
  'sunil narine': ['narine'],
  'kieron pollard': ['pollard'],
  'lasith malinga': ['malinga'],
  'david warner': ['warner'],
  'jos buttler': ['buttler'],
  'rashid khan': ['rashid'],
  'sanju samson': ['sanju'],
  'shubman gill': ['gill'],
  'rishabh pant': ['pant'],
  'shreyas iyer': ['iyer'],
};

function buildAliases(name, extraAliases = []) {
  const lower = name.toLowerCase().trim();
  const ascii = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const stripped = ascii.replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
  const parts = stripped.split(' ').filter(Boolean);
  const aliases = new Set([lower, ascii, stripped, ...extraAliases.map((a) => a.toLowerCase().trim())]);

  if (parts.length >= 2) {
    aliases.add(parts[0]); // first name (e.g. "steve")
    aliases.add(parts[parts.length - 1]); // surname (e.g. "smith")
    aliases.add(`${parts[0][0]} ${parts[parts.length - 1]}`); // initial + surname
    aliases.add(`${parts[0][0]}${parts[parts.length - 1]}`);
  }

  const extras = COMMON_ALIASES[stripped] || COMMON_ALIASES[lower];
  if (extras) {
    for (const e of extras) aliases.add(e);
  }

  return Array.from(aliases).filter(Boolean);
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeCountry(rawNationality) {
  if (!rawNationality) return 'Unknown';
  const n = rawNationality.trim();
  if (!n || n.toLowerCase() === 'overseas') return 'Unknown';
  if (n.toLowerCase() === 'indian') return 'India';

  const map = {
    ind: 'India',
    india: 'India',
    aus: 'Australia',
    australia: 'Australia',
    eng: 'England',
    england: 'England',
    uk: 'England',
    sa: 'South Africa',
    rsa: 'South Africa',
    'south africa': 'South Africa',
    wi: 'West Indies',
    'west indies': 'West Indies',
    nz: 'New Zealand',
    'new zealand': 'New Zealand',
    sl: 'Sri Lanka',
    'sri lanka': 'Sri Lanka',
    afg: 'Afghanistan',
    afghanistan: 'Afghanistan',
    ban: 'Bangladesh',
    bangladesh: 'Bangladesh',
    pak: 'Pakistan',
    pakistan: 'Pakistan',
    zim: 'Zimbabwe',
    zimbabwe: 'Zimbabwe',
    ire: 'Ireland',
    ireland: 'Ireland',
    ned: 'Netherlands',
    netherlands: 'Netherlands',
    nam: 'Namibia',
    namibia: 'Namibia',
    usa: 'USA',
    sin: 'Singapore',
    singapore: 'Singapore',
  };

  return map[n.toLowerCase()] || n;
}

/**
 * Fallback overseas nationality map for players whose feed Nationality is simply "Overseas"
 */
const OVERSEAS_COUNTRY_FALLBACK = {
  // Australia
  'david warner': 'Australia',
  'shane watson': 'Australia',
  'glenn maxwell': 'Australia',
  'aaron finch': 'Australia',
  'steve smith': 'Australia',
  'steven smith': 'Australia',
  'pat cummins': 'Australia',
  'mitchell starc': 'Australia',
  'josh hazlewood': 'Australia',
  'marcus stoinis': 'Australia',
  'mitchell marsh': 'Australia',
  'shaun marsh': 'Australia',
  'adam gilchrist': 'Australia',
  'matthew hayden': 'Australia',
  'michael hussey': 'Australia',
  'mike hussey': 'Australia',
  'ricky ponting': 'Australia',
  'brett lee': 'Australia',
  'shane warne': 'Australia',
  'andrew symonds': 'Australia',
  'brad hogg': 'Australia',
  'brad hodge': 'Australia',
  'cameron white': 'Australia',
  'george bailey': 'Australia',
  'james faulkner': 'Australia',
  'mitchell johnson': 'Australia',
  'nathan coulter-nile': 'Australia',
  'kane richardson': 'Australia',
  'andrew tye': 'Australia',
  'chris lynn': 'Australia',
  'travis head': 'Australia',
  'tim david': 'Australia',
  'cameron green': 'Australia',
  'matthew wade': 'Australia',
  'alex carey': 'Australia',
  'adam zampa': 'Australia',
  'nathan ellis': 'Australia',
  'spencer johnson': 'Australia',
  'jake fraser-mcgurk': 'Australia',
  'moises henriques': 'Australia',
  'dan christian': 'Australia',
  'daniel christian': 'Australia',
  'ben cutting': 'Australia',
  'jhye richardson': 'Australia',
  'riley meredith': 'Australia',
  'jason behrendorff': 'Australia',
  'sean abbott': 'Australia',
  'd\'arcy short': 'Australia',
  'usman khawaja': 'Australia',
  'peter handscomb': 'Australia',
  'ashton turner': 'Australia',
  'dirk nannes': 'Australia',
  'doug bollinger': 'Australia',
  'ryan harris': 'Australia',
  'mitchell mcclenaghan': 'New Zealand',

  // England
  'jos buttler': 'England',
  'jonny bairstow': 'England',
  'ben stokes': 'England',
  'jofra archer': 'England',
  'sam curran': 'England',
  'tom curran': 'England',
  'moeen ali': 'England',
  'liam livingstone': 'England',
  'eoin morgan': 'England',
  'kevin pietersen': 'England',
  'jason roy': 'England',
  'alex hales': 'England',
  'phil salt': 'England',
  'will jacks': 'England',
  'harry brook': 'England',
  'chris woakes': 'England',
  'mark wood': 'England',
  'adil rashid': 'England',
  'chris jordan': 'England',
  'tymal mills': 'England',
  'reece topley': 'England',
  'david willey': 'England',
  'dawid malan': 'England',
  'sam billings': 'England',
  'paul collingwood': 'England',
  'owais shah': 'England',
  'dimitri mascarenhas': 'England',
  'ravi bopara': 'England',
  'michael lumb': 'England',
  'luke wright': 'England',
  'matt prior': 'England',
  'graeme swann': 'England',

  // South Africa
  'ab de villiers': 'South Africa',
  'faf du plessis': 'South Africa',
  'quinton de kock': 'South Africa',
  'kagiso rabada': 'South Africa',
  'anrich nortje': 'South Africa',
  'david miller': 'South Africa',
  'dale steyn': 'South Africa',
  'morne morkel': 'South Africa',
  'albie morkel': 'South Africa',
  'imran tahir': 'South Africa',
  'chris morris': 'South Africa',
  'jp duminy': 'South Africa',
  'jean-paul duminy': 'South Africa',
  'hashim amla': 'South Africa',
  'graeme smith': 'South Africa',
  'jacques kallis': 'South Africa',
  'shaun pollock': 'South Africa',
  'makhaya ntini': 'South Africa',
  'herschelle gibbs': 'South Africa',
  'mark boucher': 'South Africa',
  'aiden markram': 'South Africa',
  'heinrich klaasen': 'South Africa',
  'marco jansen': 'South Africa',
  'lungi ngidi': 'South Africa',
  'tabraiz shamsi': 'South Africa',
  'keshav maharaj': 'South Africa',
  'gerald coetzee': 'South Africa',
  'tristan stubbs': 'South Africa',
  'rilee rossouw': 'South Africa',
  'wayne parnell': 'South Africa',
  'ryan mclaren': 'South Africa',
  'johan botha': 'South Africa',
  'roelof van der merwe': 'South Africa',
  'rusty theron': 'South Africa',
  'marchant de lange': 'South Africa',
  'dwaine pretorius': 'South Africa',
  'rassie van der dussen': 'South Africa',
  'dewald brevis': 'South Africa',

  // West Indies
  'chris gayle': 'West Indies',
  'kieron pollard': 'West Indies',
  'andre russell': 'West Indies',
  'sunil narine': 'West Indies',
  'dwayne bravo': 'West Indies',
  'dj bravo': 'West Indies',
  'nicholas pooran': 'West Indies',
  'shimron hetmyer': 'West Indies',
  'jason holder': 'West Indies',
  'rovman powell': 'West Indies',
  'alzarri joseph': 'West Indies',
  'evin lewis': 'West Indies',
  'lendl simmons': 'West Indies',
  'dwayne smith': 'West Indies',
  'darren sammy': 'West Indies',
  'carlos brathwaite': 'West Indies',
  'samuel badree': 'West Indies',
  'keemo paul': 'West Indies',
  'sheldon cottrell': 'West Indies',
  'oshane thomas': 'West Indies',
  'shai hope': 'West Indies',
  'kyle mayers': 'West Indies',
  'romario shepherd': 'West Indies',
  'obed mccoy': 'West Indies',
  'odean smith': 'West Indies',
  'akila dananjaya': 'Sri Lanka',
  'ravi rampaul': 'West Indies',
  'kemar roach': 'West Indies',
  'jerome taylor': 'West Indies',
  'fidel edwards': 'West Indies',
  'shivnarine chanderpaul': 'West Indies',
  'ramnaresh sarwan': 'West Indies',

  // New Zealand
  'brendon mccullum': 'New Zealand',
  'kane williamson': 'New Zealand',
  'trent boult': 'New Zealand',
  'tim southee': 'New Zealand',
  'ross taylor': 'New Zealand',
  'daniel vettori': 'New Zealand',
  'stephen fleming': 'New Zealand',
  'scott styris': 'New Zealand',
  'jacob oram': 'New Zealand',
  'mitchell santner': 'New Zealand',
  'lockie ferguson': 'New Zealand',
  'devon conway': 'New Zealand',
  'rachin ravindra': 'New Zealand',
  'daryl mitchell': 'New Zealand',
  'glenn phillips': 'New Zealand',
  'martin guptill': 'New Zealand',
  'colin munro': 'New Zealand',
  'colin de grandhomme': 'New Zealand',
  'corey anderson': 'New Zealand',
  'kyle jamieson': 'New Zealand',
  'adam milne': 'New Zealand',
  'ish sodhi': 'New Zealand',
  'james neesham': 'New Zealand',
  'jimmy neesham': 'New Zealand',
  'matt henry': 'New Zealand',
  'tim seifert': 'New Zealand',
  'finn allen': 'New Zealand',
  'jesse ryder': 'New Zealand',

  // Sri Lanka
  'lasith malinga': 'Sri Lanka',
  'sl malinga': 'Sri Lanka',
  'kumar sangakkara': 'Sri Lanka',
  'mahela jayawardene': 'Sri Lanka',
  'muttiah muralitharan': 'Sri Lanka',
  'tillakaratne dilshan': 'Sri Lanka',
  'sanath jayasuriya': 'Sri Lanka',
  'angelo mathews': 'Sri Lanka',
  'thisara perera': 'Sri Lanka',
  'wanindu hasaranga': 'Sri Lanka',
  'maheesh theekshana': 'Sri Lanka',
  'matheesha pathirana': 'Sri Lanka',
  'bhanuka rajapaksa': 'Sri Lanka',
  'dushmantha chameera': 'Sri Lanka',
  'nuwan thushara': 'Sri Lanka',
  'kusal perera': 'Sri Lanka',
  'chaminda vaas': 'Sri Lanka',
  'nuwan kulasekara': 'Sri Lanka',
  'ajantha mendis': 'Sri Lanka',
  'farveez maharoof': 'Sri Lanka',
  'dilshan madushanka': 'Sri Lanka',
  'dasun shanaka': 'Sri Lanka',

  // Afghanistan
  'rashid khan': 'Afghanistan',
  'mohammad nabi': 'Afghanistan',
  'mujeeb ur rahman': 'Afghanistan',
  'rahmanullah gurbaz': 'Afghanistan',
  'noor ahmad': 'Afghanistan',
  'fazalhaq farooqi': 'Afghanistan',
  'naveen-ul-haq': 'Afghanistan',
  'azmatullah omarzai': 'Afghanistan',
  'gulbadin naib': 'Afghanistan',

  // Bangladesh
  'shakib al hasan': 'Bangladesh',
  'mustafizur rahman': 'Bangladesh',
  'mashrafe mortaza': 'Bangladesh',
  'tamim iqbal': 'Bangladesh',
  'litton das': 'Bangladesh',
  'mohammad ashraful': 'Bangladesh',
  'abdur razzak': 'Bangladesh',

  // Pakistan (2008)
  'shoaib akhtar': 'Pakistan',
  'shahid afridi': 'Pakistan',
  'sohail tanvir': 'Pakistan',
  'umar gul': 'Pakistan',
  'misbah-ul-haq': 'Pakistan',
  'kamran akmal': 'Pakistan',
  'salman butt': 'Pakistan',
  'mohammad asif': 'Pakistan',
  'shoaib malik': 'Pakistan',
  'younis khan': 'Pakistan',

  // Others
  'sikandar raza': 'Zimbabwe',
  'tatenda taibu': 'Zimbabwe',
  'ray price': 'Zimbabwe',
  'josh little': 'Ireland',
  'ryan ten doeschate': 'Netherlands',
  'david wiese': 'Namibia',
  'ali khan': 'USA',
  'arshad khan': 'India',
};

async function scrapeFromFeeds() {
  console.log('Fetching IPL competitions from iplt20.com feeds...');
  const compData = await fetchJsonp(`${FEEDS_BASE}/competition.js`);
  const competitions = (compData.competition || []).filter((c) => {
    const name = (c.CompetitionName || '').toLowerCase();
    // Keep Men's IPL seasons (exclude WPL / Women's T20 Challenge)
    return (
      (name.includes('ipl') || name.includes('indian premier league')) &&
      !name.includes('women') &&
      !name.includes('wpl')
    );
  });

  console.log(`Found ${competitions.length} IPL seasons.`);

  // Map: playerNameLower -> aggregated player record
  const playerMap = new Map();

  for (const comp of competitions) {
    const compId = comp.CompetitionID;
    const yearMatch = String(comp.CompetitionName || comp.Year || '').match(/20\d{2}/);
    const seasonYear = yearMatch ? Number(yearMatch[0]) : 0;

    // Fetch batting & bowling feeds in parallel for this season
    const [batRes, bowlRes] = await Promise.allSettled([
      fetchJsonp(`${FEEDS_BASE}/stats/${compId}-toprunsscorers.js`),
      fetchJsonp(`${FEEDS_BASE}/stats/${compId}-mostwickets.js`),
    ]);

    const seasonPlayerTeam = new Map(); // `${playerKey}|${teamCode}` -> { matches, runs, wickets, hundreds, fifties, sixes }

    const processRows = (rows, type) => {
      for (const row of rows) {
        const rawName = (row.PlayerName || row.StrikerName || row.BowlerName || '').trim();
        if (!rawName) continue;

        const teamCode = normalizeTeam(row.TeamCode, row.TeamName, seasonYear);
        if (!teamCode) continue;

        const playerKey = rawName.toLowerCase().replace(/\s+/g, ' ');
        const ptKey = `${playerKey}|${teamCode}`;

        if (!seasonPlayerTeam.has(ptKey)) {
          seasonPlayerTeam.set(ptKey, {
            rawName,
            teamCode,
            nationality: row.Nationality || '',
            matches: 0,
            runs: 0,
            wickets: 0,
            hundreds: 0,
            fifties: 0,
            sixes: 0,
          });
        }

        const entry = seasonPlayerTeam.get(ptKey);
        const m = Number(row.Matches || 0);
        if (m > entry.matches) entry.matches = m;

        if (type === 'bat') {
          entry.runs += Number(row.Runs || 0);
          entry.hundreds += Number(row.Centuries || row['100s'] || 0);
          entry.fifties += Number(row.FiftyPlusRuns || row['50s'] || 0);
          entry.sixes += Number(row.Sixes || row['6s'] || 0);
        } else if (type === 'bowl') {
          entry.wickets += Number(row.Wickets || 0);
        }
      }
    };

    if (batRes.status === 'fulfilled') {
      const rows = batRes.value.toprunsscorers || [];
      processRows(rows, 'bat');
    }
    if (bowlRes.status === 'fulfilled') {
      const rows = bowlRes.value.mostwickets || [];
      processRows(rows, 'bowl');
    }

    // Merge season entries into global playerMap
    let seasonTotalRuns = new Map();
    let seasonTotalWickets = new Map();

    for (const [ptKey, entry] of seasonPlayerTeam.entries()) {
      const playerKey = ptKey.split('|')[0];
      if (!playerMap.has(playerKey)) {
        playerMap.set(playerKey, {
          name: entry.rawName,
          teams: new Set(),
          seasonsSet: new Set(),
          matches: 0,
          country: normalizeCountry(entry.nationality),
          stats: {
            runs: 0,
            wickets: 0,
            bestSeasonRuns: 0,
            bestSeasonWickets: 0,
            hundreds: 0,
            fifties: 0,
            sixes: 0,
          },
        });
      }

      const p = playerMap.get(playerKey);
      p.teams.add(entry.teamCode);
      if (seasonYear) p.seasonsSet.add(seasonYear);
      p.matches += entry.matches;
      p.stats.runs += entry.runs;
      p.stats.wickets += entry.wickets;
      p.stats.hundreds += entry.hundreds;
      p.stats.fifties += entry.fifties;
      p.stats.sixes += entry.sixes;

      if (p.country === 'Unknown') {
        const c = normalizeCountry(entry.nationality);
        if (c !== 'Unknown') p.country = c;
      }

      seasonTotalRuns.set(playerKey, (seasonTotalRuns.get(playerKey) || 0) + entry.runs);
      seasonTotalWickets.set(playerKey, (seasonTotalWickets.get(playerKey) || 0) + entry.wickets);
    }

    for (const [playerKey, r] of seasonTotalRuns.entries()) {
      const p = playerMap.get(playerKey);
      if (r > p.stats.bestSeasonRuns) p.stats.bestSeasonRuns = r;
    }
    for (const [playerKey, w] of seasonTotalWickets.entries()) {
      const p = playerMap.get(playerKey);
      if (w > p.stats.bestSeasonWickets) p.stats.bestSeasonWickets = w;
    }
  }

  // Finalize array & enrich overseas nationalities
  const players = [];
  for (const [playerKey, p] of playerMap.entries()) {
    if (p.matches === 0 || p.teams.size === 0) continue;

    let country = p.country;
    if (country === 'Unknown') {
      country = OVERSEAS_COUNTRY_FALLBACK[playerKey] || 'Unknown';
    }

    players.push({
      id: slugify(p.name),
      name: p.name,
      aliases: buildAliases(p.name),
      country,
      teams: Array.from(p.teams).sort(),
      matches: p.matches,
      seasons: Math.max(1, p.seasonsSet.size),
      stats: p.stats,
    });
  }

  players.sort((a, b) => b.matches - a.matches || a.name.localeCompare(b.name));
  return players;
}

const IPL_AWARDS = {
  orangeCap: {
    2008: ['shaun marsh'],
    2009: ['matthew hayden'],
    2010: ['sachin tendulkar'],
    2011: ['chris gayle'],
    2012: ['chris gayle'],
    2013: ['michael hussey', 'mike hussey'],
    2014: ['robin uthappa'],
    2015: ['david warner'],
    2016: ['virat kohli'],
    2017: ['david warner'],
    2018: ['kane williamson'],
    2019: ['david warner'],
    2020: ['kl rahul', 'lokesh rahul'],
    2021: ['ruturaj gaikwad'],
    2022: ['jos buttler'],
    2023: ['shubman gill'],
    2024: ['virat kohli'],
    2025: ['sai sudharsan', 'b sai sudharsan'],
    2026: ['vaibhav suryavanshi', 'vaibhav sooryavanshi'],
  },
  purpleCap: {
    2008: ['sohail tanvir'],
    2009: ['rudra pratap singh', 'rp singh'],
    2010: ['pragyan ojha'],
    2011: ['lasith malinga'],
    2012: ['morne morkel'],
    2013: ['dwayne bravo', 'dj bravo'],
    2014: ['mohit sharma'],
    2015: ['dwayne bravo', 'dj bravo'],
    2016: ['bhuvneshwar kumar'],
    2017: ['bhuvneshwar kumar'],
    2018: ['andrew tye'],
    2019: ['imran tahir'],
    2020: ['kagiso rabada', 'k rabada'],
    2021: ['harshal patel'],
    2022: ['yuzvendra chahal'],
    2023: ['mohammed shami'],
    2024: ['harshal patel'],
    2025: ['prasidh krishna'],
    2026: ['kagiso rabada', 'k rabada'],
  },
  mvp: {
    2008: ['shane watson'],
    2009: ['adam gilchrist'],
    2010: ['sachin tendulkar'],
    2011: ['chris gayle'],
    2012: ['sunil narine'],
    2013: ['shane watson'],
    2014: ['glenn maxwell'],
    2015: ['andre russell'],
    2016: ['virat kohli'],
    2017: ['ben stokes'],
    2018: ['sunil narine'],
    2019: ['andre russell'],
    2020: ['jofra archer'],
    2021: ['harshal patel'],
    2022: ['jos buttler'],
    2023: ['shubman gill'],
    2024: ['sunil narine'],
    2025: ['suryakumar yadav'],
    2026: ['vaibhav suryavanshi', 'vaibhav sooryavanshi'],
  },
};

const NAME_PARTICLES = new Set([
  'van', 'der', 'de', 'du', 'ul', 'al', 'ur', 'la', 'di', 'da', 'el', 'bin', 'ud', 'e', 'o', 'ten',
]);

const FULL_NAME_OVERRIDES = {
  'as roy': 'Anukul Roy',
  'anukul roy priyansh kumar': 'Anukul Roy',
  'akash madhwal': 'Akash Madhwal',
  'akash mandwaal': 'Akash Madhwal',
  'k rabada': 'Kagiso Rabada',
  'he van der dussen': 'Rassie van der Dussen',
};

function isSuspiciousLabel(label) {
  return label.split(/\s+/).some((w) => /^[a-z]/.test(w) && !NAME_PARTICLES.has(w));
}

function getPlayerAwards(fullName, shortName, aliases) {
  const candidates = new Set([
    fullName.toLowerCase().trim(),
    shortName.toLowerCase().trim(),
    ...aliases.map((a) => a.toLowerCase().trim()),
  ]);

  const matchYears = (awardMap) => {
    const years = [];
    for (const [year, names] of Object.entries(awardMap)) {
      if (names.some((n) => candidates.has(n))) {
        years.push(Number(year));
      }
    }
    return years.sort((a, b) => a - b);
  };

  return {
    orangeCap: matchYears(IPL_AWARDS.orangeCap),
    purpleCap: matchYears(IPL_AWARDS.purpleCap),
    mvp: matchYears(IPL_AWARDS.mvp),
  };
}

function resolveCountryFromFallback(rawName) {
  const key = rawName.toLowerCase().replace(/\s+/g, ' ').trim();
  if (OVERSEAS_COUNTRY_FALLBACK[key]) return OVERSEAS_COUNTRY_FALLBACK[key];

  const parts = key.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    const firstInitial = parts[0][0];
    const surname = parts[parts.length - 1];
    for (const [fullName, country] of Object.entries(OVERSEAS_COUNTRY_FALLBACK)) {
      const fParts = fullName.split(' ');
      if (fParts.length >= 2 && fParts[0][0] === firstInitial && fParts[fParts.length - 1] === surname) {
        return country;
      }
    }
  }
  return null;
}

function mapWikidataCountry(label) {
  if (!label) return null;
  const c = label.trim();
  if (['United Kingdom', 'England', 'Wales', 'Scotland'].includes(c)) return 'England';
  if (
    [
      'Barbados',
      'Jamaica',
      'Trinidad and Tobago',
      'Guyana',
      'Antigua and Barbuda',
      'Saint Lucia',
      'Saint Kitts and Nevis',
      'Grenada',
      'Dominica',
      'Saint Vincent and the Grenadines',
      'West Indies',
    ].includes(c)
  ) {
    return 'West Indies';
  }
  if (c === 'United States' || c === 'United States of America') return 'USA';
  const known = [
    'India',
    'Australia',
    'South Africa',
    'New Zealand',
    'Sri Lanka',
    'Afghanistan',
    'Bangladesh',
    'Pakistan',
    'Zimbabwe',
    'Ireland',
    'Netherlands',
    'Namibia',
    'Singapore',
  ];
  return known.includes(c) ? c : null;
}

async function fetchFullNamesAndCountries(registryIds) {
  const result = new Map(); // registryId -> { fullName, country }
  if (registryIds.length === 0) return result;

  console.log('Fetching Cricsheet people register...');
  const csvRes = await fetch('https://cricsheet.org/register/people.csv');
  if (!csvRes.ok) {
    console.warn(`Could not fetch people.csv (HTTP ${csvRes.status}), skipping full-name enrichment.`);
    return result;
  }
  const csvText = await csvRes.text();
  const lines = csvText.split(/\r?\n/);
  const headers = lines[0].split(',');
  const idIdx = headers.indexOf('identifier');
  const cricinfoIdx = headers.indexOf('key_cricinfo');

  const regToCricinfo = new Map();
  const regSet = new Set(registryIds);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const cols = line.split(',');
    const regId = cols[idIdx]?.trim();
    const cricinfoId = cols[cricinfoIdx]?.trim();
    if (regId && cricinfoId && regSet.has(regId)) {
      regToCricinfo.set(regId, cricinfoId);
    }
  }

  const cricinfoIds = Array.from(new Set(regToCricinfo.values()));
  console.log(`Querying Wikidata for ${cricinfoIds.length} Cricinfo IDs...`);

  const cricinfoToMeta = new Map();
  const BATCH_SIZE = 120;
  for (let i = 0; i < cricinfoIds.length; i += BATCH_SIZE) {
    const batch = cricinfoIds.slice(i, i + BATCH_SIZE);
    const values = batch.map((id) => `"${id}"`).join(' ');
    const sparql = `
      SELECT ?cricinfoId ?itemLabel ?countryLabel WHERE {
        VALUES ?cricinfoId { ${values} }
        ?item wdt:P2697 ?cricinfoId .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
    `;
    let data = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        if (attempt > 0) await new Promise((r) => setTimeout(r, 1500));
        const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
        const { stdout } = await execFileAsync(
          'curl',
          [
            '-s',
            '-A',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
            '-H',
            'Accept: application/sparql-results+json',
            url,
          ],
          { maxBuffer: 10 * 1024 * 1024 }
        );
        data = JSON.parse(stdout);
        break;
      } catch (err) {
        if (attempt === 1) console.warn(`Wikidata batch ${i} failed: ${err.message}`);
      }
    }
    if (!data) continue;
    try {
      for (const row of data.results?.bindings || []) {
        const cid = row.cricinfoId?.value;
        const rawLabel = row.itemLabel?.value;
        const rawCountry = row.countryLabel?.value;
        if (!cid || !rawLabel || /^Q\d+$/.test(rawLabel)) continue;

        const cleanName = rawLabel.replace(/\s*\([^)]*cricketer[^)]*\)/i, '').trim();
        if (isSuspiciousLabel(cleanName)) continue;
        const mappedCountry = mapWikidataCountry(rawCountry);
        const existing = cricinfoToMeta.get(cid);
        if (!existing) {
          cricinfoToMeta.set(cid, { fullName: cleanName, country: mappedCountry });
        } else if (!existing.country && mappedCountry) {
          existing.country = mappedCountry;
        }
      }
    } catch (err) {
      console.warn(`Wikidata batch ${i} failed: ${err.message}`);
    }
  }

  for (const [regId, cid] of regToCricinfo.entries()) {
    const meta = cricinfoToMeta.get(cid);
    if (meta) result.set(regId, meta);
  }
  console.log(`Enriched ${result.size} players with Wikidata full names.`);
  return result;
}

async function scrapeFromCricsheet() {
  console.log('Downloading Cricsheet IPL JSON archive (2008–present)...');
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ipl-cricsheet-'));
  const zipPath = path.join(tmpDir, 'ipl_json.zip');

  try {
    const res = await fetch('https://cricsheet.org/downloads/ipl_json.zip');
    if (!res.ok) throw new Error(`HTTP ${res.status} downloading Cricsheet archive`);
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(zipPath, buf);

    const extractDir = path.join(tmpDir, 'extracted');
    await fs.mkdir(extractDir, { recursive: true });
    await execFileAsync('unzip', ['-q', zipPath, '-d', extractDir]);

    const files = (await fs.readdir(extractDir)).filter((f) => f.endsWith('.json'));
    console.log(`Parsing ${files.length} IPL match files...`);

    const playerMap = new Map();

    const ensurePlayer = (rawName, registryId = null) => {
      const key = rawName.toLowerCase().replace(/\s+/g, ' ').trim();
      if (!playerMap.has(key)) {
        playerMap.set(key, {
          name: rawName.trim(),
          registryId,
          teams: new Set(),
          seasonsSet: new Set(),
          matches: 0,
          seasonRuns: new Map(),
          seasonWickets: new Map(),
          stats: {
            runs: 0,
            wickets: 0,
            bestSeasonRuns: 0,
            bestSeasonWickets: 0,
            hundreds: 0,
            fifties: 0,
            sixes: 0,
          },
        });
      }
      return playerMap.get(key);
    };

    for (const file of files) {
      const raw = await fs.readFile(path.join(extractDir, file), 'utf8');
      const match = JSON.parse(raw);
      const info = match.info || {};
      const seasonYear = Number(String(info.season || '').slice(0, 4)) || 0;
      const playersByTeam = info.players || {};

      // Track playing XI & team per match
      const registryPeople = info.registry?.people || {};
      for (const [teamName, squad] of Object.entries(playersByTeam)) {
        const teamCode = normalizeTeam('', teamName, seasonYear);
        if (!teamCode) continue;
        for (const pName of squad) {
          const p = ensurePlayer(pName, registryPeople[pName] || null);
          if (!p.registryId && registryPeople[pName]) {
            p.registryId = registryPeople[pName];
          }
          p.teams.add(teamCode);
          if (seasonYear) p.seasonsSet.add(seasonYear);
          p.matches += 1;
        }
      }

      // Track batting & bowling stats from innings
      const matchBatRuns = new Map();
      const matchBowlWickets = new Map();

      for (const inning of match.innings || []) {
        for (const over of inning.overs || []) {
          for (const del of over.deliveries || []) {
            const batter = del.batter;
            const bowler = del.bowler;
            const runsBat = Number(del.runs?.batter || 0);

            if (batter) {
              const p = ensurePlayer(batter);
              p.stats.runs += runsBat;
              if (runsBat === 6) p.stats.sixes += 1;
              matchBatRuns.set(batter, (matchBatRuns.get(batter) || 0) + runsBat);
            }

            if (bowler && Array.isArray(del.wickets)) {
              for (const w of del.wickets) {
                const kind = (w.kind || '').toLowerCase();
                if (kind && kind !== 'run out' && kind !== 'retired hurt' && kind !== 'retired out' && kind !== 'obstructing the field') {
                  const p = ensurePlayer(bowler);
                  p.stats.wickets += 1;
                  matchBowlWickets.set(bowler, (matchBowlWickets.get(bowler) || 0) + 1);
                }
              }
            }
          }
        }
      }

      for (const [batter, r] of matchBatRuns.entries()) {
        const p = ensurePlayer(batter);
        if (r >= 100) p.stats.hundreds += 1;
        else if (r >= 50) p.stats.fifties += 1;
        if (seasonYear) {
          p.seasonRuns.set(seasonYear, (p.seasonRuns.get(seasonYear) || 0) + r);
        }
      }

      for (const [bowler, w] of matchBowlWickets.entries()) {
        const p = ensurePlayer(bowler);
        if (seasonYear) {
          p.seasonWickets.set(seasonYear, (p.seasonWickets.get(seasonYear) || 0) + w);
        }
      }
    }

    const regIds = Array.from(playerMap.values())
      .map((p) => p.registryId)
      .filter(Boolean);
    const enriched = await fetchFullNamesAndCountries(regIds);

    const mergedById = new Map();
    for (const [, p] of playerMap.entries()) {
      if (p.matches === 0 || p.teams.size === 0) continue;

      const meta = p.registryId ? enriched.get(p.registryId) : null;
      const rawFull = meta?.fullName || p.name;
      const fullName =
        FULL_NAME_OVERRIDES[rawFull.toLowerCase()] ||
        FULL_NAME_OVERRIDES[p.name.toLowerCase()] ||
        rawFull;
      const id = slugify(fullName);
      const country =
        resolveCountryFromFallback(fullName) ||
        resolveCountryFromFallback(p.name) ||
        meta?.country ||
        'India';

      if (!mergedById.has(id)) {
        mergedById.set(id, {
          id,
          name: fullName,
          shortNames: new Set([p.name]),
          country,
          teams: new Set(p.teams),
          seasonsSet: new Set(p.seasonsSet),
          matches: p.matches,
          seasonRuns: new Map(p.seasonRuns),
          seasonWickets: new Map(p.seasonWickets),
          stats: { ...p.stats },
        });
      } else {
        const m = mergedById.get(id);
        m.shortNames.add(p.name);
        for (const t of p.teams) m.teams.add(t);
        for (const s of p.seasonsSet) m.seasonsSet.add(s);
        m.matches += p.matches;
        m.stats.runs += p.stats.runs;
        m.stats.wickets += p.stats.wickets;
        m.stats.hundreds += p.stats.hundreds;
        m.stats.fifties += p.stats.fifties;
        m.stats.sixes += p.stats.sixes;
        for (const [yr, r] of p.seasonRuns.entries()) {
          m.seasonRuns.set(yr, (m.seasonRuns.get(yr) || 0) + r);
        }
        for (const [yr, w] of p.seasonWickets.entries()) {
          m.seasonWickets.set(yr, (m.seasonWickets.get(yr) || 0) + w);
        }
      }
    }

    const players = [];
    for (const m of mergedById.values()) {
      for (const r of m.seasonRuns.values()) {
        if (r > m.stats.bestSeasonRuns) m.stats.bestSeasonRuns = r;
      }
      for (const w of m.seasonWickets.values()) {
        if (w > m.stats.bestSeasonWickets) m.stats.bestSeasonWickets = w;
      }
      const shortList = Array.from(m.shortNames);
      const aliases = buildAliases(m.name, shortList);
      players.push({
        id: m.id,
        name: m.name,
        aliases,
        country: m.country,
        teams: Array.from(m.teams).sort(),
        matches: m.matches,
        seasons: Math.max(1, m.seasonsSet.size),
        stats: m.stats,
        awards: getPlayerAwards(m.name, shortList[0], aliases),
      });
    }

    players.sort((a, b) => b.matches - a.matches || a.name.localeCompare(b.name));
    return players;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  let players;
  try {
    players = await scrapeFromFeeds();
  } catch (err) {
    console.warn(`Primary iplt20.com feed unavailable (${err.message}). Using Cricsheet IPL archive...`);
    players = await scrapeFromCricsheet();
  }
  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(players, null, 2), 'utf8');
  console.log(`Saved ${players.length} players to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error('Scrape failed:', err);
  process.exit(1);
});
