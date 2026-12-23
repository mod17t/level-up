import { describe, expect, it } from 'vitest';
import { createDb } from '../../db/index.ts';
import { IdentityService } from '../identity/service.ts';
import { getAtelier, listAtelier } from '../catalog/index.ts';
import { AtelierNotDoneError, AtelierService } from './service.ts';

async function setup() {
  const db = await createDb(undefined, `${process.cwd()}/drizzle`);
  const created = await new IdentityService(db).createFirstLearner('moi@example.com', 'une phrase de passe longue');
  if (!created.ok) throw new Error(created.error);
  return { atelier: new AtelierService(db), learner: created.learner.id };
}

const GOOD_CLAUDE_MD = `# Le Pendu\n\nJeu du pendu en PHP dans le terminal.\n\n## Commandes\n\n- Lancer : \`php bin/pendu.php\`\n- Tests : \`vendor/bin/phpunit\`\n\n## Conventions\n\nTypage strict partout, une classe par fichier, un test avant chaque fonctionnalité, messages en français.`;
const GOOD_SETTINGS = JSON.stringify({ permissions: { allow: ['Bash(git status)'], deny: ['Read(./**/.env*)', 'Bash(git push --force:*)'] } });

describe('Atelier IA', () => {
  it('le contenu contient la partie A, avec des vérificateurs et des checklists', () => {
    const projects = listAtelier();
    expect(projects.filter((p) => p.part === 'A').length).toBeGreaterThanOrEqual(10);
    expect(projects.some((p) => p.files.some((f) => f.check === 'settings-json' && f.calls.length > 0))).toBe(true);
    expect(projects.some((p) => p.files.some((f) => f.events.length > 0))).toBe(true);
  });

  it('la partie B utilise chacun de ses vérificateurs', () => {
    const partB = listAtelier().filter((p) => p.part === 'B');
    expect(partB.length).toBeGreaterThanOrEqual(10);
    const kinds = new Set(partB.flatMap((p) => p.files.map((f) => f.check)));
    for (const k of ['modelfile', 'eval-suite', 'retrieval-eval', 'tool-schema', 'attack-suite', 'jsonl-dataset']) expect(kinds).toContain(k);
  });

  it('partie B : un fichier vérifié sans IA, rapport par fichier', async () => {
    const { atelier, learner } = await setup();
    const project = getAtelier('ton-premier-modele-local')!;
    const view = await atelier.verify(learner, project, { Modelfile: 'FROM modele\nPARAMETER temperature 9' });
    const labels = view.report['Modelfile']!.filter((c) => c.status === 'fail').map((c) => c.label);
    expect(labels).toEqual(['PARAMETER temperature']);
    expect(view.missing).toContain('Corriger Modelfile');
  });

  it('vérifier, cocher, terminer, puis galerie', async () => {
    const { atelier, learner } = await setup();
    const project = getAtelier('ton-claude-a-toi')!;
    expect((await atelier.view(learner, project)).status).toBe('not_started');

    // Un settings.json sans règle « deny » : les simulations échouent.
    let view = await atelier.verify(learner, project, { 'CLAUDE.md': GOOD_CLAUDE_MD, '.claude/settings.json': '{"permissions":{"allow":["Read"]}}' });
    expect(view.status).toBe('in_progress');
    expect(view.report['.claude/settings.json']!.filter((c) => c.status === 'fail').map((c) => c.label)).toContain('Simulation : Read(.env)');
    expect(view.missing).toContain('Corriger .claude/settings.json');
    await expect(atelier.complete(learner, project)).rejects.toBeInstanceOf(AtelierNotDoneError);
    await expect(atelier.setGallery(learner, project, true)).rejects.toBeInstanceOf(AtelierNotDoneError);

    view = await atelier.verify(learner, project, { 'CLAUDE.md': GOOD_CLAUDE_MD, '.claude/settings.json': GOOD_SETTINGS });
    expect(view.report['.claude/settings.json']!.filter((c) => c.status === 'fail')).toEqual([]);
    expect(view.files['CLAUDE.md']).toBe(GOOD_CLAUDE_MD);
    expect(view.missing).toEqual([`Cocher ${project.checklist.length} éléments de la checklist`]);

    // Un élément inconnu est ignoré ; la checklist complète débloque la fin.
    view = await atelier.setChecklist(learner, project, [...project.checklist, 'élément inventé']);
    expect(view.checked).toEqual(project.checklist);
    view = await atelier.saveNotes(learner, project, 'Mon CLAUDE.md fait 20 lignes.');
    view = await atelier.complete(learner, project, new Date('2026-12-03T10:00:00Z'));
    expect(view.status).toBe('done');
    expect(view.missing).toEqual([]);

    view = await atelier.setGallery(learner, project, true);
    expect(view.inGallery).toBe(true);
    // Rouvrir retire de la galerie.
    view = await atelier.reopen(learner, project);
    expect(view.status).toBe('in_progress');
    expect(view.inGallery).toBe(false);
  });

  it('un projet sans fichier se termine avec la seule checklist', async () => {
    const { atelier, learner } = await setup();
    const project = getAtelier('un-jeu-en-terminal')!;
    expect(project.files).toEqual([]);
    await atelier.setChecklist(learner, project, project.checklist.slice(1));
    await expect(atelier.complete(learner, project)).rejects.toThrow(/Cocher 1 élément/);
    await atelier.setChecklist(learner, project, project.checklist);
    expect((await atelier.complete(learner, project)).status).toBe('done');
  });

  it('un fichier trop long est tronqué et signalé', async () => {
    const { atelier, learner } = await setup();
    const project = getAtelier('un-compagnon-de-revision')!;
    const view = await atelier.verify(learner, project, { '.claude/skills/quiz-revision/SKILL.md': 'x'.repeat(30_000) });
    expect(view.report['.claude/skills/quiz-revision/SKILL.md']![0]!.label).toBe('Taille');
    expect(view.files['.claude/skills/quiz-revision/SKILL.md']!.length).toBe(20_000);
  });
});
