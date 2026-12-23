// Vues de progression construites à partir du catalogue et de l'état des challenges : uniquement des champs
// publics (titres, types, états), jamais de solution ni de réponse.
import type { Exercise, Season } from '@level-up/content';
import type { ChallengeSnapshot } from '../modules/learning/challenge';

export type State = ChallengeSnapshot['state'];

export const TYPE_LABEL: Record<Exercise['type'], string> = {
  php: 'PHP',
  python: 'Python',
  java: 'Java',
  c: 'C',
  sql: 'SQL',
  quiz: 'Quiz',
  predict: 'Prédire la sortie',
  parsons: 'Remettre en ordre',
};

export interface ExerciseItem {
  slug: string;
  title: string;
  type: Exercise['type'];
  typeLabel: string;
  scaffold: Exercise['scaffold'];
  estimatedMinutes: number | null;
  difficulty: Exercise['difficulty'] | null;
  state: State;
  attempts: number;
}

export function exerciseItem(e: Exercise, states: Map<string, ChallengeSnapshot>): ExerciseItem {
  const s = states.get(e.slug);
  return {
    slug: e.slug,
    title: e.title,
    type: e.type,
    typeLabel: TYPE_LABEL[e.type],
    scaffold: e.scaffold,
    estimatedMinutes: e.estimatedMinutes ?? null,
    difficulty: e.difficulty ?? null,
    state: s?.state ?? 'not_started',
    attempts: s?.attemptCount ?? 0,
  };
}

export function seasonProgress(season: Season, states: Map<string, ChallengeSnapshot>) {
  const slugs = season.steps.flatMap((s) => s.exercises);
  const done = slugs.filter((slug) => states.get(slug)?.state === 'succeeded').length;
  const started = slugs.some((slug) => (states.get(slug)?.state ?? 'not_started') !== 'not_started');
  return { done, total: slugs.length, started, complete: done === slugs.length };
}
