import { error, json } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { clientAddress } from '#lib/server/client.ts';
import { CHALLENGE_COOKIE, setShortCookie } from '#lib/server/modules/identity/cookie.ts';
import { assertSameOrigin, relyingParty } from '#lib/server/webauthn.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  assertSameOrigin(event);
  const { identity, passkeys } = await getContext();
  // Route publique qui écrit un défi en base : quota par adresse IP (SITE-08).
  if (!(await identity.allowPasskeyOptions(clientAddress(event)))) error(429, 'Trop de demandes de connexion par clé d’accès. Réessaie dans un quart d’heure.');
  const { options, token } = await passkeys.authenticationOptions(relyingParty(event));
  setShortCookie(event.cookies, CHALLENGE_COOKIE, token, '/login/passkey');
  return json(options);
};
