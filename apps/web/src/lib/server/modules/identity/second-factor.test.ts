import { describe, expect, it } from 'vitest';
import { count, like } from 'drizzle-orm';
import { authChallenges, loginAttempts } from '../../db/schema.ts';
import { createDb } from '../../db/index.ts';
import { IdentityService } from './service.ts';
import { SecondFactorService } from './second-factor.ts';
import { PasskeyService, PasskeyError, MAX_OPEN_LOGIN_CHALLENGES } from './passkeys.ts';
import { counterAt, hotp } from './totp.ts';

async function setup() {
  const db = await createDb(undefined, `${process.cwd()}/drizzle`);
  const created = await new IdentityService(db).createFirstLearner('moi@example.com', 'une phrase de passe longue');
  if (!created.ok) throw new Error(created.error);
  return { db, learner: created.learner, sf: new SecondFactorService(db) };
}

const T0 = new Date('2026-12-03T10:00:00Z');
const at = (seconds: number) => new Date(T0.getTime() + seconds * 1000);
const codeAt = (secret: string, d: Date) => hotp(secret, counterAt(d));

describe('double authentification', () => {
  it('activation : secret en attente, confirmation par un code, codes de secours', async () => {
    const { learner, sf } = await setup();
    expect(await sf.status(learner.id)).toEqual({ enabled: false, pending: false, recoveryLeft: 0 });
    const { secret, uri } = await sf.begin(learner);
    expect(uri).toContain(`secret=${secret}`);
    expect(await sf.status(learner.id)).toMatchObject({ enabled: false, pending: true });
    expect(await sf.confirm(learner.id, '000000', T0)).toBeNull();
    const codes = await sf.confirm(learner.id, codeAt(secret, T0), T0);
    expect(codes).toHaveLength(10);
    for (const c of codes!) expect(c).toMatch(/^[A-Z2-9]{5}-[A-Z2-9]{5}$/);
    expect(await sf.status(learner.id)).toEqual({ enabled: true, pending: false, recoveryLeft: 10 });
    expect(await sf.pendingSecret(learner)).toBeNull();
    await expect(sf.begin(learner)).rejects.toThrow(/déjà active/);
  });

  it('un code ne sert qu’une fois ; un code de secours non plus', async () => {
    const { learner, sf } = await setup();
    const { secret } = await sf.begin(learner);
    const codes = (await sf.confirm(learner.id, codeAt(secret, T0), T0))!;
    // Le code de la confirmation ne peut pas être rejoué, même 10 secondes après.
    expect(await sf.checkCode(learner.id, codeAt(secret, T0), at(10))).toBe('Code incorrect.');
    expect(await sf.checkCode(learner.id, codeAt(secret, at(30)), at(30))).toBeNull();
    // Code de secours : casse et tirets indifférents, une seule fois.
    const recovery = codes[0]!.toLowerCase().replace('-', ' ');
    expect(await sf.checkCode(learner.id, recovery, at(60))).toBeNull();
    expect(await sf.checkCode(learner.id, recovery, at(61))).toBe('Code incorrect.');
    expect((await sf.status(learner.id)).recoveryLeft).toBe(9);
    // De nouveaux codes remplacent les anciens.
    await sf.regenerateRecovery(learner.id);
    expect(await sf.checkCode(learner.id, codes[1]!, at(62))).toBe('Code incorrect.');
  });

  it('connexion en attente : 5 essais, puis il faut ressaisir le mot de passe', async () => {
    const { learner, sf } = await setup();
    const { secret } = await sf.begin(learner);
    await sf.confirm(learner.id, codeAt(secret, T0), T0);
    const token = await sf.startPending(learner.id, at(60));
    expect(await sf.hasPending(token, at(61))).toBe(true);
    for (let i = 0; i < 4; i++) expect(await sf.completePending(token, '111111', at(61))).toEqual({ ok: false, error: 'Code incorrect.' });
    expect(await sf.completePending(token, '111111', at(61))).toMatchObject({ ok: false, restart: true });
    expect(await sf.hasPending(token, at(62))).toBe(false);

    const second = await sf.startPending(learner.id, at(90));
    expect(await sf.completePending(second, codeAt(secret, at(90)), at(90))).toEqual({ ok: true, learner });
    // Le jeton ne sert qu'une fois.
    expect(await sf.completePending(second, codeAt(secret, at(120)), at(120))).toMatchObject({ ok: false, restart: true });
  });

  it('une connexion en attente expire après 5 minutes', async () => {
    const { learner, sf } = await setup();
    const { secret } = await sf.begin(learner);
    await sf.confirm(learner.id, codeAt(secret, T0), T0);
    const token = await sf.startPending(learner.id, at(60));
    expect(await sf.completePending(token, codeAt(secret, at(400)), at(400))).toMatchObject({ ok: false, restart: true });
  });

  it('10 codes faux par quart d’heure bloquent le compte, même en recommençant la connexion', async () => {
    const { learner, sf } = await setup();
    const { secret } = await sf.begin(learner);
    await sf.confirm(learner.id, codeAt(secret, T0), T0);
    const now = new Date();
    for (let i = 0; i < 10; i++) expect(await sf.checkCode(learner.id, '123456', now)).toBe('Code incorrect.');
    // Même le bon code est refusé pendant le blocage.
    expect(await sf.checkCode(learner.id, codeAt(secret, now), now)).toMatch(/Trop de codes faux/);
  });

  it('des codes faux simultanés ne dépassent pas la limite de 10 (SITE-09, course)', async () => {
    const { learner, sf } = await setup();
    const { secret } = await sf.begin(learner);
    await sf.confirm(learner.id, codeAt(secret, T0), T0);
    const now = new Date();
    const results = await Promise.all(Array.from({ length: 40 }, () => sf.checkCode(learner.id, '123456', now)));
    // Chaque code réellement vérifié est un essai pour l'attaquant : jamais plus de 10 par quart d'heure.
    expect(results.filter((r) => r === 'Code incorrect.').length).toBeLessThanOrEqual(10);
    expect(results.every((r) => r !== null)).toBe(true);
    expect(await sf.checkCode(learner.id, codeAt(secret, now), now)).toMatch(/Trop de codes faux/);
  });

  it('une connexion en attente n’accepte pas plus de 5 essais, même simultanés (SITE-09)', async () => {
    const { db, learner, sf } = await setup();
    const { secret } = await sf.begin(learner);
    await sf.confirm(learner.id, codeAt(secret, T0), T0);
    const now = new Date();
    const token = await sf.startPending(learner.id, now);
    const results = await Promise.all(Array.from({ length: 9 }, () => sf.completePending(token, '111111', now)));
    expect(results.every((r) => !r.ok)).toBe(true);
    // Codes réellement vérifiés pour cette connexion : 5 au plus (chaque échec est enregistré une fois).
    const [row] = await db.select({ n: count() }).from(loginAttempts).where(like(loginAttempts.key, '2fa:%'));
    expect(row?.n ?? 0).toBeLessThanOrEqual(5);
    expect(await sf.hasPending(token, now)).toBe(false);
  });

  it('désactiver efface le secret et les codes de secours', async () => {
    const { learner, sf } = await setup();
    const { secret } = await sf.begin(learner);
    await sf.confirm(learner.id, codeAt(secret, T0), T0);
    await sf.disable(learner.id);
    expect(await sf.status(learner.id)).toEqual({ enabled: false, pending: false, recoveryLeft: 0 });
  });
});

describe('clés d’accès', () => {
  const rp = { id: 'localhost', origin: 'http://localhost:4317' };

  it('options d’inscription : identifiant opaque, vérification de l’utilisateur exigée', async () => {
    const { db, learner } = await setup();
    const pk = new PasskeyService(db);
    const { options, token } = await pk.registrationOptions(learner, rp);
    expect(options.rp.id).toBe('localhost');
    expect(options.user.name).toBe('moi@example.com');
    expect(options.user.id).not.toContain('moi');
    expect(options.authenticatorSelection).toMatchObject({ residentKey: 'required', userVerification: 'required' });
    expect(token).toMatch(/^[\w-]{43}$/);
  });

  it('un défi ne sert qu’une fois et pas pour une autre cérémonie', async () => {
    const { db, learner } = await setup();
    const pk = new PasskeyService(db);
    const { token } = await pk.authenticationOptions(rp);
    const fake = { id: 'inconnue', rawId: 'inconnue', type: 'public-key', response: {}, clientExtensionResults: {} } as never;
    await expect(pk.register(learner, token, fake, 'x', rp)).rejects.toThrow(/expiré/);
    const second = await pk.authenticationOptions(rp);
    await expect(pk.authenticate(second.token, fake, rp)).rejects.toThrow(/inconnue/);
    await expect(pk.authenticate(second.token, fake, rp)).rejects.toBeInstanceOf(PasskeyError);
  });

  it('demandes de défi de connexion : 10 par adresse IP et par quart d’heure, même simultanées (SITE-08)', async () => {
    const { db } = await setup();
    const identity = new IdentityService(db);
    const burst = await Promise.all(Array.from({ length: 30 }, () => identity.allowPasskeyOptions('203.0.113.7')));
    expect(burst.filter(Boolean).length).toBeLessThanOrEqual(10);
    expect(await identity.allowPasskeyOptions('203.0.113.7')).toBe(false);
    const sequential = [];
    for (let i = 0; i < 12; i++) sequential.push(await identity.allowPasskeyOptions('203.0.113.8'));
    expect(sequential.filter(Boolean)).toHaveLength(10);
    // Une autre adresse n'est pas concernée : la personne légitime obtient son défi.
    expect(await identity.allowPasskeyOptions('198.51.100.1')).toBe(true);
  });

  it('un afflux de défis ne bloque pas la connexion : les plus anciens sont effacés (SITE-08)', async () => {
    const { db } = await setup();
    const pk = new PasskeyService(db);
    const fake = { id: 'inconnue', rawId: 'inconnue', type: 'public-key', response: {}, clientExtensionResults: {} } as never;
    const first = await pk.authenticationOptions(rp, T0);
    for (let i = 1; i <= MAX_OPEN_LOGIN_CHALLENGES + 5; i++) await pk.authenticationOptions(rp, at(i / 10));
    const mine = await pk.authenticationOptions(rp, at(60));
    const [open] = await db.select({ n: count() }).from(authChallenges);
    expect(open?.n).toBe(MAX_OPEN_LOGIN_CHALLENGES);
    // Le défi le plus récent est utilisable (l'erreur vient de la clé inconnue, pas du défi) ; le plus ancien est effacé.
    await expect(pk.authenticate(mine.token, fake, rp, at(61))).rejects.toThrow(/inconnue/);
    await expect(pk.authenticate(first.token, fake, rp, at(61))).rejects.toThrow(/expiré/);
  });

  it('les défis expirés sont effacés à la création d’un nouveau défi (SITE-08)', async () => {
    const { db } = await setup();
    const pk = new PasskeyService(db);
    for (let i = 0; i < 5; i++) await pk.authenticationOptions(rp, T0);
    await pk.authenticationOptions(rp, at(6 * 60));
    const [open] = await db.select({ n: count() }).from(authChallenges);
    expect(open?.n).toBe(1);
  });
});
