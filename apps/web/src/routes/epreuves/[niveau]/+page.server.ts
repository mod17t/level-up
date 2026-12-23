import { error, fail, redirect } from '@sveltejs/kit';
import type { Exam, GradeResult } from '@level-up/content';
import { getContext } from '#lib/server/context.ts';
import { answerFrom, MAX_CODE } from '#lib/server/answer.ts';
import { textField } from '#lib/server/form.ts';
import { getExam, toPublic } from '#lib/server/modules/catalog/index.ts';
import { GradingUnavailableError } from '#lib/server/modules/grading/index.ts';
import { ExamError, GRACE_MS, liveResult } from '#lib/server/modules/exams/service.ts';
import { describeError, logEvent } from '#lib/server/log.ts';
import type { Actions, PageServerLoad } from './$types';

function examOr404(niveau: string): Exam {
  const exam = /^\d$/.test(niveau) ? getExam(Number(niveau)) : undefined;
  if (!exam) error(404, 'Épreuve introuvable');
  return exam;
}

const sectionTitle = (exam: Exam, slug: string) => {
  const s = exam.subjects.find((x) => x.slug === slug);
  const id = s?.location.kind === 'epreuve' ? s.location.section : '';
  return exam.sections.find((x) => x.id === id)?.title ?? '';
};

export const load: PageServerLoad = async ({ params, locals, url }) => {
  const exam = examOr404(params.niveau);
  const { exams } = await getContext();
  const now = new Date();
  const current = await exams.current(locals.learner!.id, exam, now);
  if (!current) redirect(303, '/epreuves');
  const { attempt, answers } = current;
  const subjects = attempt.subjects.map((slug, i) => {
    const s = exam.subjects.find((x) => x.slug === slug)!;
    return { slug, number: i + 1, title: s.title, section: sectionTitle(exam, slug), verified: answers.has(slug) };
  });
  const base = { level: exam.level, title: exam.title, passPercent: exam.passPercent };

  if (!attempt.finishedAt) {
    const n = Math.min(Math.max(Number(url.searchParams.get('sujet')) || 1, 1), subjects.length);
    const slug = attempt.subjects[n - 1]!;
    const subject = exam.subjects.find((x) => x.slug === slug)!;
    const answer = answers.get(slug);
    return {
      ...base,
      state: 'open' as const,
      deadline: attempt.deadline.toISOString(),
      serverNow: now.toISOString(),
      graceMs: GRACE_MS,
      subjects,
      current: {
        number: n,
        section: sectionTitle(exam, slug),
        exercise: toPublic(subject),
        draft: answer?.code ?? null,
        live: answer ? liveResult(answer.result as GradeResult) : null,
      },
    };
  }

  // Terminée : la note par sujet et le détail des vérifications (sans message ni donnée cachée, sans solution : les
  // sujets restent réservés à l'épreuve).
  return {
    ...base,
    state: 'finished' as const,
    score: (attempt.scoreMille ?? 0) / 10,
    passed: Boolean(attempt.passed),
    startedAt: attempt.startedAt.toISOString(),
    finishedAt: attempt.finishedAt.toISOString(),
    retakeAt: attempt.passed ? null : new Date(attempt.finishedAt.getTime() + exam.retakeDays * 86_400_000).toISOString(),
    results: subjects.map((s) => {
      const answer = answers.get(s.slug);
      const result = answer?.result as GradeResult | undefined;
      return {
        ...s,
        score: (answer?.scoreMille ?? 0) / 10,
        error: result?.error ? true : false,
        checks: (result?.checks ?? []).map((c) => ({ label: c.label, hidden: c.hidden, passed: c.passed })),
      };
    }),
  };
};

export const actions: Actions = {
  submit: async ({ request, params, locals }) => {
    const receivedAt = new Date();
    const exam = examOr404(params.niveau);
    const form = await request.formData();
    const slug = textField(form, 'slug', 100);
    const subject = exam.subjects.find((s) => s.slug === slug);
    if (!subject) return fail(400, { error: 'Sujet inconnu.' });
    const code = answerFrom(form, subject);
    if (code.length > MAX_CODE) return fail(413, { error: 'Ton code est trop long (50 000 caractères au maximum).' });
    const { exams } = await getContext();
    try {
      const live = await exams.submit(locals.learner!.id, exam, slug, code, receivedAt);
      return { slug, live, code };
    } catch (e) {
      if (e instanceof ExamError) return fail(409, { error: e.message, slug });
      if (e instanceof GradingUnavailableError) return fail(503, { error: `${e.message} Le temps continue de courir : réessaie dans un instant.`, slug });
      logEvent('error', 'exam.submit_failed', { slug, error: describeError(e) });
      return fail(503, { error: 'Ta réponse n’a pas pu être enregistrée : réessaie dans un instant. Ton code est conservé ici.', slug });
    }
  },
  finish: async ({ params, locals }) => {
    const exam = examOr404(params.niveau);
    const { exams } = await getContext();
    try {
      await exams.finish(locals.learner!.id, exam);
    } catch (e) {
      if (!(e instanceof ExamError)) throw e;
    }
    redirect(303, `/epreuves/${exam.level}`);
  },
};
