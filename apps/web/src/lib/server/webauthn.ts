import { error, type RequestEvent } from '@sveltejs/kit';
import type { RelyingParty } from './modules/identity/passkeys.ts';

/** Le site attendu par WebAuthn : le domaine et l'origine de la requête (une clé est liée à son domaine). */
export function relyingParty(event: RequestEvent): RelyingParty {
  return { id: event.url.hostname, origin: event.url.origin };
}

/**
 * Les routes WebAuthn reçoivent du JSON, que la protection CSRF de SvelteKit (réservée aux formulaires) ne couvre
 * pas : on exige une requête de la même origine.
 */
export function assertSameOrigin(event: RequestEvent) {
  if (event.request.headers.get('origin') !== event.url.origin) error(403, 'Requête refusée.');
}

/** Corps JSON borné (une réponse WebAuthn fait quelques kilo-octets). */
export async function jsonBody(event: RequestEvent, max = 64_000): Promise<Record<string, unknown>> {
  const text = await event.request.text();
  if (text.length > max) error(413, 'Requête trop volumineuse.');
  try {
    const value: unknown = JSON.parse(text);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  } catch {
    /* corps invalide */
  }
  error(400, 'Requête invalide.');
}
