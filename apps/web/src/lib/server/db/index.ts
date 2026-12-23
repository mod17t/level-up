import type { PgliteDatabase } from 'drizzle-orm/pglite';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';
import { Pool, type PoolConfig } from '@neondatabase/serverless';
import { logEvent, describeError } from '../log.ts';
import * as schema from './schema';

export type Db = PgliteDatabase<typeof schema>;

/** Remplacé à la construction (vite.config.ts) : faux sur Vercel, où seule la base Neon est utilisée. */
declare const __LEVEL_UP_PGLITE__: boolean;

/**
 * Réglages du pool Neon pour une fonction Vercel (instances réutilisées, gelées entre deux requêtes) :
 * - peu de connexions : un seul utilisateur, et chaque instance a son propre pool ;
 * - les connexions inactives sont fermées vite (10 s), bien avant que Neon ne se mette en veille (5 min)
 *   et ne coupe les connexions de son côté ;
 * - un délai de connexion borné (le réveil de Neon prend moins d'une seconde) : sans lui, une base
 *   injoignable bloquerait la requête jusqu'au délai maximal de la fonction.
 */
export const NEON_POOL_DEFAULTS = { max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 } satisfies PoolConfig;

/**
 * Erreurs de connexion passagères : connexion coupée par Neon (veille, redémarrage), WebSocket fermé,
 * délai de connexion dépassé. Une nouvelle tentative sur une connexion neuve a toutes les chances de réussir.
 * Les erreurs SQL (contrainte, syntaxe…) ne sont jamais passagères.
 */
export function isTransientDbError(error: unknown): boolean {
  for (let e = error, depth = 0; e && depth < 5; e = (e as { cause?: unknown }).cause, depth++) {
    const { code, message } = e as { code?: unknown; message?: unknown };
    if (typeof code === 'string' && /^(57P0[123]|08\d{3}|ECONNRESET|ECONNREFUSED|EPIPE|ETIMEDOUT)$/.test(code)) return true;
    if (
      typeof message === 'string' &&
      /Connection terminated|connection error|terminating connection|WebSocket|timeout exceeded when trying to connect|socket hang up|ECONNRESET|Client was closed/i.test(
        message,
      )
    ) {
      return true;
    }
  }
  return false;
}

/** Exécute `fn`, et la rejoue une fois (après une courte pause) si elle échoue sur une erreur de connexion passagère. */
export async function retryTransient<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= retries || !isTransientDbError(e)) throw e;
      logEvent('warn', 'db.retry', { attempt: attempt + 1, error: describeError(e) });
      await new Promise((r) => setTimeout(r, 100 * (attempt + 1)));
    }
  }
}

function createNeonPool(url: string, overrides: PoolConfig = {}): Pool {
  const pool = new Pool({ connectionString: url, ...NEON_POOL_DEFAULTS, ...overrides });
  // Sans écouteur, une connexion inactive coupée par Neon (mise en veille) émet « error » sur le pool,
  // ce qui lève une exception non rattrapée et fait tomber toute l'instance de la fonction.
  pool.on('error', (e: Error) => logEvent('warn', 'db.idle_connection_lost', { error: describeError(e) }));
  // Une requête isolée (hors transaction) partie sur une connexion morte est rejouée une fois sur une connexion neuve.
  const rawQuery = pool.query.bind(pool) as (...args: unknown[]) => Promise<unknown>;
  pool.query = ((...args: unknown[]) => {
    if (typeof args[args.length - 1] === 'function') return rawQuery(...args);
    return retryTransient(() => rawQuery(...args));
  }) as typeof pool.query;
  return pool;
}

/**
 * DATABASE_URL commençant par postgres:// → Neon (production et préversions).
 * Sinon → PGlite, un PostgreSQL complet en WebAssembly : en mémoire (tests) ou dans un dossier (développement).
 */
export async function createDb(url: string | undefined, migrationsFolder: string, poolOverrides?: PoolConfig): Promise<Db> {
  if (url?.startsWith('postgres')) {
    const pool = createNeonPool(url, poolOverrides);
    // Les deux pilotes exposent la même API de requêtes Drizzle.
    return drizzleNeon({ client: pool, schema }) as unknown as Db;
  }
  if (__LEVEL_UP_PGLITE__) {
    const { createPgliteDb } = await import('./pglite.ts');
    return createPgliteDb(url, migrationsFolder);
  }
  throw new Error('DATABASE_URL (PostgreSQL) est obligatoire sur Vercel : PGlite n’est pas embarqué dans ce déploiement.');
}

export { schema };
