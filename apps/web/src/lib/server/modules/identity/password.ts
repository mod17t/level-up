import { hash, verify } from '@node-rs/argon2';

// Paramètres recommandés par l'OWASP pour Argon2id (19 Mio, 2 itérations).
const OPTIONS = { memoryCost: 19_456, timeCost: 2, parallelism: 1, outputLen: 32 } as const;

export const hashPassword = (password: string) => hash(password, OPTIONS);
export const verifyPassword = (passwordHash: string, password: string) => verify(passwordHash, password).catch(() => false);

/** Au-delà, le mot de passe est refusé sans être haché (borne la charge par requête). */
export const MAX_PASSWORD_LENGTH = 256;

/** Règles minimales : une passphrase longue vaut mieux qu'un mot de passe court et compliqué. */
export function passwordProblem(password: string): string | null {
  if (password.length < 12) return 'Le mot de passe doit faire au moins 12 caractères.';
  if (password.length > MAX_PASSWORD_LENGTH) return 'Le mot de passe est trop long.';
  return null;
}
