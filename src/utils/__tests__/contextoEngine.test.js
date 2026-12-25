import { describe, expect, it } from 'vitest';
import playersData from '../../data/players.json';
import {
  buildRankingsForTarget,
  getDailyTarget,
  getNextHintPlayerId,
  getRankTier,
  getTargetPool,
} from '../contextoEngine.js';

describe('contextoEngine', () => {
  it('assigns rank #1 to target and unique contiguous ranks 1..N to all players', () => {
    const kohli = playersData.find((p) => p.id === 'virat-kohli');
    const rankings = buildRankingsForTarget(kohli, playersData);

    expect(rankings.total).toBe(playersData.length);
    expect(rankings.rankById.get('virat-kohli')).toBe(1);
    expect(rankings.orderedIds[0]).toBe('virat-kohli');

    const ranks = [...rankings.rankById.values()].sort((a, b) => a - b);
    expect(ranks[0]).toBe(1);
    expect(ranks[ranks.length - 1]).toBe(playersData.length);
    expect(new Set(ranks).size).toBe(playersData.length);
  });

  it('ranks teammates and same-country/role players much closer than unrelated players', () => {
    const rashid = playersData.find((p) => p.id === 'rashid-khan');
    const rankings = buildRankingsForTarget(rashid, playersData);

    const nabiRank = rankings.rankById.get('mohammad-nabi');
    const noorRank = rankings.rankById.get('noor-ahmad');
    const kohliRank = rankings.rankById.get('virat-kohli');

    expect(nabiRank).toBeLessThanOrEqual(5);
    expect(noorRank).toBeLessThanOrEqual(15);
    expect(noorRank).toBeLessThan(kohliRank);

    const kohli = playersData.find((p) => p.id === 'virat-kohli');
    const kohliRankings = buildRankingsForTarget(kohli, playersData);
    expect(kohliRankings.rankById.get('ab-de-villiers')).toBeLessThanOrEqual(5);
    expect(kohliRankings.rankById.get('yuzvendra-chahal')).toBeLessThanOrEqual(15);

    const ganguly = playersData.find((p) => p.id === 'sourav-ganguly');
    const gangulyRankings = buildRankingsForTarget(ganguly, playersData);
    const kartikRank = gangulyRankings.rankById.get('murali-kartik');
    const raghuvanshiRank = gangulyRankings.rankById.get('angkrish-raghuvanshi');
    expect(kartikRank).toBeLessThanOrEqual(5);
    expect(kartikRank).toBeLessThan(raghuvanshiRank);
  });

  it('has valid firstSeason, lastSeason, and non-empty teamSeasons for all players', () => {
    for (const p of playersData) {
      expect(typeof p.firstSeason).toBe('number');
      expect(typeof p.lastSeason).toBe('number');
      expect(p.lastSeason).toBeGreaterThanOrEqual(p.firstSeason);
      expect(Array.isArray(p.teamSeasons)).toBe(true);
      expect(p.teamSeasons.length).toBeGreaterThan(0);
    }
  });

  it('orders difficulty pools properly (superstars < standard < hard)', () => {
    const superstars = getTargetPool(playersData, 'superstars');
    const standard = getTargetPool(playersData, 'standard');
    const hard = getTargetPool(playersData, 'hard');

    expect(superstars.length).toBeGreaterThan(0);
    expect(superstars.length).toBeLessThan(standard.length);
    expect(standard.length).toBeLessThan(hard.length);

    for (const p of superstars) {
      const hasAward =
        (p.awards?.orangeCap?.length || 0) > 0 ||
        (p.awards?.purpleCap?.length || 0) > 0 ||
        (p.awards?.mvp?.length || 0) > 0;
      expect(p.matches >= 85 || hasAward).toBe(true);
    }
  });

  it('selects a deterministic daily target from the standard (35+ matches) pool', () => {
    const first = getDailyTarget(playersData, '2026-12-26');
    const second = getDailyTarget(playersData, '2026-12-26');
    const standardIds = new Set(getTargetPool(playersData, 'standard').map((p) => p.id));

    expect(first.id).toBe(second.id);
    expect(standardIds.has(first.id)).toBe(true);
    expect(first.matches).toBeGreaterThanOrEqual(35);
  });

  it('returns x/2 (even) or (x+1)/2 (odd) for hints, starts at #300, and stops at #2', () => {
    const dhoni = playersData.find((p) => p.id === 'ms-dhoni');
    const rankings = buildRankingsForTarget(dhoni, playersData);

    const guessed = new Set();
    const firstHintId = getNextHintPlayerId(rankings, guessed, null);
    expect(firstHintId).not.toBeNull();
    expect(firstHintId).not.toBe('ms-dhoni');
    expect(rankings.rankById.get(firstHintId)).toBe(300);

    guessed.add(firstHintId);
    const evenHintId = getNextHintPlayerId(rankings, guessed, 300);
    expect(rankings.rankById.get(evenHintId)).toBe(150);

    const oddHintId = getNextHintPlayerId(rankings, guessed, 151);
    expect(rankings.rankById.get(oddHintId)).toBe(76);

    expect(getNextHintPlayerId(rankings, guessed, 2)).toBeNull();
  });

  it('maps rank tiers accurately across all thresholds', () => {
    expect(getRankTier(1).key).toBe('found');
    expect(getRankTier(10).key).toBe('scorching');
    expect(getRankTier(30).key).toBe('hot');
    expect(getRankTier(100).key).toBe('warm');
    expect(getRankTier(250).key).toBe('cool');
    expect(getRankTier(500).key).toBe('cold');
  });
});
