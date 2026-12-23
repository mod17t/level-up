import { describe, expect, it } from 'vitest';
import type { Exercise, GradeResult } from '@level-up/content';
import { createDb } from '../../db/index.ts';
import { IdentityService } from '../identity/service.ts';
import { getExam, getExercise, listExercises } from '../catalog/index.ts';
import type { Grader } from '../grading/index.ts';
import { ExamError, ExamService, GRACE_MS, examResult, liveResult, pickSubjects, subjectScore } from './service.ts';

const exam = getExam(2)!;
const T0 = new Date('2026-03-02T09:00:00Z');
const minutes = (n: number) => new Date(T0.getTime() + n * 60_000);
const days = (n: number) => new Date(T0.getTime() + n * 86_400_000);

/** Correcteur simulé : la solution de référence réussit tout ; « moitié » réussit une vérification sur deux. */
const grader: Grader = {
  async grade(exercise: Exercise, code: string): Promise<GradeResult> {
    const checks = [0, 1, 2, 3].map((i) => ({
      id: `c${i}`,
      label: `Vérification ${i}`,
      hidden: i >= 2,
      passed: code === exercise.solution || (code === 'moitié' && i % 2 === 0),
    }));
    return { ok: checks.every((c) => c.passed), checks, durationMs: 1 };
  },
};

async function setup() {
  const db = await createDb(undefined, `${process.cwd()}/drizzle`);
  const created = await new IdentityService(db).createFirstLearner('moi@example.com', 'une phrase de passe longue');
  if (!created.ok) throw new Error(created.error);
  // Tirage déterministe.
  let seed = 1;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return { exams: new ExamService(db, grader, random), learner: created.learner.id };
}

const solutionOf = (slug: string) => exam.subjects.find((s) => s.slug === slug)!.solution;

describe('épreuves de passage', () => {
  it('les sujets d’épreuve ne sont pas des exercices (R10)', () => {
    for (const s of exam.subjects) expect(getExercise(s.slug)).toBeUndefined();
    expect(listExercises().some((e) => exam.subjects.some((s) => s.slug === e.slug))).toBe(false);
  });

  it('le tirage respecte les sections et évite les sujets déjà vus (R9)', () => {
    const first = pickSubjects(exam, [])!;
    expect(first).toHaveLength(exam.sections.reduce((n, s) => n + s.count, 0));
    const second = pickSubjects(exam, [first])!;
    expect(second.filter((s) => first.includes(s))).toEqual([]);
  });

  it('les sujets épuisés, le tirage reprend les plus anciens, jamais ceux de la tentative précédente s’il peut l’éviter', () => {
    const sectionOf = (slug: string) => {
      const s = exam.subjects.find((x) => x.slug === slug)!;
      return s.location.kind === 'epreuve' ? s.location.section : '';
    };
    const previous: string[][] = [];
    for (let n = 0; n < 12; n++) {
      let seed = n + 1;
      const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      const next = pickSubjects(exam, previous, random);
      expect(next, `tentative ${n + 1}`).not.toBeNull();
      for (const section of exam.sections) {
        const pool = exam.subjects.filter((s) => s.location.kind === 'epreuve' && s.location.section === section.id).map((s) => s.slug);
        const drawn = next!.filter((slug) => sectionOf(slug) === section.id);
        expect(drawn).toHaveLength(section.count);
        // Chaque section a au moins deux fois plus de sujets qu'elle n'en tire : rien de la tentative précédente.
        if (previous[0])
          expect(
            drawn.filter((slug) => previous[0]!.includes(slug)),
            `${section.id}, tentative ${n + 1}`,
          ).toEqual([]);
        // Un sujet jamais vu passe avant tout sujet déjà vu.
        const seen = new Set(previous.flat());
        const unseen = pool.filter((slug) => !seen.has(slug));
        expect(drawn.filter((slug) => !seen.has(slug))).toHaveLength(Math.min(unseen.length, section.count));
      }
      previous.unshift(next!);
    }
    // Trois sections tirent la moitié de leurs sujets : la troisième tentative reprend exactement ceux de la première.
    const [third, , first] = previous.slice(-3).reverse();
    const ticket = (l: string[]) => l.filter((slug) => sectionOf(slug) === 'ticket');
    expect(ticket(third!)).toEqual(ticket(first!));
  });

  it('notation : part des vérifications réussies, zéro en cas d’erreur ; les cachées ne sont pas montrées pendant l’épreuve', () => {
    const r: GradeResult = {
      ok: false,
      checks: [
        { id: 'a', label: 'A', hidden: false, passed: true },
        { id: 'b', label: 'B', hidden: true, passed: false, message: 'Secret' },
      ],
      durationMs: 1,
    };
    expect(subjectScore(r)).toEqual({ scoreMille: 500, checks: 2 });
    expect(subjectScore({ ...r, error: 'Erreur de syntaxe' }).scoreMille).toBe(0);
    expect(liveResult(r)).toEqual({ checks: [r.checks[0]], hiddenCount: 1, durationMs: 1 });
  });

  it('pendant l’épreuve, aucun verdict ne vient d’un test caché', () => {
    const verdict = { kind: 'time' as const, title: 'Temps limite dépassé', advice: '…' };
    const visible = { id: 'a', label: 'A', hidden: false, passed: true };
    const hiddenStop = { id: 'b', label: 'B', hidden: true, passed: false, interrupted: 'stopped' as const, stopReason: 'timeout' };
    const fromHidden: GradeResult = { ok: false, checks: [visible, hiddenStop], durationMs: 1, verdict };
    expect(liveResult(fromHidden).verdict).toBeUndefined();
    const fromVisible: GradeResult = { ...fromHidden, checks: [{ ...visible, passed: false, interrupted: 'stopped', stopReason: 'timeout' }, hiddenStop] };
    expect(liveResult(fromVisible).verdict).toEqual(verdict);
  });

  it('un questionnaire n’est corrigé qu’à la fin : sinon, il se résoudrait par essais successifs', () => {
    const r: GradeResult = {
      ok: false,
      checks: [{ id: 'q1', label: 'Question 1', hidden: false, passed: false, message: 'Réponse incorrecte.' }],
      durationMs: 1,
    };
    const quiz = exam.subjects.find((s) => s.type === 'quiz')!;
    const php = exam.subjects.find((s) => s.type === 'php')!;
    expect(liveResult(examResult(quiz, r))).toEqual({ checks: [], hiddenCount: 1, durationMs: 1 });
    expect(examResult(php, r)).toEqual(r);
  });

  it('refusée tant que les conditions du niveau 1 ne sont pas remplies', async () => {
    const { exams, learner } = await setup();
    const status = await exams.status(learner, exam, false, T0);
    expect(status.blocked).toMatch(/conditions du niveau 1/);
    await expect(exams.start(learner, exam, false, T0)).rejects.toThrow(ExamError);
  });

  it('réussite : niveau 2 obtenu pour toujours (R11)', async () => {
    const { exams, learner } = await setup();
    expect(await exams.level(learner)).toBe(1);
    const attempt = await exams.start(learner, exam, true, T0);
    expect(attempt.deadline).toEqual(minutes(120));
    await expect(exams.start(learner, exam, true, T0)).rejects.toThrow(/en cours/);
    // Tous les sujets réussis sauf un, à moitié : (10 × 1000 + 500) / 11 = 954 ‰.
    for (const [i, slug] of attempt.subjects.entries()) {
      const live = await exams.submit(learner, exam, slug, i === 0 ? 'moitié' : solutionOf(slug), minutes(30 + i));
      expect(live.checks.every((c) => !c.hidden)).toBe(true);
    }
    await expect(exams.submit(learner, exam, 'les-vieux-diesel-inconnu', 'x', minutes(60))).rejects.toThrow(/ne fait pas partie/);
    const done = await exams.finish(learner, exam, minutes(90));
    expect(done.scoreMille).toBe(954);
    expect(done.passed).toBe(true);
    expect(done.finishedAt).toEqual(minutes(90));
    expect(await exams.level(learner)).toBe(2);
    const status = await exams.status(learner, exam, false, days(30));
    expect(status.blocked).toMatch(/Niveau 2 obtenu/);
    await expect(exams.submit(learner, exam, attempt.subjects[1]!, 'x', minutes(91))).rejects.toThrow(/Aucune tentative/);
  });

  it('temps écoulé : réponse refusée, tentative close à l’heure limite, nouvelle tentative 7 jours plus tard sur d’autres sujets (R9)', async () => {
    const { exams, learner } = await setup();
    const first = await exams.start(learner, exam, true, T0);
    await exams.submit(learner, exam, first.subjects[0]!, solutionOf(first.subjects[0]!), minutes(10));
    // Arrivée dans la marge réseau (quelques secondes) : acceptée ; au-delà, refusée.
    expect(GRACE_MS).toBeLessThanOrEqual(10_000);
    await exams.submit(learner, exam, first.subjects[1]!, solutionOf(first.subjects[1]!), new Date(minutes(120).getTime() + GRACE_MS - 1000));
    await expect(exams.submit(learner, exam, first.subjects[2]!, 'x', new Date(minutes(120).getTime() + GRACE_MS + 1000))).rejects.toThrow(/temps est écoulé/);
    // La tentative se clôt d'elle-même à la lecture suivante, datée de l'heure limite.
    const status = await exams.status(learner, exam, true, minutes(125));
    expect(status.open).toBeNull();
    const [closed] = status.history;
    expect(closed?.finishedAt).toEqual(minutes(120));
    expect(closed?.passed).toBe(false);
    expect(closed?.scoreMille).toBe(Math.floor(2000 / 11));
    expect(await exams.level(learner)).toBe(1);
    expect(status.blocked).toMatch(/7 jours/);
    expect(status.nextAllowedAt).toEqual(new Date(minutes(120).getTime() + 7 * 86_400_000));
    await expect(exams.start(learner, exam, true, days(6))).rejects.toThrow(/7 jours/);
    const second = await exams.start(learner, exam, true, days(8));
    expect(second.subjects.filter((s) => first.subjects.includes(s))).toEqual([]);
    await exams.finish(learner, exam, days(8));
    // Les sujets inédits sont épuisés : l'épreuve reste ouverte, 7 jours plus tard, sur les sujets vus le plus tôt.
    expect((await exams.status(learner, exam, true, days(14))).blocked).toMatch(/7 jours/);
    expect((await exams.status(learner, exam, true, days(16))).blocked).toBeNull();
    const third = await exams.start(learner, exam, true, days(16));
    expect(third.subjects.filter((s) => second.subjects.includes(s))).toEqual([]);
    expect([...third.subjects].sort()).toEqual([...first.subjects].sort());
  });

  it('le délai entre deux tentatives suit retakeDays', async () => {
    const { exams, learner } = await setup();
    const short = { ...exam, retakeDays: 3 };
    await exams.start(learner, short, true, T0);
    await exams.finish(learner, short, minutes(10));
    expect((await exams.status(learner, short, true, days(1))).blocked).toBe('Nouvelle tentative possible 3 jours après la précédente.');
    expect((await exams.status(learner, short, true, days(4))).blocked).toBeNull();
  });

  it('deux vérifications simultanées du même sujet : la dernière envoyée compte, même corrigée la première', async () => {
    const { exams, learner } = await setup();
    const attempt = await exams.start(learner, exam, true, T0);
    const slug = attempt.subjects.find((s) => exam.subjects.find((x) => x.slug === s)!.type !== 'quiz')!;
    // La première envoyée (« moitié ») est corrigée lentement : elle se termine après la seconde (la solution).
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const slow: Grader = {
      grade: async (e, c) => {
        if (c === 'moitié') await gate;
        return grader.grade(e, c, learner);
      },
    };
    const racing = new ExamService((exams as unknown as { db: never }).db, slow);
    const older = racing.submit(learner, exam, slug, 'moitié', minutes(10));
    await racing.submit(learner, exam, slug, solutionOf(slug), minutes(11));
    release();
    await older;
    const current = await exams.current(learner, exam, minutes(12));
    expect(current?.answers.get(slug)?.code).toBe(solutionOf(slug));
    expect(current?.answers.get(slug)?.scoreMille).toBe(1000);
  });

  it('une réponse corrigée après la fin de l’épreuve n’est pas enregistrée', async () => {
    const { exams, learner } = await setup();
    const attempt = await exams.start(learner, exam, true, T0);
    const slug = attempt.subjects[0]!;
    // La fin arrive pendant que la correction tourne.
    const slow: Grader = {
      grade: async (e, c) => {
        await exams.finish(learner, exam, minutes(5));
        return grader.grade(e, c, learner);
      },
    };
    const racing = new ExamService((exams as unknown as { db: never }).db, slow);
    await expect(racing.submit(learner, exam, slug, solutionOf(slug), minutes(4))).rejects.toThrow(/terminée/);
    const current = await exams.current(learner, exam, minutes(6));
    expect(current?.answers.size).toBe(0);
    expect(current?.attempt.scoreMille).toBe(0);
  });
});
