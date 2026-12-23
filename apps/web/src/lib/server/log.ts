// Journalisation minimale, une ligne JSON par événement (lisible dans les journaux Vercel).
// Jamais de secret ni de code de l'apprenant : seulement des identifiants courts, des durées et des messages d'erreur.

type Level = 'info' | 'warn' | 'error';
type Fields = Record<string, string | number | boolean | null | undefined | Record<string, unknown>>;

export function logEvent(level: Level, event: string, fields: Fields = {}): void {
  const line = JSON.stringify({ level, event, ...fields });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.info(line);
}

/**
 * Résumé sûr d'une erreur. Les erreurs de requête Drizzle contiennent le texte SQL et ses paramètres
 * (code soumis, empreinte du mot de passe…) : on ne garde que la cause (message de PostgreSQL) et son code.
 */
/** Masque les identifiants d'une adresse (postgres://utilisateur:motdepasse@hôte → postgres://***@hôte). */
export function redact(text: string): string {
  return text.replace(/([a-z][a-z0-9+.-]*:\/\/)[^\s/@]+@/gi, '$1***@');
}

export function describeError(error: unknown): Record<string, unknown> {
  const e = error as { name?: unknown; message?: unknown; code?: unknown; cause?: unknown; status?: unknown } | null;
  if (!e || typeof e !== 'object') return { message: redact(String(error)).slice(0, 300) };
  const isQueryError = typeof e.message === 'string' && e.message.startsWith('Failed query:');
  if (isQueryError) return { name: 'DrizzleQueryError', cause: describeError(e.cause) };
  return {
    name: typeof e.name === 'string' ? e.name : 'Error',
    ...(typeof e.code === 'string' || typeof e.code === 'number' ? { code: e.code } : {}),
    ...(typeof e.status === 'number' ? { status: e.status } : {}),
    message: typeof e.message === 'string' ? redact(e.message).slice(0, 300) : '',
    ...(e.cause ? { cause: describeError(e.cause) } : {}),
  };
}
