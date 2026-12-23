// Domaine : la carte de révision d'une notion, planifiée par FSRS (bibliothèque ts-fsrs).
// R5 : la note est déduite du résultat, jamais auto-attribuée. R6 : on varie l'exercice d'une révision à l'autre.
import { createEmptyCard, fsrs, Rating, type Card, type Grade, type State } from 'ts-fsrs';

// Pas d'étapes d'apprentissage en minutes : une notion révisée revient au plus tôt le lendemain (J+1, J+3, J+7…).
const scheduler = fsrs({ enable_short_term: false, enable_fuzz: false });

/** Ce que l'on garde en base (JSON) : l'état FSRS de la carte, dates en ISO. */
export interface StoredCard {
  due: string;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review: string | null;
}

const toStored = (c: Card): StoredCard => ({
  due: c.due.toISOString(),
  stability: c.stability,
  difficulty: c.difficulty,
  scheduled_days: c.scheduled_days,
  learning_steps: c.learning_steps,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state,
  last_review: c.last_review ? c.last_review.toISOString() : null,
});

const fromStored = (s: StoredCard): Card => ({
  ...createEmptyCard(new Date(s.due)),
  stability: s.stability,
  difficulty: s.difficulty,
  scheduled_days: s.scheduled_days,
  learning_steps: s.learning_steps,
  reps: s.reps,
  lapses: s.lapses,
  state: s.state as State,
  ...(s.last_review ? { last_review: new Date(s.last_review) } : {}),
});

export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
const RATING: Record<ReviewGrade, Grade> = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy };

/** Planifie la carte (nouvelle si `card` est nul) après une note ; renvoie le nouvel état et la prochaine échéance. */
export function schedule(card: StoredCard | null, grade: ReviewGrade, now: Date): StoredCard {
  const current = card ? fromStored(card) : createEmptyCard(now);
  return toStored(scheduler.next(current, now, RATING[grade]).card);
}

/**
 * R5 : échec → « à revoir » ; succès avec aide → « difficile » ; succès → « correct » ;
 * succès du premier coup en moins de la moitié du temps prévu → « facile ».
 */
export function deduceGrade(r: { passed: boolean; hintsUsed: number; elapsedMs: number; estimatedMinutes?: number | undefined }): ReviewGrade {
  if (!r.passed) return 'again';
  if (r.hintsUsed > 0) return 'hard';
  if (r.estimatedMinutes && r.elapsedMs < (r.estimatedMinutes * 60_000) / 2) return 'easy';
  return 'good';
}

export interface Candidate {
  slug: string;
  context: string;
}

/**
 * R6 : pas le même exercice que la dernière fois s'il en existe un autre, et de préférence une autre application.
 * Choix déterministe parmi les meilleurs candidats (même résultat si la page est rechargée).
 */
export function pickExercise(candidates: Candidate[], last: Candidate | null, seed: number): Candidate | null {
  if (candidates.length === 0) return null;
  const others = candidates.filter((c) => c.slug !== last?.slug);
  const pool = others.length > 0 ? others : candidates;
  const elsewhere = last ? pool.filter((c) => c.context !== last.context) : [];
  const best = elsewhere.length > 0 ? elsewhere : pool;
  return best[Math.abs(seed) % best.length] ?? null;
}

/** Nombre de jours entiers avant l'échéance (0 : aujourd'hui ou en retard). */
export function daysUntil(due: Date, now: Date): number {
  return Math.max(0, Math.ceil((due.getTime() - now.getTime()) / 86_400_000));
}
