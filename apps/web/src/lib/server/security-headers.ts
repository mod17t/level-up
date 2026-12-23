/**
 * Ajoute à `style-src` le nonce que SvelteKit a mis dans `script-src`.
 *
 * SvelteKit n'ajoute un nonce à `style-src` que s'il insère lui-même des styles en ligne, ce qui n'arrive pas en
 * production (les styles des composants sont dans des fichiers .css). Or CodeMirror injecte ses styles de base dans une
 * balise <style nonce="…"> (nonce lu dans <meta name="csp-nonce">) : sans ce nonce dans `style-src`, le navigateur la
 * bloque et l'éditeur s'affiche sans sa mise en forme.
 */
export function withStyleNonce(csp: string): string {
  const nonce = csp.match(/script-src[^;]*'(nonce-[^']+)'/)?.[1];
  if (!nonce) return csp;
  return csp
    .split(';')
    .map((directive) => {
      const trimmed = directive.trim();
      if (!/^style-src(\s|$)/.test(trimmed) || trimmed.includes(`'${nonce}'`)) return directive;
      return ` ${trimmed} '${nonce}'`;
    })
    .join(';')
    .trim();
}

/** En-têtes de sécurité posés sur toutes les réponses. */
export function applySecurityHeaders(response: Response, opts: { dev: boolean; authenticated: boolean }) {
  const h = response.headers;
  const csp = h.get('content-security-policy');
  if (csp) h.set('content-security-policy', withStyleNonce(csp));
  h.set('X-Content-Type-Options', 'nosniff');
  // Doublon de `frame-ancestors 'none'` pour les navigateurs anciens et les réponses sans CSP (points d'API).
  h.set('X-Frame-Options', 'DENY');
  h.set('Referrer-Policy', 'same-origin');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  if (!opts.dev) h.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  // Une page affichée pour une session ne doit être gardée ni par un proxy, ni par le navigateur après déconnexion.
  if (opts.authenticated && !h.has('cache-control')) h.set('Cache-Control', 'private, no-store');
}
