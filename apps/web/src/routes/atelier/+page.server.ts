import { getContext } from '#lib/server/context.ts';
import { listAtelier } from '#lib/server/modules/catalog/index.ts';
import { AtelierService } from '#lib/server/modules/atelier/service.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const { atelier } = await getContext();
  const rows = await atelier.rows(locals.learner!.id);
  const projects = listAtelier().map((p) => {
    const row = rows.get(p.slug);
    const checked = (row?.checked ?? []).filter((c) => p.checklist.includes(c)).length;
    return {
      slug: p.slug,
      number: p.number,
      title: p.title,
      part: p.part,
      build: p.build,
      lasting: p.lasting,
      minutes: p.minutes,
      optional: p.optional,
      status: AtelierService.status(row),
      checked,
      total: p.checklist.length,
    };
  });
  const gallery = listAtelier()
    .map((p) => ({ p, row: rows.get(p.slug) }))
    .filter(({ row }) => row?.completedAt && row.inGallery)
    .sort((a, b) => b.row!.completedAt!.getTime() - a.row!.completedAt!.getTime())
    .map(({ p, row }) => ({ slug: p.slug, number: p.number, title: p.title, completedAt: row!.completedAt!.toISOString(), notes: row!.notes }));
  return {
    parts: (['A', 'B'] as const).map((part) => ({ part, projects: projects.filter((p) => p.part === part) })).filter((x) => x.projects.length > 0),
    gallery,
  };
};
