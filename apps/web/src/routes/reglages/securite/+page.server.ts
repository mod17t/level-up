import { fail } from '@sveltejs/kit';
import QRCode from 'qrcode';
import { getContext } from '#lib/server/context.ts';
import { clientAddress } from '#lib/server/client.ts';
import { textField } from '#lib/server/form.ts';
import { MAX_PASSWORD_LENGTH } from '#lib/server/modules/identity/password.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const learner = locals.learner!;
  const { identity, secondFactor, passkeys } = await getContext();
  const [status, pending, keys, otherSessions] = await Promise.all([
    secondFactor.status(learner.id),
    secondFactor.pendingSecret(learner),
    passkeys.list(learner.id),
    identity.otherSessionCount(learner.id, locals.session!.id),
  ]);
  // Le QR code est une image (data:) : la CSP autorise img-src data:, et aucun script ni style n'est injecté.
  const qr = pending
    ? `data:image/svg+xml;base64,${Buffer.from(await QRCode.toString(pending.uri, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' })).toString('base64')}`
    : null;
  return {
    totp: { ...status, setup: pending ? { secret: pending.secret.replace(/(.{4})/g, '$1 ').trim(), qr } : null },
    otherSessions,
    passkeys: keys.map((k) => ({ ...k, createdAt: k.createdAt.toISOString(), lastUsedAt: k.lastUsedAt?.toISOString() ?? null })),
  };
};

export const actions: Actions = {
  /** Préparer la double authentification : mot de passe exigé (une session volée ne suffit pas). */
  totpBegin: async (event) => {
    const learner = event.locals.learner!;
    const password = textField(await event.request.formData(), 'password', MAX_PASSWORD_LENGTH + 1);
    const { identity, secondFactor } = await getContext();
    const check = await identity.authenticate(learner.email, password, clientAddress(event));
    if (!check.ok) return fail(400, { totpError: check.error === 'E-mail ou mot de passe incorrect.' ? 'Mot de passe incorrect.' : check.error });
    if (await secondFactor.isEnabled(learner.id)) return fail(400, { totpError: 'La double authentification est déjà active.' });
    await secondFactor.begin(learner);
    return {};
  },
  totpConfirm: async ({ request, locals }) => {
    const code = textField(await request.formData(), 'code', 20);
    const { identity, secondFactor } = await getContext();
    const codes = await secondFactor.confirm(locals.learner!.id, code);
    if (!codes) return fail(400, { totpError: 'Code incorrect. Vérifie l’heure de ton téléphone et saisis le code affiché maintenant.' });
    // Les sessions ouvertes avant l'activation (peut-être par quelqu'un qui connaissait le mot de passe) sont fermées.
    await identity.revokeOtherSessions(locals.learner!.id, locals.session!.id);
    return { recoveryCodes: codes };
  },
  totpCancel: async ({ locals }) => {
    const { secondFactor } = await getContext();
    if ((await secondFactor.status(locals.learner!.id)).pending) await secondFactor.disable(locals.learner!.id);
    return {};
  },
  totpDisable: async ({ request, locals }) => {
    const code = textField(await request.formData(), 'code', 40);
    const { secondFactor } = await getContext();
    const error = await secondFactor.checkCode(locals.learner!.id, code);
    if (error) return fail(400, { totpError: error });
    await secondFactor.disable(locals.learner!.id);
    return { totpDisabled: true };
  },
  recoveryRegenerate: async ({ request, locals }) => {
    const code = textField(await request.formData(), 'code', 40);
    const { secondFactor } = await getContext();
    const error = await secondFactor.checkCode(locals.learner!.id, code);
    if (error) return fail(400, { totpError: error });
    return { recoveryCodes: await secondFactor.regenerateRecovery(locals.learner!.id) };
  },
  /** Changer la phrase de passe : l'actuelle (et le code si la double authentification est active) est exigée. */
  passwordChange: async (event) => {
    const learner = event.locals.learner!;
    const form = await event.request.formData();
    const current = textField(form, 'current', MAX_PASSWORD_LENGTH + 1);
    const next = textField(form, 'next', MAX_PASSWORD_LENGTH + 1);
    const confirm = textField(form, 'confirm', MAX_PASSWORD_LENGTH + 1);
    const code = textField(form, 'code', 40);
    if (next !== confirm) return fail(400, { passwordError: 'Les deux saisies de la nouvelle phrase de passe ne correspondent pas.' });
    const { identity, secondFactor } = await getContext();
    // Double authentification active : le code est exigé aussi, vérifié après la phrase de passe actuelle.
    const secondCheck = (await secondFactor.isEnabled(learner.id)) ? () => secondFactor.checkCode(learner.id, code) : undefined;
    const result = await identity.changePassword(learner, current, next, event.locals.session!.id, clientAddress(event), secondCheck);
    if (!result.ok) return fail(400, { passwordError: result.error });
    return { passwordChanged: result.revoked };
  },
  /** Déconnecter toutes les autres sessions (autres appareils, autres navigateurs). */
  sessionsRevoke: async ({ locals }) => {
    const { identity } = await getContext();
    return { sessionsRevoked: await identity.revokeOtherSessions(locals.learner!.id, locals.session!.id) };
  },
  passkeyDelete: async ({ request, locals }) => {
    const id = textField(await request.formData(), 'id', 1024);
    const { passkeys } = await getContext();
    if (!(await passkeys.remove(locals.learner!.id, id))) return fail(404, { passkeyError: 'Clé d’accès introuvable.' });
    return { passkeyDeleted: true };
  },
};
