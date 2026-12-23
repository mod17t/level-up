// Extrait « attendu » et « obtenu » du message d'échec d'une assertion PHPUnit, pour les afficher côte à côte.
// Uniquement pour les tests visibles : leur code est sous les yeux de l'apprenant, l'attendu n'y est pas un secret.

export interface TextComparison {
  expected: string;
  actual: string;
  /** Vrai si PHPUnit n'a donné qu'un extrait (plusieurs blocs de différences). */
  partial?: boolean;
}

/** Retire les marqueurs de référence de PHPUnit (« Array &0 [ » → « Array [ »). */
const clean = (s: string) => s.replace(/ &\d+ /g, ' ').trim();

export function parsePhpUnitFailure(message: string): { comparison?: TextComparison; message: string } {
  const head = (m: string) => m.slice(0, Math.max(0, m.search(/\n?Failed asserting/))).trim();

  // Différence complète : « --- Expected / +++ Actual / @@ @@ » puis les lignes préfixées par « - », « + » ou « ␣ ».
  const diffAt = message.indexOf('\n--- Expected\n+++ Actual\n');
  if (diffAt >= 0) {
    const body = message.slice(diffAt).split('\n').slice(3);
    const expected: string[] = [];
    const actual: string[] = [];
    let hunks = 0;
    for (const line of body) {
      if (line.startsWith('@@')) {
        hunks++;
        continue;
      }
      const sign = line[0];
      const text = line.slice(1);
      if (sign === '-') expected.push(text);
      else if (sign === '+') actual.push(text);
      else if (sign === ' ') {
        expected.push(text);
        actual.push(text);
      }
    }
    if (expected.length > 0 || actual.length > 0) {
      return {
        comparison: { expected: clean(expected.join('\n')), actual: clean(actual.join('\n')), ...(hunks > 1 ? { partial: true } : {}) },
        message: head(message) || 'Le résultat ne correspond pas.',
      };
    }
  }

  // Valeurs simples : « Failed asserting that 3 matches expected 5. », « that 'a' is identical to 'b'. »…
  const simple = message.match(/Failed asserting that ([\s\S]+?) (?:matches expected|is identical to|is equal to) ([\s\S]+?)\.\s*$/);
  if (simple) {
    return {
      comparison: { expected: clean(simple[2] as string), actual: clean(simple[1] as string) },
      message: head(message) || 'Le résultat ne correspond pas.',
    };
  }
  const bool = message.match(/Failed asserting that (true|false|null) is (true|false|null)\.\s*$/);
  if (bool) {
    return { comparison: { expected: bool[2] as string, actual: bool[1] as string }, message: head(message) || 'Le résultat ne correspond pas.' };
  }
  return { message };
}
