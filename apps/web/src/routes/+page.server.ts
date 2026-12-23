import { getContext } from '#lib/server/context.ts';
import { getExercise, listExercises, mainTrack } from '#lib/server/modules/catalog/index.ts';
import { TYPE_LABEL } from '#lib/server/views/progress.ts';
import { nextAction } from '#lib/server/views/next.ts';
import type { PageServerLoad } from './$types';

const DATE = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });

export const load: PageServerLoad = async ({ locals, url }) => {
  const { learning, progress } = await getContext();
  const id = locals.learner!.id;
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const [states, due, reviews, read] = await Promise.all([
    learning.states(id),
    progress.due(id, now),
    progress.reviewsSince(id, weekAgo),
    progress.lessonsRead(id),
  ]);
  const parked = url.searchParams.get('de-cote');

  const track = mainTrack();
  const next = track.find((t) => states.get(t.exercise.slug)?.state !== 'succeeded');
  const resume = [...states]
    .filter(([, s]) => s.state === 'in_progress')
    .flatMap(([slug, s]) => {
      const e = getExercise(slug);
      return e && e.slug !== next?.exercise.slug ? [{ slug, title: e.title, type: TYPE_LABEL[e.type], attempts: s.attemptCount }] : [];
    })
    .slice(0, 3);
  const done = track.filter((t) => states.get(t.exercise.slug)?.state === 'succeeded').length;

  return {
    today: DATE.format(now),
    parkedTitle: parked ? (listExercises().find((e) => e.slug === parked)?.title ?? null) : null,
    reviewDue: due.length,
    firstReview: due[0]?.id ?? null,
    next: nextAction(states, read),
    resume,
    parkedCount: [...states.values()].filter((s) => s.state === 'parked').length,
    week: {
      succeeded: [...states.values()].filter((s) => s.succeededAt && s.succeededAt >= weekAgo).length,
      reviews,
    },
    track: { done, total: track.length },
  };
};
