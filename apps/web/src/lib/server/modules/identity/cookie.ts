import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/env';
import { SESSION_DURATION } from './service';

export const SESSION_COOKIE = 'lu_session';
/** Connexion en attente du second facteur (5 minutes, seulement sous /login). */
export const PENDING_COOKIE = 'lu_2fa';
/** Défi WebAuthn en cours (5 minutes, seulement sous le chemin de la cérémonie). */
export const CHALLENGE_COOKIE = 'lu_wa';

export function setSessionCookie(cookies: Cookies, token: string) {
  cookies.set(SESSION_COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: !dev, maxAge: SESSION_DURATION / 1000 });
}

export function setShortCookie(cookies: Cookies, name: string, token: string, path: string) {
  cookies.set(name, token, { path, httpOnly: true, sameSite: 'strict', secure: !dev, maxAge: 5 * 60 });
}
