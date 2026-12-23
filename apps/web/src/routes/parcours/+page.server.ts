import { getContext } from '#lib/server/context.ts';
import { getRoadmap, listSeasons } from '#lib/server/modules/catalog/index.ts';
import { seasonProgress } from '#lib/server/views/progress.ts';
import { nextAction } from '#lib/server/views/next.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const { learning, progress } = await getContext();
  const [states, read] = await Promise.all([learning.states(locals.learner!.id), progress.lessonsRead(locals.learner!.id)]);
  const roadmap = getRoadmap();
  const seasons = new Map(listSeasons().map((s) => [s.number, s]));
  const card = (s: NonNullable<ReturnType<typeof seasons.get>>) => ({
    slug: s.slug,
    number: s.number,
    title: s.title,
    app: s.app,
    ticket: s.ticket,
    summaryHtml: s.summaryHtml,
    steps: s.steps.length,
    progress: seasonProgress(s, states),
  });
  return {
    tiers: roadmap.tiers.map((t) => {
      const planned = roadmap.seasons.filter((p) => p.level === t.level);
      return {
        ...t,
        seasons: planned.map((p) => {
          const built = seasons.get(p.number);
          return built ? { kind: 'built' as const, language: p.language, ...card(built) } : { kind: 'planned' as const, ...p };
        }),
      };
    }),
    total: roadmap.seasons.length,
    available: seasons.size,
    next: nextAction(states, read),
    started: states.size > 0,
  };
};
