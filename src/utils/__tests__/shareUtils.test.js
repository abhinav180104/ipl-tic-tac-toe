import { describe, it, expect } from 'vitest';
import {
  buildGridShareText,
  buildBingoShareText,
  buildTenableShareText,
  buildCareerPathShareText,
  buildMissingXiShareText,
} from '../shareUtils.js';

describe('shareUtils', () => {
  it('builds a spoiler-free 3x3 IPL Grid share text', () => {
    const cells = [
      { owner: 'X' }, { owner: 'O' }, null,
      null, { owner: 'X' }, null,
      null, null, { owner: 'X' },
    ];
    const text = buildGridShareText({
      cells,
      mode: 'cpu',
      gameResult: { winner: 'X' },
    });
    expect(text).toContain('IPL Grid — Player X Wins');
    expect(text).toContain('🟦🟥⬜');
    expect(text).toContain('⬜🟦⬜');
    expect(text).toContain('⬜⬜🟦');
  });

  it('builds a 4x4 IPL Bingo share text', () => {
    const text = buildBingoShareText({
      difficulty: 'hard',
      bingoState: {
        status: 'won',
        tiles: new Array(16).fill({}),
        claimed: { 0: {}, 1: {}, 5: {} },
        deck: new Array(38).fill({}),
        deckIndex: 25,
      },
    });
    expect(text).toContain('IPL Bingo (Hard) — Full House (13 left)');
    expect(text).toContain('🟩🟩⬜⬜');
  });

  it('builds a 10-slot IPL Tenable share text', () => {
    const text = buildTenableShareText({
      state: {
        foundIds: ['a', 'c'],
        livesLeft: 2,
        puzzle: {
          title: 'Most IPL Runs',
          entries: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
        },
      },
    });
    expect(text).toContain('IPL Tenable — Most IPL Runs');
    expect(text).toContain('2/3 · 2 wickets left');
    expect(text).toContain('🟩⬜🟩');
  });

  it('builds an IPL Career Path share text', () => {
    const text = buildCareerPathShareText({
      difficulty: 'superstars',
      streak: 4,
      state: { status: 'won', livesLeft: 2, maxLives: 3 },
    });
    expect(text).toContain('IPL Career Path (Superstars) — Solved (1/3 wickets lost)');
    expect(text).toContain('Streak: 4');
  });

  it('builds a dual-XI IPL Missing XI share text', () => {
    const text = buildMissingXiShareText({
      state: {
        foundIds: ['p1', 'p3'],
        livesLeft: 4,
        match: { season: 2016, stage: 'Final' },
        teams: [
          { code: 'SRH', slots: [{ playerId: 'p1' }, { playerId: 'p2' }] },
          { code: 'RCB', slots: [{ playerId: 'p3' }, { playerId: 'p4' }] },
        ],
      },
    });
    expect(text).toContain('IPL Missing XI — 2016 Final (SRH vs RCB)');
    expect(text).toContain('2/4 · 4 wickets left');
    expect(text).toContain('SRH: 🟩⬜');
    expect(text).toContain('RCB: 🟩⬜');
  });
});
