// Paliers d'un challenge, présentés comme les phases d'une étape : du plus guidé au plus libre.
export const PHASE: Record<string, { label: string; hint: string }> = {
  'worked-example': { label: 'Exemple commenté', hint: 'tu lis une solution et tu l’expliques' },
  completion: { label: 'Pratique guidée', hint: 'une partie du code est déjà là' },
  free: { label: 'Pratique libre', hint: 'tu écris tout, avec le cours en tête' },
  ticket: { label: 'Ticket', hint: 'un vrai besoin, sans guide' },
};
