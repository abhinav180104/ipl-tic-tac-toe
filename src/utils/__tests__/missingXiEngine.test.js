import { describe, expect, it } from 'vitest';
import playersData from '../../data/players.json';
import missingXiMatches from '../../data/missingXiMatches.json';
import {
  MISSING_XI_MAX_LIVES,
  applyMissingXiGuess,
  createInitialMissingXiState,
  giveUpMissingXi,
} from '../missingXiEngine.js';

describe('missingXiMatches data integrity', () => {
  const playerIds = new Set(playersData.map((p) => p.id));

  it('contains at least 20 iconic matches covering finals, playoffs, and league', () => {
    expect(missingXiMatches.length).toBeGreaterThanOrEqual(20);
    const categories = new Set(missingXiMatches.map((m) => m.category));
    expect(categories.has('finals')).toBe(true);
    expect(categories.has('playoffs')).toBe(true);
    expect(categories.has('league')).toBe(true);
  });

  it('has 22 unique valid players across both team XIs in every match', () => {
    for (const match of missingXiMatches) {
      expect(match.teams).toHaveLength(2);
      const matchIds = new Set();
      for (const team of match.teams) {
        expect(team.xi, `${match.id} ${team.code}`).toHaveLength(11);
        team.xi.forEach((slot, idx) => {
          expect(slot.pos).toBe(idx + 1);
          expect(playerIds.has(slot.id), `${match.id} ${team.code} invalid id ${slot.id}`).toBe(true);
          expect(matchIds.has(slot.id), `${match.id} duplicate id ${slot.id}`).toBe(false);
          matchIds.add(slot.id);
          expect(slot.role.length).toBeGreaterThan(0);
          expect(slot.country.length).toBeGreaterThan(0);
          expect(slot.statLine.length).toBeGreaterThan(0);
        });
      }
      expect(match.season).toBe(Number(match.date.slice(0, 4)));
      expect(matchIds.size).toBe(22);
    }
    const finalSeasons = missingXiMatches
      .filter((m) => m.category === 'finals')
      .map((m) => m.season);
    expect(new Set(finalSeasons).size).toBe(finalSeasons.length);
    for (let yr = 2008; yr <= 2026; yr += 1) {
      expect(finalSeasons, `missing ${yr} Final`).toContain(yr);
    }
  });
});

describe('missingXiEngine (both XIs together)', () => {
  const match = missingXiMatches[0];
  const allMatchIds = new Set([
    ...match.teams[0].xi.map((x) => x.id),
    ...match.teams[1].xi.map((x) => x.id),
  ]);
  const outsider = playersData.find((p) => !allMatchIds.has(p.id));

  it('initializes state with 5 wickets and both teams', () => {
    const state = createInitialMissingXiState(match);
    expect(state.livesLeft).toBe(MISSING_XI_MAX_LIVES);
    expect(state.teams).toHaveLength(2);
    expect(state.foundIds).toEqual([]);
    expect(state.missedPlayers).toEqual([]);
    expect(state.status).toBe('playing');
  });

  it('handles correct guesses across both teams, duplicates, wrong guesses, and win at 22/22', () => {
    let state = createInitialMissingXiState(match);

    const t1Slot = match.teams[0].xi[0];
    const r1 = applyMissingXiGuess(state, { id: t1Slot.id, name: t1Slot.name });
    expect(r1.outcome).toBe('correct');
    expect(r1.teamCode).toBe(match.teams[0].code);
    state = r1.state;

    const t2Slot = match.teams[1].xi[0];
    const r2 = applyMissingXiGuess(state, { id: t2Slot.id, name: t2Slot.name });
    expect(r2.outcome).toBe('correct');
    expect(r2.teamCode).toBe(match.teams[1].code);
    state = r2.state;

    // Duplicate correct guess is free
    const dup = applyMissingXiGuess(state, { id: t1Slot.id, name: t1Slot.name });
    expect(dup.outcome).toBe('duplicate');
    expect(dup.state.livesLeft).toBe(MISSING_XI_MAX_LIVES);

    // Wrong guess decrements wickets
    const wrong = applyMissingXiGuess(state, outsider);
    expect(wrong.outcome).toBe('wrong');
    expect(wrong.state.livesLeft).toBe(MISSING_XI_MAX_LIVES - 1);
    state = wrong.state;

    // Duplicate wrong guess is free
    const dupWrong = applyMissingXiGuess(state, outsider);
    expect(dupWrong.outcome).toBe('duplicate');
    expect(dupWrong.state.livesLeft).toBe(MISSING_XI_MAX_LIVES - 1);

    // Guess remaining 20 players to win
    for (const team of match.teams) {
      for (const slot of team.xi) {
        if (state.foundIds.includes(slot.id)) continue;
        const r = applyMissingXiGuess(state, { id: slot.id, name: slot.name });
        expect(r.outcome).toBe('correct');
        state = r.state;
      }
    }
    expect(state.status).toBe('won');
    expect(state.foundIds).toHaveLength(22);
  });

  it('loses after 5 wrong guesses and supports giveUpMissingXi', () => {
    const outsiders = playersData
      .filter((p) => !allMatchIds.has(p.id))
      .slice(0, 5);
    let state = createInitialMissingXiState(match);
    for (const p of outsiders) {
      state = applyMissingXiGuess(state, p).state;
    }
    expect(state.livesLeft).toBe(0);
    expect(state.status).toBe('lost');

    const fresh = createInitialMissingXiState(match);
    const surrendered = giveUpMissingXi(fresh);
    expect(surrendered.status).toBe('lost');
    expect(surrendered.livesLeft).toBe(0);
  });
});
