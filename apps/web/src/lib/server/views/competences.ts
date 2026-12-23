// Carte de compétences et conditions de niveau, à partir de la maîtrise des notions.
import { listDomains, listNotions, listSeasons } from '../modules/catalog/index.ts';
import type { ChallengeSnapshot } from '../modules/learning/challenge';
import { atLeast, MASTERY_LABEL, type Mastery, type MasteryState } from '../modules/progress/mastery.ts';
import { seasonProgress } from './progress.ts';

export const stateOf = (m: Map<string, MasteryState>, id: string): Mastery => m.get(id)?.state ?? 'unseen';

/** Niveau atteint : 1 au départ ; les suivants s'obtiennent par une épreuve (R11 : un niveau obtenu reste acquis). */
export function levelConditions(mastery: Map<string, MasteryState>, states: Map<string, ChallengeSnapshot>, level: number) {
  const seasons = listSeasons().filter((s) => s.level === level);
  // Seules comptent les notions déjà enseignées à ce palier : une notion de niveau 1 présentée en saison 18 (les bases
  // de Java) ne doit pas fermer l'épreuve du niveau 2.
  const taught = new Set(
    listSeasons()
      .filter((s) => s.level <= level)
      .flatMap((s) => s.steps.flatMap((st) => st.introduces)),
  );
  const notions = listNotions().filter((n) => n.level === level && taught.has(n.id) && !listDomains().find((d) => d.id === n.domain)?.leisure);
  const below = notions.filter((n) => !atLeast(stateOf(mastery, n.id), 'acquired'));
  const seasonsDone = seasons.filter((s) => seasonProgress(s, states).complete).length;
  return {
    seasons: { done: seasonsDone, total: seasons.length, titles: seasons.map((s) => `Saison ${s.number} · ${s.title}`) },
    notions: {
      acquired: notions.length - below.length,
      total: notions.length,
      missing: below.slice(0, 8).map((n) => ({ id: n.id, title: n.title, state: MASTERY_LABEL[stateOf(mastery, n.id)] })),
    },
    ready: seasons.length > 0 && seasonsDone === seasons.length && below.length === 0,
  };
}

export function notionHref(id: string): string {
  const [domain, name] = id.split('.');
  return `/referentiel/${domain}/${name}`;
}
