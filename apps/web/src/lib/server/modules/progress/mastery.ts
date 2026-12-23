// Domaine : la maîtrise d'une notion (phase 2, section 4.2). Fonctions pures, rejouées sur l'historique.
// R3 : un succès avec aide, ou dans un palier guidé, ne rend jamais une notion « acquise ».
// R4 : « ancrée » seulement après une révision réussie au moins 7 jours après l'acquisition.
// Un échec en révision ne fait redescendre que d'un cran.

export type Mastery = 'unseen' | 'discovered' | 'practiced' | 'acquired' | 'anchored';

export const MASTERY_ORDER: Mastery[] = ['unseen', 'discovered', 'practiced', 'acquired', 'anchored'];
export const MASTERY_LABEL: Record<Mastery, string> = {
  unseen: 'non vue',
  discovered: 'découverte',
  practiced: 'pratiquée',
  acquired: 'acquise',
  anchored: 'ancrée',
};

export const ANCHOR_DELAY_MS = 7 * 24 * 3600 * 1000;

export type MasteryEvent =
  /** Fiche lue ou exercice ouvert. */
  | { kind: 'seen'; at: Date }
  /** Challenge réussi : `free` vaut vrai pour un palier libre ou un ticket, sans aucune aide. */
  | { kind: 'success'; at: Date; free: boolean }
  /**
   * Révision notée (première soumission). `free` vaut vrai si l'exercice tiré est un palier libre ou un ticket :
   * une révision réussie sur un exemple commenté ou un exercice à compléter (palier guidé) ne rend pas une notion
   * « acquise » ni « ancrée » (R3).
   */
  | { kind: 'review'; at: Date; passed: boolean; free: boolean };

export interface MasteryState {
  state: Mastery;
  acquiredAt: Date | null;
}

export const atLeast = (s: Mastery, min: Mastery) => MASTERY_ORDER.indexOf(s) >= MASTERY_ORDER.indexOf(min);

export function step(m: MasteryState, e: MasteryEvent): MasteryState {
  switch (e.kind) {
    case 'seen':
      return m.state === 'unseen' ? { state: 'discovered', acquiredAt: null } : m;
    case 'success':
      if (e.free && !atLeast(m.state, 'acquired')) return { state: 'acquired', acquiredAt: e.at };
      return atLeast(m.state, 'practiced') ? m : { state: 'practiced', acquiredAt: null };
    case 'review':
      if (!e.passed) {
        if (m.state === 'anchored') return { state: 'acquired', acquiredAt: e.at };
        if (m.state === 'acquired') return { state: 'practiced', acquiredAt: null };
        return m;
      }
      if (!e.free) return atLeast(m.state, 'practiced') ? m : { state: 'practiced', acquiredAt: null };
      if (m.state === 'acquired' && m.acquiredAt && e.at.getTime() - m.acquiredAt.getTime() >= ANCHOR_DELAY_MS) {
        return { state: 'anchored', acquiredAt: m.acquiredAt };
      }
      // Une révision réussie, de mémoire et sans aide, vaut un succès en palier libre.
      if (!atLeast(m.state, 'acquired')) return { state: 'acquired', acquiredAt: e.at };
      return m;
  }
}

export function replay(events: MasteryEvent[]): MasteryState {
  return [...events].sort((a, b) => a.at.getTime() - b.at.getTime()).reduce(step, { state: 'unseen', acquiredAt: null });
}
