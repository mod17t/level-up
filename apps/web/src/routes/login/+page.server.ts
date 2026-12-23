import { fail, redirect } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { clientAddress } from '#lib/server/client.ts';
import { textField } from '#lib/server/form.ts';
import { PENDING_COOKIE, setSessionCookie, setShortCookie } from '#lib/server/modules/identity/cookie.ts';
import { MAX_EMAIL_LENGTH } from '#lib/server/modules/identity/service.ts';
import { MAX_PASSWORD_LENGTH } from '#lib/server/modules/identity/password.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (locals.learner) redirect(303, '/');
  const { identity } = await getContext();
  if (!(await identity.hasAnyLearner())) redirect(303, '/setup');
};

export const actions: Actions = {
  default: async (event) => {
    const { request, cookies, locals } = event;
    const form = await request.formData();
    // Un caractère de plus que la limite : le service reconnaît ainsi une valeur trop longue et la refuse.
    const email = textField(form, 'email', MAX_EMAIL_LENGTH + 1);
    const password = textField(form, 'password', MAX_PASSWORD_LENGTH + 1);
    const { identity, secondFactor } = await getContext();
    const result = await identity.authenticate(email, password, clientAddress(event));
    if (!result.ok) return fail(400, { email: email.slice(0, MAX_EMAIL_LENGTH), error: result.error });
    // Double authentification active : le mot de passe ne suffit pas, on demande le code.
    if (await secondFactor.isEnabled(result.learner.id)) {
      setShortCookie(cookies, PENDING_COOKIE, await secondFactor.startPending(result.learner.id), '/login');
      redirect(303, '/login/verification');
    }
    // Une session déjà ouverte dans ce navigateur est remplacée, pas laissée orpheline.
    if (locals.session) await identity.invalidateSession(locals.session.id);
    const { token } = await identity.createSession(result.learner.id, request.headers.get('user-agent'));
    setSessionCookie(cookies, token);
    redirect(303, '/');
  },
};
