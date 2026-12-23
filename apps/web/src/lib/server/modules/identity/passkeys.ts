// Clés d'accès (passkeys, WebAuthn) : connexion sans mot de passe, résistante à l'hameçonnage. La clé est liée au
// domaine du site (rpID) et la vérification de l'utilisateur (empreinte, visage, code de l'appareil) est exigée :
// une clé d'accès vaut donc mot de passe et second facteur à la fois.
import { createHash, randomBytes } from 'node:crypto';
import { and, count, desc, eq, lt, notInArray } from 'drizzle-orm';
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  type RegistrationResponseJSON,
} from '@simplewebauthn/server';
import type { Db } from '../../db';
import { authChallenges, learners, passkeys } from '../../db/schema';
import type { Learner } from './types';

const CHALLENGE_DURATION = 5 * 60 * 1000;
/**
 * Défis de connexion en attente gardés au plus : la route est publique, on borne ce qu'elle peut écrire en base.
 * Au-delà, les plus anciens sont effacés au lieu de refuser les nouveaux : un afflux de demandes ne peut pas empêcher
 * la personne légitime d'obtenir un défi (il faudrait en plus l'effacer pendant les quelques secondes de sa
 * cérémonie). Le quota par adresse IP (IdentityService.allowPasskeyOptions) limite d'abord chaque client.
 */
export const MAX_OPEN_LOGIN_CHALLENGES = 500;
export const MAX_PASSKEYS = 10;
export const MAX_PASSKEY_NAME = 60;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const toB64url = (bytes: Uint8Array) => Buffer.from(bytes).toString('base64url');
const fromB64url = (text: string) => new Uint8Array(Buffer.from(text, 'base64url'));

/** Le site tel que le voit le navigateur : rpID (nom de domaine) et origine attendue. */
export interface RelyingParty {
  id: string;
  origin: string;
}

export class PasskeyError extends Error {}

export interface PasskeyView {
  id: string;
  name: string;
  createdAt: Date;
  lastUsedAt: Date | null;
  backedUp: boolean;
}

export class PasskeyService {
  constructor(private readonly db: Db) {}

  async list(learnerId: string): Promise<PasskeyView[]> {
    const rows = await this.db.select().from(passkeys).where(eq(passkeys.learnerId, learnerId)).orderBy(passkeys.createdAt);
    return rows.map(({ id, name, createdAt, lastUsedAt, backedUp }) => ({ id, name, createdAt, lastUsedAt, backedUp }));
  }

  async remove(learnerId: string, id: string): Promise<boolean> {
    const deleted = await this.db
      .delete(passkeys)
      .where(and(eq(passkeys.learnerId, learnerId), eq(passkeys.id, id)))
      .returning({ id: passkeys.id });
    return deleted.length === 1;
  }

  private async saveChallenge(kind: 'register' | 'login', challenge: string, learnerId: string | null, now: Date): Promise<string> {
    // Ménage : les défis expirés ne servent plus.
    await this.db.delete(authChallenges).where(lt(authChallenges.expiresAt, now));
    const token = randomBytes(32).toString('base64url');
    await this.db.insert(authChallenges).values({ id: sha256(token), kind, challenge, learnerId, expiresAt: new Date(now.getTime() + CHALLENGE_DURATION) });
    if (kind === 'login') {
      const [open] = await this.db.select({ n: count() }).from(authChallenges).where(eq(authChallenges.kind, 'login'));
      if ((open?.n ?? 0) > MAX_OPEN_LOGIN_CHALLENGES) {
        // On ne garde que les plus récents (le défi qui vient d'être créé en fait partie).
        const newest = this.db
          .select({ id: authChallenges.id })
          .from(authChallenges)
          .where(eq(authChallenges.kind, 'login'))
          .orderBy(desc(authChallenges.expiresAt))
          .limit(MAX_OPEN_LOGIN_CHALLENGES);
        await this.db.delete(authChallenges).where(and(eq(authChallenges.kind, 'login'), notInArray(authChallenges.id, newest)));
      }
    }
    return token;
  }

  /** Lit et supprime le défi (usage unique). */
  private async takeChallenge(token: string, kind: 'register' | 'login', now: Date) {
    const [row] = await this.db
      .delete(authChallenges)
      .where(eq(authChallenges.id, sha256(token)))
      .returning();
    if (!row || row.kind !== kind || row.expiresAt <= now) throw new PasskeyError('Cette demande a expiré. Recommence.');
    return row;
  }

  async registrationOptions(learner: Learner, rp: RelyingParty, now = new Date()): Promise<{ options: PublicKeyCredentialCreationOptionsJSON; token: string }> {
    const existing = await this.db.select().from(passkeys).where(eq(passkeys.learnerId, learner.id));
    if (existing.length >= MAX_PASSKEYS) throw new PasskeyError(`${MAX_PASSKEYS} clés d’accès au plus : supprimes-en une d’abord.`);
    const options = await generateRegistrationOptions({
      rpName: 'Level Up',
      rpID: rp.id,
      userName: learner.email,
      userDisplayName: learner.email,
      // Identifiant opaque et stable de l'utilisateur pour l'authentificateur (jamais l'e-mail).
      userID: new Uint8Array(createHash('sha256').update(`level-up:${learner.id}`).digest()),
      attestationType: 'none',
      excludeCredentials: existing.map((p) => ({ id: p.id, transports: p.transports })),
      authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
    });
    return { options, token: await this.saveChallenge('register', options.challenge, learner.id, now) };
  }

  async register(learner: Learner, token: string, response: RegistrationResponseJSON, name: string, rp: RelyingParty, now = new Date()): Promise<PasskeyView> {
    const challenge = await this.takeChallenge(token, 'register', now);
    if (challenge.learnerId !== learner.id) throw new PasskeyError('Cette demande ne correspond pas à ta session.');
    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response,
        expectedChallenge: challenge.challenge,
        expectedOrigin: rp.origin,
        expectedRPID: rp.id,
        requireUserVerification: true,
      });
    } catch {
      throw new PasskeyError('La clé d’accès n’a pas pu être vérifiée.');
    }
    if (!verification.verified) throw new PasskeyError('La clé d’accès n’a pas pu être vérifiée.');
    const info = verification.registrationInfo;
    const cleanName = name.trim().slice(0, MAX_PASSKEY_NAME) || 'Clé d’accès';
    const [row] = await this.db
      .insert(passkeys)
      .values({
        id: info.credential.id,
        learnerId: learner.id,
        publicKey: toB64url(info.credential.publicKey),
        counter: info.credential.counter,
        transports: info.credential.transports ?? [],
        name: cleanName,
        backedUp: info.credentialBackedUp,
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning();
    if (!row) throw new PasskeyError('Cette clé d’accès est déjà enregistrée.');
    return { id: row.id, name: row.name, createdAt: row.createdAt, lastUsedAt: null, backedUp: row.backedUp };
  }

  /** Options de connexion : clés découvrables, sans liste de clés (on ne révèle aucun identifiant). */
  async authenticationOptions(rp: RelyingParty, now = new Date()): Promise<{ options: PublicKeyCredentialRequestOptionsJSON; token: string }> {
    const options = await generateAuthenticationOptions({ rpID: rp.id, userVerification: 'required' });
    return { options, token: await this.saveChallenge('login', options.challenge, null, now) };
  }

  async authenticate(token: string, response: AuthenticationResponseJSON, rp: RelyingParty, now = new Date()): Promise<Learner> {
    const challenge = await this.takeChallenge(token, 'login', now);
    const [key] = await this.db
      .select()
      .from(passkeys)
      .where(eq(passkeys.id, String(response?.id ?? '')));
    if (!key) throw new PasskeyError('Clé d’accès inconnue : elle a peut-être été supprimée.');
    let verification;
    try {
      verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge: challenge.challenge,
        expectedOrigin: rp.origin,
        expectedRPID: rp.id,
        credential: { id: key.id, publicKey: fromB64url(key.publicKey), counter: key.counter, transports: key.transports },
        requireUserVerification: true,
      });
    } catch {
      throw new PasskeyError('La clé d’accès n’a pas pu être vérifiée.');
    }
    if (!verification.verified) throw new PasskeyError('La clé d’accès n’a pas pu être vérifiée.');
    await this.db.update(passkeys).set({ counter: verification.authenticationInfo.newCounter, lastUsedAt: now }).where(eq(passkeys.id, key.id));
    const [learner] = await this.db.select({ id: learners.id, email: learners.email }).from(learners).where(eq(learners.id, key.learnerId));
    if (!learner) throw new PasskeyError('Compte introuvable.');
    return learner;
  }
}
