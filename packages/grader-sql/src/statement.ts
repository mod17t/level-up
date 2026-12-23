/**
 * Vérifie que la requête de l'apprenant est une seule instruction de lecture.
 * Renvoie la requête nettoyée (sans point-virgule final) ou un message d'erreur.
 *
 * La requête passe ensuite par le client `mysql`, qui a son propre découpeur : toute différence
 * d'interprétation entre ce découpeur-ci et le sien (commentaires, commandes du client) permettrait
 * de faire exécuter plusieurs instructions. On refuse donc tout ce qui est ambigu.
 */
export function checkSingleSelect(query: string): { ok: true; sql: string } | { ok: false; error: string } {
  const normalized = query.replace(/\r\n?/g, '\n');
  const scan = scanSql(normalized);
  if (scan.error) return { ok: false, error: scan.error };
  const statements = scan.statements;
  if (statements.length === 0) return { ok: false, error: 'Ta requête est vide.' };
  if (statements.length > 1) {
    return { ok: false, error: `Une seule requête est attendue, tu en as écrit ${statements.length}.` };
  }
  const sql = statements[0] as string;
  const head = stripComments(sql).trim();
  if (!/^(SELECT|WITH)\b/i.test(head) && !head.startsWith('(')) {
    return { ok: false, error: 'Cet exercice attend une requête de lecture (SELECT).' };
  }
  return { ok: true, sql };
}

/** Découpe sur les points-virgules hors chaînes, identifiants entre accents graves et commentaires. */
export function splitStatements(input: string): string[] {
  return scanSql(input).statements;
}

// Commentaire « -- » : MySQL exige un espace ou un caractère de contrôle après les deux tirets
// (« --1 » vaut « moins moins 1 »). Le client mysql applique la même règle pour repérer le « ; ».
const isDashComment = (input: string, i: number) =>
  input[i] === '-' && input[i + 1] === '-' && (i + 2 >= input.length || /[\s\x00-\x1f]/.test(input[i + 2] as string));

function scanSql(input: string): { statements: string[]; error?: string } {
  const out: string[] = [];
  let current = '';
  let i = 0;
  const push = () => {
    if (stripComments(current).trim()) out.push(current.trim());
    current = '';
  };
  while (i < input.length) {
    const c = input[i] as string;
    const next = input[i + 1];
    if (isDashComment(input, i) || c === '#') {
      const end = input.indexOf('\n', i);
      const stop = end === -1 ? input.length : end;
      current += input.slice(i, stop);
      i = stop;
      continue;
    }
    if (c === '/' && next === '*') {
      const marker = input[i + 2];
      // « /*! … */ » est exécuté par MySQL et « /*+ … */ » porte des indices d'optimisation
      // (dont MAX_EXECUTION_TIME, qui écraserait la limite de temps).
      if (marker === '!') return { statements: out, error: 'Les commentaires exécutables /*! … */ ne sont pas acceptés.' };
      if (marker === '+') return { statements: out, error: "Les indices d'optimisation /*+ … */ ne sont pas acceptés." };
      const end = input.indexOf('*/', i + 2);
      if (end === -1) return { statements: out, error: 'Un commentaire /* … */ n’est pas fermé.' };
      current += input.slice(i, end + 2);
      i = end + 2;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < input.length) {
        if (input[j] === '\\' && c !== '`') j += 2;
        else if (input[j] === c && input[j + 1] === c) j += 2;
        else if (input[j] === c) break;
        else j++;
      }
      if (j >= input.length) {
        return { statements: out, error: c === '`' ? 'Un identifiant entre accents graves n’est pas fermé.' : 'Une chaîne de caractères n’est pas fermée.' };
      }
      current += input.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (c === '\\') {
      // Hors d'une chaîne, « \ » introduit une commande du client mysql : \g, \G (exécuter),
      // \! (shell), \. (lire un fichier), \c (effacer)… Aucune requête SELECT n'en a besoin.
      return { statements: out, error: 'Le caractère « \\ » n’est accepté que dans une chaîne de caractères.' };
    }
    if (c === '\0') return { statements: out, error: 'Ta requête contient un caractère nul.' };
    if (c === ';') {
      push();
      i++;
      continue;
    }
    current += c;
    i++;
  }
  push();
  return { statements: out };
}

function stripComments(s: string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    if (isDashComment(s, i) || s[i] === '#') {
      const end = s.indexOf('\n', i);
      i = end === -1 ? s.length : end;
      out += ' ';
      continue;
    }
    if (s[i] === '/' && s[i + 1] === '*') {
      const end = s.indexOf('*/', i + 2);
      i = end === -1 ? s.length : end + 2;
      out += ' ';
      continue;
    }
    out += s[i];
    i++;
  }
  return out;
}
