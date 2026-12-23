// Fiabilité de la correction : pannes du moteur SQL, délai maximal, plantage du correcteur PHP, mémoire.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { SqlEngineError, type SqlExecutor } from '@level-up/grader-sql';
import type { Exercise } from '@level-up/content';
import type { JavaExecutor } from '@level-up/grader-java';
import { getExercise } from '../catalog/index.ts';
import { createGrader, DEADLINES, GradingUnavailableError, javaMode, limiter, MESSAGES } from './index.ts';

const phpRun = vi.hoisted(() => ({ impl: undefined as undefined | (() => Promise<unknown>) }));
vi.mock('@level-up/grader-php', async (importOriginal) => {
  const real = await importOriginal<typeof import('@level-up/grader-php')>();
  return { ...real, runPhpUnit: (run: Parameters<typeof real.runPhpUnit>[0]) => (phpRun.impl ? phpRun.impl() : real.runPhpUnit(run)) };
});

const sql = getExercise('amendes-non-payees')!;
const php = getExercise('cameras-les-plus-bavardes')!;
const LEARNER = '00000000-0000-0000-0000-000000000001';

const failing = (error: unknown): SqlExecutor => ({ run: () => Promise.reject(error) });
const sqlGrader = (executor: SqlExecutor, extra = {}) => createGrader({ sqlSnapshotId: async () => 'snap', sqlExecutor: () => executor, ...extra });

async function unavailable(p: Promise<unknown>): Promise<string> {
  const e = await p.then(
    () => undefined,
    (err: unknown) => err,
  );
  expect(e).toBeInstanceOf(GradingUnavailableError);
  return (e as Error).message;
}

describe('correction SQL en panne', () => {
  it('instantané supprimé : message qui dit quoi faire', async () => {
    const g = sqlGrader(failing(new SqlEngineError('snapshot_missing', 'x')));
    expect(await unavailable(g.grade(sql, 'SELECT 1', LEARNER))).toBe(MESSAGES.snapshotMissing);
  });

  it('quota épuisé : message clair', async () => {
    const g = sqlGrader(failing(new SqlEngineError('quota', 'x')));
    expect(await unavailable(g.grade(sql, 'SELECT 1', LEARNER))).toBe(MESSAGES.quota);
  });

  it('erreur inconnue : message générique, sans détail technique', async () => {
    const g = sqlGrader(failing(new Error('ECONNRESET at /var/task/node_modules/undici')));
    const message = await unavailable(g.grade(sql, 'SELECT 1', LEARNER));
    expect(message).toBe(MESSAGES.sqlDown);
    expect(message).not.toContain('/var/task');
  });

  it('moteur bloqué : la correction s’arrête au délai maximal, avant celui de la fonction', async () => {
    const g = sqlGrader({ run: () => new Promise(() => {}) }, { deadlineMs: 200 });
    const started = Date.now();
    expect(await unavailable(g.grade(sql, 'SELECT 1', LEARNER))).toBe(MESSAGES.deadline);
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it('dix exécutions Java de 10 s tiennent dans le délai, et le délai dans celui de la fonction', () => {
    const config = readFileSync(new URL('../../../../../vite.config.ts', import.meta.url), 'utf8');
    const functionMs = Number(config.match(/maxDuration: (\d+)/)?.[1]) * 1000;
    expect(DEADLINES.java).toBeGreaterThanOrEqual(100_000);
    expect(DEADLINES.java).toBeLessThan(functionMs);
    expect(DEADLINES.other).toBeLessThan(functionMs);
  });

  it('une erreur de l’apprenant (requête refusée) reste un résultat normal, compté', async () => {
    const g = sqlGrader({ run: async () => ({ ok: false, error: 'MySQL 8.4 a refusé ta requête : Unknown column' }) });
    const r = await g.grade(sql, 'SELECT nope FROM drivers', LEARNER);
    expect(r.ok).toBe(false);
    expect(r.error).toContain('Unknown column');
  });
});

describe('correction PHP', () => {
  it('thread de correction planté : message générique, ni pile d’appels ni chemins du serveur', async () => {
    phpRun.impl = async () => ({
      ok: false,
      tests: [],
      output: '',
      durationMs: 3,
      error: {
        kind: 'internal',
        message: 'RangeError: WebAssembly.Memory(): could not allocate memory\n    at /var/task/node_modules/@php-wasm/node/index.js:1:1',
      },
    });
    try {
      const message = await unavailable(createGrader({}).grade(php, '<?php', LEARNER));
      expect(message).toBe(MESSAGES.internal);
    } finally {
      phpRun.impl = undefined;
    }
  });

  it('au plus 2 corrections PHP à la fois par instance (chacune occupe ~300 Mo)', async () => {
    let active = 0;
    let peak = 0;
    phpRun.impl = async () => {
      peak = Math.max(peak, ++active);
      await new Promise((r) => setTimeout(r, 30));
      active--;
      return { ok: true, tests: [{ name: 'test_a', className: 'T', status: 'passed' }], output: '', durationMs: 30 };
    };
    try {
      const g = createGrader({});
      // Six apprenants différents : un même apprenant n'a qu'une correction à la fois.
      const results = await Promise.all(Array.from({ length: 6 }, (_, i) => g.grade(php, '<?php', `${LEARNER.slice(0, -1)}${i}`)));
      expect(results.every((r) => r.ok)).toBe(true);
      expect(peak).toBe(2);
    } finally {
      phpRun.impl = undefined;
    }
  });

  it('la file d’attente du sémaphore est bornée : au-delà, refus immédiat avec un message clair (SITE-12)', async () => {
    const limit = limiter(1, 2);
    let open!: () => void;
    const gate = new Promise<void>((r) => (open = r));
    const running = [limit(() => gate), limit(() => gate), limit(() => gate)];
    expect(await unavailable(limit(async () => 'trop'))).toBe(MESSAGES.busy);
    open();
    await Promise.all(running);
    expect(await limit(async () => 'ok')).toBe('ok');
  });

  it('une seule correction à la fois par apprenant (SITE-12)', async () => {
    let open!: () => void;
    const gate = new Promise<void>((r) => (open = r));
    phpRun.impl = async () => {
      await gate;
      return { ok: true, tests: [{ name: 'test_a', className: 'T', status: 'passed' }], output: '', durationMs: 1 };
    };
    try {
      const g = createGrader({});
      const first = g.grade(php, '<?php', LEARNER);
      expect(await unavailable(g.grade(php, '<?php', LEARNER))).toBe(MESSAGES.inFlight);
      expect(await unavailable(g.grade(sql, 'SELECT 1', LEARNER))).toBe(MESSAGES.inFlight);
      open();
      expect((await first).ok).toBe(true);
      // Terminée : la suivante passe.
      expect((await g.grade(php, '<?php', LEARNER)).ok).toBe(true);
    } finally {
      phpRun.impl = undefined;
    }
  });

  it('au plus 20 corrections par minute et par apprenant (SITE-12)', async () => {
    let now = 0;
    const ok: SqlExecutor = { run: async () => ({ ok: true, columns: ['x'], rows: [] }) };
    const g = sqlGrader(ok, { now: () => now });
    for (let i = 0; i < 20; i++) {
      now += 1000;
      await g.grade(sql, 'SELECT 1', LEARNER);
    }
    expect(await unavailable(g.grade(sql, 'SELECT 1', LEARNER))).toBe(MESSAGES.tooFast);
    // Un autre apprenant n'est pas concerné ; une minute plus tard, c'est de nouveau possible.
    await g.grade(sql, 'SELECT 1', '00000000-0000-0000-0000-000000000002');
    now += 60_000;
    await g.grade(sql, 'SELECT 1', LEARNER);
  });

  it('le sémaphore libère sa place même quand une tâche échoue', async () => {
    const limit = limiter(1);
    await expect(limit(() => Promise.reject(new Error('x')))).rejects.toThrow('x');
    expect(await limit(async () => 'ok')).toBe('ok');
  });
});

describe('correction Java', () => {
  // Exercice minimal : ces tests ne vont pas jusqu'à la JVM, ils vérifient l'aiguillage et les pannes du moteur.
  const java = {
    slug: 'java-essai',
    type: 'java',
    timeoutMs: 4000,
    java: {
      entry: 'src/Charge.java',
      mode: 'implement',
      tests: { 'tests/ChargeTest.java': 'class ChargeTest {}' },
      support: {},
      hiddenClasses: [],
      labels: {},
    },
  } as unknown as Exercise;
  const failingJava = (error: unknown): JavaExecutor => ({ exec: () => Promise.reject(error) });

  it('instantané préparé avant l’ajout de Java : il faut le préparer de nouveau', async () => {
    const g = createGrader({ sqlSnapshotId: async () => 'snap', javaSnapshotReady: async () => false });
    expect(await unavailable(g.grade(java, 'class Charge {}', LEARNER))).toBe(MESSAGES.javaNotReady);
  });

  it('hors Vercel, la JVM locale (sans isolation) n’est permise qu’en développement ou par dérogation (SITE-03)', async () => {
    expect(javaMode({}, true)).toEqual({ javaLocal: true, javaLocalRefused: false });
    expect(javaMode({}, false)).toEqual({ javaLocal: false, javaLocalRefused: true });
    expect(javaMode({ NODE_ENV: 'production' }, true)).toEqual({ javaLocal: false, javaLocalRefused: true });
    expect(javaMode({ LEVEL_UP_UNSAFE_LOCAL_JAVA: '1' }, false)).toEqual({ javaLocal: true, javaLocalRefused: false });
    expect(javaMode({ LEVEL_UP_UNSAFE_LOCAL_JAVA: 'oui' }, false)).toEqual({ javaLocal: false, javaLocalRefused: true });
    expect(javaMode({ VERCEL: '1' }, false)).toEqual({ javaLocal: false, javaLocalRefused: false });
    const g = createGrader({ javaLocalRefused: true });
    expect(await unavailable(g.grade(java, 'class Charge {}', LEARNER))).toBe(MESSAGES.javaLocalRefused);
  });

  it('quota de la sandbox épuisé : même message que pour SQL', async () => {
    const g = createGrader({ javaExecutor: () => failingJava(new SqlEngineError('quota', 'x')) });
    expect(await unavailable(g.grade(java, 'class Charge {}', LEARNER))).toBe(MESSAGES.quota);
  });

  it('panne inconnue : message générique, sans détail technique', async () => {
    const g = createGrader({ javaExecutor: () => failingJava(new Error('socket hang up at /var/task/x.js')) });
    const message = await unavailable(g.grade(java, 'class Charge {}', LEARNER));
    expect(message).toBe(MESSAGES.javaDown);
    expect(message).not.toContain('/var/task');
  });
});

describe('correction du C', () => {
  const c = {
    slug: 'c-essai',
    type: 'c',
    timeoutMs: 4000,
    c: { entry: 'a.c', mode: 'implement', tests: { 'tests/test_a.c': '' }, support: {}, hiddenClasses: [], labels: {}, sanitize: true, leaks: true },
  } as unknown as Exercise;

  it('moteur sans correcteur C, exécution locale refusée, panne : chaque cas a son message', async () => {
    expect(await unavailable(createGrader({ sqlSnapshotId: async () => 'snap', cSnapshotReady: async () => false }).grade(c, 'int x;', LEARNER))).toBe(
      MESSAGES.cNotReady,
    );
    expect(await unavailable(createGrader({ javaLocalRefused: true }).grade(c, 'int x;', LEARNER))).toBe(MESSAGES.cLocalRefused);
    const broken = createGrader({ cExecutor: () => ({ exec: () => Promise.reject(new Error('socket hang up at /var/task/x.js')) }) });
    expect(await unavailable(broken.grade(c, 'int x;', LEARNER))).toBe(MESSAGES.cDown);
  });
});
