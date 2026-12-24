import { describe, it, expect, beforeEach } from 'vitest';
import playersData from '../../data/players.json';
import {
  BINGO_LINES,
  DEFAULT_DECK_SIZE,
  BINGO_STATS_STORAGE_KEY,
  loadBingoStats,
  saveBingoStats,
  generateBingoBoardAndDeck,
  createInitialBingoState,
  checkBingoWin,
  applyBingoClaim,
  applyBingoSkip,
} from '../bingoEngine.js';

describe('bingoEngine', () => {
  describe('constants & stats storage', () => {
    beforeEach(() => {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(BINGO_STATS_STORAGE_KEY);
      }
    });

    it('exports 10 winning 4-in-a-row lines and default deck size 40', () => {
      expect(BINGO_LINES).toHaveLength(10);
      expect(DEFAULT_DECK_SIZE).toBe(40);
      for (const line of BINGO_LINES) {
        expect(line).toHaveLength(4);
      }
    });

    it('loadBingoStats returns defaults when localStorage is unavailable or empty', () => {
      expect(loadBingoStats()).toEqual({
        'full-house': {
          wins: 0,
          losses: 0,
          streak: 0,
          bestRemaining: null,
        },
        line: {
          wins: 0,
          losses: 0,
          streak: 0,
          bestRemaining: null,
        },
      });
    });

    it('saveBingoStats does not throw when localStorage is unavailable', () => {
      expect(() =>
        saveBingoStats({ wins: 3, losses: 1, streak: 2, bestRemaining: 12 })
      ).not.toThrow();
    });
  });

  describe('generateBingoBoardAndDeck (100 boards across all presets)', () => {
    for (const preset of ['mixed', 'all-teams', 'active-teams']) {
      it(`generates valid solvable boards for preset "${preset}"`, () => {
        const runs = preset === 'mixed' ? 40 : 30;
        for (let i = 0; i < runs; i++) {
          const { tiles, deck, deckMatchesByTile } = generateBingoBoardAndDeck(
            playersData,
            { preset, deckSize: 40, minMatchesPerTile: 2 }
          );

          expect(tiles).toHaveLength(16);
          expect(new Set(tiles.map((t) => t.id)).size).toBe(16);

          expect(deck).toHaveLength(40);
          expect(new Set(deck.map((p) => p.id)).size).toBe(40);

          for (const tile of tiles) {
            expect(deckMatchesByTile[tile.id].length).toBeGreaterThanOrEqual(2);
          }

          if (preset === 'all-teams') {
            expect(tiles.filter((t) => t.type === 'team')).toHaveLength(15);
            expect(tiles.filter((t) => t.type === 'combo')).toHaveLength(1);
          } else if (preset === 'active-teams') {
            expect(tiles.filter((t) => t.type === 'team')).toHaveLength(10);
            expect(tiles.filter((t) => t.type === 'combo')).toHaveLength(6);
          }
        }
      });
    }
  });

  describe('checkBingoWin', () => {
    it('detects row, column, and diagonal wins in line mode', () => {
      const claimLine = (indices) => {
        const c = Array(16).fill(null);
        for (const i of indices) c[i] = { player: { id: `p${i}` } };
        return c;
      };

      expect(checkBingoWin(claimLine([4, 5, 6, 7]), 'line')).toEqual([
        4, 5, 6, 7,
      ]);
      expect(checkBingoWin(claimLine([1, 5, 9, 13]), 'line')).toEqual([
        1, 5, 9, 13,
      ]);
      expect(checkBingoWin(claimLine([0, 5, 10, 15]), 'line')).toEqual([
        0, 5, 10, 15,
      ]);
      expect(checkBingoWin(claimLine([3, 6, 9, 12]), 'line')).toEqual([
        3, 6, 9, 12,
      ]);
      expect(checkBingoWin(claimLine([0, 1, 2]), 'line')).toBeNull();
    });

    it('detects full-house win only when all 16 tiles are claimed', () => {
      const partial = Array(16).fill({ player: { id: 'x' } });
      partial[15] = null;
      expect(checkBingoWin(partial, 'full-house')).toBeNull();

      const full = Array(16).fill({ player: { id: 'x' } });
      expect(checkBingoWin(full, 'full-house')).toEqual(
        Array.from({ length: 16 }, (_, i) => i)
      );
    });
  });

  describe('applyBingoClaim & applyBingoSkip reducers', () => {
    function makeControlledState({ winMode = 'line', deckSize = 4 } = {}) {
      const alwaysMatch = {
        id: 't:always',
        type: 'stat',
        code: 'ALWAYS',
        label: 'Always',
        shortLabel: 'Always',
        match: () => true,
      };
      const neverMatch = {
        id: 't:never',
        type: 'stat',
        code: 'NEVER',
        label: 'Never',
        shortLabel: 'Never',
        match: () => false,
      };
      const tiles = Array.from({ length: 16 }, (_, i) =>
        i === 15 ? { ...neverMatch, id: `t:${i}` } : { ...alwaysMatch, id: `t:${i}` }
      );
      const deck = Array.from({ length: deckSize }, (_, i) => ({
        id: `p${i}`,
        name: `Player ${i}`,
        teams: ['CSK'],
      }));
      return {
        preset: 'mixed',
        winMode,
        tiles,
        deck,
        deckMatchesByTile: {},
        deckIndex: 0,
        claimed: Array(16).fill(null),
        wrongGuesses: 0,
        skippedCount: 0,
        status: 'playing',
        winningLine: null,
      };
    }

    it('creates valid initial state from real players', () => {
      const state = createInitialBingoState(playersData, {
        preset: 'mixed',
        winMode: 'line',
        deckSize: 40,
      });
      expect(state.status).toBe('playing');
      expect(state.deckIndex).toBe(0);
      expect(state.claimed).toHaveLength(16);
      expect(state.claimed.every((c) => c === null)).toBe(true);
      expect(state.wrongGuesses).toBe(0);
      expect(state.skippedCount).toBe(0);
      expect(state.winningLine).toBeNull();
    });

    it('handles correct claim, prevents claiming already claimed tile, and ignores duplicates', () => {
      const s0 = makeControlledState({ deckSize: 4 });
      const r1 = applyBingoClaim(s0, 0);
      expect(r1.outcome).toBe('correct');
      expect(r1.player.id).toBe('p0');
      expect(r1.state.claimed[0].player.id).toBe('p0');
      expect(r1.state.deckIndex).toBe(1);

      // Already claimed tile is ignored
      const rDupTile = applyBingoClaim(r1.state, 0);
      expect(rDupTile.outcome).toBe('ignored');

      // Same player already on board is ignored
      const dupPlayerState = {
        ...r1.state,
        deck: [s0.deck[0], ...s0.deck.slice(1)],
        deckIndex: 0,
      };
      const rDupPlayer = applyBingoClaim(dupPlayerState, 1);
      expect(rDupPlayer.outcome).toBe('ignored');
    });

    it('handles wrong guess with 1 extra card burn and deck-empty loss', () => {
      const s0 = makeControlledState({ deckSize: 4 });
      const r1 = applyBingoClaim(s0, 15);
      expect(r1.outcome).toBe('wrong');
      expect(r1.extraBurned).toBe(1);
      expect(r1.state.wrongGuesses).toBe(1);
      expect(r1.state.burnedCards).toBe(1);
      expect(r1.state.deckIndex).toBe(2);
      expect(r1.state.status).toBe('playing');

      // Clamps cleanly on final card
      const sEnd = makeControlledState({ deckSize: 1 });
      const r = applyBingoClaim(sEnd, 15);
      expect(r.outcome).toBe('wrong');
      expect(r.state.wrongGuesses).toBe(1);
      expect(r.state.deckIndex).toBe(1);
      expect(r.state.status).toBe('lost');

      const afterEnd = applyBingoClaim(r.state, 0);
      expect(afterEnd.outcome).toBe('ignored');
    });

    it('handles skip transitions and deck-empty loss on skip', () => {
      const s0 = makeControlledState({ deckSize: 2 });
      const r1 = applyBingoSkip(s0);
      expect(r1.outcome).toBe('skipped');
      expect(r1.state.skippedCount).toBe(1);
      expect(r1.state.deckIndex).toBe(1);
      expect(r1.state.status).toBe('playing');

      const r2 = applyBingoSkip(r1.state);
      expect(r2.outcome).toBe('skipped');
      expect(r2.state.skippedCount).toBe(2);
      expect(r2.state.status).toBe('lost');

      const r3 = applyBingoSkip(r2.state);
      expect(r3.outcome).toBe('ignored');
    });

    it('detects a line bingo win on the 4th tile in a row', () => {
      let state = makeControlledState({ winMode: 'line', deckSize: 4 });
      for (let i = 0; i < 4; i++) {
        const res = applyBingoClaim(state, i);
        expect(res.outcome).toBe('correct');
        state = res.state;
      }
      expect(state.status).toBe('won');
      expect(state.winningLine).toEqual([0, 1, 2, 3]);
    });
  });
});
