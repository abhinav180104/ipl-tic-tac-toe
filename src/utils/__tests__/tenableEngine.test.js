import { describe, it, expect } from 'vitest';
import playersData from '../../data/players.json';
import {
  TENABLE_MAX_LIVES,
  TENABLE_PUZZLES,
  getTenableTop10,
  createInitialTenableState,
  applyTenableGuess,
  giveUpTenable,
  loadTenableProgress,
  saveTenableProgress,
} from '../tenableEngine.js';

describe('tenableEngine', () => {
  it('defines 45 puzzles with unique IDs and zero #10/#11 ties', () => {
    expect(TENABLE_PUZZLES).toHaveLength(45);
    const ids = new Set(TENABLE_PUZZLES.map((p) => p.id));
    expect(ids.size).toBe(45);

    for (const puzzle of TENABLE_PUZZLES) {
      const sorted = [...playersData]
        .filter((p) => puzzle.filter(p))
        .sort((a, b) => puzzle.getValue(b) - puzzle.getValue(a));
      expect(sorted.length).toBeGreaterThanOrEqual(11);
      expect(puzzle.getValue(sorted[9])).toBeGreaterThan(0);
      expect(puzzle.getValue(sorted[9])).toBeGreaterThan(puzzle.getValue(sorted[10]));

      const top10 = getTenableTop10(puzzle, playersData);
      expect(top10).toHaveLength(10);
      expect(new Set(top10.map((t) => t.player.id)).size).toBe(10);
    }
  });

  it('handles correct guess, duplicate prevention, and 10/10 win', () => {
    const puzzle = TENABLE_PUZZLES[0];
    let state = createInitialTenableState(puzzle, playersData);
    expect(state.livesLeft).toBe(TENABLE_MAX_LIVES);
    expect(state.status).toBe('playing');

    const first = state.answers[0].player;
    const r1 = applyTenableGuess(state, first);
    expect(r1.outcome).toBe('correct');
    expect(r1.rank).toBe(1);
    state = r1.state;

    // Duplicate does not cost a life
    const rDup = applyTenableGuess(state, first);
    expect(rDup.outcome).toBe('duplicate');
    expect(rDup.state.livesLeft).toBe(3);

    for (let i = 1; i < 10; i++) {
      const res = applyTenableGuess(state, state.answers[i].player);
      expect(res.outcome).toBe('correct');
      state = res.state;
    }
    expect(state.status).toBe('won');
    expect(state.foundIds).toHaveLength(10);
  });

  it('loses after 3 wrong guesses and supports giveUpTenable', () => {
    const puzzle = TENABLE_PUZZLES[0];
    let state = createInitialTenableState(puzzle, playersData);
    const answerIds = new Set(state.answers.map((a) => a.player.id));
    const wrongPlayers = playersData.filter((p) => !answerIds.has(p.id)).slice(0, 3);

    for (let i = 0; i < 3; i++) {
      const res = applyTenableGuess(state, wrongPlayers[i]);
      expect(res.outcome).toBe('wrong');
      state = res.state;
    }
    expect(state.livesLeft).toBe(0);
    expect(state.status).toBe('lost');

    const state2 = createInitialTenableState(puzzle, playersData);
    expect(giveUpTenable(state2).status).toBe('lost');
  });

  it('safely loads and saves progress when localStorage is unavailable', () => {
    expect(loadTenableProgress()).toEqual({});
    expect(() => saveTenableProgress({ 'all-time-runs': { completed: true, bestScore: 10, attempts: 1 } })).not.toThrow();
  });
});
