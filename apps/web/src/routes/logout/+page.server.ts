import { redirect } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { SESSION_COOKIE } from '#lib/server/modules/identity/cookie.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => redirect(303, '/');

export const actions: Actions = {
  default: async ({ locals, cookies }) => {
    if (locals.session) {
      const { identity } = await getContext();
      await identity.invalidateSession(locals.session.id);
    }
    cookies.delete(SESSION_COOKIE, { path: '/' });
    redirect(303, '/login');
  },
};
