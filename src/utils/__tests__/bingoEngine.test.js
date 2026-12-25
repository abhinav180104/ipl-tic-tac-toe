import { describe, it, expect } from 'vitest';
import playersData from '../../data/players.json';
import {
  BINGO_DIFFICULTIES,
  DEFAULT_DECK_SIZE,
  WRONG_GUESS_EXTRA_BURN,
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
    it('exports Easy/Medium/Hard difficulties with -1 extra burn across all tiers', () => {
      expect(DEFAULT_DECK_SIZE).toBe(42);
      expect(WRONG_GUESS_EXTRA_BURN).toBe(1);
      expect(BINGO_DIFFICULTIES.easy.deckSize).toBe(48);
      expect(BINGO_DIFFICULTIES.medium.deckSize).toBe(42);
      expect(BINGO_DIFFICULTIES.hard.deckSize).toBe(38);
      expect(BINGO_DIFFICULTIES.easy.extraBurn).toBe(1);
      expect(BINGO_DIFFICULTIES.medium.extraBurn).toBe(1);
      expect(BINGO_DIFFICULTIES.hard.extraBurn).toBe(1);
    });

    it('loadBingoStats returns separate per-difficulty defaults', () => {
      expect(loadBingoStats()).toEqual({
        easy: { wins: 0, losses: 0, streak: 0, bestRemaining: null },
        medium: { wins: 0, losses: 0, streak: 0, bestRemaining: null },
        hard: { wins: 0, losses: 0, streak: 0, bestRemaining: null },
      });
    });

    it('saveBingoStats does not throw when localStorage is unavailable', () => {
      expect(() =>
        saveBingoStats({
          easy: { wins: 1, losses: 0, streak: 1, bestRemaining: 12 },
          medium: { wins: 0, losses: 1, streak: 0, bestRemaining: null },
          hard: { wins: 0, losses: 0, streak: 0, bestRemaining: null },
        })
      ).not.toThrow();
    });
  });

  describe('generateBingoBoardAndDeck across all difficulties and presets', () => {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      it(`generates solvable boards for ${difficulty} across mixed, all-teams, and active-teams`, () => {
        const expectedDeckSize = BINGO_DIFFICULTIES[difficulty].deckSize;
        for (const preset of ['mixed', 'all-teams', 'active-teams']) {
          for (let i = 0; i < 15; i++) {
            const { tiles, deck, deckMatchesByTile } = generateBingoBoardAndDeck(
              playersData,
              { preset, difficulty }
            );
            expect(tiles).toHaveLength(16);
            expect(new Set(tiles.map((t) => t.id)).size).toBe(16);
            expect(deck).toHaveLength(expectedDeckSize);
            expect(new Set(deck.map((p) => p.id)).size).toBe(expectedDeckSize);
            for (const tile of tiles) {
              expect(deckMatchesByTile[tile.id].length).toBeGreaterThanOrEqual(2);
            }
          }
        }
      });
    }
    it('never places two stat tiles from the same statGroup on a mixed bingo board', () => {
      for (let i = 0; i < 50; i++) {
        const { tiles } = generateBingoBoardAndDeck(playersData, {
          preset: 'mixed',
          difficulty: 'medium',
        });
        const groups = tiles.map((t) => t.statGroup).filter(Boolean);
        expect(new Set(groups).size).toBe(groups.length);
      }
    });
  });

  describe('checkBingoWin', () => {
    it('detects full-house win only when all 16 tiles are claimed', () => {
      const partial = Array(16).fill({ player: { id: 'x' } });
      partial[15] = null;
      expect(checkBingoWin(partial)).toBeNull();

      const full = Array(16).fill({ player: { id: 'x' } });
      expect(checkBingoWin(full)).toEqual(
        Array.from({ length: 16 }, (_, i) => i)
      );
    });
  });

  describe('applyBingoClaim & applyBingoSkip reducers', () => {
    function makeControlledState({ difficulty = 'medium', deckSize = 4 } = {}) {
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
        difficulty,
        tiles,
        deck,
        deckMatchesByTile: {},
        deckIndex: 0,
        claimed: Array(16).fill(null),
        wrongGuesses: 0,
        skippedCount: 0,
        burnedCards: 0,
        status: 'playing',
        winningLine: null,
      };
    }

    it('creates valid initial state from real players', () => {
      const state = createInitialBingoState(playersData, {
        preset: 'mixed',
        difficulty: 'easy',
      });
      expect(state.difficulty).toBe('easy');
      expect(state.deck).toHaveLength(48);
      expect(state.status).toBe('playing');
      expect(state.deckIndex).toBe(0);
      expect(state.burnedCards).toBe(0);
    });

    it('handles correct claim, prevents duplicate tile or duplicate player', () => {
      const s0 = makeControlledState({ deckSize: 4 });
      const r1 = applyBingoClaim(s0, 0);
      expect(r1.outcome).toBe('correct');
      expect(r1.state.claimed[0].player.id).toBe('p0');
      expect(r1.state.deckIndex).toBe(1);

      expect(applyBingoClaim(r1.state, 0).outcome).toBe('ignored');

      const dupPlayerState = {
        ...r1.state,
        deck: [s0.deck[0], ...s0.deck.slice(1)],
        deckIndex: 0,
      };
      expect(applyBingoClaim(dupPlayerState, 1).outcome).toBe('ignored');
    });

    it('burns 1 extra card on wrong guess across all difficulties and clamps on last card', () => {
      const s0 = makeControlledState({ difficulty: 'easy', deckSize: 4 });
      const r1 = applyBingoClaim(s0, 15);
      expect(r1.outcome).toBe('wrong');
      expect(r1.extraBurned).toBe(1);
      expect(r1.burnedPlayer.id).toBe('p1');
      expect(r1.state.wrongGuesses).toBe(1);
      expect(r1.state.burnedCards).toBe(1);
      expect(r1.state.deckIndex).toBe(2);
      expect(r1.state.status).toBe('playing');

      const sEnd = makeControlledState({ difficulty: 'hard', deckSize: 1 });
      const r = applyBingoClaim(sEnd, 15);
      expect(r.outcome).toBe('wrong');
      expect(r.state.deckIndex).toBe(1);
      expect(r.state.status).toBe('lost');
    });

    it('handles skip transitions and deck-empty loss on skip', () => {
      const s0 = makeControlledState({ deckSize: 2 });
      const r1 = applyBingoSkip(s0);
      expect(r1.outcome).toBe('skipped');
      expect(r1.state.skippedCount).toBe(1);
      expect(r1.state.deckIndex).toBe(1);

      const r2 = applyBingoSkip(r1.state);
      expect(r2.outcome).toBe('skipped');
      expect(r2.state.status).toBe('lost');
    });
  });
});
