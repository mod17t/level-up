// Marqueurs de fuite : des fragments de ce qui ne doit jamais parvenir au navigateur avant la réussite
// (solution, commentaire, tests cachés, jeux de données cachés et leurs résultats attendus).
// Utilisés par le test du catalogue et par scripts/check-client-leaks.ts (bundle client, en CI).
// Uniquement des imports de types : ce fichier est aussi exécuté directement par Node.
import type { Exercise } from '@level-up/content';

export interface LeakMarker {
  exercise: string;
  /** D'où vient le fragment : solution, commentaire, test caché… */
  source: string;
  text: string;
}

const MIN_LENGTH = 20;

/**
 * Découpe un texte en fragments sans guillemets, chevrons, esperluettes, barres obliques inverses ni retours à la
 * ligne : ces caractères sont échappés différemment selon le format (JSON, JS minifié, HTML), pas le reste.
 */
export function fragments(text: string, min = MIN_LENGTH): string[] {
  return text
    .split(/['"`<>&\\\n\r\t]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= min);
}

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, '\n')
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCharCode(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

/** Texte légitimement public d'un exercice : ce qui est envoyé au navigateur avant toute réussite. */
function publicText(e: Exercise): string {
  const parts = [e.slug, e.title, e.context, stripHtml(e.statementHtml), e.starter, ...e.concepts];
  if (e.type === 'php') {
    parts.push(...Object.values(e.php.labels));
    if (e.php.subject) parts.push(e.php.support[e.php.subject] ?? '', ...(e.php.mutants ?? []).map((m) => m.label));
  } else if (e.type === 'python') {
    parts.push(...Object.values(e.python.labels));
    if (e.python.subject) parts.push(e.python.support[e.python.subject] ?? '', ...(e.python.mutants ?? []).map((m) => m.label));
  } else if (e.type === 'java') {
    parts.push(...Object.values(e.java.labels));
    if (e.java.subject) parts.push(e.java.support[e.java.subject] ?? '', ...(e.java.mutants ?? []).map((m) => m.label));
  } else if (e.type === 'c') {
    parts.push(...Object.values(e.c.labels));
    if (e.c.subject) parts.push(e.c.support[e.c.subject] ?? '', ...(e.c.mutants ?? []).map((m) => m.label));
  } else if (e.type === 'sql') parts.push(...e.sql.datasets.map((d) => d.description));
  else if (e.type === 'quiz') for (const q of e.quiz.questions) parts.push(stripHtml(q.promptHtml), q.code?.source ?? '', ...q.choices.map((c) => c.text));
  else if (e.type === 'predict') parts.push(e.predict.code.source);
  else
    parts.push(
      ...e.parsons.lines.map((l) => l.text),
      e.parsons.php?.before ?? '',
      e.parsons.php?.after ?? '',
      e.parsons.python?.before ?? '',
      e.parsons.python?.after ?? '',
    );
  return parts.join('\n');
}

export function leakMarkers(exercises: Exercise[]): LeakMarker[] {
  const publicCorpus = exercises.map(publicText).join('\n');
  const markers = new Map<string, LeakMarker>();
  const add = (exercise: string, source: string, texts: string[]) => {
    for (const text of texts) {
      // Un fragment présent aussi dans le contenu public (énoncé, code de départ…) n'est pas un marqueur.
      if (!publicCorpus.includes(text) && !markers.has(text)) markers.set(text, { exercise, source, text });
    }
  };

  for (const e of exercises) {
    add(e.slug, 'solution', fragments(e.solution));
    add(e.slug, 'commentaire de la solution', fragments(stripHtml(e.commentaryHtml)));
    if (e.whyHtml) add(e.slug, 'explication « Pourquoi ? »', fragments(stripHtml(e.whyHtml)));
    const tested =
      e.type === 'php'
        ? e.php
        : e.type === 'python'
          ? e.python
          : e.type === 'java'
            ? e.java
            : e.type === 'c'
              ? e.c
              : e.type === 'parsons'
                ? (e.parsons.php ?? e.parsons.python)
                : undefined;
    if (tested) {
      const php = tested;
      for (const cls of php.hiddenClasses) add(e.slug, 'nom de classe de test caché', [cls]);
      if ('mutants' in php) for (const m of php.mutants ?? []) add(e.slug, 'mutant', fragments(m.source));
      for (const [path, source] of Object.entries(php.tests)) {
        if (path.includes('/hidden/')) add(e.slug, `test caché ${path}`, fragments(source));
      }
    } else if (e.type === 'sql') {
      for (const ds of e.sql.datasets.filter((d) => d.hidden)) {
        add(e.slug, `jeu de données caché ${ds.name}`, fragments(ds.setupSql));
        const expected = e.sql.expected[ds.name];
        if (expected)
          add(
            e.slug,
            `résultat attendu du jeu caché ${ds.name}`,
            expected.rows.map((r) => JSON.stringify(r)).filter((s) => s.length >= 12),
          );
      }
    }
  }
  return [...markers.values()];
}

/** Rend comparables les textes échappés par les outils de construction (é, \x27, &#39;…). */
export function normalizeForScan(text: string): string {
  return text
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\x([0-9a-fA-F]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\(["'])/g, '$1')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCharCode(Number(d)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)));
}

const compact = (s: string) => s.replace(/\s+/g, '');

/** Longueur du début de marqueur qui sert d'entrée dans l'index. */
const PREFIX = 8;

interface MarkerIndex {
  byPrefix: Map<string, { marker: LeakMarker; text: string }[]>;
  /** Marqueurs plus courts que le préfixe (un nom de classe, par exemple) : cherchés un par un. */
  short: { marker: LeakMarker; text: string }[];
}

const indexes = new WeakMap<LeakMarker[], MarkerIndex>();

function indexOf(markers: LeakMarker[]): MarkerIndex {
  const known = indexes.get(markers);
  if (known) return known;
  const index: MarkerIndex = { byPrefix: new Map(), short: [] };
  for (const marker of markers) {
    const text = compact(marker.text);
    if (text.length < PREFIX) {
      index.short.push({ marker, text });
      continue;
    }
    const key = text.slice(0, PREFIX);
    const same = index.byPrefix.get(key);
    if (same) same.push({ marker, text });
    else index.byPrefix.set(key, [{ marker, text }]);
  }
  indexes.set(markers, index);
  return index;
}

/**
 * Un marqueur est trouvé aux espaces près (tableaux JSON réindentés, code minifié), donc aussi quand il est là tel quel.
 * Un seul passage sur le texte : le temps ne dépend presque pas du nombre de marqueurs, qui grandit à chaque saison.
 */
export function findLeaks(haystack: string, markers: LeakMarker[]): LeakMarker[] {
  const dense = compact(normalizeForScan(haystack));
  const { byPrefix, short } = indexOf(markers);
  const found = new Set<LeakMarker>(short.filter((m) => dense.includes(m.text)).map((m) => m.marker));
  for (let i = 0; i + PREFIX <= dense.length; i++) {
    for (const m of byPrefix.get(dense.slice(i, i + PREFIX)) ?? []) if (!found.has(m.marker) && dense.startsWith(m.text, i)) found.add(m.marker);
  }
  return markers.filter((m) => found.has(m));
}
