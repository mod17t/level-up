// Épreuves de passage : tentative chronométrée par le serveur, sujets inédits (R10), nouvelle tentative au plus tôt
// `retakeDays` jours après un échec, autant de fois qu'il le faut, sur des sujets pas encore vus en priorité (R9),
// niveau obtenu pour toujours (R11).
//
// Notation : chaque sujet compte autant que les autres ; sa note est la part de ses vérifications réussies (tests
// cachés compris) lors de sa dernière vérification. Un sujet jamais vérifié compte zéro. Réussite : moyenne ≥ seuil.
import { and, desc, eq, isNull, lte, max } from 'drizzle-orm';
import type { Check, Exam, Exercise, GradeResult } from '@level-up/content';
import { retryTransient, type Db } from '../../db';
import { examAnswers, examAttempts, learnerLevels } from '../../db/schema';
import type { Grader } from '../grading';

/**
 * Marge après la fin du temps pour une vérification envoyée juste avant : la seule latence du réseau jusqu'au serveur
 * (l'heure retenue est l'arrivée de la requête, avant la correction, qui peut durer).
 */
export const GRACE_MS = 5_000;
const DAY = 86_400_000;

export class ExamError extends Error {}

export type AttemptRow = typeof examAttempts.$inferSelect;
type AnswerRow = typeof examAnswers.$inferSelect;

/** Note d'un sujet, en millièmes : part des vérifications réussies ; zéro en cas d'erreur bloquante. */
export function subjectScore(result: GradeResult): { scoreMille: number; checks: number } {
  const total = result.checks.length;
  if (result.error || total === 0) return { scoreMille: 0, checks: total };
  return { scoreMille: Math.floor((result.checks.filter((c) => c.passed).length * 1000) / total), checks: total };
}

/**
 * Tire, section par section, les sujets d'une nouvelle tentative (R9). `previous` : les sujets de chaque tentative
 * précédente, la plus récente d'abord. On prend d'abord des sujets jamais vus ; quand il n'en reste plus assez, ceux vus
 * le plus anciennement, et ceux de la dernière tentative seulement en dernier recours. À égalité, au hasard.
 * null seulement si une section compte moins de sujets qu'elle n'en tire (le chargement du contenu l'interdit).
 */
export function pickSubjects(exam: Exam, previous: readonly (readonly string[])[], random: () => number = Math.random): string[] | null {
  // Ancienneté de la dernière apparition : 0 pour la tentative précédente, 1 pour celle d'avant… Infinity : jamais vu.
  const age = new Map<string, number>();
  previous.forEach((subjects, i) => {
    for (const slug of subjects) if (!age.has(slug)) age.set(slug, i);
  });
  const ageOf = (e: Exercise) => age.get(e.slug) ?? Infinity;
  const position = (e: Exercise) => (e.location.kind === 'epreuve' ? e.location.position : 0);
  const picked: string[] = [];
  for (const section of exam.sections) {
    const pool = exam.subjects.filter((s) => s.location.kind === 'epreuve' && s.location.section === section.id);
    if (pool.length < section.count) return null;
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [pool[i], pool[j]] = [pool[j] as Exercise, pool[i] as Exercise];
    }
    // Tri stable : le mélange départage les sujets de même ancienneté.
    pool.sort((a, b) => (ageOf(a) === ageOf(b) ? 0 : ageOf(a) > ageOf(b) ? -1 : 1));
    picked.push(
      ...pool
        .slice(0, section.count)
        .sort((a, b) => position(a) - position(b))
        .map((s) => s.slug),
    );
  }
  return picked;
}

/** Pendant l'épreuve : les vérifications visibles en détail, les cachées seulement comptées (résultat à la fin). */
/**
 * Un questionnaire, une prédiction ou une remise en ordre corrigés en direct se résoudraient par essais successifs :
 * pendant l'épreuve, leurs vérifications sont toutes cachées (comptées, détaillées à la fin seulement).
 */
const ANSWERED_BY_CHOICE = new Set<Exercise['type']>(['quiz', 'predict', 'parsons']);

export function examResult(subject: Exercise, result: GradeResult): GradeResult {
  return ANSWERED_BY_CHOICE.has(subject.type) ? { ...result, checks: result.checks.map((c) => ({ ...c, hidden: true })) } : result;
}

export interface LiveResult {
  error?: string;
  /** Interruption des tests visibles (celle des tests cachés n'est pas montrée pendant l'épreuve). */
  notice?: string;
  checks: Check[];
  hiddenCount: number;
  preview?: GradeResult['preview'];
  durationMs: number;
  /** Verdict (temps, mémoire, pile) : seulement s'il ne vient pas d'un test caché. */
  verdict?: GradeResult['verdict'];
}

export function liveResult(result: GradeResult): LiveResult {
  return {
    ...(result.error ? { error: result.error } : {}),
    ...(result.notice ? { notice: result.notice } : {}),
    checks: result.checks.filter((c) => !c.hidden),
    hiddenCount: result.checks.filter((c) => c.hidden).length,
    ...(result.preview ? { preview: result.preview } : {}),
    durationMs: result.durationMs,
    ...(verdictShown(result) ? { verdict: result.verdict } : {}),
  };
}

/** Pendant l'épreuve, rien ne dit pourquoi un test caché s'est arrêté : pas de verdict tiré d'un test caché. */
function verdictShown(result: GradeResult): boolean {
  if (!result.verdict) return false;
  const visibleStop = result.checks.some((c) => !c.hidden && c.stopReason);
  const hiddenStop = result.checks.some((c) => c.hidden && c.stopReason);
  return visibleStop || !hiddenStop;
}

export interface ExamStatus {
  /** Niveau de l'apprenant (le plus haut obtenu, 1 au départ). */
  level: number;
  obtainedAt: Date | null;
  open: AttemptRow | null;
  /** Tentatives terminées, la plus récente d'abord. */
  history: AttemptRow[];
  nextAllowedAt: Date | null;
  /** Pourquoi on ne peut pas commencer maintenant (null : on peut). */
  blocked: string | null;
}

export class ExamService {
  constructor(
    private readonly db: Db,
    private readonly grader: Grader,
    private readonly random: () => number = Math.random,
  ) {}

  async level(learnerId: string): Promise<number> {
    const [row] = await this.db
      .select({ level: max(learnerLevels.level) })
      .from(learnerLevels)
      .where(eq(learnerLevels.learnerId, learnerId));
    return Math.max(1, row?.level ?? 1);
  }

  private async attempts(learnerId: string, level: number): Promise<AttemptRow[]> {
    return this.db
      .select()
      .from(examAttempts)
      .where(and(eq(examAttempts.learnerId, learnerId), eq(examAttempts.level, level)))
      .orderBy(desc(examAttempts.startedAt));
  }

  /**
   * État de l'épreuve pour l'apprenant. `ready` : les conditions de contenu et de maîtrise du niveau précédent sont
   * remplies (calculées par l'appelant). Termine au passage une tentative dont le temps est écoulé.
   */
  async status(learnerId: string, exam: Exam, ready: boolean, now = new Date()): Promise<ExamStatus> {
    await this.expire(learnerId, exam, now);
    const level = await this.level(learnerId);
    const [obtained] = await this.db
      .select()
      .from(learnerLevels)
      .where(and(eq(learnerLevels.learnerId, learnerId), eq(learnerLevels.level, exam.level)));
    const all = await this.attempts(learnerId, exam.level);
    const [openAny] = await this.db
      .select()
      .from(examAttempts)
      .where(and(eq(examAttempts.learnerId, learnerId), isNull(examAttempts.finishedAt)));
    const open = openAny && openAny.level === exam.level ? openAny : null;
    const history = all.filter((a) => a.finishedAt);
    const lastFailed = history.find((a) => !a.passed);
    const nextAllowedAt = lastFailed?.finishedAt && !obtained ? new Date(lastFailed.finishedAt.getTime() + exam.retakeDays * DAY) : null;

    let blocked: string | null = null;
    if (obtained) blocked = `Niveau ${exam.level} obtenu : l'épreuve est réussie.`;
    else if (openAny) blocked = open ? 'Une tentative est en cours.' : `L'épreuve du niveau ${openAny.level} est en cours.`;
    else if (level < exam.level - 1) blocked = `Obtiens d'abord le niveau ${exam.level - 1}.`;
    else if (!ready) blocked = `Les conditions du niveau ${exam.level - 1} ne sont pas encore remplies.`;
    else if (nextAllowedAt && nextAllowedAt > now)
      blocked = `Nouvelle tentative possible ${exam.retakeDays} jour${exam.retakeDays > 1 ? 's' : ''} après la précédente.`;
    return { level, obtainedAt: obtained?.obtainedAt ?? null, open, history, nextAllowedAt, blocked };
  }

  /** Commence une tentative. Le temps court dès maintenant, côté serveur. */
  async start(learnerId: string, exam: Exam, ready: boolean, now = new Date()): Promise<AttemptRow> {
    const status = await this.status(learnerId, exam, ready, now);
    if (status.blocked) throw new ExamError(status.blocked);
    const previous = (await this.attempts(learnerId, exam.level)).map((a) => a.subjects);
    const subjects = pickSubjects(exam, previous, this.random);
    if (!subjects) throw new ExamError('Cette épreuve n’a pas assez de sujets.');
    // L'index unique partiel garantit une seule tentative en cours, même avec deux requêtes simultanées.
    const [row] = await this.db
      .insert(examAttempts)
      .values({ learnerId, level: exam.level, subjects, startedAt: now, deadline: new Date(now.getTime() + exam.minutes * 60_000) })
      .onConflictDoNothing()
      .returning();
    if (!row) throw new ExamError('Une tentative est déjà en cours.');
    return row;
  }

  /** Tentative à afficher : celle en cours, sinon la dernière terminée. */
  async current(learnerId: string, exam: Exam, now = new Date()): Promise<{ attempt: AttemptRow; answers: Map<string, AnswerRow> } | null> {
    await this.expire(learnerId, exam, now);
    const [attempt] = await this.attempts(learnerId, exam.level);
    if (!attempt) return null;
    const rows = await this.db.select().from(examAnswers).where(eq(examAnswers.attemptId, attempt.id));
    return { attempt, answers: new Map(rows.map((r) => [r.slug, r])) };
  }

  /**
   * Vérifie et enregistre une réponse. `receivedAt` : l'arrivée de la requête, avant la correction (qui peut durer) ;
   * elle doit tomber avant la fin du temps (plus la marge réseau). Deux vérifications du même sujet en même temps :
   * c'est la dernière arrivée qui compte, même si sa correction finit la première.
   */
  async submit(learnerId: string, exam: Exam, slug: string, code: string, receivedAt = new Date()): Promise<LiveResult> {
    const [attempt] = await this.db
      .select()
      .from(examAttempts)
      .where(and(eq(examAttempts.learnerId, learnerId), eq(examAttempts.level, exam.level), isNull(examAttempts.finishedAt)));
    if (!attempt) throw new ExamError('Aucune tentative en cours.');
    if (receivedAt.getTime() > attempt.deadline.getTime() + GRACE_MS) throw new ExamError('Le temps est écoulé : cette réponse n’a pas été prise en compte.');
    const subject = attempt.subjects.includes(slug) ? exam.subjects.find((s) => s.slug === slug) : undefined;
    if (!subject) throw new ExamError('Ce sujet ne fait pas partie de ta tentative.');
    const result = examResult(subject, await this.grader.grade(subject, code, learnerId));
    const { scoreMille, checks } = subjectScore(result);
    await retryTransient(() =>
      this.db.transaction(async (tx) => {
        // Sous verrou : une fin d'épreuve simultanée passe avant ou après, jamais au milieu.
        const [locked] = await tx.select().from(examAttempts).where(eq(examAttempts.id, attempt.id)).for('update');
        if (!locked || locked.finishedAt) throw new ExamError('L’épreuve est terminée : cette réponse n’a pas été prise en compte.');
        const values = { code, result, scoreMille, checks, updatedAt: receivedAt };
        await tx
          .insert(examAnswers)
          .values({ attemptId: attempt.id, slug, ...values })
          .onConflictDoUpdate({ target: [examAnswers.attemptId, examAnswers.slug], set: values, setWhere: lte(examAnswers.updatedAt, receivedAt) });
      }),
    );
    return liveResult(result);
  }

  /** Termine la tentative en cours (à la demande de l'apprenant). */
  async finish(learnerId: string, exam: Exam, now = new Date()): Promise<AttemptRow> {
    const [attempt] = await this.db
      .select()
      .from(examAttempts)
      .where(and(eq(examAttempts.learnerId, learnerId), eq(examAttempts.level, exam.level), isNull(examAttempts.finishedAt)));
    if (!attempt) throw new ExamError('Aucune tentative en cours.');
    return this.close(attempt, exam, new Date(Math.min(now.getTime(), attempt.deadline.getTime())));
  }

  /** Termine d'office une tentative dont le temps (plus la marge) est écoulé. */
  private async expire(learnerId: string, exam: Exam, now: Date): Promise<void> {
    const [attempt] = await this.db
      .select()
      .from(examAttempts)
      .where(and(eq(examAttempts.learnerId, learnerId), eq(examAttempts.level, exam.level), isNull(examAttempts.finishedAt)));
    if (attempt && now.getTime() > attempt.deadline.getTime() + GRACE_MS) await this.close(attempt, exam, attempt.deadline);
  }

  private async close(attempt: AttemptRow, exam: Exam, finishedAt: Date): Promise<AttemptRow> {
    return retryTransient(() =>
      this.db.transaction(async (tx) => {
        const [locked] = await tx.select().from(examAttempts).where(eq(examAttempts.id, attempt.id)).for('update');
        if (!locked) throw new ExamError('Tentative introuvable.');
        if (locked.finishedAt) return locked;
        const answers = await tx.select().from(examAnswers).where(eq(examAnswers.attemptId, attempt.id));
        const bySlug = new Map(answers.map((a) => [a.slug, a.scoreMille]));
        const total = locked.subjects.reduce((sum, slug) => sum + (bySlug.get(slug) ?? 0), 0);
        const scoreMille = locked.subjects.length ? Math.floor(total / locked.subjects.length) : 0;
        const passed = scoreMille >= exam.passPercent * 10;
        const [row] = await tx.update(examAttempts).set({ finishedAt, scoreMille, passed }).where(eq(examAttempts.id, attempt.id)).returning();
        if (passed)
          await tx
            .insert(learnerLevels)
            .values({ learnerId: locked.learnerId, level: exam.level, obtainedAt: finishedAt, attemptId: locked.id })
            .onConflictDoNothing();
        return row ?? locked;
      }),
    );
  }
}
