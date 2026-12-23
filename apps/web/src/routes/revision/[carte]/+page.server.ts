import { fail } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { answerFrom, MAX_CODE } from '#lib/server/answer.ts';
import { getExercise, getNotion, toPublic } from '#lib/server/modules/catalog/index.ts';
import { GradingUnavailableError } from '#lib/server/modules/grading/index.ts';
import { ReviewNotFoundError } from '#lib/server/modules/progress/service.ts';
import { describeError, logEvent } from '#lib/server/log.ts';
import { relativeDay } from '#lib/server/views/dates.ts';
import type { Actions, PageServerLoad } from './$types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const GRADE_LABEL = { again: 'à revoir', hard: 'difficile', good: 'correct', easy: 'facile' } as const;

export const load: PageServerLoad = async ({ params, locals }) => {
  if (!UUID.test(params.carte)) return { review: null };
  const { progress } = await getContext();
  const opened = await progress.open(locals.learner!.id, params.carte, new Date());
  if (!opened) return { review: null };
  return {
    review: {
      cardId: opened.card.id,
      // Une révision déjà notée (échec) reste ouverte pour retrouver la réponse, sans nouvelle note.
      retry: opened.card.rated,
      exercise: toPublic(opened.exercise),
    },
  };
};

export const actions: Actions = {
  default: async ({ request, params, locals }) => {
    const form = await request.formData();
    const slug = typeof form.get('exercise') === 'string' ? (form.get('exercise') as string) : '';
    const exercise = getExercise(slug);
    if (!exercise || !UUID.test(params.carte)) return fail(404, { error: 'Cette révision est introuvable.' });
    const code = answerFrom(form, exercise);
    if (code.length > MAX_CODE) return fail(413, { error: 'Ton code est trop long (50 000 caractères au maximum).', code });
    const { progress } = await getContext();
    const now = new Date();
    try {
      const outcome = await progress.submit(locals.learner!.id, params.carte, slug, code, now);
      const notion = getNotion(outcome.concept);
      const [domain, name] = outcome.concept.split('.');
      return {
        code,
        outcome: {
          result: outcome.result,
          passed: outcome.passed,
          grade: outcome.grade ? GRADE_LABEL[outcome.grade] : null,
          next: relativeDay(outcome.nextDue, now),
          notion: { title: notion?.title ?? outcome.concept, href: `/referentiel/${domain}/${name}` },
        },
        exercise: toPublic(exercise),
      };
    } catch (e) {
      if (e instanceof ReviewNotFoundError) return fail(409, { error: 'Cette révision est déjà terminée (autre onglet ?). Reviens à la liste.', code });
      if (e instanceof GradingUnavailableError) return fail(503, { error: e.message, code });
      logEvent('error', 'review.save_failed', { card: params.carte, error: describeError(e) });
      return fail(503, { error: 'Ta réponse n’a pas pu être enregistrée : réessaie dans un instant.', code });
    }
  },
};
