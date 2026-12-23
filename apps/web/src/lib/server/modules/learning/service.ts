import { randomUUID } from 'node:crypto';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import type { Exercise, GradeResult } from '@level-up/content';
import { retryTransient, type Db } from '../../db';
import { attempts, challenges, settings } from '../../db/schema';
import type { Grader } from '../grading';
import { NOT_STARTED, open, park, recordAttempt, canSeeSolution, type ChallengeSnapshot } from './challenge';

export interface ChallengeView extends ChallengeSnapshot {
  draft: string | null;
  lastResult: GradeResult | null;
  /** Aides d'orientation déjà affichées (texte), dans l'ordre. Les suivantes ne sont envoyées qu'à la demande. */
  hints: string[];
  /** Présentes seulement si le challenge est réussi (R1). */
  solution?: { code: string; commentaryHtml: string };
  /** Motif algorithmique d'un problème du Gym : révélé avec la solution, pour ne pas souffler l'approche. */
  pattern?: string;
  /** Question « Pourquoi ? » (après réussite) ; l'explication de référence n'arrive qu'une fois ta réponse écrite. */
  why?: { question: string; answer: string | null; referenceHtml?: string };
}

const HINTS_KEY = 'pref:hints_enabled';

type Row = typeof challenges.$inferSelect;
type AttemptValues = Omit<typeof attempts.$inferInsert, 'challengeId' | 'submittedAt'> & { id: string };
/** Appelé après chaque tentative réussie (création des cartes de révision) ; doit être idempotent. */
export type OnSucceeded = (learnerId: string, exercise: Exercise, hintsUsed: number, at: Date) => Promise<void>;

const toSnapshot = (row: Row | undefined): ChallengeSnapshot =>
  row ? { state: row.state, attemptCount: row.attemptCount, succeededAt: row.succeededAt } : NOT_STARTED;

export class LearningService {
  private readonly db: Db;
  private readonly grader: Grader;
  private readonly onSucceeded: OnSucceeded | undefined;

  constructor(db: Db, grader: Grader, onSucceeded?: OnSucceeded) {
    this.db = db;
    this.grader = grader;
    this.onSucceeded = onSucceeded;
  }

  private async row(learnerId: string, slug: string): Promise<Row | undefined> {
    const [row] = await this.db
      .select()
      .from(challenges)
      .where(and(eq(challenges.learnerId, learnerId), eq(challenges.exerciseSlug, slug)));
    return row;
  }

  /**
   * Change l'état d'un challenge dans une transaction, sur la ligne verrouillée (SELECT … FOR UPDATE) :
   * deux requêtes simultanées (double clic, deux onglets, deux appareils) s'appliquent l'une après l'autre,
   * chacune sur l'état laissé par la précédente. Une réussite ne peut donc jamais être écrasée, et le nombre
   * de tentatives est toujours égal au nombre de tentatives enregistrées.
   */
  private async transition(
    learnerId: string,
    slug: string,
    change: (current: ChallengeSnapshot) => ChallengeSnapshot,
    extra: { draft?: string; attempt?: AttemptValues } = {},
  ): Promise<Row> {
    const where = and(eq(challenges.learnerId, learnerId), eq(challenges.exerciseSlug, slug));
    return retryTransient(() =>
      this.db.transaction(async (tx) => {
        // Rejouée après une coupure réseau ambiguë (validation reçue par la base mais pas par nous),
        // la transaction ne doit pas compter deux fois la même tentative.
        if (extra.attempt) {
          const [already] = await tx.select({ id: attempts.id }).from(attempts).where(eq(attempts.id, extra.attempt.id));
          const [row] = already ? await tx.select().from(challenges).where(where) : [];
          if (row) return row;
        }
        await tx.insert(challenges).values({ learnerId, exerciseSlug: slug, state: 'in_progress' }).onConflictDoNothing();
        const [current] = await tx.select().from(challenges).where(where).for('update');
        if (!current) throw new Error('Enregistrement du challenge impossible.');
        const next = change(toSnapshot(current));
        const state = next.state === 'not_started' ? 'in_progress' : next.state;
        const [row] = await tx
          .update(challenges)
          .set({ state, attemptCount: next.attemptCount, succeededAt: next.succeededAt, ...(extra.draft !== undefined ? { draft: extra.draft } : {}) })
          .where(eq(challenges.id, current.id))
          .returning();
        if (!row) throw new Error('Enregistrement du challenge impossible.');
        if (extra.attempt) await tx.insert(attempts).values({ ...extra.attempt, challengeId: row.id });
        return row;
      }),
    );
  }

  /** Ouvre l'exercice (démarre ou reprend le challenge) et renvoie ce que l'apprenant peut voir. */
  async view(learnerId: string, exercise: Exercise): Promise<ChallengeView> {
    const current = await this.row(learnerId, exercise.slug);
    // Lecture simple d'abord : on n'écrit (sous verrou, sur l'état relu) que si l'ouverture change l'état.
    const row = open(toSnapshot(current)).state !== current?.state ? await this.transition(learnerId, exercise.slug, open) : current;
    const [last] = row ? await this.db.select().from(attempts).where(eq(attempts.challengeId, row.id)).orderBy(desc(attempts.submittedAt)).limit(1) : [];
    return this.present(toSnapshot(row), row?.draft ?? null, (last?.result as GradeResult | undefined) ?? null, exercise, row);
  }

  async submit(learnerId: string, exercise: Exercise, code: string): Promise<ChallengeView> {
    const result = await this.grader.grade(exercise, code, learnerId);
    const attempt: AttemptValues = {
      id: randomUUID(),
      code,
      contentVersion: exercise.contentVersion,
      passed: result.ok,
      durationMs: result.durationMs,
      result,
    };
    // L'état est relu après la correction, sous verrou : il a pu changer pendant qu'elle tournait.
    const row = await this.transition(learnerId, exercise.slug, (c) => recordAttempt(open(c), result.ok, new Date()), { draft: code, attempt });
    if (row.state === 'succeeded' && this.onSucceeded) await this.onSucceeded(learnerId, exercise, row.hintsUsed, row.succeededAt ?? new Date());
    return this.present(toSnapshot(row), code, result, exercise, row);
  }

  /**
   * Met le challenge de côté et garde le brouillon. Un challenge déjà réussi (par exemple dans un autre onglet)
   * le reste : seul le brouillon est enregistré. Renvoie l'état obtenu.
   */
  async park(learnerId: string, exercise: Exercise, draft: string): Promise<ChallengeSnapshot> {
    const row = await this.transition(
      learnerId,
      exercise.slug,
      (c) => {
        const opened = open(c);
        return opened.state === 'in_progress' ? park(opened) : opened;
      },
      { draft },
    );
    return toSnapshot(row);
  }

  async states(learnerId: string): Promise<Map<string, ChallengeSnapshot>> {
    const rows = await this.db.select().from(challenges).where(eq(challenges.learnerId, learnerId));
    return new Map(rows.map((r) => [r.exerciseSlug, toSnapshot(r)]));
  }

  /**
   * Affiche l'aide d'orientation suivante. Refusée si les aides sont désactivées dans les réglages, ou si le challenge
   * est déjà réussi (elle ne servirait plus) ; l'usage est enregistré, il compte pour la maîtrise.
   */
  async useHint(learnerId: string, exercise: Exercise): Promise<string[] | null> {
    if (!(await this.hintsEnabled()) || exercise.hints.length === 0) return null;
    const [row] = await retryTransient(() =>
      this.db
        .update(challenges)
        .set({ hintsUsed: sql`least(${challenges.hintsUsed} + 1, ${exercise.hints.length})` })
        .where(and(eq(challenges.learnerId, learnerId), eq(challenges.exerciseSlug, exercise.slug), ne(challenges.state, 'succeeded')))
        .returning({ hintsUsed: challenges.hintsUsed }),
    );
    return row ? exercise.hints.slice(0, row.hintsUsed) : null;
  }

  /** Enregistre ta réponse à la question « Pourquoi ? » (challenge réussi seulement). */
  async answerWhy(learnerId: string, exercise: Exercise, answer: string): Promise<boolean> {
    if (!exercise.why) return false;
    const rows = await retryTransient(() =>
      this.db
        .update(challenges)
        .set({ whyAnswer: answer })
        .where(and(eq(challenges.learnerId, learnerId), eq(challenges.exerciseSlug, exercise.slug), eq(challenges.state, 'succeeded')))
        .returning({ id: challenges.id }),
    );
    return rows.length > 0;
  }

  /** Aides d'orientation : désactivées par défaut (règle : se débrouiller seul pendant un challenge). */
  async hintsEnabled(): Promise<boolean> {
    const [row] = await this.db.select().from(settings).where(eq(settings.key, HINTS_KEY));
    return row?.value === 'true';
  }

  async setHintsEnabled(enabled: boolean): Promise<void> {
    await this.db
      .insert(settings)
      .values({ key: HINTS_KEY, value: String(enabled) })
      .onConflictDoUpdate({ target: settings.key, set: { value: String(enabled), updatedAt: new Date() } });
  }

  private present(c: ChallengeSnapshot, draft: string | null, lastResult: GradeResult | null, exercise: Exercise, row?: Row): ChallengeView {
    const view: ChallengeView = { ...c, draft, lastResult, hints: exercise.hints.slice(0, row?.hintsUsed ?? 0) };
    if (canSeeSolution(c)) {
      view.solution = { code: exercise.solution, commentaryHtml: exercise.commentaryHtml };
      if (exercise.pattern) view.pattern = exercise.pattern;
      if (exercise.why) {
        const answer = row?.whyAnswer ?? null;
        view.why = { question: exercise.why, answer, ...(answer && exercise.whyHtml ? { referenceHtml: exercise.whyHtml } : {}) };
      }
    }
    return view;
  }
}
