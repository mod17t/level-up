// Double authentification : code TOTP (application d'authentification) ou code de secours, demandé après le mot de
// passe. Une connexion en attente du code dure 5 minutes et accepte 5 essais ; en plus, 10 codes faux par compte et
// par quart d'heure bloquent la vérification (un attaquant qui connaît le mot de passe ne peut pas essayer le million
// de codes possibles en recommençant la connexion).
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { and, count, eq, gt, isNull, lt, sql } from 'drizzle-orm';
import type { Db } from '../../db';
import { learners, loginAttempts, pendingLogins, recoveryCodes, totpSecrets } from '../../db/schema';
import { newSecret, otpauthUri, verifyTotp } from './totp.ts';
import type { Learner } from './types';

export const PENDING_DURATION = 5 * 60 * 1000;
const PENDING_ATTEMPTS = 5;
const FAILURE_WINDOW = 15 * 60 * 1000;
const FAILURES_PER_ACCOUNT = 10;
export const RECOVERY_COUNT = 10;
export const ISSUER = 'Level Up';
const TOO_MANY_CODES = 'Trop de codes faux. Réessaie dans un quart d’heure.';
const TOO_MANY_TRIES = 'Trop d’essais : saisis à nouveau ton mot de passe.';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const failureKey = (learnerId: string) => `2fa:${sha256(learnerId).slice(0, 40)}`;

/** Code de secours : 10 caractères base32 (50 bits), affichés en deux groupes : « ABCDE-FGHIJ ». */
function newRecoveryCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(10);
  const chars = [...bytes].map((b) => alphabet[b & 31]).join('');
  return `${chars.slice(0, 5)}-${chars.slice(5)}`;
}
const normalizeRecovery = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

export type SecondFactorResult = { ok: true; learner: Learner } | { ok: false; error: string; restart?: boolean };

export class SecondFactorService {
  constructor(private readonly db: Db) {}

  async status(learnerId: string): Promise<{ enabled: boolean; pending: boolean; recoveryLeft: number }> {
    const [row] = await this.db.select().from(totpSecrets).where(eq(totpSecrets.learnerId, learnerId));
    const [codes] = await this.db
      .select({ n: count() })
      .from(recoveryCodes)
      .where(and(eq(recoveryCodes.learnerId, learnerId), isNull(recoveryCodes.usedAt)));
    return { enabled: Boolean(row?.enabledAt), pending: Boolean(row && !row.enabledAt), recoveryLeft: codes?.n ?? 0 };
  }

  async isEnabled(learnerId: string): Promise<boolean> {
    return (await this.status(learnerId)).enabled;
  }

  /** Prépare un nouveau secret (en attente de confirmation). Refusé si la double authentification est déjà active. */
  async begin(learner: Learner): Promise<{ secret: string; uri: string }> {
    if (await this.isEnabled(learner.id)) throw new Error('La double authentification est déjà active.');
    const secret = newSecret();
    await this.db
      .insert(totpSecrets)
      .values({ learnerId: learner.id, secret })
      .onConflictDoUpdate({ target: totpSecrets.learnerId, set: { secret, enabledAt: null, lastCounter: 0, createdAt: new Date() } });
    return { secret, uri: otpauthUri(ISSUER, learner.email, secret) };
  }

  /** Secret en attente (pour réafficher le QR code tant qu'il n'est pas confirmé). */
  async pendingSecret(learner: Learner): Promise<{ secret: string; uri: string } | null> {
    const [row] = await this.db.select().from(totpSecrets).where(eq(totpSecrets.learnerId, learner.id));
    if (!row || row.enabledAt) return null;
    return { secret: row.secret, uri: otpauthUri(ISSUER, learner.email, row.secret) };
  }

  /** Confirme avec un premier code : active la double authentification et renvoie les codes de secours (une fois). */
  async confirm(learnerId: string, code: string, now = new Date()): Promise<string[] | null> {
    const [row] = await this.db.select().from(totpSecrets).where(eq(totpSecrets.learnerId, learnerId));
    if (!row || row.enabledAt) return null;
    const counter = verifyTotp(row.secret, code, now, row.lastCounter);
    if (counter === null) return null;
    await this.db.update(totpSecrets).set({ enabledAt: now, lastCounter: counter }).where(eq(totpSecrets.learnerId, learnerId));
    return this.regenerateRecovery(learnerId);
  }

  /** Remplace tous les codes de secours. Les anciens ne servent plus. */
  async regenerateRecovery(learnerId: string): Promise<string[]> {
    const codes = Array.from({ length: RECOVERY_COUNT }, newRecoveryCode);
    await this.db.delete(recoveryCodes).where(eq(recoveryCodes.learnerId, learnerId));
    await this.db.insert(recoveryCodes).values(codes.map((c) => ({ learnerId, codeHash: sha256(normalizeRecovery(c)) })));
    return codes;
  }

  async disable(learnerId: string): Promise<void> {
    await this.db.delete(totpSecrets).where(eq(totpSecrets.learnerId, learnerId));
    await this.db.delete(recoveryCodes).where(eq(recoveryCodes.learnerId, learnerId));
  }

  /**
   * Vérifie un code TOTP ou un code de secours (consommé). Compte les échecs et bloque après 10 par quart d'heure.
   * Renvoie null si le code est bon, sinon le message d'erreur.
   *
   * L'essai est enregistré comme un échec AVANT la vérification, puis recompté (comme `IdentityService.authenticate`) :
   * des requêtes simultanées ne peuvent pas toutes passer le contrôle avant que la première ne soit comptée. Un bon
   * code efface ensuite son enregistrement.
   */
  async checkCode(learnerId: string, code: string, now = new Date()): Promise<string | null> {
    if ((await this.failures(learnerId, now)) >= FAILURES_PER_ACCOUNT) return TOO_MANY_CODES;
    const [attempt] = await this.db
      .insert(loginAttempts)
      .values({ key: failureKey(learnerId), at: now })
      .returning({ id: loginAttempts.id });
    if ((await this.failures(learnerId, now)) > FAILURES_PER_ACCOUNT) return TOO_MANY_CODES;
    if (!(await this.acceptCode(learnerId, code, now))) return 'Code incorrect.';
    if (attempt) await this.db.delete(loginAttempts).where(eq(loginAttempts.id, attempt.id));
    return null;
  }

  private async acceptCode(learnerId: string, code: string, now: Date): Promise<boolean> {
    const [row] = await this.db.select().from(totpSecrets).where(eq(totpSecrets.learnerId, learnerId));
    if (!row?.enabledAt) return false;
    const counter = verifyTotp(row.secret, code, now, row.lastCounter);
    if (counter !== null) {
      // Mise à jour conditionnelle : deux requêtes simultanées avec le même code ne passent pas toutes les deux.
      const updated = await this.db
        .update(totpSecrets)
        .set({ lastCounter: counter })
        .where(and(eq(totpSecrets.learnerId, learnerId), lt(totpSecrets.lastCounter, counter)))
        .returning({ id: totpSecrets.learnerId });
      return updated.length === 1;
    }
    const normalized = normalizeRecovery(code);
    if (normalized.length !== 10) return false;
    const hash = sha256(normalized);
    const candidates = await this.db
      .select()
      .from(recoveryCodes)
      .where(and(eq(recoveryCodes.learnerId, learnerId), isNull(recoveryCodes.usedAt)));
    const match = candidates.find((c) => timingSafeEqual(Buffer.from(c.codeHash), Buffer.from(hash)));
    if (!match) return false;
    const used = await this.db
      .update(recoveryCodes)
      .set({ usedAt: now })
      .where(and(eq(recoveryCodes.id, match.id), isNull(recoveryCodes.usedAt)))
      .returning({ id: recoveryCodes.id });
    return used.length === 1;
  }

  /** Codes faux enregistrés pour ce compte dans le dernier quart d'heure. */
  private async failures(learnerId: string, now: Date): Promise<number> {
    const since = new Date(now.getTime() - FAILURE_WINDOW);
    const [row] = await this.db
      .select({ n: count() })
      .from(loginAttempts)
      .where(and(eq(loginAttempts.key, failureKey(learnerId)), gt(loginAttempts.at, since)));
    return row?.n ?? 0;
  }

  /** Mot de passe validé : crée la connexion en attente du code et renvoie son jeton (cookie). */
  async startPending(learnerId: string, now = new Date()): Promise<string> {
    await this.db.delete(pendingLogins).where(lt(pendingLogins.expiresAt, now));
    const token = randomBytes(32).toString('base64url');
    await this.db.insert(pendingLogins).values({ id: sha256(token), learnerId, expiresAt: new Date(now.getTime() + PENDING_DURATION) });
    return token;
  }

  async hasPending(token: string, now = new Date()): Promise<boolean> {
    const [row] = await this.db
      .select()
      .from(pendingLogins)
      .where(eq(pendingLogins.id, sha256(token)));
    return Boolean(row && row.expiresAt > now);
  }

  /** Termine une connexion en attente avec un code. `restart` : il faut ressaisir le mot de passe. */
  async completePending(token: string, code: string, now = new Date()): Promise<SecondFactorResult> {
    const id = sha256(token);
    // L'essai est compté AVANT la vérification, par une incrémentation atomique : des requêtes simultanées sur la même
    // connexion en attente ne peuvent pas vérifier plus de PENDING_ATTEMPTS codes.
    const [row] = await this.db
      .update(pendingLogins)
      .set({ attempts: sql`${pendingLogins.attempts} + 1` })
      .where(eq(pendingLogins.id, id))
      .returning();
    if (!row || row.expiresAt <= now) {
      if (row) await this.db.delete(pendingLogins).where(eq(pendingLogins.id, id));
      return { ok: false, error: 'Cette connexion a expiré : saisis à nouveau ton mot de passe.', restart: true };
    }
    if (row.attempts > PENDING_ATTEMPTS) {
      await this.db.delete(pendingLogins).where(eq(pendingLogins.id, id));
      return { ok: false, error: TOO_MANY_TRIES, restart: true };
    }
    const error = await this.checkCode(row.learnerId, code, now);
    if (error) {
      if (row.attempts >= PENDING_ATTEMPTS) {
        await this.db.delete(pendingLogins).where(eq(pendingLogins.id, id));
        return { ok: false, error: TOO_MANY_TRIES, restart: true };
      }
      return { ok: false, error };
    }
    // Usage unique : seule la requête qui supprime effectivement la connexion en attente ouvre une session.
    const consumed = await this.db.delete(pendingLogins).where(eq(pendingLogins.id, id)).returning({ id: pendingLogins.id });
    if (consumed.length !== 1) return { ok: false, error: 'Cette connexion a expiré : saisis à nouveau ton mot de passe.', restart: true };
    const [learner] = await this.db.select({ id: learners.id, email: learners.email }).from(learners).where(eq(learners.id, row.learnerId));
    if (!learner) return { ok: false, error: 'Compte introuvable.', restart: true };
    return { ok: true, learner };
  }
}
