// Notions du parcours : où chacune est présentée, à quel niveau elle compte, et sa ligne dans le référentiel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog } from '../src/index.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const catalog = loadCatalog(resolve(ROOT, 'content'));

/** Première présentation de chaque notion (ordre des saisons, puis des étapes). */
async function firstIntroductions() {
  const c = await catalog;
  const at = new Map<string, { season: number; level: number; index: number; where: string }>();
  let index = 0;
  for (const s of c.seasons) {
    for (const st of s.steps) {
      for (const id of st.introduces) if (!at.has(id)) at.set(id, { season: s.number, level: s.level, index, where: `saison ${s.number}, ${st.slug}` });
      index++;
    }
  }
  return at;
}

test('une notion n’est présentée qu’une fois dans le parcours principal', async () => {
  const c = await catalog;
  const seen = new Map<string, string>();
  const doubles: string[] = [];
  for (const s of c.seasons) {
    for (const st of s.steps) {
      for (const id of st.introduces) {
        const where = `saison ${s.number}, ${st.slug}`;
        if (seen.has(id)) doubles.push(`${id} : ${seen.get(id)} puis ${where}`);
        else seen.set(id, where);
      }
    }
  }
  assert.deepEqual(doubles, []);
});

test('un challenge du parcours ne s’appuie que sur des notions déjà présentées (même étape ou avant)', async () => {
  const c = await catalog;
  const at = await firstIntroductions();
  const bySlug = new Map(c.exercises.map((e) => [e.slug, e]));
  const early: string[] = [];
  let index = 0;
  for (const s of c.seasons) {
    for (const st of s.steps) {
      for (const slug of st.exercises) {
        for (const concept of bySlug.get(slug)?.concepts ?? []) {
          const first = at.get(concept);
          if (!first || first.index > index) early.push(`${slug} (saison ${s.number}, ${st.slug}) : ${concept} ${first ? `présentée en ${first.where}` : 'jamais présentée'}`);
        }
      }
      index++;
    }
  }
  assert.deepEqual(early, []);
});

test('le niveau d’une fiche est le palier de la saison qui la présente la première fois', async () => {
  const c = await catalog;
  const at = await firstIntroductions();
  const wrong = c.notions
    .filter((n) => at.has(n.id) && at.get(n.id)!.level !== n.level)
    .map((n) => `${n.id} : level ${n.level}, présentée en ${at.get(n.id)!.where} (palier ${at.get(n.id)!.level})`);
  assert.deepEqual(wrong, []);
});

/** Lignes du tableau de la section 3 du référentiel : libellé en gras, puis les cinq niveaux. */
async function matrixRows(): Promise<Map<string, string[]>> {
  const doc = await readFile(resolve(ROOT, 'docs/referentiel-competences.md'), 'utf8');
  const section = doc.split(/^## 3\. /m)[1]!.split(/^## /m)[0]!;
  const rows = new Map<string, string[]>();
  for (const line of section.split('\n')) {
    const m = /^\| \*\*(.+?)\*\*(?: \*\((?:loisir)\)\*)? \|(.*)\|$/.exec(line);
    if (m) rows.set(m[1]!, m[2]!.split(' | ').map((cell) => cell.trim()));
  }
  return rows;
}

test('chaque domaine de notions a sa ligne dans la matrice du référentiel, avec les mêmes niveaux', async () => {
  const c = await catalog;
  const rows = await matrixRows();
  for (const n of c.notions) assert.ok(c.domains.some((d) => d.id === n.domain), `${n.id} : domaine absent de domains.yaml`);
  for (const d of c.domains) {
    const row = rows.get(d.label);
    assert.ok(row, `domaine ${d.id} (« ${d.label} ») absent de la matrice de docs/referentiel-competences.md`);
    assert.deepEqual(row, d.levels.map((l) => l.replace(/\|/g, '\\|')), `domaine ${d.id} : niveaux différents entre domains.yaml et la matrice`);
  }
  assert.equal(rows.size, c.domains.length, 'la matrice a des lignes sans domaine dans domains.yaml');
});
