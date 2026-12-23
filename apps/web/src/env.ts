import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => (value ? value : undefined);
const hostPort = (value: string | undefined) => {
  if (!value) return undefined;
  if (!/^[\w.-]+:\d+$/.test(value)) throw new Error('format attendu « hôte:port »');
  return value;
};

export const variables = defineEnvVars({
  DATABASE_URL: {
    schema: optional,
    description: 'PostgreSQL (Neon) en production. Absent : PGlite dans .data/pglite (développement).',
  },
  SETUP_TOKEN: {
    schema: optional,
    description: 'Secret exigé pour créer le compte unique en production.',
  },
  SQL_SANDBOX_SNAPSHOT_ID: {
    schema: optional,
    description: 'Instantané Vercel Sandbox avec MySQL 5.7 et 8.4 (apps/web/src/lib/server/modules/sql-engine/build-snapshot.sh).',
  },
  VERCEL: {
    schema: optional,
    description: 'Posée par Vercel (« 1 ») à l’exécution : on peut alors se fier à l’en-tête x-vercel-forwarded-for.',
  },
  MYSQL57_ADDR: { schema: hostPort, description: 'MySQL 5.7 local « hôte:port » (développement, CI).' },
  MYSQL84_ADDR: { schema: hostPort, description: 'MySQL 8.4 local « hôte:port » (développement, CI).' },
});
