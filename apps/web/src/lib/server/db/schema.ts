import { sql } from 'drizzle-orm';
import { pgTable, uuid, text, timestamp, integer, boolean, jsonb, index, uniqueIndex, primaryKey } from 'drizzle-orm/pg-core';

export const learners = pgTable(
  'learners',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  // Compte unique garanti par la base : index unique sur une expression constante, donc une seule ligne possible,
  // même si deux créations arrivent en même temps.
  () => [uniqueIndex('learners_singleton_uq').on(sql`(true)`)],
);

/** L'identifiant est l'empreinte SHA-256 du jeton du cookie : une fuite de la base ne donne aucune session. */
export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    userAgent: text('user_agent'),
  },
  (t) => [index('sessions_learner_idx').on(t.learnerId)],
);

export const loginAttempts = pgTable(
  'login_attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    key: text('key').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('login_attempts_key_at_idx').on(t.key, t.at)],
);

export const challenges = pgTable(
  'challenges',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    exerciseSlug: text('exercise_slug').notNull(),
    state: text('state', { enum: ['in_progress', 'parked', 'succeeded'] }).notNull(),
    /** Dernière version du code, pour reprendre là où on en était. */
    draft: text('draft'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    succeededAt: timestamp('succeeded_at', { withTimezone: true }),
    attemptCount: integer('attempt_count').notNull().default(0),
    /** Aides d'orientation affichées : une notion n'est « acquise » que sur un challenge réussi sans aide. */
    hintsUsed: integer('hints_used').notNull().default(0),
    /** Réponse de l'apprenant à la question « Pourquoi ? » (après réussite). */
    whyAnswer: text('why_answer'),
  },
  (t) => [uniqueIndex('challenges_learner_exercise_uq').on(t.learnerId, t.exerciseSlug), index('challenges_learner_state_idx').on(t.learnerId, t.state)],
);

export const attempts = pgTable(
  'attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    challengeId: uuid('challenge_id')
      .notNull()
      .references(() => challenges.id, { onDelete: 'cascade' }),
    code: text('code').notNull(),
    contentVersion: text('content_version').notNull(),
    passed: boolean('passed').notNull(),
    durationMs: integer('duration_ms').notNull(),
    /** Résultat détaillé (vérifications et messages), tel qu'affiché. */
    result: jsonb('result').notNull(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('attempts_challenge_submitted_idx').on(t.challengeId, t.submittedAt)],
);

/** Réglages de l'application (clé → valeur), par exemple l'instantané du moteur SQL. */
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/** Fiches de notions lues : une notion lue passe de « non vue » à « découverte ». */
export const notionReads = pgTable(
  'notion_reads',
  {
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    concept: text('concept').notNull(),
    firstReadAt: timestamp('first_read_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.concept] })],
);

/** Cours d'étape lu (« saison/étape ») : le cours passe avant les challenges de l'étape. */
export const lessonReads = pgTable(
  'lesson_reads',
  {
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    step: text('step').notNull(),
    firstReadAt: timestamp('first_read_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.step] })],
);

/**
 * Carte de révision d'une notion (FSRS). Créée au premier succès sur la notion. Une révision en cours garde son
 * exercice (`currentExerciseSlug`) : recharger la page ne change pas d'exercice. Seule la première soumission
 * est notée (`currentRated`).
 */
export const reviewCards = pgTable(
  'review_cards',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    concept: text('concept').notNull(),
    fsrs: jsonb('fsrs').notNull(),
    due: timestamp('due', { withTimezone: true }).notNull(),
    lastExerciseSlug: text('last_exercise_slug'),
    currentExerciseSlug: text('current_exercise_slug'),
    currentStartedAt: timestamp('current_started_at', { withTimezone: true }),
    currentRated: boolean('current_rated').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('review_cards_learner_concept_uq').on(t.learnerId, t.concept), index('review_cards_learner_due_idx').on(t.learnerId, t.due)],
);

export const reviewLogs = pgTable(
  'review_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    cardId: uuid('card_id')
      .notNull()
      .references(() => reviewCards.id, { onDelete: 'cascade' }),
    exerciseSlug: text('exercise_slug').notNull(),
    /** Note FSRS déduite (« again », « good »…) ; nulle pour une nouvelle tentative après la soumission notée. */
    grade: text('grade'),
    passed: boolean('passed').notNull(),
    code: text('code').notNull(),
    result: jsonb('result').notNull(),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('review_logs_card_idx').on(t.cardId, t.reviewedAt)],
);

/**
 * Atelier IA (parcours loisir) : un projet par ligne. Ni note ni révision : les fichiers collés et leur rapport de
 * vérification, la checklist de démonstration cochée, tes notes, et la galerie.
 */
export const atelierProjects = pgTable(
  'atelier_projects',
  {
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    /** Contenu des fichiers du projet, par chemin (CLAUDE.md, .claude/settings.json…). */
    files: jsonb('files').$type<Record<string, string>>().notNull().default({}),
    /** Dernier rapport des vérificateurs, par chemin. */
    report: jsonb('report').$type<Record<string, { status: 'ok' | 'warn' | 'fail'; label: string; detail?: string }[]>>().notNull().default({}),
    /** Éléments cochés de la checklist (texte de l'élément, pour survivre à un réordonnancement du contenu). */
    checked: jsonb('checked').$type<string[]>().notNull().default([]),
    notes: text('notes').notNull().default(''),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    inGallery: boolean('in_gallery').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.slug] })],
);

// ── Double authentification ────────────────────────────────────────────────────────────────────────────

/**
 * Code à usage unique (TOTP, RFC 6238). Le secret reste en base (il faut le lire pour vérifier un code) : il ne
 * suffit pas à se connecter sans le mot de passe, et les sauvegardes sont chiffrées. `enabledAt` nul : secret en
 * attente de confirmation. `lastCounter` refuse de rejouer un code déjà accepté.
 */
export const totpSecrets = pgTable('totp_secrets', {
  learnerId: uuid('learner_id')
    .primaryKey()
    .references(() => learners.id, { onDelete: 'cascade' }),
  secret: text('secret').notNull(),
  enabledAt: timestamp('enabled_at', { withTimezone: true }),
  lastCounter: integer('last_counter').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/** Codes de secours : seule leur empreinte SHA-256 est gardée (ils ont 50 bits d'entropie). Chacun ne sert qu'une fois. */
export const recoveryCodes = pgTable(
  'recovery_codes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    codeHash: text('code_hash').notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
  },
  (t) => [index('recovery_codes_learner_idx').on(t.learnerId)],
);

/** Connexion en attente du second facteur : le mot de passe est validé, le code pas encore. */
export const pendingLogins = pgTable('pending_logins', {
  id: text('id').primaryKey(),
  learnerId: uuid('learner_id')
    .notNull()
    .references(() => learners.id, { onDelete: 'cascade' }),
  attempts: integer('attempts').notNull().default(0),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

/** Clés d'accès (WebAuthn). L'identifiant est celui de la clé (base64url), la clé publique est en base64url. */
export const passkeys = pgTable(
  'passkeys',
  {
    id: text('id').primaryKey(),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    publicKey: text('public_key').notNull(),
    counter: integer('counter').notNull().default(0),
    transports: jsonb('transports').$type<string[]>().notNull().default([]),
    name: text('name').notNull(),
    backedUp: boolean('backed_up').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }),
  },
  (t) => [index('passkeys_learner_idx').on(t.learnerId)],
);

/** Défis WebAuthn à usage unique (5 minutes). L'identifiant est l'empreinte du jeton placé dans un cookie. */
export const authChallenges = pgTable('auth_challenges', {
  id: text('id').primaryKey(),
  kind: text('kind', { enum: ['register', 'login'] }).notNull(),
  challenge: text('challenge').notNull(),
  learnerId: uuid('learner_id').references(() => learners.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

// ── Épreuves de passage ─────────────────────────────────────────────────────────────────────────────────

/** Une tentative d'épreuve : sujets tirés, délai imposé par le serveur, note finale. */
export const examAttempts = pgTable(
  'exam_attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    level: integer('level').notNull(),
    /** Slugs des sujets tirés, dans l'ordre des sections. */
    subjects: jsonb('subjects').$type<string[]>().notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    deadline: timestamp('deadline', { withTimezone: true }).notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    /** Note moyenne des sujets, en millièmes (800 = 80 %). */
    scoreMille: integer('score_mille'),
    passed: boolean('passed'),
  },
  // Une seule tentative en cours à la fois, garanti par la base (deux clics sur « Commencer » n'en créent qu'une).
  (t) => [
    uniqueIndex('exam_attempts_open_uq')
      .on(t.learnerId)
      .where(sql`finished_at is null`),
    index('exam_attempts_learner_idx').on(t.learnerId, t.level),
  ],
);

/** Dernière réponse vérifiée à un sujet d'une tentative. */
export const examAnswers = pgTable(
  'exam_answers',
  {
    attemptId: uuid('attempt_id')
      .notNull()
      .references(() => examAttempts.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull(),
    code: text('code').notNull(),
    result: jsonb('result').notNull(),
    /** Part des vérifications réussies, en millièmes. */
    scoreMille: integer('score_mille').notNull(),
    checks: integer('checks').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.attemptId, t.slug] })],
);

/** Niveaux obtenus (R11 : un niveau obtenu ne se perd jamais ; aucune suppression prévue). */
export const learnerLevels = pgTable(
  'learner_levels',
  {
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    level: integer('level').notNull(),
    obtainedAt: timestamp('obtained_at', { withTimezone: true }).notNull(),
    attemptId: uuid('attempt_id').references(() => examAttempts.id, { onDelete: 'set null' }),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.level] })],
);
