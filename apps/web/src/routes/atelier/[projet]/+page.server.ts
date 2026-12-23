import { error, fail } from '@sveltejs/kit';
import { getContext } from '#lib/server/context.ts';
import { textField } from '#lib/server/form.ts';
import { getAtelier } from '#lib/server/modules/catalog/index.ts';
import { AtelierNotDoneError, MAX_NOTES } from '#lib/server/modules/atelier/service.ts';
import { ATELIER_MAX_FILE } from '@level-up/content';
import type { Actions, PageServerLoad } from './$types';

function projectOr404(slug: string) {
  const project = getAtelier(slug);
  if (!project) error(404, 'Projet introuvable');
  return project;
}

export const load: PageServerLoad = async ({ params, locals }) => {
  const project = projectOr404(params.projet);
  const { atelier } = await getContext();
  const view = await atelier.view(locals.learner!.id, project);
  return {
    project: {
      slug: project.slug,
      number: project.number,
      title: project.title,
      part: project.part,
      build: project.build,
      gesture: project.gesture,
      lasting: project.lasting,
      verifiedOn: project.verifiedOn,
      minutes: project.minutes,
      optional: project.optional,
      briefHtml: project.briefHtml,
      files: project.files.map((f) => ({ path: f.path, purpose: f.purpose, simulations: f.calls.length + f.events.length })),
      checklist: project.checklist,
    },
    view,
    maxNotes: MAX_NOTES,
  };
};

export const actions: Actions = {
  verify: async ({ request, params, locals }) => {
    const project = projectOr404(params.projet);
    const form = await request.formData();
    const files = Object.fromEntries(project.files.map((f) => [f.path, textField(form, `file:${f.path}`, ATELIER_MAX_FILE + 1)]));
    const { atelier } = await getContext();
    await atelier.verify(locals.learner!.id, project, files);
    return { verified: true };
  },
  checklist: async ({ request, params, locals }) => {
    const project = projectOr404(params.projet);
    const checked = (await request.formData()).getAll('item').filter((v): v is string => typeof v === 'string');
    const { atelier } = await getContext();
    await atelier.setChecklist(locals.learner!.id, project, checked);
    return { checklistSaved: true };
  },
  notes: async ({ request, params, locals }) => {
    const project = projectOr404(params.projet);
    const notes = textField(await request.formData(), 'notes', MAX_NOTES + 1);
    if (notes.length > MAX_NOTES) return fail(413, { error: `Tes notes dépassent ${MAX_NOTES} caractères.` });
    const { atelier } = await getContext();
    await atelier.saveNotes(locals.learner!.id, project, notes);
    return { notesSaved: true };
  },
  complete: async ({ params, locals }) => {
    const project = projectOr404(params.projet);
    const { atelier } = await getContext();
    try {
      await atelier.complete(locals.learner!.id, project);
    } catch (e) {
      if (e instanceof AtelierNotDoneError) return fail(400, { error: e.message });
      throw e;
    }
    return { completed: true };
  },
  reopen: async ({ params, locals }) => {
    const project = projectOr404(params.projet);
    const { atelier } = await getContext();
    await atelier.reopen(locals.learner!.id, project);
    return {};
  },
  gallery: async ({ request, params, locals }) => {
    const project = projectOr404(params.projet);
    const show = textField(await request.formData(), 'show', 5) === 'true';
    const { atelier } = await getContext();
    try {
      await atelier.setGallery(locals.learner!.id, project, show);
    } catch (e) {
      if (e instanceof AtelierNotDoneError) return fail(400, { error: e.message });
      throw e;
    }
    return {};
  },
};
