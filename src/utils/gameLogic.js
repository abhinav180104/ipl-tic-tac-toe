export const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkWinner(cells) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (cells[a] && cells[a].owner && cells[a].owner === cells[b]?.owner && cells[a].owner === cells[c]?.owner) {
      return { winner: cells[a].owner, line };
    }
  }

  if (cells.every((cell) => cell !== null)) {
    return { winner: 'DRAW', line: null };
  }

  return null;
}

export function validateGuess(player, rowCriterion, colCriterion, usedPlayerIds) {
  if (!player) {
    return { valid: false, reason: 'Please select a player from the list.' };
  }
  if (usedPlayerIds.has(player.id)) {
    return { valid: false, reason: `${player.name} has already been used in this game.` };
  }
  const matchesRow = rowCriterion.match(player);
  const matchesCol = colCriterion.match(player);

  if (matchesRow && matchesCol) {
    return { valid: true, reason: null };
  }
  return {
    valid: false,
    reason: `${player.name} does not match both ${rowCriterion.shortLabel} and ${colCriterion.shortLabel}.`,
  };
}
