import { error } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { getExercise, getNotion, getSeason, lessonKey, levelName } from '#lib/server/modules/catalog/index.ts';
import { exerciseItem, seasonProgress } from '#lib/server/views/progress.ts';
import { atLeast, MASTERY_LABEL } from '#lib/server/modules/progress/mastery.ts';
import { stateOf } from '#lib/server/views/competences.ts';
import { nextAction as nextAction_ } from '#lib/server/views/next.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
  const season = getSeason(params.saison);
  if (!season) error(404, 'Saison introuvable');
  const { learning, progress: tracker } = await getContext();
  const [states, mastery, read] = await Promise.all([
    learning.states(locals.learner!.id),
    tracker.mastery(locals.learner!.id),
    tracker.lessonsRead(locals.learner!.id),
  ]);
  const progress = seasonProgress(season, states);
  // Moment Claude : s'ouvre quand toutes les notions de la saison sont acquises, sans IA.
  const seasonNotions = [...new Set(season.steps.flatMap((st) => st.introduces))];
  const notionsAcquired = seasonNotions.filter((id) => atLeast(stateOf(mastery, id), 'acquired')).length;
  const nextAction = nextAction_(states, read, season);
  const current = season.steps.find((st) => st.exercises.some((slug) => states.get(slug)?.state !== 'succeeded'));
  return {
    nextAction,
    currentStep: current?.slug ?? null,
    season: {
      slug: season.slug,
      number: season.number,
      title: season.title,
      app: season.app,
      ticket: season.ticket,
      level: season.level,
      levelName: levelName(season.level),
      summaryHtml: season.summaryHtml,
      objectivesHtml: season.objectivesHtml,
      prerequisitesHtml: season.prerequisitesHtml,
    },
    progress,
    claudeMomentHtml: seasonNotions.length > 0 && notionsAcquired === seasonNotions.length ? (season.claudeMomentHtml ?? null) : null,
    notionsProgress: { acquired: notionsAcquired, total: seasonNotions.length },
    hasClaudeMoment: Boolean(season.claudeMomentHtml),
    steps: season.steps.map((st) => ({
      slug: st.slug,
      number: st.number,
      title: st.title,
      summaryHtml: st.summaryHtml,
      ticket: st.ticket ?? null,
      lessonMinutes: st.lessonMinutes,
      read: read.has(lessonKey(season, st)),
      notions: st.introduces.map((id) => {
        const n = getNotion(id);
        return { id, title: n?.title ?? id, minutes: n?.minutes ?? null, state: stateOf(mastery, id), label: MASTERY_LABEL[stateOf(mastery, id)] };
      }),
      exercises: st.exercises.map((slug) => exerciseItem(getExercise(slug)!, states)),
    })),
  };
};
