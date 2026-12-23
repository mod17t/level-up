// Conditions d'un niveau : seulement des notions déjà enseignées dans les saisons de ce palier ou d'avant.
import { describe, expect, it } from 'vitest';
import { listDomains, listNotions, listSeasons } from '../modules/catalog/index.ts';
import type { MasteryState } from '../modules/progress/mastery.ts';
import { levelConditions } from './competences.ts';

/** Palier de la première saison qui présente chaque notion. */
function introducedAt(): Map<string, number> {
  const at = new Map<string, number>();
  for (const s of listSeasons()) for (const st of s.steps) for (const id of st.introduces) if (!at.has(id)) at.set(id, s.level);
  return at;
}

describe('conditions de niveau', () => {
  it('une notion enseignée plus tard (Java en saison 18) ne ferme pas l’épreuve du niveau 2', () => {
    const at = introducedAt();
    const leisure = new Set(
      listDomains()
        .filter((d) => d.leisure)
        .map((d) => d.id),
    );
    const taught = listNotions().filter((n) => n.level === 1 && !leisure.has(n.domain) && (at.get(n.id) ?? 99) <= 1);
    const mastery = new Map(taught.map((n) => [n.id, { state: 'acquired' } as MasteryState]));
    const c = levelConditions(mastery, new Map(), 1);
    expect(c.notions.total).toBe(taught.length);
    expect(c.notions.acquired).toBe(taught.length);
    expect(c.notions.missing).toEqual([]);
  });
});
