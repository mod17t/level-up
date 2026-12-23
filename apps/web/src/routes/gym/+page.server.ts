import { getContext } from '#lib/server/context.ts';
import { exercisesOfKind, readyFrom } from '#lib/server/modules/catalog/index.ts';
import { exerciseItem } from '#lib/server/views/progress.ts';
import type { PageServerLoad } from './$types';

const LEVELS = [
  { id: 'facile', label: 'Facile' },
  { id: 'moyen', label: 'Moyen' },
  { id: 'difficile', label: 'Difficile' },
] as const;

export const load: PageServerLoad = async ({ locals }) => {
  const { learning, progress } = await getContext();
  const [states, read] = await Promise.all([learning.states(locals.learner!.id), progress.lessonsRead(locals.learner!.id)]);
  const started = new Set(states.keys());
  const problems = exercisesOfKind('gym').map((e) => {
    const item = exerciseItem(e, states);
    // Un problème dont le langage ou les notions ne sont pas encore vus reste ouvert, mais l'indique.
    const from = readyFrom(e, read, started);
    return {
      ...item,
      context: e.context,
      note: from === null ? item.typeLabel : `${item.typeLabel} · à partir de la saison ${from}`,
      // Le motif n'est montré qu'une fois le problème réussi : le connaître d'avance, c'est avoir la moitié de la réponse.
      pattern: item.state === 'succeeded' ? (e.pattern ?? null) : null,
    };
  });
  return {
    levels: LEVELS.map((l) => ({ ...l, problems: problems.filter((p) => p.difficulty === l.id) })).filter((l) => l.problems.length > 0),
    done: problems.filter((p) => p.state === 'succeeded').length,
    total: problems.length,
  };
};
