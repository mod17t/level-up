// Fiabilité : soumissions simultanées (double clic, deux onglets, téléphone + ordinateur).
import { beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import type { GradeResult } from '@level-up/content';
import { createDb, type Db } from '../../db/index.ts';
import { attempts, challenges } from '../../db/schema.ts';
import { IdentityService } from '../identity/service.ts';
import { getExercise } from '../catalog/index.ts';
import type { Grader } from '../grading/index.ts';
import { LearningService } from './service.ts';

let db: Db;
let learnerId: string;
const exercise = getExercise('cameras-les-plus-bavardes')!;

beforeEach(async () => {
  db = await createDb(undefined, `${process.cwd()}/drizzle`);
  const created = await new IdentityService(db).createFirstLearner('moi@example.com', 'une phrase de passe longue');
  if (!created.ok) throw new Error(created.error);
  learnerId = created.learner.id;
});

/** Correcteur piloté par le test : chaque correction attend qu'on la libère, avec le verdict choisi. */
function controlledGrader() {
  const pending: { code: string; release: (ok: boolean) => void }[] = [];
  const waiters: (() => void)[] = [];
  const grader: Grader = {
    grade(_exercise, code) {
      return new Promise<GradeResult>((resolve) => {
        pending.push({ code, release: (ok) => resolve({ ok, checks: [], durationMs: 1 }) });
        waiters.splice(0).forEach((w) => w());
      });
    },
  };
  const started = async (n: number) => {
    while (pending.length < n) await new Promise<void>((r) => waiters.push(r));
  };
  const release = (code: string, ok: boolean) => pending.find((p) => p.code === code)!.release(ok);
  return { grader, started, release };
}

async function stored() {
  const [row] = await db.select().from(challenges).where(eq(challenges.learnerId, learnerId));
  const rows = row ? await db.select().from(attempts).where(eq(attempts.challengeId, row.id)) : [];
  return { row: row!, attempts: rows };
}

describe('soumissions simultanées', () => {
  it('une réussite n’est jamais écrasée par un échec corrigé plus lentement', async () => {
    const g = controlledGrader();
    const learning = new LearningService(db, g.grader);
    await learning.view(learnerId, exercise);

    const slowFail = learning.submit(learnerId, exercise, 'echec');
    const fastWin = learning.submit(learnerId, exercise, 'reussite');
    await g.started(2);
    g.release('reussite', true);
    await fastWin;
    g.release('echec', false);
    await slowFail;

    const { row, attempts: rows } = await stored();
    expect(row.state).toBe('succeeded');
    expect(row.succeededAt).not.toBeNull();
    expect(rows).toHaveLength(2);
    expect(row.attemptCount).toBe(2);
  });

  it('le nombre de tentatives correspond toujours aux tentatives enregistrées', async () => {
    const g = controlledGrader();
    const learning = new LearningService(db, g.grader);
    await learning.view(learnerId, exercise);
    const codes = ['a', 'b', 'c', 'd', 'e'];
    const all = codes.map((c) => learning.submit(learnerId, exercise, c));
    await g.started(codes.length);
    for (const c of [...codes].reverse()) g.release(c, false);
    await Promise.all(all);
    const { row, attempts: rows } = await stored();
    expect(rows).toHaveLength(5);
    expect(row.attemptCount).toBe(5);
  });

  it('rouvrir l’exercice dans un autre onglet pendant une correction réussie ne perd pas la réussite', async () => {
    const g = controlledGrader();
    const learning = new LearningService(db, g.grader);
    await learning.view(learnerId, exercise);
    await learning.park(learnerId, exercise, 'brouillon');
    // Onglet A (ouvert avant la mise de côté) soumet la bonne solution.
    const win = learning.submit(learnerId, exercise, 'reussite');
    await g.started(1);
    // Onglet B lit l'état « de côté » ; la réussite est enregistrée avant qu'il ne rouvre le challenge.
    const slowView = new LearningService(slowReads(db, 1), g.grader).view(learnerId, exercise);
    g.release('reussite', true);
    await win;
    await slowView;
    const { row } = await stored();
    expect(row.state).toBe('succeeded');
    expect(row.attemptCount).toBe(1);
  });

  it('mettre de côté un challenge déjà réussi (autre onglet) ne prétend pas l’avoir mis de côté', async () => {
    const g = controlledGrader();
    const learning = new LearningService(db, g.grader);
    await learning.view(learnerId, exercise);
    const win = learning.submit(learnerId, exercise, 'reussite');
    await g.started(1);
    g.release('reussite', true);
    await win;
    const parked = await learning.park(learnerId, exercise, 'mon brouillon');
    expect(parked.state).toBe('succeeded');
    const { row } = await stored();
    expect(row.state).toBe('succeeded');
    expect(row.draft).toBe('mon brouillon');
  });
});

/**
 * Base dont les `n` premières lectures de challenges sont retardées jusqu'au tour suivant de la boucle :
 * simule un onglet qui lit l'état juste avant qu'une autre requête ne l'écrive.
 */
function slowReads(base: Db, n: number): Db {
  let remaining = n;
  return new Proxy(base, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (prop !== 'select' || typeof value !== 'function') return value;
      return (...args: unknown[]) => {
        const query = value.apply(target, args);
        if (remaining <= 0) return query;
        remaining--;
        return wrapThen(query);
      };
    },
  });
}

function wrapThen<T extends object>(query: T): T {
  return new Proxy(query, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (prop === 'then') {
        return (onFulfilled: (v: unknown) => unknown, onRejected: (e: unknown) => unknown) =>
          (target as unknown as Promise<unknown>)
            .then(async (rows) => {
              await new Promise((r) => setTimeout(r, 50));
              return rows;
            })
            .then(onFulfilled, onRejected);
      }
      if (typeof value === 'function') {
        return (...args: unknown[]) => {
          const out = value.apply(target, args);
          return out === target ? receiver : out && typeof out === 'object' && 'then' in out ? wrapThen(out) : out;
        };
      }
      return value;
    },
  });
}
