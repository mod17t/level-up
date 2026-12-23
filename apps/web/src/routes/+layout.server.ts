import { getContext } from '#lib/server/context.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => {
  // Lire l'URL relance ce chargement à chaque navigation : le compteur de révisions reste à jour.
  void url.pathname;
  if (!locals.learner) return { learner: null, reviewDue: 0 };
  const { progress } = await getContext();
  // Nombre de révisions dues, affiché dans la navigation ; une base momentanément injoignable n'empêche pas la page.
  const reviewDue = await progress.due(locals.learner.id, new Date()).then(
    (d) => d.length,
    () => 0,
  );
  return { learner: locals.learner, reviewDue };
};
