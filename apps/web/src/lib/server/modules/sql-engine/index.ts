// Moteur SQL : prépare et retient l'instantané Vercel Sandbox qui contient MySQL 5.7 et 8.4.
// L'instantané est créé depuis l'application (identifiants OIDC de Vercel), sans expiration.
import { createHash } from 'node:crypto';
import { and, eq, lt } from 'drizzle-orm';
import { Sandbox } from '@vercel/sandbox';
import { INSTALL_DIR as C_INSTALL_DIR, sandboxInstallFiles as cInstallFiles } from '@level-up/grader-c';
import { INSTALL_DIR, sandboxInstallFiles } from '@level-up/grader-java';
import type { Db } from '../../db/index.ts';
import { settings } from '../../db/schema.ts';
import buildScript from './build-snapshot.sh?raw';

const KEY = 'sql_snapshot_id';
/** Instantané où le correcteur Java a été installé : la correction Java n'est prête que s'il est l'instantané courant. */
const JAVA_KEY = 'java_snapshot_id';
/** Même chose pour le correcteur C. */
const C_KEY = 'c_snapshot_id';
/** Empreinte de tout ce qui a été installé dans l'instantané : différente, le moteur date d'une version précédente du site. */
const VERSION_KEY = 'engine_version';
/**
 * Verrou de préparation : une seule machine à la fois. Au-delà de 6 minutes (plus que la durée maximale de 300 s de
 * la fonction /reglages), on le considère abandonné par une exécution interrompue.
 */
const LOCK_KEY = 'sql_build_lock';
const LOCK_TTL = 6 * 60_000;

/** Empreinte de ce qu'une préparation installerait aujourd'hui. */
let version: Promise<string> | undefined;
function engineVersion(): Promise<string> {
  version ??= Promise.all([sandboxInstallFiles(), cInstallFiles()]).then((lists) => {
    const hash = createHash('sha256').update(buildScript);
    for (const f of lists.flat()) hash.update(f.path).update(f.content);
    return hash.digest('hex').slice(0, 16);
  });
  return version;
}

export class SqlBuildInProgressError extends Error {
  constructor() {
    super('Une préparation du moteur SQL est déjà en cours.');
  }
}

export class SqlEngineService {
  private readonly db: Db;
  private readonly fallback: string | undefined;

  constructor(db: Db, fallbackSnapshotId?: string) {
    this.db = db;
    this.fallback = fallbackSnapshotId;
  }

  async snapshotId(): Promise<string | undefined> {
    const [row] = await this.db.select().from(settings).where(eq(settings.key, KEY));
    return row?.value ?? this.fallback;
  }

  javaReady(): Promise<boolean> {
    return this.installedInCurrent(JAVA_KEY);
  }

  cReady(): Promise<boolean> {
    return this.installedInCurrent(C_KEY);
  }

  /** Vrai si un moteur est prêt, mais installé par une version précédente du site : il faut le préparer de nouveau. */
  async outdated(): Promise<boolean> {
    const current = await this.snapshotId();
    if (!current) return false;
    const [row] = await this.db.select().from(settings).where(eq(settings.key, VERSION_KEY));
    return row?.value !== `${current}:${await engineVersion()}`;
  }

  private async installedInCurrent(key: string): Promise<boolean> {
    const [current, [row]] = await Promise.all([this.snapshotId(), this.db.select().from(settings).where(eq(settings.key, key))]);
    return !!current && row?.value === current;
  }

  /** Crée une sandbox avec réseau, installe les moteurs, puis la fige en instantané permanent (≈ 30 s). */
  async build(): Promise<{ snapshotId: string; sizeMb: number; seconds: number }> {
    if (!(await this.acquireLock())) throw new SqlBuildInProgressError();
    try {
      return await this.buildLocked();
    } finally {
      await this.db.delete(settings).where(eq(settings.key, LOCK_KEY));
    }
  }

  /** Prend le verrou de façon atomique : insertion, ou reprise d'un verrou expiré. Faux s'il est déjà tenu. */
  private async acquireLock(): Promise<boolean> {
    const now = new Date();
    const rows = await this.db
      .insert(settings)
      .values({ key: LOCK_KEY, value: now.toISOString(), updatedAt: now })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value: now.toISOString(), updatedAt: now },
        setWhere: and(eq(settings.key, LOCK_KEY), lt(settings.updatedAt, new Date(now.getTime() - LOCK_TTL))),
      })
      .returning({ key: settings.key });
    return rows.length > 0;
  }

  private async buildLocked(): Promise<{ snapshotId: string; sizeMb: number; seconds: number }> {
    const started = Date.now();
    const sandbox = await Sandbox.create({
      resources: { vcpus: 2 },
      timeout: 10 * 60_000,
      region: 'fra1',
      persistent: false,
      tags: { owner: 'level-up-sql-build' },
    });
    try {
      await sandbox.writeFiles([{ path: '/vercel/build-snapshot.sh', content: buildScript, mode: 0o755 }]);
      const cmd = await sandbox.runCommand('bash', ['/vercel/build-snapshot.sh'], { timeoutMs: 5 * 60_000 });
      if (cmd.exitCode !== 0) throw new Error(`Préparation échouée : ${(await cmd.stderr()).slice(-500)}`);
      // Correcteur Java (JDK 21, JUnit, utilisateur sans droits) dans la même machine : voir packages/grader-java/sandbox.
      await sandbox.writeFiles(await sandboxInstallFiles());
      const java = await sandbox.runCommand('bash', [`${INSTALL_DIR}/install.sh`, INSTALL_DIR], { timeoutMs: 3 * 60_000 });
      if (java.exitCode !== 0) throw new Error(`Installation de Java échouée : ${(await java.stderr()).slice(-500)}`);
      // Correcteur C (gcc, utilisateur sans droits) : voir packages/grader-c/sandbox.
      await sandbox.writeFiles(await cInstallFiles());
      const c = await sandbox.runCommand('bash', [`${C_INSTALL_DIR}/install.sh`, C_INSTALL_DIR], { timeoutMs: 3 * 60_000 });
      if (c.exitCode !== 0) throw new Error(`Installation du correcteur C échouée : ${(await c.stderr()).slice(-500)}`);
      const snapshot = await sandbox.snapshot({ expiration: 0 });
      const installed = {
        [KEY]: snapshot.snapshotId,
        [JAVA_KEY]: snapshot.snapshotId,
        [C_KEY]: snapshot.snapshotId,
        [VERSION_KEY]: `${snapshot.snapshotId}:${await engineVersion()}`,
      };
      for (const [key, value] of Object.entries(installed)) {
        await this.db
          .insert(settings)
          .values({ key, value })
          .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
      }
      return { snapshotId: snapshot.snapshotId, sizeMb: Math.round((snapshot.sizeBytes ?? 0) / 1e6), seconds: Math.round((Date.now() - started) / 1000) };
    } catch (e) {
      await sandbox.stop().catch(() => undefined);
      throw e;
    }
  }
}
