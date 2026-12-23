import { error, json } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { clientAddress } from '#lib/server/client.ts';
import { CHALLENGE_COOKIE, setShortCookie } from '#lib/server/modules/identity/cookie.ts';
import { PasskeyError } from '#lib/server/modules/identity/passkeys.ts';
import { MAX_PASSWORD_LENGTH } from '#lib/server/modules/identity/password.ts';
import { assertSameOrigin, jsonBody, relyingParty } from '#lib/server/webauthn.ts';
import type { RequestHandler } from './$types';

/** Ajouter une clé d'accès donne un accès durable au compte : le mot de passe est redemandé. */
export const POST: RequestHandler = async (event) => {
  assertSameOrigin(event);
  const learner = event.locals.learner!;
  const body = await jsonBody(event);
  const password = typeof body.password === 'string' ? body.password.slice(0, MAX_PASSWORD_LENGTH + 1) : '';
  const { identity, passkeys } = await getContext();
  const check = await identity.authenticate(learner.email, password, clientAddress(event));
  if (!check.ok) error(400, check.error === 'E-mail ou mot de passe incorrect.' ? 'Mot de passe incorrect.' : check.error);
  try {
    const { options, token } = await passkeys.registrationOptions(learner, relyingParty(event));
    setShortCookie(event.cookies, CHALLENGE_COOKIE, token, '/reglages/securite/passkey');
    return json(options);
  } catch (e) {
    if (e instanceof PasskeyError) error(400, e.message);
    throw e;
  }
};
