import { z } from 'zod';

export const ScaffoldLevel = z.enum(['worked-example', 'completion', 'free', 'ticket']);
export const AiPolicy = z.enum(['no-ai', 'claude-moment', 'ai-track']);
export const Difficulty = z.enum(['facile', 'moyen', 'difficile']);
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug en minuscules et tirets');
export const conceptId = z.string().regex(/^[a-z0-9-]+\.[a-z0-9-]+$/, 'identifiant de notion « domaine.notion »');

const Base = z.object({
  slug,
  title: z.string().min(3),
  /** Contexte affiché : « FlottO · amendes », « Musique »… */
  context: z.string().min(2),
  scaffold: ScaffoldLevel,
  aiPolicy: AiPolicy,
  concepts: z.array(conceptId).min(1),
  timeoutMs: z.number().int().min(500).max(20_000).default(5000),
  /**
   * Aides d'orientation : au plus 3 questions qui orientent la réflexion, jamais la réponse.
   * Désactivées par défaut ; les utiliser empêche la notion de passer « acquise » sur ce challenge.
   */
  hints: z.array(z.string().min(5)).max(3).default([]),
  /** Question « Pourquoi ? » posée après la réussite ; l'explication de référence est dans solution/why.md. */
  why: z.string().min(5).optional(),
  estimatedMinutes: z.number().int().min(1).max(240).optional(),
  difficulty: Difficulty.optional(),
  /** Pattern d'algorithmique (Gym) : masqué pendant le challenge, révélé après la réussite. */
  pattern: z.string().min(2).optional(),
});

export const PhpExerciseMeta = Base.extend({
  type: z.literal('php'),
  php: z.object({
    /** Fichier que l'apprenant modifie, relatif au dossier de l'exercice (ex. src/Fines.php). */
    entry: z.string().regex(/^[\w/.-]+\.php$/),
    bootstrap: z.string().regex(/^[\w/.-]+\.php$/).optional(),
    /**
     * « write-tests » : l'apprenant écrit les tests (entry, dans tests/). Ils doivent passer sur le code correct
     * (support/<subject>) et échouer sur chaque mutant (mutants/*.php, en-tête « // mutant: description »).
     */
    mode: z.enum(['implement', 'write-tests']).default('implement'),
    subject: z.string().regex(/^[\w/.-]+\.php$/).optional(),
  }),
});

/** Python 3.12 (CPython WASI) : tests unittest dans tests/ (test_*.py), tests cachés dans tests/hidden/. */
export const PythonExerciseMeta = Base.extend({
  type: z.literal('python'),
  python: z.object({
    /** Fichier que l'apprenant modifie, relatif au dossier de l'exercice (ex. flotte.py). */
    entry: z.string().regex(/^[\w/.-]+\.py$/),
    /** « write-tests » : l'apprenant écrit tests/test_*.py ; ils passent sur support/<subject> et font échouer chaque mutant. */
    mode: z.enum(['implement', 'write-tests']).default('implement'),
    subject: z.string().regex(/^[\w/.-]+\.py$/).optional(),
  }),
});

/**
 * Java 21 : tests JUnit 5 dans tests/ (fichiers *.java), tests cachés dans tests/hidden/. Les noms simples des
 * classes de test sont uniques dans l'exercice (un test est identifié par « Classe::méthode »).
 */
export const JavaExerciseMeta = Base.extend({
  type: z.literal('java'),
  java: z.object({
    /** Fichier que l'apprenant modifie, relatif au dossier de l'exercice (ex. src/volta/Batteries.java). */
    entry: z.string().regex(/^[\w/.-]+\.java$/),
    /** « write-tests » : l'apprenant écrit tests/….java ; ils passent sur support/<subject> et font échouer chaque mutant. */
    mode: z.enum(['implement', 'write-tests']).default('implement'),
    subject: z.string().regex(/^[\w/.-]+\.java$/).optional(),
  }),
});

/**
 * C (gnu17) et assembleur x86-64 (syntaxe Intel) : tests dans tests/ (fichiers *.c qui incluent epreuve.h), tests
 * cachés dans tests/hidden/. Les noms des fichiers de tests sont uniques (un test est identifié par « fichier::nom »).
 */
export const CExerciseMeta = Base.extend({
  type: z.literal('c'),
  c: z.object({
    /** Fichier que l'apprenant modifie : du C (bits.c) ou de l'assembleur (somme.s). */
    entry: z.string().regex(/^[\w/-]+\.[cs]$/),
    /** « write-tests » : l'apprenant écrit tests/….c ; ils passent sur support/<subject> et font échouer chaque mutant. */
    mode: z.enum(['implement', 'write-tests']).default('implement'),
    subject: z.string().regex(/^[\w/-]+\.[cs]$/).optional(),
    /** Contrôles de mémoire et de comportement indéfini. Faux seulement pour un exercice de vitesse (ils ralentissent le code). */
    sanitize: z.boolean().default(true),
    /** Un bloc jamais libéré fait échouer le test. Faux seulement tant que free n'est pas au programme. */
    leaks: z.boolean().default(true),
  }),
});

export const SqlExerciseMeta = Base.extend({
  type: z.literal('sql'),
  sql: z.object({
    engine: z.enum(['5.7', '8.4']),
    /** Vrai si l'ordre des lignes fait partie de la consigne (ORDER BY demandé). */
    ordered: z.boolean(),
  }),
});

const CodeBlock = z.object({
  language: z.enum(['php', 'python', 'java', 'c', 'asm', 'sql', 'shell', 'text', 'yaml', 'json', 'javascript']),
  source: z.string().min(1),
});

/** Quiz : questions à choix. Sert aussi aux exemples commentés (questions d'auto-explication). */
export const QuizExerciseMeta = Base.extend({
  type: z.literal('quiz'),
  quiz: z.object({
    questions: z
      .array(
        z.object({
          prompt: z.string().min(3),
          code: CodeBlock.optional(),
          choices: z
            .array(z.object({ text: z.string().min(1), correct: z.boolean().default(false) }))
            .min(2)
            .max(8),
        }),
      )
      .min(1)
      .max(12),
  }),
});

/** Prédire la sortie d'un code. En PHP, la réponse de référence est vérifiée en exécutant le code. */
export const PredictExerciseMeta = Base.extend({
  type: z.literal('predict'),
  predict: z.object({
    code: CodeBlock,
    /** Réponses acceptées, à l'identique (espaces en fin de ligne et lignes vides finales ignorés). */
    answers: z.array(z.string()).min(1),
  }),
});

/**
 * Problème de Parsons : remettre des lignes dans l'ordre, en écartant les intrus. Si l'exercice a des tests PHP
 * (dossier tests/), le programme reconstitué est exécuté : tout ordre qui passe les tests est accepté.
 */
export const ParsonsExerciseMeta = Base.extend({
  type: z.literal('parsons'),
  parsons: z.object({
    language: z.enum(['php', 'python', 'java', 'c', 'asm', 'sql', 'shell', 'text']),
    /** Lignes dans le bon ordre (indentation comprise, conservée telle quelle). */
    lines: z.array(z.string()).min(3).max(30),
    distractors: z.array(z.string()).max(6).default([]),
    /** Avec des tests : fichier reconstitué (ex. src/Ranking.php), entouré du préambule et de la fin donnés. */
    php: z
      .object({
        entry: z.string().regex(/^[\w/.-]+\.php$/),
        before: z.string().default(''),
        after: z.string().default(''),
        bootstrap: z.string().regex(/^[\w/.-]+\.php$/).optional(),
      })
      .optional(),
    /** Avec des tests Python : fichier reconstitué (ex. flotte.py), entouré du préambule et de la fin donnés. */
    python: z
      .object({
        entry: z.string().regex(/^[\w/.-]+\.py$/),
        before: z.string().default(''),
        after: z.string().default(''),
      })
      .optional(),
  }),
});

export const ExerciseMeta = z.discriminatedUnion('type', [PhpExerciseMeta, PythonExerciseMeta, JavaExerciseMeta, CExerciseMeta, SqlExerciseMeta, QuizExerciseMeta, PredictExerciseMeta, ParsonsExerciseMeta]);
export type ExerciseMeta = z.infer<typeof ExerciseMeta>;

/** En-tête d'un fichier de jeu de données SQL : lignes « -- clé: valeur » au début du fichier. */
export const DatasetHeader = z.object({
  description: z.string().min(3),
  hidden: z.boolean().default(false),
});

export const ResultSetSchema = z.object({
  columns: z.array(z.string()),
  rows: z.array(z.array(z.string().nullable())),
});
export const ExpectedFile = z.object({
  /** Empreinte de la solution et des jeux : si elle change, les résultats attendus sont à recalculer. */
  hash: z.string(),
  results: z.record(z.string(), ResultSetSchema),
});

// ── Structure : domaines, notions, saisons, étapes ──────────────────────────────────────────────────

/** Une ligne de la matrice de compétences (docs/referentiel-competences.md). */
export const DomainSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(2),
  /** Ce que tu sais faire à chaque niveau, du niveau 1 au niveau 5. */
  levels: z.array(z.string().min(3)).length(5),
  /** Domaine du parcours IA (loisir) : hors niveaux du parcours principal. */
  leisure: z.boolean().default(false),
});
export const DomainsFile = z.object({ domains: z.array(DomainSchema).min(1) });

/** En-tête YAML d'une fiche de notion (content/notions/<domaine>/<notion>.md). */
export const NotionHeader = z.object({
  title: z.string().min(2),
  level: z.number().int().min(1).max(5),
  /** Procédurale : commence par un exemple ; conceptuelle : peut commencer par un problème (échec productif). */
  kind: z.enum(['procedural', 'conceptual']),
  minutes: z.number().int().min(1).max(30),
  summary: z.string().min(10),
  seeAlso: z.array(conceptId).default([]),
});

/** Contextes fictifs des saisons : les applications du métier, puis Nébula (labo d'IA), Volta (robots), Silice (puces). */
export const AppNameSchema = z.enum(['FlottO', 'Vigie', 'Scène', 'Arène', 'Nébula', 'Volta', 'Silice', 'Toutes']);

export const SeasonMeta = z.object({
  number: z.number().int().min(1).max(40),
  title: z.string().min(3),
  app: AppNameSchema,
  /** Le ticket fil rouge de la saison. */
  ticket: z.string().min(5),
  summary: z.string().min(10),
  level: z.number().int().min(1).max(5),
  /** Moment Claude : s'ouvre quand toutes les notions de la saison sont acquises sans IA. */
  claudeMoment: z.string().min(10).optional(),
  /** « À la fin de la saison, tu sauras… » : des savoir-faire observables. */
  objectives: z.array(z.string().min(10)).min(3).max(6),
  /** Ce qu'il faut savoir avant de commencer (les saisons précédentes, le plus souvent). */
  prerequisites: z.string().min(10),
});

/** Feuille de route du parcours principal (content/tracks/main/roadmap.yaml) : paliers et saisons, écrites ou à venir. */
export const RoadmapFile = z.object({
  tiers: z
    .array(z.object({ level: z.number().int().min(1).max(5), name: z.string().min(3), promise: z.string().min(10) }))
    .length(5),
  seasons: z
    .array(
      z.object({
        number: z.number().int().min(1).max(40),
        title: z.string().min(3),
        level: z.number().int().min(1).max(5),
        app: AppNameSchema,
        language: z.string().min(1),
        summary: z.string().min(10),
        steps: z.array(z.string().min(3)).min(1).max(8),
      }),
    )
    .min(1),
});

export const StepMeta = z.object({
  title: z.string().min(3),
  summary: z.string().min(10),
  /** Ticket de l'étape (identifiant fictif et texte), affiché en tête. */
  ticket: z.object({ id: z.string().regex(/^[A-Z]{2,5}-\d{1,4}$/), text: z.string().min(10) }).optional(),
  /** Notions introduites par l'étape (leurs fiches sont proposées avant les exercices). */
  introduces: z.array(conceptId).default([]),
  /** « À la fin de l'étape, tu sais… » : affiché en tête de l'étape. */
  objectives: z.array(z.string().min(10)).min(2).max(4),
  /** « À retenir » : le bilan de l'étape, affiché une fois ses challenges réussis (et pendant la révision). */
  recap: z.array(z.string().min(10)).min(2).max(5),
  /** « Vérifie-toi » : questions de récupération après le cours, réponse cachée jusqu'au clic. */
  checks: z.array(z.object({ question: z.string().min(10), answer: z.string().min(5) })).min(1).max(4),
});

// ── Atelier IA ─────────────────────────────────────────────────────────────────────────────────────────

const AtelierCall = z.object({
  tool: z.string().min(2),
  arg: z.string().optional(),
  expect: z.enum(['allow', 'deny', 'not-deny']),
  why: z.string().min(10),
});
const AtelierEvent = z.object({
  event: z.string().min(3),
  tool: z.string().optional(),
  expect: z.enum(['fires', 'silent']),
  why: z.string().min(10),
});

/** Un projet de l'Atelier IA (content/atelier/pNN-slug/project.yaml). */
export const AtelierProjectMeta = z.object({
  title: z.string().min(3),
  part: z.enum(['A', 'B']),
  /** Ce que tu construis. */
  build: z.string().min(10),
  /** Le geste : la commande, le fichier, l'outil du moment (change vite). */
  gesture: z.string().min(10),
  /** Ce qui reste : le concept durable. */
  lasting: z.string().min(10),
  /** Date de la dernière vérification du « geste » (AAAA-MM-JJ). */
  verifiedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  minutes: z.number().int().min(15).max(1200),
  optional: z.boolean().default(false),
  files: z
    .array(
      z.object({
        path: z.string().regex(/^[\w.@-]+(\/[\w.@-]+)*$/, 'chemin relatif simple'),
        check: z.enum(['claude-md', 'settings-json', 'skill-md', 'command-md', 'agent-md', 'hook-script', 'headless-script', 'mcp-json', 'plugin-json', 'modelfile', 'eval-suite', 'retrieval-eval', 'tool-schema', 'attack-suite', 'jsonl-dataset']),
        /** Ce que le fichier doit faire, en une phrase. */
        purpose: z.string().min(10),
        calls: z.array(AtelierCall).default([]),
        events: z.array(AtelierEvent).default([]),
      }),
    )
    .default([]),
  /** Checklist de démonstration : ce qui ne se vérifie pas automatiquement, coché par toi. */
  checklist: z.array(z.string().min(10)).min(2),
});

/** Une épreuve de passage (content/epreuves/niveau-N/exam.yaml) : sections et sujets réservés à l'épreuve. */
export const ExamMeta = z.object({
  level: z.number().int().min(2).max(5),
  title: z.string().min(3),
  /** Durée, chronométrée côté serveur. */
  minutes: z.number().int().min(15).max(300),
  /** Seuil de réussite : part moyenne des vérifications réussies, sujet par sujet (en %). */
  passPercent: z.number().int().min(50).max(100),
  /** Délai minimal avant une nouvelle tentative après un échec (R9). */
  retakeDays: z.number().int().min(1).max(60).default(7),
  sections: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
        title: z.string().min(3),
        /** Sujets tirés dans cette section à chaque tentative. */
        count: z.number().int().min(1).max(10),
        /** Ce qui est évalué, en une phrase. */
        about: z.string().min(10),
      }),
    )
    .min(1),
});
