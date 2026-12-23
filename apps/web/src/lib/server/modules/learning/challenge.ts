// Domaine : l'état d'un challenge et ses règles (phase 2, section 4.1).
// R1 : la solution commentée n'est visible qu'après réussite. Aucune transition ne la révèle avant.
// R7 : mettre de côté ne révèle rien.

export type ChallengeState = 'not_started' | 'in_progress' | 'parked' | 'succeeded';

export interface ChallengeSnapshot {
  state: ChallengeState;
  attemptCount: number;
  succeededAt: Date | null;
}

export class ChallengeRuleError extends Error {}

export const NOT_STARTED: ChallengeSnapshot = { state: 'not_started', attemptCount: 0, succeededAt: null };

/** Ouvrir l'exercice démarre le challenge ; le reprendre s'il était de côté. */
export function open(c: ChallengeSnapshot): ChallengeSnapshot {
  if (c.state === 'not_started' || c.state === 'parked') return { ...c, state: 'in_progress' };
  return c;
}

/** Enregistre une tentative. Une réussite est définitive : on peut améliorer sa solution, jamais « dé-réussir ». */
export function recordAttempt(c: ChallengeSnapshot, passed: boolean, at: Date): ChallengeSnapshot {
  if (c.state === 'not_started') throw new ChallengeRuleError('Le challenge doit être ouvert avant une tentative.');
  const attemptCount = c.attemptCount + 1;
  if (c.state === 'succeeded') return { ...c, attemptCount };
  if (passed) return { state: 'succeeded', attemptCount, succeededAt: at };
  return { ...c, state: 'in_progress', attemptCount };
}

export function park(c: ChallengeSnapshot): ChallengeSnapshot {
  if (c.state !== 'in_progress') throw new ChallengeRuleError('Seul un challenge en cours peut être mis de côté.');
  return { ...c, state: 'parked' };
}

/** R1. */
export function canSeeSolution(c: ChallengeSnapshot): boolean {
  return c.state === 'succeeded';
}
