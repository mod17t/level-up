import { error, redirect } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { allSteps, getExercise, getNotion, getStep, lessonKey } from '#lib/server/modules/catalog/index.ts';
import { warmup } from '#lib/server/views/warmup.ts';
import { parisDay } from '#lib/server/views/daily.ts';
import { exerciseItem } from '#lib/server/views/progress.ts';
import { MASTERY_LABEL } from '#lib/server/modules/progress/mastery.ts';
import { stateOf } from '#lib/server/views/competences.ts';
import type { Actions, PageServerLoad } from './$types';

const ENTITIES: Record<string, string> = { '&#39;': "'", '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>' };
const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&#39;|&quot;|&amp;|&lt;|&gt;/g, (e) => ENTITIES[e]!);
const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Donne un identifiant à chaque section (##) du cours et en tire le sommaire. */
function withOutline(html: string) {
  const outline: { id: string; title: string }[] = [];
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const title = plain(inner);
    let id = `cours-${slugify(title) || outline.length + 1}`;
    if (outline.some((o) => o.id === id)) id += `-${outline.length + 1}`;
    outline.push({ id, title });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, outline };
}

function stepOr404(params: { saison: string; etape: string }) {
  const found = getStep(params.saison, params.etape);
  if (!found) error(404, 'Étape introuvable');
  return found;
}

export const load: PageServerLoad = async ({ params, locals, url }) => {
  const { season, step } = stepOr404(params);
  const { learning, progress } = await getContext();
  const id = locals.learner!.id;
  const [states, mastery, read] = await Promise.all([learning.states(id), progress.mastery(id), progress.lessonsRead(id)]);
  const exercises = step.exercises.map((slug) => exerciseItem(getExercise(slug)!, states));
  const i = season.steps.indexOf(step);
  const link = (st: (typeof season.steps)[number] | undefined) => (st ? { slug: st.slug, number: st.number, title: st.title } : null);
  const avant = url.searchParams.get('avant');
  const before = avant && step.exercises.includes(avant) ? exercises.find((e) => e.slug === avant)! : null;
  const lesson = withOutline(step.lessonHtml);
  const todo = exercises.find((e) => e.state !== 'succeeded');
  return {
    season: { slug: season.slug, number: season.number, title: season.title, app: season.app },
    step: {
      slug: step.slug,
      number: step.number,
      title: step.title,
      summaryHtml: step.summaryHtml,
      ticket: step.ticket ?? null,
      contextHtml: step.contextHtml ?? null,
      lessonHtml: lesson.html,
      outline: lesson.outline,
      lessonMinutes: step.lessonMinutes,
      objectivesHtml: step.objectivesHtml,
      recapHtml: step.recapHtml,
      checks: step.checks,
      notions: step.introduces.map((nid) => ({
        id: nid,
        title: getNotion(nid)?.title ?? nid,
        label: MASTERY_LABEL[stateOf(mastery, nid)],
        state: stateOf(mastery, nid),
      })),
    },
    read: read.has(lessonKey(season, step)),
    // Rappel express avant un nouveau cours : des questions d'étapes déjà lues, qui changent chaque jour.
    warmup: read.has(lessonKey(season, step)) ? [] : warmup(allSteps(), step, read, `${id}/${parisDay(new Date()).iso}`),
    exercises,
    complete: exercises.every((e) => e.state === 'succeeded'),
    before: before ? { slug: before.slug, title: before.title } : null,
    todo: todo ? { slug: todo.slug, title: todo.title } : null,
    done: exercises.filter((e) => e.state === 'succeeded').length,
    prev: link(season.steps[i - 1]),
    next: link(season.steps[i + 1]),
  };
};

export const actions: Actions = {
  // « J'ai lu le cours » : enregistre la lecture, puis ouvre le challenge demandé ou le premier non réussi.
  lu: async ({ params, locals, request }) => {
    const { season, step } = stepOr404(params);
    const { learning, progress } = await getContext();
    const id = locals.learner!.id;
    await progress.recordLesson(id, lessonKey(season, step), step.introduces);
    const wanted = String((await request.formData()).get('avant') ?? '');
    if (step.exercises.includes(wanted)) redirect(303, `/exercices/${wanted}`);
    const states = await learning.states(id);
    const target = step.exercises.find((slug) => states.get(slug)?.state !== 'succeeded');
    redirect(303, target ? `/exercices/${target}` : `/parcours/${season.slug}/${step.slug}`);
  },
};
