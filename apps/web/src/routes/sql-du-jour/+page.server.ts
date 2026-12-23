import { getContext } from '#lib/server/context.ts';
import { exercisesOfKind } from '#lib/server/modules/catalog/index.ts';
import { exerciseItem } from '#lib/server/views/progress.ts';
import { dailyPick, parisDay } from '#lib/server/views/daily.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const { learning } = await getContext();
  const states = await learning.states(locals.learner!.id);
  const all = exercisesOfKind('sql-du-jour').map((e) => ({ ...exerciseItem(e, states), context: e.context, pattern: null }));
  const now = new Date();
  const today = dailyPick(all, now) ?? null;
  return {
    date: parisDay(now).iso,
    today,
    others: all.filter((e) => e.slug !== today?.slug),
    done: all.filter((e) => e.state === 'succeeded').length,
    total: all.length,
  };
};
