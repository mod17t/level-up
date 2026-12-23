/**
 * Lit un champ texte d'un formulaire. Un fichier envoyé à la place (multipart) ou un champ absent donnent une chaîne
 * vide ; au-delà de `max` caractères, la valeur est tronquée pour ne jamais traiter une entrée démesurée.
 */
export function textField(form: FormData, name: string, max: number): string {
  const value = form.get(name);
  return typeof value === 'string' ? value.slice(0, max) : '';
}
