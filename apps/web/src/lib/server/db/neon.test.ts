// Fiabilité du pilote Neon (Pool sur WebSocket) dans une fonction serverless.
// Le vrai pilote @neondatabase/serverless est utilisé ; seul le WebSocket est simulé, et relié à un
// PostgreSQL PGlite qui parle le protocole réseau. On peut ainsi couper les connexions comme le fait Neon
// quand il se met en veille, sans réseau ni compte Neon.
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { neonConfig } from '@neondatabase/serverless';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { createDb, isTransientDbError, retryTransient, type Db } from './index.ts';
import { learners } from './schema.ts';
import { IdentityService } from '../modules/identity/service.ts';
import { LearningService } from '../modules/learning/service.ts';
import { getExercise } from '../modules/catalog/index.ts';

let backend: PGlite;

/** Messages du serveur PostgreSQL pour une connexion acceptée sans mot de passe : AuthenticationOk puis ReadyForQuery. */
const HANDSHAKE = new Uint8Array([0x52, 0, 0, 0, 8, 0, 0, 0, 0, 0x5a, 0, 0, 0, 5, 0x49]);

type Mode = 'ok' | 'never-open' | 'dead-on-send';

class FakeWebSocket {
  static sockets: FakeWebSocket[] = [];
  static nextMode: Mode[] = [];
  binaryType = 'arraybuffer';
  private readonly listeners: Record<string, ((ev: unknown) => void)[]> = {};
  private started = false;
  private closed = false;
  private queue = Promise.resolve();
  readonly mode: Mode;

  constructor() {
    this.mode = FakeWebSocket.nextMode.shift() ?? 'ok';
    FakeWebSocket.sockets.push(this);
    if (this.mode !== 'never-open') setTimeout(() => this.fire('open', {}), 0);
  }
  addEventListener(type: string, fn: (ev: unknown) => void) {
    (this.listeners[type] ??= []).push(fn);
  }
  private fire(type: string, ev: unknown) {
    for (const fn of this.listeners[type] ?? []) fn(ev);
  }
  send(data: Uint8Array) {
    if (this.closed) return;
    if (this.mode === 'dead-on-send') {
      // Connexion morte que l'instance gelée n'a pas encore vue : l'erreur n'arrive qu'à la première écriture.
      setTimeout(() => this.kill(), 0);
      return;
    }
    const bytes = new Uint8Array(data);
    this.queue = this.queue.then(async () => {
      if (this.closed) return;
      if (!this.started) {
        this.started = true; // message de démarrage (sans type) : on accepte la connexion
        this.fire('message', { data: HANDSHAKE.buffer.slice(0) });
        return;
      }
      const out = await backend.execProtocolRaw(bytes);
      if (!this.closed && out.length) this.fire('message', { data: out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength) });
    });
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    this.fire('close', {});
  }
  /** Coupure brutale côté serveur (Neon en veille, redémarrage). */
  kill() {
    if (this.closed) return;
    this.fire('error', new Error('WebSocket connection closed by server'));
    this.close();
  }
}

beforeAll(() => {
  neonConfig.webSocketConstructor = FakeWebSocket as unknown as typeof WebSocket;
  neonConfig.wsProxy = (host) => host;
  neonConfig.useSecureWebSocket = false;
  neonConfig.pipelineConnect = false;
  neonConfig.pipelineTLS = false;
});

beforeEach(async () => {
  backend = new PGlite();
  await migrate(drizzle({ client: backend }), { migrationsFolder: `${process.cwd()}/drizzle` });
  FakeWebSocket.sockets = [];
  FakeWebSocket.nextMode = [];
});
afterEach(async () => {
  await backend.close();
});

const URL = 'postgres://moi:secret@base.neon.test/neondb';
const connect = (overrides = {}) => createDb(URL, `${process.cwd()}/drizzle`, overrides);
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));

describe('pool Neon en serverless', () => {
  it('une connexion inactive coupée par Neon (mise en veille) ne fait pas tomber l’instance', async () => {
    const db = await connect();
    await db.select().from(learners);
    const idle = FakeWebSocket.sockets.at(-1)!;
    // Sans écouteur « error » sur le pool, cet appel lève l'erreur (exception non rattrapée en production).
    expect(() => idle.kill()).not.toThrow();
    await tick();
    expect(await db.select().from(learners)).toEqual([]);
  });

  it('une requête partie sur une connexion morte est rejouée sur une connexion neuve', async () => {
    const db = await connect();
    await db.select().from(learners);
    FakeWebSocket.sockets.at(-1)!.kill();
    await tick();
    // La prochaine connexion est morte dès l'envoi (instance réveillée après la veille de Neon), la suivante est saine.
    FakeWebSocket.nextMode = ['dead-on-send'];
    expect(await db.select().from(learners)).toEqual([]);
    expect(FakeWebSocket.sockets.length).toBe(3);
  });

  it('une soumission (transaction) sur une connexion morte est rejouée, sans tentative en double', async () => {
    const db = (await connect()) as Db;
    const created = await new IdentityService(db).createFirstLearner('moi@example.com', 'une phrase de passe longue');
    if (!created.ok) throw new Error(created.error);
    const exercise = getExercise('cameras-les-plus-bavardes')!;
    const learning = new LearningService(db, { grade: async () => ({ ok: true, checks: [], durationMs: 1 }) });
    await learning.view(created.learner.id, exercise);
    for (const s of FakeWebSocket.sockets) s.kill();
    await tick();
    FakeWebSocket.nextMode = ['dead-on-send'];
    const view = await learning.submit(created.learner.id, exercise, '<?php // réussite');
    expect(view.state).toBe('succeeded');
    expect(view.attemptCount).toBe(1);
    const rows = await backend.query<{ n: number }>('select count(*)::int as n from attempts');
    expect(rows.rows[0]?.n).toBe(1);
  });

  it('une base injoignable donne une erreur en quelques secondes au lieu de bloquer la fonction', async () => {
    const db = await connect({ connectionTimeoutMillis: 300 });
    FakeWebSocket.nextMode = ['never-open', 'never-open'];
    const started = Date.now();
    const error = await db
      .select()
      .from(learners)
      .then(
        () => null,
        (e: unknown) => e,
      );
    expect(error).toBeTruthy();
    expect(isTransientDbError(error)).toBe(true);
    expect(Date.now() - started).toBeLessThan(3000);
  });
});

describe('reprise sur erreur passagère', () => {
  it('ne rejoue jamais une erreur SQL', async () => {
    let calls = 0;
    const failing = () => {
      calls++;
      return Promise.reject(Object.assign(new Error('duplicate key value violates unique constraint'), { code: '23505' }));
    };
    await expect(retryTransient(failing)).rejects.toThrow('duplicate key');
    expect(calls).toBe(1);
  });

  it('rejoue une fois une coupure de connexion', async () => {
    let calls = 0;
    const flaky = () => (++calls === 1 ? Promise.reject(new Error('Connection terminated unexpectedly')) : Promise.resolve('ok'));
    expect(await retryTransient(flaky)).toBe('ok');
    expect(calls).toBe(2);
  });
});
