import { fail, redirect } from '@sveltejs/kit';
import { createHash, timingSafeEqual } from 'node:crypto';
import { SETUP_TOKEN } from '$app/env/private';
import { dev } from '$app/env';
import { getContext } from '#lib/server/context.ts';
import { clientAddress } from '#lib/server/client.ts';
import { textField } from '#lib/server/form.ts';
import { setSessionCookie } from '#lib/server/modules/identity/cookie.ts';
import { MAX_EMAIL_LENGTH } from '#lib/server/modules/identity/service.ts';
import { MAX_PASSWORD_LENGTH } from '#lib/server/modules/identity/password.ts';
import type { Actions, PageServerLoad } from './$types';

// En production, la création du compte exige le jeton SETUP_TOKEN (variable secrète de Vercel) :
// personne d'autre que toi ne peut créer le compte unique avant toi.
const tokenRequired = () => !dev || Boolean(SETUP_TOKEN);

export const load: PageServerLoad = async () => {
  const { identity } = await getContext();
  if (await identity.hasAnyLearner()) redirect(303, '/login');
  return { tokenRequired: tokenRequired() };
};

/** Comparaison à temps constant, y compris vis-à-vis de la longueur : on compare des empreintes de taille fixe. */
const sameSecret = (a: string, b: string) => {
  const digest = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
};

export const actions: Actions = {
  default: async (event) => {
    const { request, cookies } = event;
    const form = await request.formData();
    // Un caractère de plus que la limite : le service reconnaît ainsi une valeur trop longue et la refuse.
    const email = textField(form, 'email', MAX_EMAIL_LENGTH + 1);
    const password = textField(form, 'password', MAX_PASSWORD_LENGTH + 1);
    const { identity } = await getContext();
    // Une fois le compte créé, le formulaire est fermé : le jeton ne peut plus être essayé.
    if (await identity.hasAnyLearner()) {
      return fail(403, { email: '', error: 'Un compte existe déjà : les inscriptions sont fermées.' });
    }
    if (tokenRequired()) {
      if (!SETUP_TOKEN) return fail(503, { email, error: 'SETUP_TOKEN n’est pas configuré sur le serveur.' });
      if (!(await identity.allowSetupAttempt(clientAddress(event)))) {
        return fail(429, { email, error: 'Trop de tentatives. Réessaie dans un quart d’heure.' });
      }
      if (!sameSecret(textField(form, 'token', 1024), SETUP_TOKEN)) {
        return fail(403, { email, error: 'Jeton de création invalide.' });
      }
    }
    const created = await identity.createFirstLearner(email, password);
    if (!created.ok) return fail(400, { email: email.slice(0, MAX_EMAIL_LENGTH), error: created.error });
    const { token } = await identity.createSession(created.learner.id, request.headers.get('user-agent'));
    setSessionCookie(cookies, token);
    redirect(303, '/');
  },
};
