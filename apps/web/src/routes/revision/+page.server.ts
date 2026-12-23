import { getContext } from '#lib/server/context.ts';
import { getExercise, getNotion } from '#lib/server/modules/catalog/index.ts';
import { relativeDay } from '#lib/server/views/dates.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const { progress, learning } = await getContext();
  const id = locals.learner!.id;
  const now = new Date();
  const [cards, states] = await Promise.all([progress.cards(id), learning.states(id)]);
  const due = cards.filter((c) => c.due <= now || (c.exerciseSlug && c.rated));
  const upcoming = cards.filter((c) => !due.includes(c));
  return {
    // Les notions à réviser restent masquées : les retrouver fait partie de l'exercice.
    due: due.map((c, i) => ({ id: c.id, label: `Révision ${i + 1}`, started: Boolean(c.exerciseSlug), retry: c.rated && c.due > now })),
    upcoming: upcoming.slice(0, 12).map((c) => ({ title: getNotion(c.concept)?.title ?? c.concept, when: relativeDay(c.due, now) })),
    upcomingCount: upcoming.length,
    // R7 : un challenge mis de côté entre dans la file de révision.
    parked: [...states]
      .filter(([, s]) => s.state === 'parked')
      .flatMap(([slug]) => {
        const e = getExercise(slug);
        return e ? [{ slug, title: e.title }] : [];
      }),
  };
};
