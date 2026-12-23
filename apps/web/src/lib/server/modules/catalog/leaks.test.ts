import { describe, expect, it } from 'vitest';
import { createDb } from '../../db/index.ts';
import { IdentityService } from '../identity/service.ts';
import { LearningService } from '../learning/service.ts';
import type { Grader } from '../grading/index.ts';
import { gradeExercise, javaStringLiterals, phpStringLiterals, pythonStringLiterals } from '@level-up/content';
import { listExercises, toPublic } from './index.ts';
import { findLeaks, fragments, leakMarkers, normalizeForScan } from './leak-markers.ts';

// Règle absolue : ni la solution, ni son commentaire, ni les tests ou données cachés n'atteignent le navigateur
// avant la réussite. Ce que les fonctions `load` renvoient est sérialisé tel quel vers le navigateur.
const markers = leakMarkers(listExercises());

describe('fuites vers le navigateur', () => {
  it('chaque exercice a des marqueurs (sinon le contrôle ne prouverait rien)', () => {
    for (const e of listExercises()) expect(markers.some((m) => m.exercise === e.slug)).toBe(true);
    // Témoin : la version complète d'un exercice contient bien ses marqueurs.
    expect(findLeaks(JSON.stringify(listExercises()), markers)).toHaveLength(markers.length);
  });

  it('la version publique des exercices ne contient aucun marqueur', () => {
    for (const e of listExercises()) expect(findLeaks(JSON.stringify(toPublic(e)), markers)).toEqual([]);
  });

  it(
    'ce que voit l’apprenant avant la réussite, même après un échec, ne contient aucun marqueur',
    async () => {
      const db = await createDb(undefined, `${process.cwd()}/drizzle`);
      const created = await new IdentityService(db).createFirstLearner('moi@example.com', 'une phrase de passe longue');
      if (!created.ok) throw new Error(created.error);
      // Moteur SQL simulé qui ne renvoie aucune ligne : tous les jeux de données échouent, y compris les cachés.
      const grader: Grader = {
        grade: (ex, code) => gradeExercise(ex, code, { sqlExecutor: { run: async () => ({ ok: true, columns: ['x'], rows: [] }) } }),
      };
      const learning = new LearningService(db, grader);
      for (const e of listExercises()) {
        // Seule exception voulue : après un échec, le message pédagogique écrit par l'auteur d'un test caché.
        const hiddenTests = (tests: Record<string, string>) => Object.entries(tests).filter(([p]) => p.includes('/hidden/'));
        const allowed =
          e.type === 'php'
            ? hiddenTests(e.php.tests).flatMap(([, s]) => phpStringLiterals(s).map((l) => l.text))
            : e.type === 'python'
              ? hiddenTests(e.python.tests).flatMap(([, s]) => pythonStringLiterals(s).map((l) => l.text))
              : e.type === 'java'
                ? hiddenTests(e.java.tests).flatMap(([, s]) => javaStringLiterals(s))
                : e.type === 'c'
                  ? hiddenTests(e.c.tests).flatMap(([, s]) => javaStringLiterals(s))
                  : [];
        const opened = await learning.view(created.learner.id, e);
        const failed = await learning.submit(created.learner.id, e, e.starter);
        expect(failed.state).not.toBe('succeeded');
        const leaks = findLeaks(JSON.stringify({ exercise: toPublic(e), opened, failed }), markers);
        expect(leaks.filter((m) => !allowed.some((sentence) => sentence.includes(m.text)))).toEqual([]);
      }
      // Une correction PHP réelle par exercice (≈ 1 à 2 s chacune sur la CI) : le délai suit la taille du contenu.
    },
    30_000 + listExercises().length * 5_000,
  );

  it('reconnaît un marqueur échappé par un outil de construction', () => {
    const [marker] = markers;
    if (!marker) throw new Error('aucun marqueur');
    const escaped = marker.text.replace(/[\u0080-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
    expect(findLeaks(`var x="${escaped}"`, [marker])).toHaveLength(1);
    expect(normalizeForScan('l\\u2019\\x27')).toBe("l’'");
    expect(fragments('court\nun fragment assez long pour compter')).toEqual(['un fragment assez long pour compter']);
  });
});
