import { describe, it, expect } from 'vitest';
import playersData from '../../data/players.json';
import {
  TENABLE_MAX_LIVES,
  TENABLE_PUZZLES,
  getTenableTop10,
  createInitialTenableState,
  applyTenableGuess,
  getTenableRungHint,
  giveUpTenable,
  loadTenableProgress,
  saveTenableProgress,
} from '../tenableEngine.js';

describe('tenableEngine', () => {
  it('defines 45 puzzles with unique IDs and 10 distinct answers each', () => {
    expect(TENABLE_PUZZLES).toHaveLength(45);
    const ids = new Set(TENABLE_PUZZLES.map((p) => p.id));
    expect(ids.size).toBe(45);

    for (const puzzle of TENABLE_PUZZLES) {
      const sorted = [...playersData]
        .filter((p) => puzzle.filter(p))
        .sort((a, b) => puzzle.getValue(b) - puzzle.getValue(a));
      expect(sorted.length).toBeGreaterThanOrEqual(11);
      expect(puzzle.getValue(sorted[9])).toBeGreaterThan(0);

      const top10 = getTenableTop10(puzzle, playersData);
      expect(top10).toHaveLength(10);
      expect(new Set(top10.map((t) => t.player.id)).size).toBe(10);
    }
  });

  it('accepts either player tied for #10 on LSG Top Wicket-Takers', () => {
    const lsg = TENABLE_PUZZLES.find((p) => p.id === 'franchise-lsg-wickets');
    expect(lsg).toBeDefined();

    const state = createInitialTenableState(lsg, playersData);
    expect(state.tiedForTenth.length).toBeGreaterThanOrEqual(1);
    const tiedPlayer = state.tiedForTenth[0];
    const res = applyTenableGuess(state, tiedPlayer);
    expect(res.outcome).toBe('correct');
    expect(res.rank).toBe(10);
    expect(res.state.foundIds).toContain(tiedPlayer.id);
    expect(res.state.answers[9].player.id).toBe(tiedPlayer.id);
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

  it('reveals progressive non-spoiler hints as wickets fall', () => {
    const sample = {
      id: 'sample-player',
      name: 'David Warner',
      country: 'Australia',
      teams: ['DC', 'SRH'],
      firstSeason: 2009,
      lastSeason: 2024,
      teamSeasons: ['DC:2009', 'SRH:2014', 'SRH:2021', 'DC:2024'],
    };

    expect(getTenableRungHint(sample, 'all-time', 0)).toEqual({
      showValue: false,
      clues: [],
    });

    const w1AllTime = getTenableRungHint(sample, 'all-time', 1);
    expect(w1AllTime.showValue).toBe(true);
    expect(w1AllTime.clues).toEqual(['Australia']);

    const w2AllTime = getTenableRungHint(sample, 'all-time', 2);
    expect(w2AllTime.showValue).toBe(true);
    expect(w2AllTime.clues).toEqual(['Australia', '2009–2024']);

    const w2Franchise = getTenableRungHint(sample, 'franchise', 2, 'SRH');
    expect(w2Franchise.showValue).toBe(true);
    expect(w2Franchise.clues).toEqual(['Australia', '2014–2021']);

    const w1Country = getTenableRungHint(sample, 'country', 1);
    expect(w1Country.clues).toEqual(['2009–2024']);

    const w2Country = getTenableRungHint(sample, 'country', 2);
    expect(w2Country.clues).toEqual(['2009–2024', 'DC']);
    expect(w2Country.clues.join(' ')).not.toContain('David');
    expect(w2Country.clues.join(' ')).not.toContain('Warner');
  });

  it('safely loads and saves progress when localStorage is unavailable', () => {
    expect(loadTenableProgress()).toEqual({});
    expect(() => saveTenableProgress({ 'all-time-runs': { completed: true, bestScore: 10, attempts: 1 } })).not.toThrow();
  });
});
