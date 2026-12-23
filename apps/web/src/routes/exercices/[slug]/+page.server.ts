import { error, fail, redirect } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { textField } from '#lib/server/form.ts';
import { getExercise, lessonKey, locate, toPublic } from '#lib/server/modules/catalog/index.ts';
import { answerFrom, MAX_CODE } from '#lib/server/answer.ts';
import { GradingUnavailableError } from '#lib/server/modules/grading/index.ts';
import { describeError, logEvent } from '#lib/server/log.ts';
import type { Actions, PageServerLoad } from './$types';

const SAVE_FAILED = 'Ton code n’a pas pu être enregistré (base de données injoignable). Il est conservé ici : réessaie dans un instant.';

function exerciseOr404(slug: string) {
  const exercise = getExercise(slug);
  if (!exercise) error(404, 'Exercice introuvable');
  return exercise;
}

export const load: PageServerLoad = async ({ params, locals }) => {
  const exercise = exerciseOr404(params.slug);
  const { learning, progress } = await getContext();
  const where = locate(exercise.slug);
  // Le cours avant le challenge : un challenge du parcours jamais ouvert renvoie d'abord au cours de son étape.
  let siblings: { slug: string; title: string; scaffold: string; state: string }[] = [];
  if (where.season && where.step) {
    const [read, states] = await Promise.all([progress.lessonsRead(locals.learner!.id), learning.states(locals.learner!.id)]);
    if (!read.has(lessonKey(where.season, where.step)) && !states.has(exercise.slug)) {
      redirect(303, `/parcours/${where.season.slug}/${where.step.slug}?avant=${encodeURIComponent(exercise.slug)}`);
    }
    // Les challenges de l'étape, pour situer celui-ci et passer de l'un à l'autre.
    siblings = where.step.exercises.map((slug) => {
      const e = getExercise(slug)!;
      return { slug, title: e.title, scaffold: e.scaffold, state: slug === exercise.slug ? 'current' : (states.get(slug)?.state ?? 'not_started') };
    });
  }
  const challenge = await learning.view(locals.learner!.id, exercise);
  return {
    exercise: toPublic(exercise),
    challenge,
    hintsEnabled: await learning.hintsEnabled(),
    where: {
      kind: exercise.location.kind,
      season: where.season ? { slug: where.season.slug, number: where.season.number, title: where.season.title } : null,
      step: where.step ? { slug: where.step.slug, number: where.step.number, title: where.step.title } : null,
      next: where.next ? { slug: where.next.slug, title: where.next.title } : null,
      siblings,
    },
  };
};

export const actions: Actions = {
  submit: async ({ request, params, locals }) => {
    const exercise = exerciseOr404(params.slug);
    const code = answerFrom(await request.formData(), exercise);
    if (code.length > MAX_CODE) return fail(413, { error: 'Ton code est trop long (50 000 caractères au maximum).' });
    const { learning } = await getContext();
    try {
      const challenge = await learning.submit(locals.learner!.id, exercise, code);
      return { challenge };
    } catch (e) {
      // Correction impossible (moteur absent ou en panne) : message clair, tentative non comptée, code conservé.
      if (e instanceof GradingUnavailableError) return fail(503, { error: e.message });
      logEvent('error', 'submit.save_failed', { slug: exercise.slug, error: describeError(e) });
      return fail(503, { error: SAVE_FAILED });
    }
  },
  park: async ({ request, params, locals }) => {
    const exercise = exerciseOr404(params.slug);
    const code = answerFrom(await request.formData(), exercise).slice(0, MAX_CODE);
    const { learning } = await getContext();
    let state;
    try {
      ({ state } = await learning.park(locals.learner!.id, exercise, code));
    } catch (e) {
      logEvent('error', 'park.save_failed', { slug: exercise.slug, error: describeError(e) });
      return fail(503, { error: SAVE_FAILED });
    }
    // Rester sur la page de l'exercice le rouvrirait aussitôt (l'ouvrir reprend un challenge mis de côté) :
    // on revient à l'accueil, où il apparaît « De côté ».
    if (state === 'parked') redirect(303, `/?de-cote=${encodeURIComponent(exercise.slug)}`);
    return { info: 'Ce challenge est déjà réussi : ton brouillon est enregistré.' };
  },
  hint: async ({ params, locals }) => {
    const exercise = exerciseOr404(params.slug);
    const { learning } = await getContext();
    const hints = await learning.useHint(locals.learner!.id, exercise);
    if (!hints) return fail(400, { error: 'Aucune aide disponible : elles sont désactivées dans les Réglages, ou le challenge est déjà réussi.' });
    return { hints };
  },
  why: async ({ request, params, locals }) => {
    const exercise = exerciseOr404(params.slug);
    const answer = textField(await request.formData(), 'why', 4000).trim();
    if (answer.length < 10) return fail(400, { whyError: 'Écris au moins une phrase complète : expliquer, c’est ce qui fixe la notion.' });
    const { learning } = await getContext();
    if (!(await learning.answerWhy(locals.learner!.id, exercise, answer))) return fail(400, { whyError: 'Réussis d’abord le challenge.' });
    return { whySaved: true };
  },
};
