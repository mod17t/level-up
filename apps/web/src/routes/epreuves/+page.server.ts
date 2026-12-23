import { fail, redirect } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { getExam, listExams } from '#lib/server/modules/catalog/index.ts';
import { ExamError } from '#lib/server/modules/exams/service.ts';
import { levelConditions } from '#lib/server/views/competences.ts';
import type { Actions, PageServerLoad } from './$types';

/** Conditions du niveau précédent (contenu terminé, notions acquises) : elles ouvrent l'épreuve. */
async function readiness(learnerId: string, level: number) {
  const { learning, progress } = await getContext();
  const [mastery, states] = await Promise.all([progress.mastery(learnerId), learning.states(learnerId)]);
  return levelConditions(mastery, states, level - 1);
}

export const load: PageServerLoad = async ({ locals }) => {
  const { exams } = await getContext();
  const id = locals.learner!.id;
  const now = new Date();
  const list = [];
  for (const exam of listExams()) {
    const conditions = await readiness(id, exam.level);
    const status = await exams.status(id, exam, conditions.ready, now);
    list.push({
      level: exam.level,
      title: exam.title,
      minutes: exam.minutes,
      passPercent: exam.passPercent,
      retakeDays: exam.retakeDays,
      introHtml: exam.introHtml,
      sections: exam.sections,
      conditions,
      blocked: status.blocked,
      obtainedAt: status.obtainedAt?.toISOString() ?? null,
      open: status.open ? { deadline: status.open.deadline.toISOString() } : null,
      nextAllowedAt: status.nextAllowedAt && status.nextAllowedAt > now ? status.nextAllowedAt.toISOString() : null,
      history: status.history.map((a) => ({ id: a.id, startedAt: a.startedAt.toISOString(), score: (a.scoreMille ?? 0) / 10, passed: Boolean(a.passed) })),
    });
  }
  return { level: list.length ? await exams.level(id) : 1, exams: list };
};

export const actions: Actions = {
  start: async ({ request, locals }) => {
    const form = await request.formData();
    const exam = getExam(Number(form.get('level')));
    if (!exam) return fail(404, { error: 'Épreuve introuvable.' });
    if (form.get('confirm') !== 'on') return fail(400, { error: 'Coche la case pour confirmer que tu commences maintenant, sans IA.', level: exam.level });
    const { exams } = await getContext();
    const id = locals.learner!.id;
    try {
      await exams.start(id, exam, (await readiness(id, exam.level)).ready);
    } catch (e) {
      if (e instanceof ExamError) return fail(409, { error: e.message, level: exam.level });
      throw e;
    }
    redirect(303, `/epreuves/${exam.level}`);
  },
};
