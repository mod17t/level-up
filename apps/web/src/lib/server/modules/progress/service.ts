// Progression : maîtrise des notions (dérivée de l'historique) et révision espacée.
// R8 : le parcours IA (domaines « loisir ») ne crée ni maîtrise ni carte de révision.
import { and, asc, count, eq, gte, isNotNull, lte } from 'drizzle-orm';
import type { Exercise, GradeResult } from '@level-up/content';
import { retryTransient, type Db } from '../../db';
import { challenges, lessonReads, notionReads, reviewCards, reviewLogs } from '../../db/schema';
import type { Grader } from '../grading';
import { exercisesForNotion, getExercise, listDomains, withinReach } from '../catalog/index.ts';
import { replay, type MasteryEvent, type MasteryState } from './mastery.ts';
import { deduceGrade, pickExercise, schedule, type ReviewGrade, type StoredCard } from './review.ts';

type CardRow = typeof reviewCards.$inferSelect;

export interface ReviewCardView {
  id: string;
  concept: string;
  due: Date;
  reps: number;
  /** Exercice de la révision en cours, s'il y en a une. */
  exerciseSlug: string | null;
  rated: boolean;
}

export interface ReviewOutcome {
  result: GradeResult;
  /** Note donnée à cette soumission (première soumission seulement). */
  grade: ReviewGrade | null;
  passed: boolean;
  nextDue: Date;
  concept: string;
}

/** Palier sans échafaudage : libre ou ticket (R3). */
const independent = (e: Exercise | undefined) => e?.scaffold === 'free' || e?.scaffold === 'ticket';

const leisure = () =>
  new Set(
    listDomains()
      .filter((d) => d.leisure)
      .map((d) => d.id),
  );
const domainOf = (concept: string) => concept.slice(0, concept.indexOf('.'));
const tracked = (concept: string) => !leisure().has(domainOf(concept));

/** Graine stable pour le choix de l'exercice d'une révision (R6). */
const seedOf = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

const view = (r: CardRow): ReviewCardView => ({
  id: r.id,
  concept: r.concept,
  due: r.due,
  reps: (r.fsrs as StoredCard).reps,
  exerciseSlug: r.currentExerciseSlug,
  rated: r.currentRated,
});

export class ReviewNotFoundError extends Error {}

export class ProgressService {
  private readonly db: Db;
  private readonly grader: Grader;

  constructor(db: Db, grader: Grader) {
    this.db = db;
    this.grader = grader;
  }

  async recordRead(learnerId: string, concept: string): Promise<void> {
    if (!tracked(concept)) return;
    await this.db.insert(notionReads).values({ learnerId, concept }).onConflictDoNothing();
  }

  /** Cours d'étape lu : enregistre aussi la lecture des notions que l'étape introduit. Idempotent. */
  async recordLesson(learnerId: string, step: string, introduces: string[]): Promise<void> {
    await this.db.insert(lessonReads).values({ learnerId, step }).onConflictDoNothing();
    for (const concept of introduces) await this.recordRead(learnerId, concept);
  }

  /** Clés « saison/étape » des cours déjà lus. */
  async lessonsRead(learnerId: string): Promise<Set<string>> {
    const rows = await this.db.select({ step: lessonReads.step }).from(lessonReads).where(eq(lessonReads.learnerId, learnerId));
    return new Set(rows.map((r) => r.step));
  }

  /**
   * Premier succès sur un exercice : chaque notion travaillée reçoit sa carte de révision (si elle n'en a pas),
   * planifiée selon la façon dont le challenge a été réussi (R5). Idempotent.
   */
  async onChallengeSucceeded(learnerId: string, exercise: Exercise, hintsUsed: number, at: Date): Promise<void> {
    const concepts = exercise.concepts.filter(tracked);
    if (concepts.length === 0) return;
    const grade: ReviewGrade = hintsUsed > 0 ? 'hard' : 'good';
    const card = schedule(null, grade, at);
    await retryTransient(() =>
      this.db
        .insert(reviewCards)
        .values(concepts.map((concept) => ({ learnerId, concept, fsrs: card, due: new Date(card.due), lastExerciseSlug: exercise.slug })))
        .onConflictDoNothing(),
    );
  }

  /** Maîtrise de chaque notion suivie, rejouée sur l'historique (lectures, challenges, révisions notées). */
  async mastery(learnerId: string): Promise<Map<string, MasteryState>> {
    const [reads, rows, logs] = await Promise.all([
      this.db.select().from(notionReads).where(eq(notionReads.learnerId, learnerId)),
      this.db.select().from(challenges).where(eq(challenges.learnerId, learnerId)),
      this.db
        .select({ concept: reviewCards.concept, passed: reviewLogs.passed, at: reviewLogs.reviewedAt, slug: reviewLogs.exerciseSlug })
        .from(reviewLogs)
        .innerJoin(reviewCards, eq(reviewLogs.cardId, reviewCards.id))
        .where(and(eq(reviewCards.learnerId, learnerId), isNotNull(reviewLogs.grade))),
    ]);
    const events = new Map<string, MasteryEvent[]>();
    const push = (concept: string, e: MasteryEvent) => {
      if (!tracked(concept)) return;
      events.set(concept, [...(events.get(concept) ?? []), e]);
    };
    for (const r of reads) push(r.concept, { kind: 'seen', at: r.firstReadAt });
    for (const c of rows) {
      const exercise = getExercise(c.exerciseSlug);
      if (!exercise) continue;
      for (const concept of exercise.concepts) {
        push(concept, { kind: 'seen', at: c.startedAt });
        if (c.state === 'succeeded' && c.succeededAt) {
          const free = independent(exercise) && c.hintsUsed === 0;
          push(concept, { kind: 'success', at: c.succeededAt, free });
        }
      }
    }
    for (const l of logs) push(l.concept, { kind: 'review', at: l.at, passed: l.passed, free: independent(getExercise(l.slug)) });
    return new Map([...events].map(([concept, list]) => [concept, replay(list)]));
  }

  async cards(learnerId: string): Promise<ReviewCardView[]> {
    const rows = await this.db.select().from(reviewCards).where(eq(reviewCards.learnerId, learnerId)).orderBy(asc(reviewCards.due));
    return rows.map(view);
  }

  /** Révisions notées depuis une date (activité de la semaine). */
  async reviewsSince(learnerId: string, since: Date): Promise<number> {
    const [row] = await this.db
      .select({ n: count() })
      .from(reviewLogs)
      .innerJoin(reviewCards, eq(reviewLogs.cardId, reviewCards.id))
      .where(and(eq(reviewCards.learnerId, learnerId), isNotNull(reviewLogs.grade), gte(reviewLogs.reviewedAt, since)));
    return row?.n ?? 0;
  }

  async due(learnerId: string, now: Date): Promise<ReviewCardView[]> {
    const rows = await this.db
      .select()
      .from(reviewCards)
      .where(and(eq(reviewCards.learnerId, learnerId), lte(reviewCards.due, now)))
      .orderBy(asc(reviewCards.due));
    return rows.map(view);
  }

  /**
   * Ouvre la révision d'une carte : garde l'exercice déjà choisi, ou en choisit un nouveau si la carte est due
   * (R6). Renvoie null si la carte n'existe pas, ou n'est ni due ni en cours.
   */
  async open(learnerId: string, cardId: string, now: Date): Promise<{ card: ReviewCardView; exercise: Exercise } | null> {
    return retryTransient(() =>
      this.db.transaction(async (tx) => {
        const [row] = await tx
          .select()
          .from(reviewCards)
          .where(and(eq(reviewCards.id, cardId), eq(reviewCards.learnerId, learnerId)))
          .for('update');
        if (!row) return null;
        const isDue = row.due.getTime() <= now.getTime();
        const current = row.currentExerciseSlug ? getExercise(row.currentExerciseSlug) : undefined;
        // Révision en cours non notée, ou nouvelle tentative après une révision notée tant que la carte n'est pas due.
        if (current && (!row.currentRated || !isDue)) return { card: view(row), exercise: current };
        if (!isDue) return null;
        const lastSlug = row.currentExerciseSlug ?? row.lastExerciseSlug;
        const last = lastSlug ? getExercise(lastSlug) : undefined;
        // Seulement des exercices à sa portée : jamais un challenge d'une étape pas encore atteinte.
        const [read, startedRows] = await Promise.all([
          tx.select({ step: lessonReads.step }).from(lessonReads).where(eq(lessonReads.learnerId, learnerId)),
          tx.select({ slug: challenges.exerciseSlug }).from(challenges).where(eq(challenges.learnerId, learnerId)),
        ]);
        const lessons = new Set(read.map((r) => r.step));
        const started = new Set(startedRows.map((r) => r.slug));
        if (lastSlug) started.add(lastSlug);
        const all = exercisesForNotion(row.concept);
        const reachable = all.filter((e) => withinReach(e, lessons, started));
        // Jamais de repli sur tous les exercices : la dernière révision (déjà ouverte) reste toujours à portée.
        // De préférence un palier libre ou un ticket : une révision guidée ne peut pas rendre la notion acquise (R3).
        const free = reachable.filter(independent);
        const candidates = (free.length > 0 ? free : reachable).map((e) => ({ slug: e.slug, context: e.context }));
        const reps = (row.fsrs as StoredCard).reps;
        const picked = pickExercise(candidates, last ? { slug: last.slug, context: last.context } : null, seedOf(row.id) + reps);
        const exercise = picked ? getExercise(picked.slug) : undefined;
        if (!exercise) return null;
        const [updated] = await tx
          .update(reviewCards)
          .set({ currentExerciseSlug: exercise.slug, currentStartedAt: now, currentRated: false })
          .where(eq(reviewCards.id, row.id))
          .returning();
        return { card: view(updated as CardRow), exercise };
      }),
    );
  }

  /**
   * Corrige une révision. La première soumission est notée automatiquement (R5) et replanifie la carte ;
   * les suivantes servent seulement à retrouver la réponse. Une réussite clôt la révision.
   */
  async submit(learnerId: string, cardId: string, exerciseSlug: string, code: string, now: Date): Promise<ReviewOutcome> {
    const exercise = getExercise(exerciseSlug);
    const [before] = await this.db
      .select()
      .from(reviewCards)
      .where(and(eq(reviewCards.id, cardId), eq(reviewCards.learnerId, learnerId)));
    if (!exercise || !before || before.currentExerciseSlug !== exerciseSlug) throw new ReviewNotFoundError('Cette révision est terminée ou a changé.');
    const result = await this.grader.grade(exercise, code, learnerId);
    return retryTransient(() =>
      this.db.transaction(async (tx) => {
        const [row] = await tx.select().from(reviewCards).where(eq(reviewCards.id, cardId)).for('update');
        if (!row || row.currentExerciseSlug !== exerciseSlug) throw new ReviewNotFoundError('Cette révision est terminée ou a changé.');
        let grade: ReviewGrade | null = null;
        let fsrs = row.fsrs as StoredCard;
        if (!row.currentRated) {
          const elapsedMs = now.getTime() - (row.currentStartedAt ?? now).getTime();
          grade = deduceGrade({ passed: result.ok, hintsUsed: 0, elapsedMs, estimatedMinutes: exercise.estimatedMinutes });
          fsrs = schedule(fsrs, grade, now);
        }
        await tx.insert(reviewLogs).values({ cardId, exerciseSlug, grade, passed: result.ok, code, result, reviewedAt: now });
        const [updated] = await tx
          .update(reviewCards)
          .set({
            fsrs,
            due: new Date(fsrs.due),
            currentRated: true,
            ...(result.ok ? { currentExerciseSlug: null, currentStartedAt: null, currentRated: false, lastExerciseSlug: exerciseSlug } : {}),
          })
          .where(eq(reviewCards.id, cardId))
          .returning();
        return { result, grade, passed: result.ok, nextDue: (updated as CardRow).due, concept: row.concept };
      }),
    );
  }
}
