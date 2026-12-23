// Applique les migrations sur Neon pendant le déploiement (commande vercel-build), avant la construction.
// Un échec arrête le déploiement : l'ancienne version reste en ligne, sur une base inchangée
// (drizzle applique les migrations en attente dans une seule transaction).
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { migrate } from 'drizzle-orm/neon-serverless/migrator';

const url = process.env.DATABASE_URL;
const target = process.env.VERCEL_ENV ?? 'local';

if (!url?.startsWith('postgres')) {
  if (target === 'production') {
    console.error('DATABASE_URL (PostgreSQL Neon) est absente pour le déploiement de production : déploiement arrêté.');
    process.exit(1);
  }
  if (process.env.VERCEL) {
    console.warn(
      `Pas de DATABASE_URL pour ce déploiement (${target}) : l'application refusera de démarrer. ` +
        'Ajoute DATABASE_URL à cet environnement dans Vercel (idéalement une branche Neon dédiée aux préversions).',
    );
  } else {
    console.log('Pas de DATABASE_URL PostgreSQL : migrations ignorées (PGlite les applique au démarrage).');
  }
  process.exit(0);
}
// Préversions Vercel : si elles partagent la base de production, une migration d'une branche non fusionnée
// modifierait la production. On ne migre donc qu'en production, sauf base dédiée déclarée (branche Neon par
// préversion) : variable MIGRATE_PREVIEWS=true dans l'environnement « Preview » de Vercel.
if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production' && process.env.MIGRATE_PREVIEWS !== 'true') {
  console.log(`Déploiement « ${process.env.VERCEL_ENV} » : migrations non appliquées (MIGRATE_PREVIEWS n'est pas « true »).`);
  process.exit(0);
}

// Hôte seulement, jamais l'identifiant ni le mot de passe : on voit dans le journal de build quelle base est migrée.
const host = new URL(url).hostname;
console.log(`Migrations (${target}) sur ${host}…`);

async function run(): Promise<void> {
  const pool = new Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 15_000 });
  pool.on('error', () => undefined);
  try {
    await migrate(drizzle({ client: pool }), { migrationsFolder: new URL('../drizzle', import.meta.url).pathname });
  } finally {
    await pool.end().catch(() => undefined);
  }
}

try {
  try {
    await run();
  } catch (e) {
    // Neon peut être en veille ou en train de redémarrer : une seconde tentative suffit en général.
    const message = String((e as Error)?.message ?? e);
    if (!/Connection terminated|timeout|WebSocket|ECONNRESET|terminating connection/i.test(message)) throw e;
    console.warn(`Connexion à la base interrompue (${message.slice(0, 200)}), nouvelle tentative…`);
    await new Promise((r) => setTimeout(r, 2000));
    await run();
  }
  console.log('Migrations appliquées.');
} catch (e) {
  const err = e as { message?: string; cause?: { message?: string; code?: string } };
  console.error(`Échec des migrations sur ${host} : ${err.cause?.message ?? err.message ?? e}${err.cause?.code ? ` (code ${err.cause.code})` : ''}`);
  console.error('Déploiement arrêté : la version en ligne et la base restent inchangées.');
  process.exit(1);
}
