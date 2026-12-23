import { fail, redirect } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { textField } from '#lib/server/form.ts';
import { PENDING_COOKIE, setSessionCookie } from '#lib/server/modules/identity/cookie.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (locals.learner) redirect(303, '/');
  const token = cookies.get(PENDING_COOKIE);
  const { secondFactor } = await getContext();
  if (!token || !(await secondFactor.hasPending(token))) redirect(303, '/login');
};

export const actions: Actions = {
  default: async ({ request, cookies, locals }) => {
    const token = cookies.get(PENDING_COOKIE);
    if (!token) redirect(303, '/login');
    const code = textField(await request.formData(), 'code', 40);
    const { identity, secondFactor } = await getContext();
    const result = await secondFactor.completePending(token, code);
    if (!result.ok) {
      if (result.restart) cookies.delete(PENDING_COOKIE, { path: '/login' });
      return fail(400, { error: result.error, restart: Boolean(result.restart) });
    }
    cookies.delete(PENDING_COOKIE, { path: '/login' });
    if (locals.session) await identity.invalidateSession(locals.session.id);
    const { token: session } = await identity.createSession(result.learner.id, request.headers.get('user-agent'));
    setSessionCookie(cookies, session);
    redirect(303, '/');
  },
};
