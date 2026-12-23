// Choix du « SQL du jour » : le même exercice toute la journée (heure de Paris), puis le suivant le lendemain.
// Déterministe, sans état en base : nombre de jours depuis l'époque Unix, modulo le nombre d'exercices.

const PARIS_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Numéro du jour à Paris (jours écoulés depuis le 1ᵉʳ janvier 1970) et sa date ISO. */
export function parisDay(now: Date): { index: number; iso: string } {
  const iso = PARIS_DAY.format(now); // AAAA-MM-JJ
  const [y, m, d] = iso.split('-').map(Number);
  return { index: Math.floor(Date.UTC(y!, m! - 1, d!) / 86_400_000), iso };
}

/** Exercice du jour parmi `items` (dans l'ordre du contenu). */
export function dailyPick<T>(items: readonly T[], now: Date): T | undefined {
  if (items.length === 0) return undefined;
  return items[parisDay(now).index % items.length];
}
