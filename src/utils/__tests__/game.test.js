import { describe, it, expect } from 'vitest';
import playersData from '../../data/players.json';
import { ALL_CRITERIA, AWARD_CRITERIA, buildCriteriaPairIndex, getPairKey } from '../../data/criteria.js';
import { generateBoard } from '../boardGenerator.js';
import { searchPlayers } from '../search.js';
import { checkWinner, validateGuess } from '../gameLogic.js';
import { chooseCpuMove } from '../cpuAI.js';
import {
  generateRoomCode,
  serializeOnlineState,
  hydrateOnlineState,
} from '../multiplayer.js';

const pairIndex = buildCriteriaPairIndex(ALL_CRITERIA, playersData);

describe('boardGenerator', () => {
  it('generates valid 3x3 boards with >= 3 players per cell across all presets', () => {
    for (const preset of ['mixed', 'all-teams', 'active-teams']) {
      for (let i = 0; i < 15; i++) {
        const { rowCriteria, colCriteria } = generateBoard(pairIndex, preset);
        expect(rowCriteria).toHaveLength(3);
        expect(colCriteria).toHaveLength(3);

        const ids = new Set([...rowCriteria, ...colCriteria].map((c) => c.id));
        expect(ids.size).toBe(6);

        for (const r of rowCriteria) {
          for (const c of colCriteria) {
            const valid = pairIndex.get(getPairKey(r.id, c.id));
            expect(valid.length).toBeGreaterThanOrEqual(3);
          }
        }
      }
    }
  });
  it('never places two stat milestones from the same statGroup on a mixed board', () => {
    for (let i = 0; i < 50; i++) {
      const { rowCriteria, colCriteria } = generateBoard(pairIndex, 'mixed');
      const groups = [...rowCriteria, ...colCriteria]
        .map((c) => c.statGroup)
        .filter(Boolean);
      expect(new Set(groups).size).toBe(groups.length);
    }
  });
});

describe('searchPlayers', () => {
  it('finds players by full name or alias and never exposes teams, country, or stats', () => {
    const results = searchPlayers('kohli', playersData, 5);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]).toHaveProperty('id');
    expect(results[0]).toHaveProperty('name');
    expect(results[0]).not.toHaveProperty('teams');
    expect(results[0]).not.toHaveProperty('country');
    expect(results[0]).not.toHaveProperty('stats');

    const steveResults = searchPlayers('steve', playersData, 5);
    expect(steveResults.some((r) => r.name === 'Steve Smith')).toBe(true);

    const viratResults = searchPlayers('virat', playersData, 5);
    expect(viratResults.some((r) => r.name === 'Virat Kohli')).toBe(true);
    expect(results[0]).not.toHaveProperty('awards');
  });
});

describe('AWARD_CRITERIA', () => {
  it('matches Orange Cap, Purple Cap, and MVP winners accurately', () => {
    const orange = AWARD_CRITERIA.find((c) => c.id === 'award:orange-cap');
    const purple = AWARD_CRITERIA.find((c) => c.id === 'award:purple-cap');
    const mvp = AWARD_CRITERIA.find((c) => c.id === 'award:mvp');

    expect(playersData.filter((p) => orange.match(p)).length).toBeGreaterThanOrEqual(12);
    expect(playersData.filter((p) => purple.match(p)).length).toBeGreaterThanOrEqual(13);
    expect(playersData.filter((p) => mvp.match(p)).length).toBeGreaterThanOrEqual(12);
  });
});

describe('gameLogic', () => {
  it('detects row, column, diagonal wins and draws', () => {
    const x = { owner: 'X', player: { id: 'p1', name: 'P1' } };
    const o = { owner: 'O', player: { id: 'p2', name: 'P2' } };

    expect(checkWinner([x, x, x, null, o, null, null, null, null])).toEqual({
      winner: 'X',
      line: [0, 1, 2],
    });
    expect(checkWinner([o, null, x, null, o, x, null, null, o])).toEqual({
      winner: 'O',
      line: [0, 4, 8],
    });
    expect(checkWinner([x, o, x, x, o, o, o, x, x])).toEqual({
      winner: 'DRAW',
      line: null,
    });
  });

  it('prevents duplicate player usage', () => {
    const board = generateBoard(pairIndex, 'active-teams');
    const validPlayer = pairIndex.get(
      getPairKey(board.rowCriteria[0].id, board.colCriteria[0].id)
    )[0];

    const used = new Set([validPlayer.id]);
    const res = validateGuess(validPlayer, board.rowCriteria[0], board.colCriteria[0], used);
    expect(res.valid).toBe(false);
  });
});

describe('cpuAI', () => {
  it('takes immediate winning move on medium/hard and never reuses players', () => {
    const board = generateBoard(pairIndex, 'active-teams');
    const p0 = pairIndex.get(getPairKey(board.rowCriteria[0].id, board.colCriteria[0].id))[0];
    const p1 = pairIndex.get(getPairKey(board.rowCriteria[0].id, board.colCriteria[1].id))[1];

    const cells = Array(9).fill(null);
    cells[0] = { owner: 'O', player: p0 };
    cells[1] = { owner: 'O', player: p1 };
    const used = new Set([p0.id, p1.id]);

    // Run until non-miss (hard has 2% miss rate)
    let move;
    for (let i = 0; i < 5; i++) {
      move = chooseCpuMove({
        cells,
        rowCriteria: board.rowCriteria,
        colCriteria: board.colCriteria,
        usedPlayerIds: used,
        difficulty: 'hard',
        pairIndex,
      });
      if (!move.missed) break;
    }

    expect(move.missed).toBe(false);
    expect(move.cellIndex).toBe(2);
    expect(used.has(move.player.id)).toBe(false);
  });
});

describe('multiplayer serialization', () => {
  it('generates 5-char room codes and round-trips online state', () => {
    const code = generateRoomCode();
    expect(code).toMatch(/^[A-Z2-9]{5}$/);

    const board = generateBoard(pairIndex, 'active-teams');
    const p0 = pairIndex.get(getPairKey(board.rowCriteria[0].id, board.colCriteria[0].id))[0];
    const cells = Array(9).fill(null);
    cells[0] = { owner: 'X', player: p0 };

    const criteriaById = new Map(ALL_CRITERIA.map((c) => [c.id, c]));
    const playerById = new Map(playersData.map((p) => [p.id, p]));

    const serialized = serializeOnlineState({
      board,
      cells,
      currentTurn: 'O',
      gameResult: null,
      scores: { X: 1, O: 0, draws: 0 },
      preset: 'active-teams',
    });
    const hydrated = hydrateOnlineState(serialized, criteriaById, playerById);

    expect(hydrated.board.rowCriteria.map((c) => c.id)).toEqual(board.rowCriteria.map((c) => c.id));
    expect(hydrated.cells[0].player.id).toBe(p0.id);
    expect(hydrated.currentTurn).toBe('O');
  });
});
