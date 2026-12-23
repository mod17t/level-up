// La préparation du moteur SQL crée une machine Vercel Sandbox payante : jamais deux en même temps (audit SW-09).
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { createDb, type Db } from '../../db/index.ts';
import { settings } from '../../db/schema.ts';

const created = vi.hoisted(() => ({ count: 0 }));
vi.mock('@vercel/sandbox', () => ({
  Sandbox: {
    create: async () => {
      created.count++;
      await new Promise((r) => setTimeout(r, 200));
      return {
        writeFiles: async () => {},
        runCommand: async () => ({ exitCode: 0, stderr: async () => '' }),
        snapshot: async () => ({ snapshotId: `snap_${created.count}`, sizeBytes: 1e6 }),
        stop: async () => {},
      };
    },
  },
}));

const { SqlEngineService, SqlBuildInProgressError } = await import('./index.ts');

let db: Db;
beforeEach(async () => {
  db = await createDb(undefined, `${process.cwd()}/drizzle`);
  created.count = 0;
});

describe('préparation du moteur SQL', () => {
  it('deux demandes simultanées ne créent qu’une seule machine', async () => {
    const engine = new SqlEngineService(db);
    const results = await Promise.allSettled([engine.build(), engine.build(), new SqlEngineService(db).build()]);
    expect(created.count).toBe(1);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    for (const r of results.filter((r) => r.status === 'rejected')) {
      expect((r as PromiseRejectedResult).reason).toBeInstanceOf(SqlBuildInProgressError);
    }
  });

  it('une fois la préparation terminée, une nouvelle demande est possible', async () => {
    const engine = new SqlEngineService(db);
    await engine.build();
    await engine.build();
    expect(created.count).toBe(2);
    expect(await engine.snapshotId()).toBe('snap_2');
  });

  it('Java et C prêts après préparation ; un moteur d’une version précédente du site est signalé', async () => {
    const engine = new SqlEngineService(db);
    expect([await engine.javaReady(), await engine.cReady(), await engine.outdated()]).toEqual([false, false, false]);
    await engine.build();
    expect([await engine.javaReady(), await engine.cReady(), await engine.outdated()]).toEqual([true, true, false]);
    await db.delete(settings).where(eq(settings.key, 'engine_version'));
    expect(await engine.outdated()).toBe(true);
    // Instantané plus ancien que le correcteur C.
    await db.delete(settings).where(eq(settings.key, 'c_snapshot_id'));
    expect([await engine.javaReady(), await engine.cReady()]).toEqual([true, false]);
  });
});
