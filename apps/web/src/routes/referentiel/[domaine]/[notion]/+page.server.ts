import { error } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { exercisesForNotion, getNotion, listDomains } from '#lib/server/modules/catalog/index.ts';
import { exerciseItem } from '#lib/server/views/progress.ts';
import { MASTERY_LABEL } from '#lib/server/modules/progress/mastery.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
  const notion = getNotion(`${params.domaine}.${params.notion}`);
  if (!notion) error(404, 'Fiche introuvable');
  const { learning, progress } = await getContext();
  // Lire la fiche fait passer la notion de « non vue » à « découverte ».
  await progress.recordRead(locals.learner!.id, notion.id);
  const [states, mastery] = await Promise.all([learning.states(locals.learner!.id), progress.mastery(locals.learner!.id)]);
  const state = mastery.get(notion.id)?.state;
  const domain = listDomains().find((d) => d.id === notion.domain);
  return {
    notion: { ...notion },
    mastery: state ? { state, label: MASTERY_LABEL[state] } : null,
    domain: domain ? { id: domain.id, label: domain.label, level: domain.levels[notion.level - 1] ?? null } : null,
    seeAlso: notion.seeAlso.map((id) => ({ id, title: getNotion(id)?.title ?? id })),
    exercises: exercisesForNotion(notion.id).map((e) => exerciseItem(e, states)),
  };
};
