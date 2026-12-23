// Atelier IA : projets de loisir. Ni note, ni maîtrise, ni révision (R8) : des fichiers vérifiés sans IA, une
// checklist de démonstration que tu coches toi-même, tes notes, et une galerie de ce que tu as construit.
import { and, eq } from 'drizzle-orm';
import { checkAtelierFile, ATELIER_MAX_FILE, type AtelierProject, type FileCheck } from '@level-up/content';
import type { Db } from '../../db';
import { atelierProjects } from '../../db/schema';

export const MAX_NOTES = 4000;

type Row = typeof atelierProjects.$inferSelect;

export type AtelierStatus = 'not_started' | 'in_progress' | 'done';

export interface AtelierView {
  status: AtelierStatus;
  files: Record<string, string>;
  report: Record<string, FileCheck[]>;
  checked: string[];
  notes: string;
  completedAt: Date | null;
  inGallery: boolean;
  /** Ce qui manque pour terminer le projet (vide : il peut l'être). */
  missing: string[];
}

export class AtelierNotDoneError extends Error {}

/** Ce qui empêche de terminer : un fichier non vérifié ou en échec, un élément de checklist non coché. */
export function missingFor(project: AtelierProject, row: Pick<Row, 'report' | 'checked'> | undefined): string[] {
  const missing: string[] = [];
  for (const f of project.files) {
    const checks = row?.report[f.path];
    if (!checks) missing.push(`Vérifier ${f.path}`);
    else if (checks.some((c) => c.status === 'fail')) missing.push(`Corriger ${f.path}`);
  }
  const unchecked = project.checklist.filter((item) => !row?.checked.includes(item)).length;
  if (unchecked) missing.push(`Cocher ${unchecked} élément${unchecked > 1 ? 's' : ''} de la checklist`);
  return missing;
}

function statusOf(row: Row | undefined): AtelierStatus {
  if (!row) return 'not_started';
  return row.completedAt ? 'done' : 'in_progress';
}

export class AtelierService {
  constructor(private readonly db: Db) {}

  async rows(learnerId: string): Promise<Map<string, Row>> {
    const rows = await this.db.select().from(atelierProjects).where(eq(atelierProjects.learnerId, learnerId));
    return new Map(rows.map((r) => [r.slug, r]));
  }

  async view(learnerId: string, project: AtelierProject): Promise<AtelierView> {
    const [row] = await this.db
      .select()
      .from(atelierProjects)
      .where(and(eq(atelierProjects.learnerId, learnerId), eq(atelierProjects.slug, project.slug)));
    return this.present(project, row);
  }

  static status(row: Row | undefined): AtelierStatus {
    return statusOf(row);
  }

  private present(project: AtelierProject, row: Row | undefined): AtelierView {
    // Seuls les éléments de checklist et les fichiers qui existent encore dans le contenu comptent.
    const checked = (row?.checked ?? []).filter((c) => project.checklist.includes(c));
    const paths = new Set(project.files.map((f) => f.path));
    const report = Object.fromEntries(Object.entries(row?.report ?? {}).filter(([p]) => paths.has(p)));
    return {
      status: statusOf(row),
      files: row?.files ?? {},
      report,
      checked,
      notes: row?.notes ?? '',
      completedAt: row?.completedAt ?? null,
      inGallery: row?.inGallery ?? false,
      missing: row?.completedAt ? [] : missingFor(project, row ? { report, checked } : undefined),
    };
  }

  private async upsert(learnerId: string, slug: string, set: Partial<typeof atelierProjects.$inferInsert>): Promise<void> {
    const now = new Date();
    await this.db
      .insert(atelierProjects)
      .values({ learnerId, slug, ...set, updatedAt: now })
      .onConflictDoUpdate({ target: [atelierProjects.learnerId, atelierProjects.slug], set: { ...set, updatedAt: now } });
  }

  /** Vérifie les fichiers collés (sans IA, sans exécution) et enregistre fichiers et rapport. */
  async verify(learnerId: string, project: AtelierProject, files: Record<string, string>): Promise<AtelierView> {
    const kept: Record<string, string> = {};
    const report: Record<string, FileCheck[]> = {};
    for (const f of project.files) {
      const text = (files[f.path] ?? '').slice(0, ATELIER_MAX_FILE + 1);
      kept[f.path] = text.slice(0, ATELIER_MAX_FILE);
      if (text.trim()) report[f.path] = checkAtelierFile(f.check, text, { path: f.path, calls: f.calls, events: f.events });
    }
    await this.upsert(learnerId, project.slug, { files: kept, report });
    return this.view(learnerId, project);
  }

  async setChecklist(learnerId: string, project: AtelierProject, checked: string[]): Promise<AtelierView> {
    await this.upsert(learnerId, project.slug, { checked: project.checklist.filter((item) => checked.includes(item)) });
    return this.view(learnerId, project);
  }

  async saveNotes(learnerId: string, project: AtelierProject, notes: string): Promise<AtelierView> {
    await this.upsert(learnerId, project.slug, { notes: notes.slice(0, MAX_NOTES) });
    return this.view(learnerId, project);
  }

  /** Termine le projet : tous les fichiers passent leurs vérifications et la checklist est entièrement cochée. */
  async complete(learnerId: string, project: AtelierProject, now = new Date()): Promise<AtelierView> {
    const current = await this.view(learnerId, project);
    if (current.status === 'done') return current;
    if (current.missing.length) throw new AtelierNotDoneError(`Pas encore : ${current.missing.join(', ')}.`);
    await this.upsert(learnerId, project.slug, { completedAt: now });
    return this.view(learnerId, project);
  }

  /** Rouvre un projet terminé (pour l'améliorer) : il quitte la galerie jusqu'à la prochaine fin. */
  async reopen(learnerId: string, project: AtelierProject): Promise<AtelierView> {
    await this.upsert(learnerId, project.slug, { completedAt: null, inGallery: false });
    return this.view(learnerId, project);
  }

  /** La galerie ne montre que des projets terminés. */
  async setGallery(learnerId: string, project: AtelierProject, inGallery: boolean): Promise<AtelierView> {
    const current = await this.view(learnerId, project);
    if (inGallery && current.status !== 'done') throw new AtelierNotDoneError('Termine le projet avant de l’ajouter à la galerie.');
    await this.upsert(learnerId, project.slug, { inGallery });
    return this.view(learnerId, project);
  }
}
