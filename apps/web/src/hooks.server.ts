import { redirect } from '@sveltejs/kit';
import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { randomUUID } from 'node:crypto';
import { describeError, logEvent } from '#lib/server/log.ts';
import { dev } from '$app/env';
import { getContext } from '#lib/server/context.ts';
import { applySecurityHeaders } from '#lib/server/security-headers.ts';
import { SESSION_COOKIE, setSessionCookie } from '#lib/server/modules/identity/cookie.ts';

/**
 * Routes accessibles sans session, comparées à l'identifiant de route résolu par SvelteKit (et non à un préfixe
 * d'URL) : une URL qui ne correspond à aucune route, ou une future sous-route, reste privée par défaut.
 */
const PUBLIC_ROUTES = new Set(['/login', '/login/verification', '/login/passkey/options', '/login/passkey/verify', '/setup', '/api/health']);

export const handle: Handle = async ({ event, resolve }) => {
  const { identity } = await getContext();
  event.locals.learner = null;
  event.locals.session = null;

  const token = event.cookies.get(SESSION_COOKIE);
  if (token) {
    const valid = await identity.validateSession(token);
    if (valid) {
      event.locals.learner = valid.learner;
      event.locals.session = valid.session;
      if (valid.renewed) {
        setSessionCookie(event.cookies, token);
      }
    } else {
      event.cookies.delete(SESSION_COOKIE, { path: '/' });
    }
  }

  const isPublic = event.route.id !== null && PUBLIC_ROUTES.has(event.route.id);
  if (!event.locals.learner && !isPublic) {
    redirect(303, (await identity.hasAnyLearner()) ? '/login' : '/setup');
  }

  const response = await resolve(event);
  applySecurityHeaders(response, { dev, authenticated: event.locals.learner !== null });
  return response;
};

/**
 * Erreurs inattendues : journalisées avec une référence courte et le contexte (méthode, route),
 * sans données de l'utilisateur ; l'utilisateur ne voit qu'un message générique et la référence.
 */
export const handleError: HandleServerError = ({ kind, error, event }) => {
  if (kind === 'app') return error;
  if (kind === 'framework' || kind === 'validation') {
    return { status: error.status, message: error.status === 404 ? 'Page introuvable.' : 'Requête invalide.' };
  }
  const id = randomUUID().slice(0, 8);
  logEvent('error', 'request.failed', { id, method: event.request.method, route: event.route.id ?? null, error: describeError(error) });
  return { status: 500, message: 'Une erreur inattendue est survenue.', id };
};
