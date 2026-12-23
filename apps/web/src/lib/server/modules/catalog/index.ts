import type { AtelierProject, CodeBlock, ContentBundle, Domain, Exam, Exercise, Notion, Roadmap, Season, Step } from '@level-up/content';
import { humanizeTestName } from '@level-up/content';
import bundleJson from '../../generated/content.json';

const bundle = bundleJson as unknown as ContentBundle;
const bySlug = new Map(bundle.exercises.map((e) => [e.slug, e]));

/** Version publique d'un exercice : ni solution, ni tests cachés, ni résultats attendus, ni bonnes réponses. */
export interface PublicExercise {
  slug: string;
  title: string;
  type: Exercise['type'];
  context: string;
  scaffold: Exercise['scaffold'];
  aiPolicy: Exercise['aiPolicy'];
  concepts: string[];
  statementHtml: string;
  /** « À savoir pour ce challenge » (parcours principal). */
  briefHtml?: string;
  starter: string;
  /** Langage de l'éditeur (exercices de code seulement). */
  language?: 'php' | 'python' | 'java' | 'c' | 'asm' | 'sql';
  /** Nom du fichier de l'apprenant quand il compte (Java : la classe publique porte le nom du fichier). */
  fileName?: string;
  engineLabel: string;
  /** Jeux de données ou tests visibles, décrits sans leur contenu caché. */
  visibleChecks: string[];
  hiddenCheckCount: number;
  estimatedMinutes?: number;
  difficulty?: Exercise['difficulty'];
  /** Nombre d'aides d'orientation : leur texte n'est envoyé qu'à la demande (et l'usage est enregistré). */
  hintCount: number;
  quiz?: { questions: { id: string; promptHtml: string; code?: CodeBlock; multiple: boolean; choices: { id: string; text: string }[] }[] };
  predict?: { code: CodeBlock };
  /** Mode « tu écris les tests » : le code à tester (public : il fait partie de l'énoncé). */
  subject?: { path: string; source: string };
  parsons?: { language: string; lines: { id: string; text: string }[] };
}

/**
 * Ordre de présentation des choix et des lignes : trié par identifiant opaque (empreinte du texte). Stable d'un
 * chargement à l'autre, et sans lien avec l'ordre de l'auteur, qui place souvent la bonne réponse en premier et
 * les lignes d'un Parsons dans le bon ordre.
 */
const shuffled = <T extends { id: string; text: string }>(items: T[]) =>
  [...items].sort((a, b) => a.id.localeCompare(b.id)).map(({ id, text }) => ({ id, text }));

/**
 * « Classe::méthode » de chaque test d'un exercice Java (méthodes annotées @Test, @ParameterizedTest…, dans la
 * classe déclarée avant elles), dans l'ordre des fichiers.
 */
function javaTestIds(tests: Record<string, string>): string[] {
  const ids: string[] = [];
  for (const path of Object.keys(tests).sort()) {
    const source = tests[path] ?? '';
    const classes = [...source.matchAll(/^(?:(?:public|final|abstract)\s+)*class\s+(\w+)/gm)].map((m) => ({ name: m[1] as string, index: m.index }));
    for (const m of source.matchAll(
      /@(?:Test|ParameterizedTest|RepeatedTest|TestFactory)\b(?:\([^)]*\))?(?:\s*@\w+(?:\((?:"(?:\\.|[^"\\])*"|[^)])*\))?)*\s*(?:(?:public|protected|private)\s+)?(?:void|\w+(?:<[^>]*>)?)\s+(\w+)\s*\(/g,
    )) {
      const owner = classes.filter((c) => c.index < m.index).at(-1);
      if (owner) ids.push(`${owner.name}::${m[1]}`);
    }
  }
  return ids;
}

/**
 * « Classe::méthode » de chaque test d'un exercice Python, dans l'ordre des fichiers. Les tests sans docstring
 * n'ont pas de libellé : on les retrouve dans la source pour les compter et les nommer.
 */
function pythonTestIds(tests: Record<string, string>): string[] {
  const ids: string[] = [];
  for (const path of Object.keys(tests).sort()) {
    let current: string | undefined;
    for (const line of (tests[path] ?? '').split('\n')) {
      const cls = line.match(/^class (\w+)\s*[(:]/);
      if (cls) current = cls[1];
      else if (/^\S/.test(line)) current = undefined;
      const def = line.match(/^\s+def (test\w*)\s*\(/);
      if (def && current) ids.push(`${current}::${def[1]}`);
    }
  }
  return ids;
}

export function listExercises(): Exercise[] {
  return bundle.exercises;
}

export function getExercise(slug: string): Exercise | undefined {
  return bySlug.get(slug);
}

export function toPublic(e: Exercise): PublicExercise {
  const base = {
    slug: e.slug,
    title: e.title,
    type: e.type,
    context: e.context,
    scaffold: e.scaffold,
    aiPolicy: e.aiPolicy,
    concepts: e.concepts,
    statementHtml: e.statementHtml,
    ...(e.briefHtml ? { briefHtml: e.briefHtml } : {}),
    starter: e.starter,
    hintCount: e.hints.length,
    ...(e.estimatedMinutes ? { estimatedMinutes: e.estimatedMinutes } : {}),
    ...(e.difficulty ? { difficulty: e.difficulty } : {}),
  };
  switch (e.type) {
    case 'sql':
      return {
        ...base,
        language: 'sql',
        engineLabel: `MySQL ${e.sql.engine}`,
        visibleChecks: e.sql.datasets.filter((d) => !d.hidden).map((d) => d.description),
        hiddenCheckCount: e.sql.datasets.filter((d) => d.hidden).length,
      };
    case 'php': {
      if (e.php.mode === 'write-tests' && e.php.subject) {
        return {
          ...base,
          language: 'php',
          engineLabel: 'PHP 8.3 · PHPUnit 10 · tu écris les tests',
          visibleChecks: ['Tes tests passent sur le code correct', ...(e.php.mutants ?? []).map((m) => `Ils détectent : ${m.label}`)],
          hiddenCheckCount: 0,
          subject: { path: e.php.subject, source: e.php.support[e.php.subject] ?? '' },
        };
      }
      const isHidden = (id: string) => e.php.hiddenClasses.includes(id.split('::')[0] ?? '');
      return {
        ...base,
        language: 'php',
        engineLabel: 'PHP 8.3 · PHPUnit 10',
        visibleChecks: Object.entries(e.php.labels)
          .filter(([id]) => !isHidden(id))
          .map(([, label]) => label),
        hiddenCheckCount: Object.keys(e.php.labels).filter(isHidden).length,
      };
    }
    case 'python': {
      if (e.python.mode === 'write-tests' && e.python.subject) {
        return {
          ...base,
          language: 'python',
          engineLabel: 'Python 3.12 · unittest · tu écris les tests',
          visibleChecks: ['Tes tests passent sur le code correct', ...(e.python.mutants ?? []).map((m) => `Ils détectent : ${m.label}`)],
          hiddenCheckCount: 0,
          subject: { path: e.python.subject, source: e.python.support[e.python.subject] ?? '' },
        };
      }
      const isHidden = (id: string) => e.python.hiddenClasses.includes(id.split('::')[0] ?? '');
      const testIds = pythonTestIds(e.python.tests);
      return {
        ...base,
        language: 'python',
        engineLabel: 'Python 3.12 · unittest',
        visibleChecks: testIds.filter((id) => !isHidden(id)).map((id) => e.python.labels[id] ?? humanizeTestName(id.split('::')[1] ?? id)),
        hiddenCheckCount: testIds.filter(isHidden).length,
      };
    }
    case 'java': {
      if (e.java.mode === 'write-tests' && e.java.subject) {
        return {
          ...base,
          language: 'java',
          fileName: e.java.entry.split('/').pop() ?? e.java.entry,
          engineLabel: 'Java 21 · JUnit 5 · tu écris les tests',
          visibleChecks: ['Tes tests passent sur le code correct', ...(e.java.mutants ?? []).map((m) => `Ils détectent : ${m.label}`)],
          hiddenCheckCount: 0,
          subject: { path: e.java.subject, source: e.java.support[e.java.subject] ?? '' },
        };
      }
      const isHidden = (id: string) => e.java.hiddenClasses.includes(id.split('::')[0] ?? '');
      const testIds = javaTestIds(e.java.tests);
      return {
        ...base,
        language: 'java',
        fileName: e.java.entry.split('/').pop() ?? e.java.entry,
        engineLabel: 'Java 21 · JUnit 5',
        visibleChecks: testIds.filter((id) => !isHidden(id)).map((id) => e.java.labels[id] ?? humanizeTestName(id.split('::')[1] ?? id)),
        hiddenCheckCount: testIds.filter(isHidden).length,
      };
    }
    case 'c': {
      const asm = (path: string) => path.endsWith('.s');
      const shared = { ...base, language: asm(e.c.entry) ? ('asm' as const) : ('c' as const), fileName: e.c.entry.split('/').pop() ?? e.c.entry };
      if (e.c.mode === 'write-tests' && e.c.subject) {
        return {
          ...shared,
          engineLabel: 'C (gcc) · tu écris les tests',
          visibleChecks: ['Tes tests passent sur le code correct', ...(e.c.mutants ?? []).map((m) => `Ils détectent : ${m.label}`)],
          hiddenCheckCount: 0,
          subject: { path: e.c.subject, source: e.c.support[e.c.subject] ?? '' },
        };
      }
      const isHidden = ([id]: [string, string]) => e.c.hiddenClasses.includes(id.split('::')[0] ?? '');
      const labels = Object.entries(e.c.labels);
      return {
        ...shared,
        engineLabel: `${asm(e.c.entry) ? 'Assembleur x86-64 (syntaxe Intel)' : 'C (gcc)'}${e.c.sanitize ? ' · contrôle de la mémoire' : ''}`,
        visibleChecks: labels.filter((l) => !isHidden(l)).map(([, label]) => label),
        hiddenCheckCount: labels.filter(isHidden).length,
      };
    }
    case 'quiz':
      return {
        ...base,
        engineLabel: 'Quiz',
        visibleChecks: e.quiz.questions.map((_, i) => `Question ${i + 1}`),
        hiddenCheckCount: 0,
        quiz: {
          questions: e.quiz.questions.map((q) => ({
            id: q.id,
            promptHtml: q.promptHtml,
            ...(q.code ? { code: q.code } : {}),
            multiple: q.multiple,
            choices: shuffled(q.choices),
          })),
        },
      };
    case 'predict':
      return { ...base, engineLabel: 'Prédire la sortie', visibleChecks: ['La sortie prédite'], hiddenCheckCount: 0, predict: { code: e.predict.code } };
    case 'parsons':
      return {
        ...base,
        engineLabel: e.parsons.php ? 'Remettre en ordre · PHP 8.3' : e.parsons.python ? 'Remettre en ordre · Python 3.12' : 'Remettre en ordre',
        visibleChecks: e.parsons.php || e.parsons.python ? [] : ['Les bonnes lignes, sans intrus', 'Les lignes dans le bon ordre'],
        hiddenCheckCount: 0,
        parsons: { language: e.parsons.language, lines: shuffled(e.parsons.lines) },
      };
  }
}

// ── Structure : saisons, étapes, notions, domaines ──────────────────────────────────────────────────

const notionById = new Map(bundle.notions.map((n) => [n.id, n]));
const seasonBySlug = new Map(bundle.seasons.map((s) => [s.slug, s]));

export function listSeasons(): Season[] {
  return bundle.seasons;
}

/** Paliers et saisons du parcours principal, écrites ou à venir. */
export function getRoadmap(): Roadmap {
  return bundle.roadmap;
}

/** Nom d'un niveau (1 à 5) : Débutant, Intermédiaire, Avancé, Élite, Crack. */
export function levelName(level: number): string {
  return bundle.roadmap.tiers.find((t) => t.level === level)?.name ?? '';
}

export function getSeason(slug: string): Season | undefined {
  return seasonBySlug.get(slug);
}

export function listDomains(): Domain[] {
  return bundle.domains;
}

export function listNotions(): Notion[] {
  return bundle.notions;
}

export function getNotion(id: string): Notion | undefined {
  return notionById.get(id);
}

/** Exercices du parcours principal, dans l'ordre (saison, étape, position). */
export function mainTrack(): { season: Season; step: Step; exercise: Exercise }[] {
  return bundle.seasons.flatMap((season) =>
    season.steps.flatMap((step) => step.exercises.map((slug) => ({ season, step, exercise: bySlug.get(slug) as Exercise }))),
  );
}

export function getStep(seasonSlug: string, stepSlug: string): { season: Season; step: Step } | undefined {
  const season = bundle.seasons.find((s) => s.slug === seasonSlug);
  const step = season?.steps.find((st) => st.slug === stepSlug);
  return season && step ? { season, step } : undefined;
}

/** Toutes les étapes du parcours principal, dans l'ordre. */
export function allSteps(): { season: Season; step: Step }[] {
  return bundle.seasons.flatMap((season) => season.steps.map((step) => ({ season, step })));
}

/** Clé d'un cours d'étape (« saison/étape »). */
export const lessonKey = (season: Season, step: Step) => `${season.slug}/${step.slug}`;

/** Où se situe un exercice, et quel est le suivant dans le parcours. */
export function locate(slug: string): { season?: Season; step?: Step; next?: Exercise } {
  const e = bySlug.get(slug);
  if (!e) return {};
  if (e.location.kind !== 'main') {
    const same = bundle.exercises.filter((x) => x.location.kind === e.location.kind);
    return { next: same[same.indexOf(e) + 1] };
  }
  const track = mainTrack();
  const i = track.findIndex((t) => t.exercise.slug === slug);
  return { season: track[i]?.season, step: track[i]?.step, next: track[i + 1]?.exercise };
}

export function exercisesOfKind(kind: 'gym' | 'sql-du-jour'): Exercise[] {
  return bundle.exercises.filter((e) => e.location.kind === kind);
}

/** Exercices qui font travailler une notion. */
export function exercisesForNotion(id: string): Exercise[] {
  return bundle.exercises.filter((e) => e.concepts.includes(id));
}

/** Cours (clés « saison/étape ») qui présentent une notion. */
function lessonsIntroducing(concept: string): string[] {
  return bundle.seasons.flatMap((s) => s.steps.filter((st) => st.introduces.includes(concept)).map((st) => lessonKey(s, st)));
}

/**
 * Un exercice est à la portée de l'apprenant s'il l'a déjà ouvert, si c'est un challenge d'une étape dont il a lu le
 * cours, ou (Gym, SQL du jour) si son langage a été appris et si chacune de ses notions a été présentée par un cours
 * qu'il a lu. La révision ne propose jamais un exercice d'une étape pas encore atteinte, ni dans un langage pas encore vu.
 */
export function withinReach(e: Exercise, lessonsRead: Set<string>, started: Set<string>): boolean {
  if (started.has(e.slug)) return true;
  if (e.location.kind === 'main') return lessonsRead.has(`${e.location.season}/${e.location.step}`);
  const language = firstSeasonWith(e.type);
  const languageKnown = !language || language.steps.some((st) => lessonsRead.has(lessonKey(language, st)));
  return languageKnown && e.concepts.every((c) => lessonsIntroducing(c).some((k) => lessonsRead.has(k)));
}

/** Projets de l'Atelier IA, dans l'ordre. */
/** Première saison qui fait travailler ce type d'exercice (le langage d'un problème du Gym, par exemple). */
function firstSeasonWith(type: Exercise['type']): Season | undefined {
  return bundle.seasons.find((s) => s.steps.some((st) => st.exercises.some((slug) => getExercise(slug)?.type === type)));
}

/**
 * Hors parcours (Gym) : la saison à partir de laquelle un exercice devient abordable, ses notions présentées et son
 * langage appris ; null s'il l'est déjà pour cet apprenant (ou s'il l'a déjà ouvert).
 */
export function readyFrom(e: Exercise, lessonsRead: Set<string>, started: Set<string>): number | null {
  if (withinReach(e, lessonsRead, started)) return null;
  const language = firstSeasonWith(e.type);
  const introduced = e.concepts.map((c) => Math.min(...bundle.seasons.filter((s) => s.steps.some((st) => st.introduces.includes(c))).map((s) => s.number)));
  return Math.max(language?.number ?? 1, ...introduced.filter(Number.isFinite));
}

export function listAtelier(): AtelierProject[] {
  return bundle.atelier;
}

export function getAtelier(slug: string): AtelierProject | undefined {
  return bundle.atelier.find((p) => p.slug === slug);
}

// ── Épreuves de passage ─────────────────────────────────────────────────────────────────────────────
// Les sujets d'épreuve ne sont pas dans `listExercises()` ni `getExercise()` : aucune page d'exercice, aucune
// révision, aucune liste ne peut les montrer en dehors d'une tentative (R10).

export function listExams(): Exam[] {
  return bundle.exams;
}

export function getExam(level: number): Exam | undefined {
  return bundle.exams.find((e) => e.level === level);
}
