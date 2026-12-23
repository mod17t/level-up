// « Rappel express » en tête d'une étape : deux questions « Vérifie-toi » d'étapes déjà lues, l'une de l'étape
// lue juste avant, l'autre d'une étape plus ancienne. Retrouver de mémoire ce qu'on a vu il y a longtemps (et le
// mêler au nouveau) le fixe bien mieux que relire. Les réponses viennent des cours : rien sur les challenges.
import type { Season, Step } from '@level-up/content';
import { lessonKey } from '../modules/catalog/index.ts';

export interface WarmupQuestion {
  questionHtml: string;
  answerHtml: string;
  /** D'où vient la question : « Saison 2 · Étape 3 · Titre ». */
  from: string;
  href: string;
}

/** Hachage stable d'une chaîne (graine des choix). */
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 17) >>> 0;

/**
 * `steps` : toutes les étapes du parcours, dans l'ordre. `seed` change d'un jour à l'autre, pour que les
 * questions varient d'une visite à l'autre sans bouger au rechargement.
 */
export function warmup(steps: { season: Season; step: Step }[], current: Step, read: Set<string>, seed: string): WarmupQuestion[] {
  const i = steps.findIndex((s) => s.step === current);
  if (i <= 0) return [];
  const seen = steps.slice(0, i).filter((s) => read.has(lessonKey(s.season, s.step)) && s.step.checks.length > 0);
  if (seen.length === 0) return [];
  const recent = seen[seen.length - 1]!;
  // Les étapes plus anciennes : au moins deux crans avant la dernière lue, pour espacer vraiment.
  const older = seen.slice(0, -2);
  const picks = [recent];
  if (older.length > 0) picks.push(older[hash(`${seed}/ancienne`) % older.length]!);
  return picks.map(({ season, step }) => {
    const c = step.checks[hash(`${seed}/${season.slug}/${step.slug}`) % step.checks.length]!;
    return {
      questionHtml: c.questionHtml,
      answerHtml: c.answerHtml,
      from: `Saison ${season.number} · Étape ${step.number} · ${step.title}`,
      href: `/parcours/${season.slug}/${step.slug}`,
    };
  });
}
