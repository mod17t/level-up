// Analyse minimale et sûre du rapport JUnit XML produit par PHPUnit.
// Pas de dépendance : le format produit par PHPUnit est stable et simple.

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#10;/g, '\n')
    .replace(/&amp;/g, '&');

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? decode(m[1]) : undefined;
};

/** @param {string} xml */
export function parseJUnit(xml) {
  const results = [];
  const re = /<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const head = m[1];
    const body = m[3] ?? '';
    const name = attr(head, 'name') ?? '?';
    const className = attr(head, 'class') ?? attr(head, 'classname') ?? '?';
    let status = 'passed';
    let message;
    let type;
    const fail = body.match(/<(failure|error)\b([^>]*)>([\s\S]*?)<\/\1>/);
    if (fail) {
      status = fail[1] === 'failure' ? 'failed' : 'error';
      type = attr(fail[2], 'type');
      message = cleanMessage(decode(fail[3]), className);
    } else if (/<skipped\b/.test(body)) {
      status = 'skipped';
    }
    const result = { name, className, status };
    if (message !== undefined) result.message = message;
    if (type !== undefined) result.type = type;
    results.push(result);
  }
  return results;
}

// PHPUnit écrit « Classe::méthode\nMessage…\n\n/chemin/Fichier.php:12 ». On garde le message utile,
// sans la première ligne (redondante) ni les chemins de fichiers internes.
export function cleanMessage(raw, className) {
  const lines = raw.split('\n');
  if (lines[0]?.startsWith(`${className}::`)) lines.shift();
  return lines
    .filter((l) => !/^\/(app|internal|opt)\/.+:\d+$/.test(l.trim()))
    .join('\n')
    .trim();
}
