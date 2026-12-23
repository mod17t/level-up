// Tests de sécurité du module d'identité.
import { beforeEach, describe, expect, it } from 'vitest';
import { count } from 'drizzle-orm';
import { createDb, type Db } from '../../db/index.ts';
import { learners, loginAttempts, pendingLogins } from '../../db/schema.ts';
import { IdentityService, SESSION_MAX_AGE } from './service.ts';
import { SecondFactorService } from './second-factor.ts';
import { clientAddressFrom, normalizeClientAddress } from './client-address.ts';

const PASSWORD = 'une phrase de passe longue';
const TOO_MANY = 'Trop de tentatives. Réessaie dans un quart d’heure.';
const WRONG = 'E-mail ou mot de passe incorrect.';

let db: Db;
let identity: IdentityService;
beforeEach(async () => {
  db = await createDb(undefined, `${process.cwd()}/drizzle`);
  identity = new IdentityService(db);
});

describe('création du compte unique', () => {
  it('deux créations simultanées ne produisent jamais deux comptes (SW-01)', async () => {
    const results = await Promise.all([
      identity.createFirstLearner('moi@example.com', PASSWORD),
      identity.createFirstLearner('intrus@example.com', PASSWORD),
      identity.createFirstLearner('autre@example.com', PASSWORD),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    const [row] = await db.select({ n: count() }).from(learners);
    expect(row?.n).toBe(1);
    for (const r of results.filter((r) => !r.ok)) expect(r).toEqual({ ok: false, error: 'Un compte existe déjà : les inscriptions sont fermées.' });
  });

  it('refuse une adresse démesurée sans y passer de temps (SW-07, expression régulière quadratique)', async () => {
    const started = Date.now();
    // Sans borne, cette chaîne coûte plusieurs dizaines de secondes à l'expression de validation (temps quadratique).
    const r = await identity.createFirstLearner(`a@${'.'.repeat(200_000)}@x`, PASSWORD);
    expect(r.ok).toBe(false);
    expect(Date.now() - started).toBeLessThan(1000);
  });
});

describe('limite des tentatives de connexion', () => {
  beforeEach(async () => {
    await identity.createFirstLearner('moi@example.com', PASSWORD);
  });

  it('des tentatives simultanées ne dépassent pas la limite de 5 (SW-02, course)', async () => {
    const results = await Promise.all(Array.from({ length: 25 }, () => identity.authenticate('moi@example.com', 'mauvais mot de passe', '203.0.113.7')));
    const verified = results.filter((r) => !r.ok && r.error === WRONG).length;
    expect(verified).toBeLessThanOrEqual(5);
    expect(results.every((r) => !r.ok)).toBe(true);
  });

  it('changer d’adresse IP ne permet pas d’essayer indéfiniment sur le compte (SW-03)', async () => {
    let blocked = 0;
    for (let i = 0; i < 60; i++) {
      const r = await identity.authenticate('moi@example.com', 'mauvais', `198.51.100.${i}`);
      if (!r.ok && r.error === TOO_MANY) blocked++;
    }
    expect(blocked).toBeGreaterThan(0);
    // Le compte est bloqué pour tout le monde, quelle que soit l'adresse, même avec le bon mot de passe.
    expect(await identity.authenticate('moi@example.com', PASSWORD, '192.0.2.1')).toEqual({
      ok: false,
      error: TOO_MANY,
    });
  });

  it('varier l’e-mail depuis une même adresse IP est aussi limité (SW-03)', async () => {
    const results = [];
    for (let i = 0; i < 30; i++) results.push(await identity.authenticate(`inconnu${i}@example.com`, 'x', '203.0.113.9'));
    expect(results.at(-1)).toEqual({ ok: false, error: TOO_MANY });
    // Une autre adresse IP n'est pas concernée.
    expect((await identity.authenticate('moi@example.com', PASSWORD, '203.0.113.10')).ok).toBe(true);
  });

  it('casse et espaces de l’e-mail ne contournent pas la limite (SW-03)', async () => {
    const variants = ['moi@example.com', 'MOI@example.com', ' moi@example.com', 'Moi@Example.Com ', 'moi@EXAMPLE.com', 'mOi@example.com'];
    for (const v of variants) await identity.authenticate(v, 'mauvais', '203.0.113.7');
    expect(await identity.authenticate('moi@example.com', PASSWORD, '203.0.113.7')).toEqual({
      ok: false,
      error: TOO_MANY,
    });
  });

  it('les adresses IPv6 d’un même /64 comptent comme une seule (SW-03)', async () => {
    for (let i = 0; i < 6; i++) await identity.authenticate('moi@example.com', 'mauvais', `2001:db8:1:2::${i.toString(16)}`);
    expect(await identity.authenticate('moi@example.com', PASSWORD, '2001:db8:1:2:ffff::1')).toEqual({
      ok: false,
      error: TOO_MANY,
    });
  });

  it('un e-mail de 1 Mo n’est pas recopié dans la base à chaque échec (SW-04)', async () => {
    const huge = `${'a'.repeat(1_000_000)}@example.com`;
    for (let i = 0; i < 3; i++) await identity.authenticate(`${i}${huge}`, 'x', '203.0.113.7');
    const rows = await db.select({ key: loginAttempts.key }).from(loginAttempts);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.key.length).toBeLessThan(100);
  });

  it('un mot de passe démesuré est refusé comme un mauvais mot de passe', async () => {
    expect(await identity.authenticate('moi@example.com', 'x'.repeat(1_000_000), '203.0.113.7')).toEqual({
      ok: false,
      error: WRONG,
    });
  });

  it('une connexion réussie remet à zéro le compteur de la paire IP + e-mail', async () => {
    for (let i = 0; i < 4; i++) await identity.authenticate('moi@example.com', 'mauvais', '203.0.113.7');
    expect((await identity.authenticate('moi@example.com', PASSWORD, '203.0.113.7')).ok).toBe(true);
    for (let i = 0; i < 4; i++) await identity.authenticate('moi@example.com', 'mauvais', '203.0.113.7');
    expect((await identity.authenticate('moi@example.com', PASSWORD, '203.0.113.7')).ok).toBe(true);
  });
});

describe('jeton de création du compte', () => {
  it('les essais de jeton sont limités par adresse IP (SW-06)', async () => {
    const allowed = [];
    for (let i = 0; i < 15; i++) allowed.push(await identity.allowSetupAttempt('203.0.113.7'));
    expect(allowed.filter(Boolean)).toHaveLength(10);
    expect(await identity.allowSetupAttempt('203.0.113.8')).toBe(true);
  });
});

describe('adresse du client', () => {
  it('normalise les adresses venant de x-forwarded-for', () => {
    expect(normalizeClientAddress('203.0.113.7')).toBe('203.0.113.7');
    // Liste : la valeur la plus à droite (ajoutée par le proxy le plus proche), jamais la première, que le client
    // peut choisir librement.
    expect(normalizeClientAddress(' 6.6.6.6 , 203.0.113.7')).toBe('203.0.113.7');
    expect(normalizeClientAddress('::ffff:203.0.113.7')).toBe('203.0.113.7');
    expect(normalizeClientAddress('2001:DB8:1:2:3:4:5:6')).toBe('2001:db8:1:2::/64');
    expect(normalizeClientAddress('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(normalizeClientAddress('')).toBe('inconnue');
    expect(normalizeClientAddress(null)).toBe('inconnue');
  });
});

describe('source de l’adresse du client', () => {
  const headers = new Headers({ 'x-vercel-forwarded-for': '203.0.113.7', 'x-forwarded-for': '6.6.6.6, 203.0.113.7' });

  it('sur Vercel, lit l’en-tête posé par le réseau de Vercel', () => {
    expect(clientAddressFrom(headers, () => '6.6.6.6', true)).toBe('203.0.113.7');
  });

  it('hors de Vercel, ignore cet en-tête, qu’un client pourrait envoyer lui-même', () => {
    expect(clientAddressFrom(headers, () => '127.0.0.1', false)).toBe('127.0.0.1');
    const unavailable = () => {
      throw new Error('indisponible');
    };
    expect(clientAddressFrom(new Headers(), unavailable, false)).toBeNull();
  });
});

describe('phrase de passe et sessions (SITE-10)', () => {
  const DAY = 24 * 3600 * 1000;
  let learner: { id: string; email: string };
  beforeEach(async () => {
    const created = await identity.createFirstLearner('moi@example.com', PASSWORD);
    if (!created.ok) throw new Error(created.error);
    learner = created.learner;
  });

  it('changer la phrase de passe exige l’actuelle, suit les règles de création et ferme les autres sessions', async () => {
    const mine = await identity.createSession(learner.id, 'ce navigateur');
    const other = await identity.createSession(learner.id, 'un autre appareil');
    await new SecondFactorService(db).startPending(learner.id);
    const NEW = 'une toute nouvelle phrase de passe';
    expect(await identity.changePassword(learner, 'mauvaise phrase', NEW, mine.session.id, '203.0.113.7')).toEqual({
      ok: false,
      error: 'Phrase de passe actuelle incorrecte.',
    });
    expect(await identity.changePassword(learner, PASSWORD, 'trop court', mine.session.id, '203.0.113.7')).toMatchObject({ ok: false, error: /12 caractères/ });
    expect(await identity.changePassword(learner, PASSWORD, PASSWORD, mine.session.id, '203.0.113.7')).toMatchObject({ ok: false, error: /différente/ });
    // Le code du second facteur est vérifié après la phrase de passe.
    expect(await identity.changePassword(learner, PASSWORD, NEW, mine.session.id, '203.0.113.7', async () => 'Code incorrect.')).toEqual({
      ok: false,
      error: 'Code incorrect.',
    });
    expect(await identity.otherSessionCount(learner.id, mine.session.id)).toBe(1);
    expect(await identity.changePassword(learner, PASSWORD, NEW, mine.session.id, '203.0.113.7', async () => null)).toEqual({ ok: true, revoked: 1 });
    expect(await identity.validateSession(other.token)).toBeNull();
    expect((await identity.validateSession(mine.token))?.learner.id).toBe(learner.id);
    expect(await db.select().from(pendingLogins)).toHaveLength(0);
    expect((await identity.authenticate('moi@example.com', PASSWORD, '192.0.2.1')).ok).toBe(false);
    expect((await identity.authenticate('moi@example.com', NEW, '192.0.2.1')).ok).toBe(true);
  });

  it('les essais de phrase actuelle sont limités comme la connexion', async () => {
    const mine = await identity.createSession(learner.id, null);
    for (let i = 0; i < 5; i++) await identity.changePassword(learner, 'mauvaise phrase', 'une toute nouvelle phrase', mine.session.id, '203.0.113.7');
    expect(await identity.changePassword(learner, PASSWORD, 'une toute nouvelle phrase', mine.session.id, '203.0.113.7')).toEqual({
      ok: false,
      error: TOO_MANY,
    });
  });

  it('déconnecter les autres sessions garde la session courante', async () => {
    const mine = await identity.createSession(learner.id, null);
    const a = await identity.createSession(learner.id, null);
    const b = await identity.createSession(learner.id, null);
    expect(await identity.revokeOtherSessions(learner.id, mine.session.id)).toBe(2);
    expect(await identity.validateSession(a.token)).toBeNull();
    expect(await identity.validateSession(b.token)).toBeNull();
    expect(await identity.validateSession(mine.token)).not.toBeNull();
    expect(await identity.otherSessionCount(learner.id, mine.session.id)).toBe(0);
  });

  it('une session renouvelée ne dépasse jamais 90 jours depuis sa création', async () => {
    const { token } = await identity.createSession(learner.id, null);
    const created = Date.now();
    const at = (days: number) => new Date(created + days * DAY);
    // Utilisée régulièrement : renouvelée, mais plafonnée à 90 jours.
    for (const d of [20, 40, 60, 80]) expect(await identity.validateSession(token, at(d))).not.toBeNull();
    const last = await identity.validateSession(token, at(85));
    expect(last?.session.expiresAt.getTime()).toBeLessThanOrEqual(created + SESSION_MAX_AGE + 1000);
    expect(await identity.validateSession(token, at(90.1))).toBeNull();
    // La session expirée est supprimée.
    expect(await identity.otherSessionCount(learner.id, 'aucune')).toBe(0);
  });
});
