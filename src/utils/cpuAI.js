import { getPairKey } from '../data/criteria.js';
import { WIN_LINES } from './gameLogic.js';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getUnusedCandidates(rowCriterion, colCriterion, pairIndex, usedPlayerIds) {
  const all = pairIndex.get(getPairKey(rowCriterion.id, colCriterion.id)) || [];
  return all.filter((p) => !usedPlayerIds.has(p.id));
}

function findImmediateWinningCell(owners, playableIndices, targetOwner) {
  for (const idx of playableIndices) {
    const next = [...owners];
    next[idx] = targetOwner;
    for (const [a, b, c] of WIN_LINES) {
      if (next[a] === targetOwner && next[b] === targetOwner && next[c] === targetOwner) {
        return idx;
      }
    }
  }
  return null;
}

function evaluateBoard(owners) {
  for (const [a, b, c] of WIN_LINES) {
    if (owners[a] && owners[a] === owners[b] && owners[a] === owners[c]) {
      return owners[a] === 'O' ? 10 : -10;
    }
  }
  return 0;
}

function minimax(owners, depth, isMaximizing, playableSet) {
  const score = evaluateBoard(owners);
  if (score === 10) return score - depth;
  if (score === -10) return score + depth;

  const available = [];
  for (let i = 0; i < 9; i++) {
    if (!owners[i] && playableSet.has(i)) available.push(i);
  }
  if (available.length === 0) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of available) {
      owners[idx] = 'O';
      best = Math.max(best, minimax(owners, depth + 1, false, playableSet));
      owners[idx] = null;
    }
    return best;
  } else {
    let best = Infinity;
    for (const idx of available) {
      owners[idx] = 'X';
      best = Math.min(best, minimax(owners, depth + 1, true, playableSet));
      owners[idx] = null;
    }
    return best;
  }
}

function chooseBestMinimaxCell(owners, playableIndices) {
  const playableSet = new Set(playableIndices);
  let bestScore = -Infinity;
  let bestMoves = [];

  for (const idx of playableIndices) {
    owners[idx] = 'O';
    const score = minimax(owners, 0, false, playableSet);
    owners[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  // Prefer center (4) or corners if tied
  if (bestMoves.includes(4)) return 4;
  const corners = bestMoves.filter((m) => [0, 2, 6, 8].includes(m));
  if (corners.length > 0) return pickRandom(corners);
  return pickRandom(bestMoves);
}

/**
 * Chooses the CPU's move (or miss/forfeit) based on difficulty:
 * - easy: ~25% miss rate, random cell, only high-profile players
 * - medium: ~10% miss rate, win/block tactics, moderately well-known players
 * - hard: ~2% miss rate, optimal minimax, deeper/lesser-known squad players
 */
export function chooseCpuMove({
  cells,
  rowCriteria,
  colCriteria,
  usedPlayerIds,
  difficulty = 'medium',
  pairIndex,
}) {
  const missRates = { easy: 0.25, medium: 0.1, hard: 0.02 };
  const missRate = missRates[difficulty] ?? 0.1;

  if (Math.random() < missRate) {
    return { missed: true, cellIndex: null, player: null };
  }

  // Build candidate pools per empty cell
  const cellCandidates = new Map();
  for (let i = 0; i < 9; i++) {
    if (cells[i] !== null) continue;
    const r = Math.floor(i / 3);
    const c = i % 3;
    const unused = getUnusedCandidates(rowCriteria[r], colCriteria[c], pairIndex, usedPlayerIds);

    let pool = unused;
    if (difficulty === 'easy') {
      const highProfile = unused.filter((p) => p.matches >= 40);
      pool = highProfile.length > 0 ? highProfile : unused.slice(0, Math.max(1, Math.ceil(unused.length * 0.3)));
    } else if (difficulty === 'medium') {
      const moderate = unused.filter((p) => p.matches >= 15);
      pool = moderate.length > 0 ? moderate : unused.slice(0, Math.max(1, Math.ceil(unused.length * 0.7)));
    }

    if (pool.length > 0) {
      cellCandidates.set(i, pool);
    }
  }

  const playableIndices = Array.from(cellCandidates.keys());
  if (playableIndices.length === 0) {
    return { missed: true, cellIndex: null, player: null };
  }

  const owners = cells.map((cell) => (cell ? cell.owner : null));
  let chosenCell = null;

  if (difficulty === 'easy') {
    chosenCell = pickRandom(playableIndices);
  } else if (difficulty === 'medium') {
    chosenCell =
      findImmediateWinningCell(owners, playableIndices, 'O') ??
      findImmediateWinningCell(owners, playableIndices, 'X') ??
      (playableIndices.includes(4) ? 4 : pickRandom(playableIndices));
  } else {
    chosenCell = chooseBestMinimaxCell(owners, playableIndices);
  }

  const pool = cellCandidates.get(chosenCell);
  let chosenPlayer;
  if (difficulty === 'hard' && pool.length > 2) {
    // Weight toward deeper/lesser-known squad players in the bottom half
    const deeperHalf = pool.slice(Math.floor(pool.length / 2));
    chosenPlayer = pickRandom(deeperHalf);
  } else {
    chosenPlayer = pickRandom(pool);
  }

  return {
    missed: false,
    cellIndex: chosenCell,
    player: chosenPlayer,
  };
}
