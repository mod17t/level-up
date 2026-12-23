import { describe, expect, it } from 'vitest';
import { gradeExercise, type GradeResult } from '@level-up/content';
import { createDb } from '../../db/index.ts';
import { learnerLevels } from '../../db/schema';
import { IdentityService } from '../identity/service.ts';
import { listExams, toPublic } from '../catalog/index.ts';
import { findLeaks, leakMarkers } from '../catalog/leak-markers.ts';
import type { Grader } from '../grading/index.ts';
import { ExamService, liveResult } from './service.ts';

// Les sujets d'épreuve ne livrent ni solution, ni commentaire, ni test ou jeu caché : ni pendant l'épreuve, ni après
// (ils restent réservés à l'épreuve, R10). Seuls leurs libellés et le résultat réussi/échoué sont montrés à la fin.
describe.each(listExams().map((exam) => [exam.level, exam] as const))('fuites des sujets de l’épreuve du niveau %i', (_level, exam) => {
  const markers = leakMarkers(exam.subjects);

  it('chaque sujet a des marqueurs', () => {
    for (const s of exam.subjects) expect(markers.some((m) => m.exercise === s.slug)).toBe(true);
  });

  it(
    'ce que voit l’apprenant pendant et après l’épreuve ne contient aucun marqueur',
    async () => {
      const db = await createDb(undefined, `${process.cwd()}/drizzle`);
      const created = await new IdentityService(db).createFirstLearner('moi@example.com', 'une phrase de passe longue');
      if (!created.ok) throw new Error(created.error);
      const learner = created.learner.id;
      // L'épreuve d'un niveau demande le niveau précédent.
      for (let level = 2; level < exam.level; level++)
        await db.insert(learnerLevels).values({ learnerId: learner, level, obtainedAt: new Date(Date.UTC(2025, 0, 1)) });
      // Moteur SQL simulé sans aucune ligne : tout échoue, jeux cachés compris.
      const grader: Grader = { grade: (ex, code) => gradeExercise(ex, code, { sqlExecutor: { run: async () => ({ ok: true, columns: ['x'], rows: [] }) } }) };
      const exams = new ExamService(db, grader);
      for (let round = 0; round < 2; round++) {
        const t = new Date(Date.UTC(2026, 0, 1 + round * 10));
        const attempt = await exams.start(learner, exam, true, t);
        const seen: unknown[] = [];
        for (const slug of attempt.subjects) {
          const subject = exam.subjects.find((s) => s.slug === slug)!;
          seen.push(toPublic(subject), await exams.submit(learner, exam, slug, subject.starter, t));
        }
        const current = await exams.current(learner, exam, t);
        seen.push([...current!.answers.values()].map((a) => liveResult(a.result as GradeResult)));
        // Après la fin : libellés et réussite seulement, comme la page de résultat.
        await exams.finish(learner, exam, t);
        const done = await exams.current(learner, exam, t);
        seen.push(
          [...done!.answers.values()].map((a) => (a.result as GradeResult).checks.map((c) => ({ label: c.label, hidden: c.hidden, passed: c.passed }))),
        );
        // Pendant l'épreuve, les messages des tests cachés ne sont pas montrés du tout : aucune exception admise.
        const leaks = findLeaks(JSON.stringify(seen), markers);
        expect(leaks, JSON.stringify(leaks.slice(0, 3))).toEqual([]);
      }
    },
    30_000 + exam.subjects.length * 5_000,
  );
});
