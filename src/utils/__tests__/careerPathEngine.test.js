import { describe, expect, it } from 'vitest';
import playersData from '../../data/players.json';
import {
  CAREER_PATH_MAX_LIVES,
  applyCareerPathGuess,
  buildCareerStints,
  createInitialCareerPathState,
  getCareerPathClues,
  getCareerPathPool,
  giveUpCareerPath,
  loadCareerPathStats,
  saveCareerPathStats,
} from '../careerPathEngine.js';

describe('careerPathEngine', () => {
  it('normalizes 2007 to 2008, merges consecutive seasons, and preserves return stints', () => {
    const dhoni = playersData.find((p) => p.id === 'ms-dhoni');
    const stints = buildCareerStints(dhoni);
    expect(stints.map((s) => s.teamCode)).toEqual(['CSK', 'RPS', 'CSK']);
    expect(stints[0].startYear).toBe(2008);
    expect(stints[1].yearLabel).toBe('2016–2017');

    const jadeja = playersData.find((p) => p.id === 'ravindra-jadeja');
    const jStints = buildCareerStints(jadeja);
    expect(jStints.map((s) => s.teamCode)).toEqual(['RR', 'KTK', 'CSK', 'GL', 'CSK', 'RR']);
  });

  it('builds strictly unique career-path pools ordered superstars < standard < hard', () => {
    const superstars = getCareerPathPool(playersData, 'superstars');
    const standard = getCareerPathPool(playersData, 'standard');
    const hard = getCareerPathPool(playersData, 'hard');

    expect(superstars.length).toBeGreaterThan(0);
    expect(superstars.length).toBeLessThan(standard.length);
    expect(standard.length).toBeLessThan(hard.length);
  });

  it('unlocks years after wicket 1 and country + role after wicket 2', () => {
    const dhoni = playersData.find((p) => p.id === 'ms-dhoni');
    let state = createInitialCareerPathState(dhoni);
    expect(getCareerPathClues(state).showYears).toBe(false);
    expect(getCareerPathClues(state).showCountryAndRole).toBe(false);

    const wrongs = playersData.filter((p) => p.id !== dhoni.id).slice(0, 3);
    state = applyCareerPathGuess(state, wrongs[0]).state;
    expect(getCareerPathClues(state).showYears).toBe(true);
    expect(getCareerPathClues(state).showCountryAndRole).toBe(false);

    state = applyCareerPathGuess(state, wrongs[1]).state;
    expect(getCareerPathClues(state).showYears).toBe(true);
    expect(getCareerPathClues(state).showCountryAndRole).toBe(true);
    expect(getCareerPathClues(state).country).toBe('India');
    expect(getCareerPathClues(state).role).toBe('Batter');
  });

  it('handles duplicate prevention, win, 3-wicket loss, and give up', () => {
    const dhoni = playersData.find((p) => p.id === 'ms-dhoni');
    const wrongs = playersData.filter((p) => p.id !== dhoni.id).slice(0, 3);

    let state = createInitialCareerPathState(dhoni);
    expect(state.livesLeft).toBe(CAREER_PATH_MAX_LIVES);

    const w1 = applyCareerPathGuess(state, wrongs[0]);
    expect(w1.outcome).toBe('wrong');
    state = w1.state;

    const dup = applyCareerPathGuess(state, wrongs[0]);
    expect(dup.outcome).toBe('duplicate');
    expect(dup.state.livesLeft).toBe(2);

    const win = applyCareerPathGuess(state, dhoni);
    expect(win.outcome).toBe('correct');
    expect(win.state.status).toBe('won');

    let lossState = createInitialCareerPathState(dhoni);
    for (let i = 0; i < 3; i += 1) {
      lossState = applyCareerPathGuess(lossState, wrongs[i]).state;
    }
    expect(lossState.status).toBe('lost');
    expect(lossState.livesLeft).toBe(0);

    expect(giveUpCareerPath(createInitialCareerPathState(dhoni)).status).toBe('lost');
  });

  it('safely loads and saves stats when localStorage is unavailable', () => {
    expect(loadCareerPathStats()).toEqual({
      totalSolved: 0,
      totalPlayed: 0,
      currentStreak: 0,
      bestStreak: 0,
    });
    expect(() =>
      saveCareerPathStats({ totalSolved: 1, totalPlayed: 1, currentStreak: 1, bestStreak: 1 })
    ).not.toThrow();
  });
});
