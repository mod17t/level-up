// Tests de sécurité du hook serveur.
import { describe, expect, it, vi } from 'vitest';
import type { RequestEvent } from '@sveltejs/kit';

const learner = { id: '00000000-0000-0000-0000-000000000001', email: 'moi@example.com' };
const session = { id: 'empreinte', learnerId: learner.id, expiresAt: new Date(Date.now() + 86_400_000) };

vi.mock('#lib/server/context.ts', () => ({
  getContext: async () => ({
    identity: {
      validateSession: async (token: string) => (token === 'bon-jeton' ? { learner, session, renewed: false } : null),
      hasAnyLearner: async () => true,
    },
  }),
}));

const { handle, handleError } = await import('./hooks.server.ts');

const CSP = "default-src 'self'; script-src 'self' 'nonce-QUJDRA=='; style-src 'self'; frame-ancestors 'none'";

function event(pathname: string, routeId: string | null, cookie?: string) {
  const jar = new Map(cookie ? [['lu_session', cookie]] : []);
  return {
    url: new URL(`https://level-up.example${pathname}`),
    route: { id: routeId },
    request: new Request(`https://level-up.example${pathname}`),
    locals: {},
    cookies: { get: (n: string) => jar.get(n), set: () => {}, delete: () => {} },
  } as unknown as RequestEvent;
}

async function run(e: RequestEvent, headers: Record<string, string> = { 'content-security-policy': CSP }) {
  try {
    return await handle({ event: e, resolve: async () => new Response('ok', { headers }) });
  } catch (thrown) {
    const r = thrown as { status?: number; location?: string };
    if (r.status && r.location) return new Response(null, { status: r.status, headers: { location: r.location } });
    throw thrown;
  }
}

describe('garde des routes', () => {
  it('une page privée redirige vers la connexion sans session', async () => {
    const r = await run(event('/reglages', '/reglages'));
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('/login');
  });

  it('les pages publiques sont servies sans session', async () => {
    for (const [path, id] of [
      ['/login', '/login'],
      ['/setup', '/setup'],
      ['/api/health', '/api/health'],
    ] as const) {
      expect((await run(event(path, id))).status).toBe(200);
    }
  });

  it('un chemin qui commence comme une page publique n’est pas public pour autant (SW-10)', async () => {
    for (const path of ['/login/x', '/setup/%2F..%2Freglages', '/api/health/../../reglages-secrets']) {
      const r = await run(event(path, null));
      expect(r.status).toBe(303);
    }
  });

  it('une session valide donne accès aux pages privées', async () => {
    expect((await run(event('/reglages', '/reglages', 'bon-jeton'))).status).toBe(200);
  });
});

describe('en-têtes de sécurité', () => {
  it('ajoute le nonce de la page à style-src, pour les styles injectés par CodeMirror (SW-08)', async () => {
    const r = await run(event('/login', '/login'));
    const csp = r.headers.get('content-security-policy') ?? '';
    expect(csp).toContain("style-src 'self' 'nonce-QUJDRA=='");
    expect(csp).toContain("script-src 'self' 'nonce-QUJDRA=='");
  });

  it('pose les en-têtes anti-cadre, anti-sniffing et d’isolement', async () => {
    const r = await run(event('/login', '/login'));
    expect(r.headers.get('x-frame-options')).toBe('DENY');
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    expect(r.headers.get('cross-origin-opener-policy')).toBe('same-origin');
    expect(r.headers.get('cross-origin-resource-policy')).toBe('same-origin');
    expect(r.headers.get('referrer-policy')).toBe('same-origin');
  });

  it('les pages d’une session ne sont pas mises en cache (SW-12)', async () => {
    const r = await run(event('/reglages', '/reglages', 'bon-jeton'));
    expect(r.headers.get('cache-control')).toBe('private, no-store');
    const health = await run(event('/api/health', '/api/health'), { 'cache-control': 'no-store' });
    expect(health.headers.get('cache-control')).toBe('no-store');
  });
});

describe('erreurs inattendues', () => {
  it('ne divulguent ni message interne ni pile d’appels (SW-11)', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const e = event('/reglages', '/reglages');
    const out = (await handleError({
      kind: 'unknown',
      error: new Error('connexion à postgres://utilisateur:secret@hote/base refusée'),
      event: e,
    } as Parameters<typeof handleError>[0])) as { message: string; id: string };
    expect(out.message).toBe('Une erreur inattendue est survenue.');
    expect(JSON.stringify(out)).not.toContain('secret');
    expect(out.id).toMatch(/^[0-9a-f]{8}$/);
    // L'erreur complète part dans les journaux du serveur, avec le même identifiant.
    expect(String(log.mock.calls[0]?.[0])).toContain(out.id);
    // …mais sans les identifiants de connexion contenus dans le message.
    expect(String(log.mock.calls[0]?.[0])).not.toContain('secret');
    log.mockRestore();
  });
});
