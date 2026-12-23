// Prochaine action conseillée dans le parcours : le cours de l'étape s'il n'est pas lu (c'est là que mènerait le
// challenge), sinon le premier challenge non réussi. Une seule règle pour Aujourd'hui, Parcours et les saisons.
import type { Season } from '@level-up/content';
import type { ChallengeSnapshot } from '../modules/learning/challenge';
import { getExercise, lessonKey, mainTrack } from '../modules/catalog/index.ts';
import { TYPE_LABEL } from './progress.ts';

export interface NextAction {
  kind: 'lesson' | 'challenge';
  href: string;
  /** Ce qu'on va faire : « Le cours : … » ou le titre du challenge. */
  title: string;
  /** Où l'on en est : saison, étape, type, durée. */
  detail: string;
  /** Libellé du bouton. */
  cta: string;
}

export function nextAction(states: Map<string, ChallengeSnapshot>, read: Set<string>, season?: Season): NextAction | null {
  const next = mainTrack().find((t) => (!season || t.season.slug === season.slug) && states.get(t.exercise.slug)?.state !== 'succeeded');
  if (!next) return null;
  const { season: s, step, exercise } = next;
  const where = `Saison ${s.number} · Étape ${step.number} · ${step.title}`;
  if (!read.has(lessonKey(s, step)) && !states.has(exercise.slug)) {
    return {
      kind: 'lesson',
      href: `/parcours/${s.slug}/${step.slug}`,
      title: `Le cours : ${step.title}`,
      detail: `${where} · ≈ ${step.lessonMinutes} min de lecture`,
      cta: 'Lire le cours',
    };
  }
  const e = getExercise(exercise.slug)!;
  const started = (states.get(e.slug)?.state ?? 'not_started') !== 'not_started';
  return {
    kind: 'challenge',
    href: `/exercices/${e.slug}`,
    title: e.title,
    detail: `${where} · ${TYPE_LABEL[e.type]}${e.estimatedMinutes ? ` · ≈ ${e.estimatedMinutes} min` : ''}`,
    cta: started ? 'Reprendre' : 'Commencer',
  };
}
