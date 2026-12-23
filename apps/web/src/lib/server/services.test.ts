import { beforeEach, describe, expect, it } from 'vitest';
import type { GradeResult } from '@level-up/content';
import { createDb, type Db } from './db/index.ts';
import { IdentityService } from './modules/identity/service.ts';
import { LearningService } from './modules/learning/service.ts';
import { createGrader, GradingUnavailableError, type Grader } from './modules/grading/index.ts';
import { getExercise } from './modules/catalog/index.ts';

let db: Db;
beforeEach(async () => {
  db = await createDb(undefined, `${process.cwd()}/drizzle`);
});

describe('identité', () => {
  it('crée un seul compte, puis ferme les inscriptions', async () => {
    const identity = new IdentityService(db);
    expect(await identity.hasAnyLearner()).toBe(false);
    expect((await identity.createFirstLearner('moi@example.com', 'court')).ok).toBe(false);
    const created = await identity.createFirstLearner('Moi@Example.com', 'une phrase de passe longue');
    expect(created.ok).toBe(true);
    const second = await identity.createFirstLearner('autre@example.com', 'une autre phrase de passe');
    expect(second).toEqual({ ok: false, error: 'Un compte existe déjà : les inscriptions sont fermées.' });
  });

  it('authentifie, crée une session valide, puis la révoque', async () => {
    const identity = new IdentityService(db);
    await identity.createFirstLearner('moi@example.com', 'une phrase de passe longue');
    expect((await identity.authenticate('moi@example.com', 'mauvais', 'ip')).ok).toBe(false);
    const auth = await identity.authenticate('MOI@example.com', 'une phrase de passe longue', 'ip');
    expect(auth.ok).toBe(true);
    if (!auth.ok) return;
    const { token, session } = await identity.createSession(auth.learner.id, 'test');
    expect(session.id).not.toBe(token);
    expect((await identity.validateSession(token))?.learner.email).toBe('moi@example.com');
    await identity.invalidateSession(session.id);
    expect(await identity.validateSession(token)).toBeNull();
  });

  it('bloque après 5 échecs, même avec le bon mot de passe ensuite', async () => {
    const identity = new IdentityService(db);
    await identity.createFirstLearner('moi@example.com', 'une phrase de passe longue');
    for (let i = 0; i < 5; i++) await identity.authenticate('moi@example.com', 'faux', 'ip|moi');
    const r = await identity.authenticate('moi@example.com', 'une phrase de passe longue', 'ip|moi');
    expect(r).toEqual({ ok: false, error: 'Trop de tentatives. Réessaie dans un quart d’heure.' });
  });
});

describe('apprentissage', () => {
  async function learner() {
    const identity = new IdentityService(db);
    const created = await identity.createFirstLearner('moi@example.com', 'une phrase de passe longue');
    if (!created.ok) throw new Error(created.error);
    return created.learner.id;
  }

  it('PHP de bout en bout : échec, mise de côté, reprise, réussite, puis solution visible', async () => {
    const learning = new LearningService(db, createGrader({}));
    const id = await learner();
    const exercise = getExercise('cameras-les-plus-bavardes')!;

    const opened = await learning.view(id, exercise);
    expect(opened.state).toBe('in_progress');
    expect(opened.solution).toBeUndefined();

    const failed = await learning.submit(id, exercise, exercise.starter);
    expect(failed.state).toBe('in_progress');
    expect(failed.lastResult?.ok).toBe(false);
    expect(failed.lastResult?.checks.some((c) => !c.passed && c.message?.includes('plus bavarde'))).toBe(true);
    expect(failed.solution).toBeUndefined();

    await learning.park(id, exercise, 'brouillon');
    expect((await learning.states(id)).get(exercise.slug)?.state).toBe('parked');
    const resumed = await learning.view(id, exercise);
    expect(resumed.state).toBe('in_progress');
    expect(resumed.draft).toBe('brouillon');
    expect(resumed.solution).toBeUndefined();

    const succeeded = await learning.submit(id, exercise, exercise.solution);
    expect(succeeded.state).toBe('succeeded');
    expect(succeeded.attemptCount).toBe(2);
    expect(succeeded.solution?.code).toContain('uksort');
  });

  it('SQL : le résultat de l’exécuteur est comparé aux résultats attendus', async () => {
    const exercise = getExercise('amendes-non-payees')!;
    if (exercise.type !== 'sql') throw new Error();
    // Exécuteur simulé : renvoie toujours le résultat attendu du jeu demandé, sauf pour une requête « piège ».
    const fake: Grader = {
      async grade(ex, code) {
        const { gradeExercise } = await import('@level-up/content');
        return gradeExercise(ex, code, {
          sqlExecutor: {
            async run(req) {
              const ds = exercise.sql.datasets.find((d) => d.setupSql === req.setupSql)!;
              const expected = exercise.sql.expected[ds.name]!;
              return code.includes('WHERE f.paid_at') ? { ok: true, columns: expected.columns, rows: expected.rows.slice(0, 1) } : { ok: true, ...expected };
            },
          },
        });
      },
    };
    const learning = new LearningService(db, fake);
    const id = await learner();
    const bad = await learning.submit(id, exercise, 'SELECT d.id FROM drivers d LEFT JOIN fines f ON 1 WHERE f.paid_at IS NULL');
    const check = bad.lastResult?.checks.find((c) => c.id === '1-base');
    expect(check?.message).toBe('Ta requête renvoie 1 ligne, on en attend 3.');
    expect(check?.table?.missingRows).toHaveLength(2);
    const hidden = bad.lastResult?.checks.find((c) => c.hidden);
    expect(hidden?.table).toBeUndefined();
    const good = await learning.submit(id, exercise, exercise.solution);
    expect(good.state).toBe('succeeded');
    expect((good.lastResult as GradeResult).checks.every((c) => c.passed)).toBe(true);
  });

  it('sans moteur SQL configuré, l’erreur est claire et la tentative n’est pas comptée', async () => {
    const learning = new LearningService(db, createGrader({}));
    const id = await learner();
    const exercise = getExercise('amendes-non-payees')!;
    await learning.view(id, exercise);
    const error = await learning.submit(id, exercise, 'SELECT 1').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(GradingUnavailableError);
    expect((error as Error).message).toBe('Le moteur SQL n’est pas encore préparé : ouvre Réglages pour le préparer.');
    const state = (await learning.states(id)).get(exercise.slug);
    expect(state).toMatchObject({ state: 'in_progress', attemptCount: 0 });
  });
});

describe('aides d’orientation et question « Pourquoi ? »', () => {
  async function setup() {
    const identity = new IdentityService(db);
    const created = await identity.createFirstLearner('moi@example.com', 'une phrase de passe longue');
    if (!created.ok) throw new Error(created.error);
    const base = getExercise('cameras-les-plus-bavardes')!;
    const exercise = {
      ...base,
      hints: ['Quelle structure retrouve une clé en temps constant ?', 'Comment départager deux caméras à égalité ?'],
      why: 'Pourquoi un seul passage suffit-il ?',
      whyHtml: '<p>Explication de référence secrète.</p>',
    };
    const grader: Grader = { grade: async (_e, code) => ({ ok: code === 'juste', checks: [], durationMs: 1 }) };
    return { id: created.learner.id, exercise, learning: new LearningService(db, grader) };
  }

  it('désactivées par défaut ; une fois activées, révélées une à une et comptées', async () => {
    const { id, exercise, learning } = await setup();
    expect(await learning.hintsEnabled()).toBe(false);
    await learning.view(id, exercise);
    expect(await learning.useHint(id, exercise)).toBeNull();
    expect((await learning.view(id, exercise)).hints).toEqual([]);

    await learning.setHintsEnabled(true);
    expect(await learning.useHint(id, exercise)).toEqual([exercise.hints[0]]);
    expect(await learning.useHint(id, exercise)).toEqual(exercise.hints);
    expect(await learning.useHint(id, exercise)).toEqual(exercise.hints); // pas au-delà du nombre d'aides
    expect((await learning.view(id, exercise)).hints).toEqual(exercise.hints);

    await learning.submit(id, exercise, 'juste');
    expect(await learning.useHint(id, exercise)).toBeNull(); // challenge réussi : plus d'aide
  });

  it('l’explication de référence n’arrive qu’après la réussite et une réponse écrite', async () => {
    const { id, exercise, learning } = await setup();
    const before = await learning.view(id, exercise);
    expect(before.why).toBeUndefined();
    expect(await learning.answerWhy(id, exercise, 'trop tôt pour répondre')).toBe(false);

    const won = await learning.submit(id, exercise, 'juste');
    expect(won.why).toEqual({ question: exercise.why, answer: null });
    expect(JSON.stringify(won)).not.toContain('secrète');

    expect(await learning.answerWhy(id, exercise, 'Parce que le tableau associatif compte en O(1).')).toBe(true);
    const after = await learning.view(id, exercise);
    expect(after.why?.answer).toContain('O(1)');
    expect(after.why?.referenceHtml).toContain('secrète');
  });
});
