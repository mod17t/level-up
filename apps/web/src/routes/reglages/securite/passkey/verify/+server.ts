import { error, json } from '@sveltejs/kit';
import type { RegistrationResponseJSON } from '@simplewebauthn/server';
import { getContext } from '#lib/server/context.ts';
import { CHALLENGE_COOKIE } from '#lib/server/modules/identity/cookie.ts';
import { MAX_PASSKEY_NAME, PasskeyError } from '#lib/server/modules/identity/passkeys.ts';
import { assertSameOrigin, jsonBody, relyingParty } from '#lib/server/webauthn.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  assertSameOrigin(event);
  const token = event.cookies.get(CHALLENGE_COOKIE);
  if (!token) error(400, 'Cette demande a expiré. Recommence.');
  event.cookies.delete(CHALLENGE_COOKIE, { path: '/reglages/securite/passkey' });
  const body = await jsonBody(event);
  const name = typeof body.name === 'string' ? body.name.slice(0, MAX_PASSKEY_NAME) : '';
  const { passkeys } = await getContext();
  try {
    const key = await passkeys.register(event.locals.learner!, token, body.response as RegistrationResponseJSON, name, relyingParty(event));
    return json({ ok: true, name: key.name });
  } catch (e) {
    if (e instanceof PasskeyError) error(400, e.message);
    throw e;
  }
};
