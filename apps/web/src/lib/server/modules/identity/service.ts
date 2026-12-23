import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, lt, count, inArray, ne } from 'drizzle-orm';
import type { Db } from '../../db';
import { learners, sessions, loginAttempts, pendingLogins } from '../../db/schema';
import { hashPassword, verifyPassword, passwordProblem, MAX_PASSWORD_LENGTH } from './password';
import { normalizeClientAddress } from './client-address';
import type { Learner, Session } from './types';

const DAY = 24 * 60 * 60 * 1000;
export const SESSION_DURATION = 30 * DAY;
const RENEW_BEFORE = 15 * DAY;
/** Durée de vie absolue d'une session, renouvellements compris : au-delà, il faut se reconnecter. */
export const SESSION_MAX_AGE = 90 * DAY;
const FAILURE_WINDOW = 15 * 60 * 1000;
/** Longueur maximale d'une adresse e-mail (RFC 5321). */
export const MAX_EMAIL_LENGTH = 254;

/**
 * Limites de tentatives sur 15 minutes :
 * - paire adresse IP + e-mail : 5 échecs (le cas normal d'une faute de frappe répétée) ;
 * - adresse IP seule : 20 échecs, quel que soit l'e-mail essayé ;
 * - compte (e-mail) : 50 échecs, quelle que soit l'adresse IP. Cette dernière limite borne une attaque répartie sur
 *   de nombreuses adresses ; en contrepartie, quelqu'un qui connaît l'e-mail peut bloquer les nouvelles connexions
 *   pendant 15 minutes (les sessions déjà ouvertes continuent de fonctionner).
 * - jeton de création du compte : 10 essais par adresse IP.
 * - défis de connexion par clé d'accès (`/login/passkey/options`, route publique qui écrit en base) : 10 par adresse
 *   IP. Le plafond global des défis en attente (passkeys.ts) n'est plus la seule défense.
 */
const LIMITS = { pair: 5, ip: 20, account: 50, setup: 10, passkey: 10 } as const;
type LimitKind = keyof typeof LIMITS;

const TOO_MANY = 'Trop de tentatives. Réessaie dans un quart d’heure.';
const WRONG = 'E-mail ou mot de passe incorrect.';
const CLOSED = 'Un compte existe déjà : les inscriptions sont fermées.';

let dummyHash: Promise<string> | undefined;
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const sessionIdFromToken = (token: string) => sha256(token);
/** Clé de limitation de taille fixe : ni l'e-mail ni l'adresse ne sont stockés en clair, ni recopiés en entier. */
const limitKey = (kind: LimitKind, value: string) => `${kind}:${sha256(value).slice(0, 40)}`;
const normalizeEmail = (email: string) => email.trim().toLowerCase();
const isUniqueViolation = (e: unknown) => {
  const err = e as { code?: string; cause?: { code?: string } } | null;
  return err?.code === '23505' || err?.cause?.code === '23505';
};

export class IdentityService {
  private readonly db: Db;

  constructor(db: Db) {
    this.db = db;
  }

  async hasAnyLearner(): Promise<boolean> {
    const [row] = await this.db.select({ n: count() }).from(learners);
    return (row?.n ?? 0) > 0;
  }

  /**
   * Création du compte unique. Les inscriptions sont fermées ensuite : il ne peut exister qu'un compte.
   * L'unicité est garantie par la base (index learners_singleton_uq), même pour deux requêtes simultanées.
   */
  async createFirstLearner(email: string, password: string): Promise<{ ok: true; learner: Learner } | { ok: false; error: string }> {
    const normalized = normalizeEmail(email);
    // La longueur est vérifiée avant l'expression régulière, dont le coût est quadratique sur une chaîne hostile.
    if (normalized.length > MAX_EMAIL_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))
      return { ok: false, error: "L'adresse e-mail n'est pas valide." };
    const problem = passwordProblem(password);
    if (problem) return { ok: false, error: problem };
    if (await this.hasAnyLearner()) return { ok: false, error: CLOSED };
    const passwordHash = await hashPassword(password);
    try {
      const [row] = await this.db.insert(learners).values({ email: normalized, passwordHash }).returning({ id: learners.id, email: learners.email });
      if (!row) return { ok: false, error: 'Création du compte impossible.' };
      return { ok: true, learner: row };
    } catch (e) {
      if (isUniqueViolation(e)) return { ok: false, error: CLOSED };
      throw e;
    }
  }

  /**
   * Vérifie e-mail et mot de passe, avec des limites de tentatives par paire IP + e-mail, par IP et par compte.
   * `clientAddress` est l'adresse brute du client (`getClientAddress()`).
   */
  async authenticate(email: string, password: string, clientAddress: string | null): Promise<{ ok: true; learner: Learner } | { ok: false; error: string }> {
    const normalized = normalizeEmail(email);
    const ip = normalizeClientAddress(clientAddress);
    const keys = {
      pair: limitKey('pair', `${ip}|${normalized}`),
      ip: limitKey('ip', ip),
      account: limitKey('account', normalized),
    };

    // Les tentatives déjà bloquées ne sont pas enregistrées : elles ne coûtent qu'une lecture.
    if (await this.overLimit(keys, 0)) return { ok: false, error: TOO_MANY };
    // La tentative est enregistrée AVANT la vérification, puis recomptée : des requêtes simultanées ne peuvent pas
    // toutes passer le contrôle avant que la première ne soit comptée.
    const inserted = await this.db
      .insert(loginAttempts)
      .values(Object.values(keys).map((key) => ({ key })))
      .returning({ id: loginAttempts.id });
    if (await this.overLimit(keys, 1)) return { ok: false, error: TOO_MANY };

    // On vérifie un hachage même si le compte n'existe pas, pour ne pas révéler son existence par le temps de réponse.
    const dummy = await (dummyHash ??= hashPassword('mot-de-passe-factice-pour-egaliser-le-temps'));
    const acceptable = normalized.length <= MAX_EMAIL_LENGTH && password.length <= MAX_PASSWORD_LENGTH;
    const [row] = acceptable ? await this.db.select().from(learners).where(eq(learners.email, normalized)) : [];
    let valid = false;
    if (row) valid = await verifyPassword(row.passwordHash, password);
    else if (acceptable) await verifyPassword(dummy, password);
    if (!row || !valid) return { ok: false, error: WRONG };

    await this.db.delete(loginAttempts).where(
      inArray(
        loginAttempts.id,
        inserted.map((r) => r.id),
      ),
    );
    await this.db.delete(loginAttempts).where(eq(loginAttempts.key, keys.pair));
    return { ok: true, learner: { id: row.id, email: row.email } };
  }

  /** Enregistre un essai de jeton de création et dit s'il est autorisé (10 essais par adresse IP et par quart d'heure). */
  allowSetupAttempt(clientAddress: string | null): Promise<boolean> {
    return this.allowByAddress('setup', clientAddress);
  }

  /** Enregistre une demande de défi de clé d'accès et dit si elle est autorisée (10 par adresse IP et par quart d'heure). */
  allowPasskeyOptions(clientAddress: string | null): Promise<boolean> {
    return this.allowByAddress('passkey', clientAddress);
  }

  /** Quota par adresse IP : enregistre la demande, puis recompte (résiste aux requêtes simultanées). */
  private async allowByAddress(kind: 'setup' | 'passkey', clientAddress: string | null): Promise<boolean> {
    const keys = { [kind]: limitKey(kind, normalizeClientAddress(clientAddress)) };
    if (await this.overLimit(keys, 0)) return false;
    await this.db.insert(loginAttempts).values({ key: keys[kind]! });
    return !(await this.overLimit(keys, 1));
  }

  /** Vrai si l'une des clés a atteint sa limite (`extra` : tentatives en cours déjà comptées). */
  private async overLimit(keys: Partial<Record<LimitKind, string>>, extra: number): Promise<boolean> {
    const since = new Date(Date.now() - FAILURE_WINDOW);
    // Ménage au passage : la table ne garde que la fenêtre courante.
    await this.db.delete(loginAttempts).where(lt(loginAttempts.at, since));
    const entries = Object.entries(keys) as [LimitKind, string][];
    const rows = await this.db
      .select({ key: loginAttempts.key, n: count() })
      .from(loginAttempts)
      .where(
        and(
          inArray(
            loginAttempts.key,
            entries.map(([, key]) => key),
          ),
          gt(loginAttempts.at, since),
        ),
      )
      .groupBy(loginAttempts.key);
    const counts = new Map(rows.map((r) => [r.key, r.n]));
    return entries.some(([kind, key]) => (counts.get(key) ?? 0) >= LIMITS[kind] + extra);
  }

  /** Crée une session et renvoie le jeton à placer dans le cookie (jamais stocké en clair). */
  async createSession(learnerId: string, userAgent: string | null): Promise<{ token: string; session: Session }> {
    const token = randomBytes(32).toString('base64url');
    const session = { id: sessionIdFromToken(token), learnerId, expiresAt: new Date(Date.now() + SESSION_DURATION) };
    await this.db.insert(sessions).values({ ...session, userAgent: userAgent?.slice(0, 300) ?? null });
    return { token, session };
  }

  /**
   * Valide un jeton de cookie. Prolonge la session si elle expire dans moins de 15 jours, sans jamais dépasser
   * 90 jours depuis sa création (durée absolue : un jeton volé ne reste pas valable indéfiniment).
   */
  async validateSession(token: string, now = new Date()): Promise<{ learner: Learner; session: Session; renewed: boolean } | null> {
    const id = sessionIdFromToken(token);
    const [row] = await this.db
      .select({ session: sessions, learner: { id: learners.id, email: learners.email } })
      .from(sessions)
      .innerJoin(learners, eq(learners.id, sessions.learnerId))
      .where(eq(sessions.id, id));
    if (!row) return null;
    const hardLimit = row.session.createdAt.getTime() + SESSION_MAX_AGE;
    if (row.session.expiresAt.getTime() <= now.getTime() || hardLimit <= now.getTime()) {
      await this.db.delete(sessions).where(eq(sessions.id, id));
      return null;
    }
    let renewed = false;
    if (row.session.expiresAt.getTime() - now.getTime() < RENEW_BEFORE) {
      const next = Math.min(now.getTime() + SESSION_DURATION, hardLimit);
      if (next > row.session.expiresAt.getTime()) {
        row.session.expiresAt = new Date(next);
        await this.db.update(sessions).set({ expiresAt: row.session.expiresAt }).where(eq(sessions.id, id));
        renewed = true;
      }
    }
    const { id: sid, learnerId, expiresAt } = row.session;
    return { learner: row.learner, session: { id: sid, learnerId, expiresAt }, renewed };
  }

  /** Nombre de sessions ouvertes du compte, en dehors de `keepSessionId`. */
  async otherSessionCount(learnerId: string, keepSessionId: string): Promise<number> {
    const [row] = await this.db
      .select({ n: count() })
      .from(sessions)
      .where(and(eq(sessions.learnerId, learnerId), ne(sessions.id, keepSessionId), gt(sessions.expiresAt, new Date())));
    return row?.n ?? 0;
  }

  /**
   * Ferme toutes les sessions du compte sauf `keepSessionId` (la session courante), ainsi que les connexions en
   * attente du second facteur. Renvoie le nombre de sessions fermées.
   */
  async revokeOtherSessions(learnerId: string, keepSessionId: string): Promise<number> {
    const deleted = await this.db
      .delete(sessions)
      .where(and(eq(sessions.learnerId, learnerId), ne(sessions.id, keepSessionId)))
      .returning({ id: sessions.id });
    await this.db.delete(pendingLogins).where(eq(pendingLogins.learnerId, learnerId));
    return deleted.length;
  }

  /**
   * Change la phrase de passe : l'actuelle est exigée (avec les mêmes limites de tentatives que la connexion), la
   * nouvelle suit les règles de la création du compte. `secondCheck` (double authentification active) vérifie le code
   * après la phrase de passe et renvoie un message d'erreur, ou null. Les autres sessions sont fermées.
   */
  async changePassword(
    learner: Learner,
    current: string,
    next: string,
    keepSessionId: string,
    clientAddress: string | null,
    secondCheck?: () => Promise<string | null>,
  ): Promise<{ ok: true; revoked: number } | { ok: false; error: string }> {
    // Règles vérifiées d'abord : une saisie à corriger ne consomme ni essai ni code.
    const problem = passwordProblem(next);
    if (problem) return { ok: false, error: problem };
    if (next === current) return { ok: false, error: 'La nouvelle phrase de passe doit être différente de l’actuelle.' };
    const check = await this.authenticate(learner.email, current, clientAddress);
    if (!check.ok) return { ok: false, error: check.error === WRONG ? 'Phrase de passe actuelle incorrecte.' : check.error };
    const codeError = await secondCheck?.();
    if (codeError) return { ok: false, error: codeError };
    await this.db
      .update(learners)
      .set({ passwordHash: await hashPassword(next) })
      .where(eq(learners.id, learner.id));
    return { ok: true, revoked: await this.revokeOtherSessions(learner.id, keepSessionId) };
  }

  async invalidateSession(sessionId: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.id, sessionId));
  }

  async purgeExpired(): Promise<void> {
    await this.db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
    await this.db.delete(loginAttempts).where(lt(loginAttempts.at, new Date(Date.now() - FAILURE_WINDOW)));
  }
}
