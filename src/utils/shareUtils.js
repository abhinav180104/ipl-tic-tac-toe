const SITE_URL = 'https://abhinav180104.github.io/ipl-tic-tac-toe/';

export async function copyTextToClipboard(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  try {
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function buildGridShareText({ cells, mode, gameResult, soloCellsFilled = 0 }) {
  const rows = [0, 3, 6].map((start) =>
    [0, 1, 2]
      .map((offset) => {
        const cell = cells[start + offset];
        if (!cell) return '⬜';
        return cell.owner === 'X' ? '🟦' : '🟥';
      })
      .join('')
  );

  let outcome = 'Match complete';
  if (gameResult?.winner === 'X') outcome = 'Player X Wins';
  else if (gameResult?.winner === 'O') outcome = mode === 'cpu' ? 'CPU Wins' : 'Player O Wins';
  else if (gameResult?.winner === 'DRAW') outcome = 'Draw';
  else if (gameResult?.winner === 'SOLO_WIN') outcome = 'Solo Grid Complete (9/9)';
  else if (gameResult?.winner === 'SOLO_LOSS') outcome = `Solo Grid (${soloCellsFilled}/9)`;

  return [`IPL Grid — ${outcome}`, ...rows, SITE_URL].join('\n');
}

export function buildBingoShareText({ bingoState, difficulty = 'medium' }) {
  const tiles = bingoState?.tiles || [];
  const claimed = bingoState?.claimed || {};
  const filledCount = Object.values(claimed).filter(Boolean).length;
  const remaining = Math.max(0, (bingoState?.deck?.length || 0) - (bingoState?.deckIndex || 0));

  const rows = [0, 4, 8, 12].map((start) =>
    [0, 1, 2, 3]
      .map((offset) => (claimed[start + offset] ? '🟩' : '⬜'))
      .join('')
  );

  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const status = bingoState?.status === 'won' ? `Full House (${remaining} left)` : `${filledCount}/${tiles.length || 16} tiles`;

  return [`IPL Bingo (${label}) — ${status}`, ...rows, SITE_URL].join('\n');
}

export function buildTenableShareText({ state }) {
  const foundSet = new Set(state?.foundIds || []);
  const entries = state?.puzzle?.entries || [];
  const bar = entries
    .map((e) => (foundSet.has(e.id) ? '🟩' : '⬜'))
    .join('');

  const score = foundSet.size;
  const total = entries.length || 10;
  const title = state?.puzzle?.title || 'IPL Tenable';
  const wicketsLeft = state?.livesLeft ?? 0;

  return [
    `IPL Tenable — ${title}`,
    `${score}/${total} · ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'} left`,
    bar,
    SITE_URL,
  ].join('\n');
}

export function buildCareerPathShareText({ state, difficulty = 'stars', streak = 0 }) {
  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const wicketsUsed = (state?.maxLives || 3) - (state?.livesLeft ?? 0);
  const won = state?.status === 'won';
  const status = won
    ? `Solved (${wicketsUsed}/${state?.maxLives || 3} wickets lost)`
    : 'Missed';

  return [
    `IPL Career Path (${label}) — ${status}`,
    `Streak: ${streak}`,
    SITE_URL,
  ].join('\n');
}

export function buildMissingXiShareText({ state }) {
  const foundSet = new Set(state?.foundIds || []);
  const match = state?.match;
  const teams = state?.teams || [];
  const header = match
    ? `IPL Missing XI — ${match.season} ${match.stage} (${teams.map((t) => t.code).join(' vs ')})`
    : 'IPL Missing XI';

  const totalSlots = teams.reduce((acc, t) => acc + (t.slots?.length || 0), 0) || 22;
  const wicketsLeft = state?.livesLeft ?? 0;
  const lines = teams.map((t) => {
    const row = (t.slots || [])
      .map((s) => (foundSet.has(s.playerId) ? '🟩' : '⬜'))
      .join('');
    return `${t.code}: ${row}`;
  });

  return [
    header,
    `${foundSet.size}/${totalSlots} · ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'} left`,
    ...lines,
    SITE_URL,
  ].join('\n');
}
