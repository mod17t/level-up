// Format du contenu compilé, embarqué dans le serveur de l'application.
// Les tests cachés, les solutions et les bonnes réponses n'en sortent jamais : seul le serveur y a accès.
import type { Dataset, ResultSet } from '@level-up/grader-sql';

/** Où se trouve un exercice : une étape du parcours principal, le Gym ou le SQL du jour. */
export type ExerciseLocation =
  | { kind: 'main'; season: string; step: string; position: number }
  | { kind: 'gym'; position: number }
  | { kind: 'sql-du-jour'; position: number }
  /** Sujet d'épreuve de passage : jamais proposé comme exercice (R10). */
  | { kind: 'epreuve'; level: number; section: string; position: number };

export interface ExerciseCommon {
  slug: string;
  title: string;
  context: string;
  scaffold: 'worked-example' | 'completion' | 'free' | 'ticket';
  aiPolicy: 'no-ai' | 'claude-moment' | 'ai-track';
  concepts: string[];
  timeoutMs: number;
  hints: string[];
  why?: string;
  /** Explication de référence de la question « Pourquoi ? » (après réussite seulement). */
  whyHtml?: string;
  estimatedMinutes?: number;
  difficulty?: 'facile' | 'moyen' | 'difficile';
  pattern?: string;
  statementHtml: string;
  /** « À savoir pour ce challenge » (brief.md) : les connaissances utiles, jamais la solution. Parcours seulement. */
  briefHtml?: string;
  starter: string;
  solution: string;
  commentaryHtml: string;
  location: ExerciseLocation;
  /** Empreinte du contenu : enregistrée avec chaque tentative. */
  contentVersion: string;
}

export interface PhpExercise extends ExerciseCommon {
  type: 'php';
  php: {
    entry: string;
    bootstrap?: string;
    /** Fichiers de support (hors tests et hors fichier de l'apprenant). */
    support: Record<string, string>;
    tests: Record<string, string>;
    /** Classes de test cachées (dossier tests/hidden). */
    hiddenClasses: string[];
    /** Libellés des tests (attribut #[TestDox]), par « Classe::méthode ». */
    labels: Record<string, string>;
    mode: 'implement' | 'write-tests';
    /** Mode « write-tests » : le code à tester (chemin dans support) et ses mutants. */
    subject?: string;
    mutants?: { label: string; source: string }[];
  };
}

export interface PythonTestFiles {
  /** Fichiers de support (hors tests et hors fichier de l'apprenant). */
  support: Record<string, string>;
  tests: Record<string, string>;
  /** Classes de test cachées (fichiers de tests/hidden). */
  hiddenClasses: string[];
  /** Libellés des tests (première ligne de la docstring), par « Classe::méthode ». */
  labels: Record<string, string>;
}

export interface PythonExercise extends ExerciseCommon {
  type: 'python';
  python: PythonTestFiles & {
    entry: string;
    mode: 'implement' | 'write-tests';
    /** Mode « write-tests » : le code à tester (chemin dans support) et ses mutants. */
    subject?: string;
    mutants?: { label: string; source: string }[];
  };
}

export interface JavaExercise extends ExerciseCommon {
  type: 'java';
  /** Mêmes champs que Python : tests et support par chemin, classes cachées, libellés (@DisplayName). */
  java: PythonTestFiles & {
    entry: string;
    mode: 'implement' | 'write-tests';
    subject?: string;
    mutants?: { label: string; source: string }[];
  };
}

export interface CExercise extends ExerciseCommon {
  type: 'c';
  /** Mêmes champs que Java ; une « classe » est ici un fichier de tests (son nom sans extension). */
  c: PythonTestFiles & {
    entry: string;
    mode: 'implement' | 'write-tests';
    subject?: string;
    mutants?: { label: string; source: string }[];
    sanitize: boolean;
    leaks: boolean;
  };
}

export interface SqlExercise extends ExerciseCommon {
  type: 'sql';
  sql: {
    engine: '5.7' | '8.4';
    ordered: boolean;
    datasets: Dataset[];
    expected: Record<string, ResultSet>;
  };
}

export interface CodeBlock {
  language: 'php' | 'python' | 'java' | 'c' | 'asm' | 'sql' | 'shell' | 'text' | 'yaml' | 'json' | 'javascript';
  source: string;
}

export interface QuizChoice {
  /** Identifiant opaque (ne dit rien de la bonne réponse). */
  id: string;
  text: string;
  correct: boolean;
}

export interface QuizExercise extends ExerciseCommon {
  type: 'quiz';
  quiz: {
    questions: { id: string; promptHtml: string; code?: CodeBlock; multiple: boolean; choices: QuizChoice[] }[];
  };
}

export interface PredictExercise extends ExerciseCommon {
  type: 'predict';
  predict: { code: CodeBlock; answers: string[] };
}

export interface ParsonsLine {
  /** Identifiant opaque (ne dit rien de la position attendue). */
  id: string;
  text: string;
  distractor: boolean;
}

export interface ParsonsExercise extends ExerciseCommon {
  type: 'parsons';
  parsons: {
    language: 'php' | 'python' | 'java' | 'c' | 'asm' | 'sql' | 'shell' | 'text';
    /** Lignes dans le bon ordre, puis les intrus. */
    lines: ParsonsLine[];
    /** Avec des tests PHP : le programme reconstitué est exécuté. */
    php?: {
      entry: string;
      before: string;
      after: string;
      bootstrap?: string;
      support: Record<string, string>;
      tests: Record<string, string>;
      hiddenClasses: string[];
      labels: Record<string, string>;
    };
    /** Avec des tests Python : le programme reconstitué est exécuté. */
    python?: PythonTestFiles & { entry: string; before: string; after: string };
  };
}

export type Exercise = PhpExercise | PythonExercise | JavaExercise | CExercise | SqlExercise | QuizExercise | PredictExercise | ParsonsExercise;
export type ExerciseType = Exercise['type'];

export interface Domain {
  id: string;
  label: string;
  levels: string[];
  leisure: boolean;
}

export interface Notion {
  /** « domaine.notion », par exemple « sql.left-join ». */
  id: string;
  domain: string;
  title: string;
  level: number;
  kind: 'procedural' | 'conceptual';
  minutes: number;
  summary: string;
  seeAlso: string[];
  bodyHtml: string;
}

export interface Step {
  slug: string;
  number: number;
  title: string;
  summaryHtml: string;
  ticket?: { id: string; textHtml: string };
  /** Fiche « contexte métier » de l'étape (2 minutes de lecture). */
  contextHtml?: string;
  introduces: string[];
  /** Exercices de l'étape, dans l'ordre (paliers croissants : exemple, complétion, libre, ticket). */
  exercises: string[];
  /** Le cours de l'étape (lesson.md), à lire avant son premier challenge. */
  lessonHtml: string;
  /** Durée de lecture estimée du cours, en minutes. */
  lessonMinutes: number;
  objectivesHtml: string[];
  recapHtml: string[];
  checks: { questionHtml: string; answerHtml: string }[];
}

export interface Season {
  slug: string;
  number: number;
  title: string;
  app: AppName;
  ticket: string;
  summaryHtml: string;
  level: number;
  claudeMomentHtml?: string;
  objectivesHtml: string[];
  prerequisitesHtml: string;
  steps: Step[];
}

export interface AtelierFile {
  path: string;
  check: import('./atelier-check.ts').CheckerKind;
  purpose: string;
  calls: import('./atelier-check.ts').SimulatedCall[];
  events: import('./atelier-check.ts').SimulatedEvent[];
}

/** Un projet de l'Atelier IA (parcours loisir) : ni note, ni révision ; des vérificateurs et une checklist. */
export interface AtelierProject {
  slug: string;
  number: number;
  title: string;
  part: 'A' | 'B';
  build: string;
  gesture: string;
  lasting: string;
  verifiedOn: string;
  minutes: number;
  optional: boolean;
  briefHtml: string;
  files: AtelierFile[];
  checklist: string[];
}

export interface ExamSection {
  id: string;
  title: string;
  count: number;
  about: string;
}

/** Épreuve de passage d'un niveau : ses sujets sont à part des exercices (jamais listés, jamais révisés). */
export interface Exam {
  level: number;
  title: string;
  minutes: number;
  passPercent: number;
  retakeDays: number;
  introHtml: string;
  sections: ExamSection[];
  subjects: Exercise[];
}

export type AppName = 'FlottO' | 'Vigie' | 'Scène' | 'Arène' | 'Nébula' | 'Volta' | 'Silice' | 'Toutes';

/** Un palier du parcours (niveaux 1 à 5). */
export interface Tier {
  level: number;
  name: string;
  promise: string;
}

/** Une saison de la feuille de route ; `slug` seulement si elle est écrite. */
export interface PlannedSeason {
  number: number;
  title: string;
  level: number;
  app: AppName;
  language: string;
  summary: string;
  steps: string[];
  slug?: string;
}

export interface Roadmap {
  tiers: Tier[];
  seasons: PlannedSeason[];
}

export interface ContentBundle {
  generatedAt: string;
  domains: Domain[];
  notions: Notion[];
  seasons: Season[];
  roadmap: Roadmap;
  exercises: Exercise[];
  atelier: AtelierProject[];
  exams: Exam[];
}
