import { fail } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { SqlBuildInProgressError } from '#lib/server/modules/sql-engine/index.ts';
import { describeError, logEvent } from '#lib/server/log.ts';
import type { Actions, PageServerLoad } from './$types';

// La préparation du moteur (MySQL, Java, C) prend environ une minute.
export const config = { maxDuration: 300 };

export const load: PageServerLoad = async () => {
  const { sqlEngine, learning } = await getContext();
  const [snapshotId, outdated, hintsEnabled] = await Promise.all([sqlEngine.snapshotId(), sqlEngine.outdated(), learning.hintsEnabled()]);
  return { snapshotId: snapshotId ?? null, outdated, hintsEnabled };
};

export const actions: Actions = {
  hints: async ({ request }) => {
    const enabled = (await request.formData()).get('enabled') === 'true';
    const { learning } = await getContext();
    await learning.setHintsEnabled(enabled);
    return { hintsSaved: true };
  },
  buildSqlEngine: async () => {
    const { sqlEngine } = await getContext();
    try {
      const built = await sqlEngine.build();
      return { built };
    } catch (e) {
      // Une seule préparation à la fois : chaque préparation crée une machine Vercel Sandbox facturée.
      if (e instanceof SqlBuildInProgressError) {
        return fail(409, { error: 'Une préparation est déjà en cours. Attends qu’elle se termine (environ une minute), puis recharge la page.' });
      }
      logEvent('error', 'sql_engine.build_failed', { error: describeError(e) });
      return fail(500, { error: `La préparation a échoué : ${String((e as Error)?.message ?? e).slice(0, 400)}` });
    }
  },
};
