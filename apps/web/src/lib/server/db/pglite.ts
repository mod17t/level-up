// PGlite : un PostgreSQL complet en WebAssembly, pour le développement et les tests.
// Chargé seulement hors Vercel : ni ce module ni @electric-sql/pglite (≈ 17 Mo) ne sont embarqués en production.
import { drizzle, type PgliteDatabase } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { PGlite } from '@electric-sql/pglite';
import * as schema from './schema';

/** `pglite:<dossier>` → base persistante dans ce dossier ; sinon base en mémoire (tests). */
export async function createPgliteDb(url: string | undefined, migrationsFolder: string): Promise<PgliteDatabase<typeof schema>> {
  let client;
  if (url?.startsWith('pglite:')) {
    const dir = url.slice('pglite:'.length);
    const { mkdirSync } = await import('node:fs');
    mkdirSync(dir, { recursive: true });
    client = new PGlite(dir);
  } else {
    client = new PGlite();
  }
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder });
  return db;
}
