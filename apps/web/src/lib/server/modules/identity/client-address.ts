import { isIPv4, isIPv6 } from 'node:net';

/**
 * Adresse brute du client, à partir de la requête.
 *
 * Sur Vercel (`onVercel`), on lit `x-vercel-forwarded-for`, que le réseau de Vercel pose lui-même et qu'un client ne
 * peut pas imposer. Ailleurs, on garde `getClientAddress()` (adresse de la connexion, ou `x-forwarded-for` selon
 * l'adaptateur) : l'en-tête de Vercel y serait envoyé tel quel par le client.
 */
export function clientAddressFrom(headers: Headers, fallback: () => string | null, onVercel: boolean): string | null {
  if (onVercel) {
    const vercel = headers.get('x-vercel-forwarded-for');
    if (vercel) return vercel;
  }
  try {
    return fallback();
  } catch {
    return null;
  }
}

/**
 * Adresse normalisée utilisée pour limiter les tentatives.
 *
 * Si une liste arrive (`a, b, c`), on garde la valeur la plus à droite, ajoutée par le proxy le plus proche : les
 * valeurs de gauche peuvent venir du client lui-même. Pour IPv6, on garde le préfixe /64 : un abonné reçoit en
 * général un /64 entier, il pourrait sinon changer d'adresse à chaque essai.
 */
export function normalizeClientAddress(raw: string | null | undefined): string {
  const first = (raw ?? '').split(',').at(-1)?.trim().toLowerCase() ?? '';
  if (!first) return 'inconnue';
  const mapped = first.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped?.[1] && isIPv4(mapped[1])) return mapped[1];
  if (isIPv4(first)) return first;
  if (isIPv6(first)) return `${expandIPv6(first).slice(0, 4).join(':')}::/64`;
  // Valeur inattendue : on la borne pour qu'elle ne puisse pas grossir la base.
  return first.slice(0, 64);
}

function expandIPv6(address: string): string[] {
  const [head = '', tail] = address.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const missing = tail === undefined ? 0 : 8 - left.length - right.length;
  return [...left, ...Array.from({ length: missing }, () => '0'), ...right].map((h) => h.replace(/^0+(?=.)/, ''));
}
