import { describe, expect, it } from 'vitest';
import { dailyPick, parisDay } from './daily.ts';

describe('SQL du jour', () => {
  it('change de jour à minuit, heure de Paris', () => {
    // 22 h 59 UTC en hiver = 23 h 59 à Paris ; 23 h 00 UTC = minuit à Paris.
    expect(parisDay(new Date('2026-12-03T22:59:00Z')).iso).toBe('2026-12-03');
    expect(parisDay(new Date('2026-12-03T23:00:00Z')).iso).toBe('2026-12-04');
    // En été, Paris est à UTC+2.
    expect(parisDay(new Date('2026-07-01T21:59:00Z')).iso).toBe('2026-07-01');
    expect(parisDay(new Date('2026-07-01T22:00:00Z')).iso).toBe('2026-07-02');
  });

  it('garde le même exercice toute la journée et passe au suivant le lendemain', () => {
    const items = ['a', 'b', 'c'];
    const morning = dailyPick(items, new Date('2026-12-03T06:00:00Z'));
    expect(dailyPick(items, new Date('2026-12-03T22:00:00Z'))).toBe(morning);
    const next = dailyPick(items, new Date('2026-12-04T06:00:00Z'));
    expect(items.indexOf(next!)).toBe((items.indexOf(morning!) + 1) % items.length);
  });

  it('ne choisit rien sans exercice', () => {
    expect(dailyPick([], new Date())).toBeUndefined();
  });
});
