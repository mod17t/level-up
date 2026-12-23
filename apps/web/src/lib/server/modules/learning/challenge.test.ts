import { describe, expect, it } from 'vitest';
import { NOT_STARTED, open, recordAttempt, park, canSeeSolution, ChallengeRuleError, type ChallengeSnapshot } from './challenge';

const at = new Date('2026-12-01T10:00:00Z');

describe('challenge', () => {
  it('ne montre jamais la solution avant la réussite, quel que soit le chemin (R1)', () => {
    let c: ChallengeSnapshot = open(NOT_STARTED);
    expect(canSeeSolution(c)).toBe(false);
    c = recordAttempt(c, false, at);
    expect(canSeeSolution(c)).toBe(false);
    c = park(c);
    expect(canSeeSolution(c)).toBe(false);
    c = open(c);
    expect(c.state).toBe('in_progress');
    expect(canSeeSolution(c)).toBe(false);
    c = recordAttempt(c, true, at);
    expect(c).toEqual({ state: 'succeeded', attemptCount: 2, succeededAt: at });
    expect(canSeeSolution(c)).toBe(true);
  });

  it('une réussite est définitive, même si une tentative suivante échoue', () => {
    const c = recordAttempt(recordAttempt(open(NOT_STARTED), true, at), false, new Date());
    expect(c.state).toBe('succeeded');
    expect(c.attemptCount).toBe(2);
    expect(c.succeededAt).toEqual(at);
  });

  it('refuse les transitions interdites', () => {
    expect(() => recordAttempt(NOT_STARTED, true, at)).toThrow(ChallengeRuleError);
    expect(() => park(NOT_STARTED)).toThrow(ChallengeRuleError);
    expect(() => park(recordAttempt(open(NOT_STARTED), true, at))).toThrow(ChallengeRuleError);
  });
});
