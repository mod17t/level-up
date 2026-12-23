import { error, json } from '@sveltejs/kit';
import type { AuthenticationResponseJSON } from '@simplewebauthn/server';
import { getContext } from '#lib/server/context.ts';
import { CHALLENGE_COOKIE, setSessionCookie } from '#lib/server/modules/identity/cookie.ts';
import { PasskeyError } from '#lib/server/modules/identity/passkeys.ts';
import { assertSameOrigin, jsonBody, relyingParty } from '#lib/server/webauthn.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  assertSameOrigin(event);
  const token = event.cookies.get(CHALLENGE_COOKIE);
  if (!token) error(400, 'Cette demande a expiré. Recommence.');
  event.cookies.delete(CHALLENGE_COOKIE, { path: '/login/passkey' });
  const body = await jsonBody(event);
  const { identity, passkeys } = await getContext();
  let learner;
  try {
    learner = await passkeys.authenticate(token, body.response as AuthenticationResponseJSON, relyingParty(event));
  } catch (e) {
    if (e instanceof PasskeyError) error(400, e.message);
    throw e;
  }
  if (event.locals.session) await identity.invalidateSession(event.locals.session.id);
  const { token: session } = await identity.createSession(learner.id, event.request.headers.get('user-agent'));
  setSessionCookie(event.cookies, session);
  return json({ ok: true });
};
