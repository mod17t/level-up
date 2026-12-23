import { describe, expect, it } from 'vitest';
import { allSteps, lessonKey } from '../modules/catalog/index.ts';
import { warmup } from './warmup.ts';

describe('rappel express en tête d’étape', () => {
  const steps = allSteps();
  const keys = (n: number) => new Set(steps.slice(0, n).map((s) => lessonKey(s.season, s.step)));

  it('rien avant la première étape, ni sans cours déjà lu', () => {
    expect(warmup(steps, steps[0]!.step, new Set(), 'a')).toEqual([]);
    expect(warmup(steps, steps[5]!.step, new Set(), 'a')).toEqual([]);
  });

  it('une question de la dernière étape lue, une d’une étape plus ancienne, prises dans leurs « Vérifie-toi »', () => {
    const current = steps[10]!;
    const qs = warmup(steps, current.step, keys(10), 'graine');
    expect(qs).toHaveLength(2);
    const prev = steps[9]!;
    expect(qs[0]!.href).toBe(`/parcours/${prev.season.slug}/${prev.step.slug}`);
    expect(prev.step.checks.map((c) => c.questionHtml)).toContain(qs[0]!.questionHtml);
    const older = steps.slice(0, 8).map((s) => `/parcours/${s.season.slug}/${s.step.slug}`);
    expect(older).toContain(qs[1]!.href);
  });

  it('jamais une étape non lue ni une étape à venir ; stable pour une même graine', () => {
    const read = new Set([lessonKey(steps[2]!.season, steps[2]!.step)]);
    const qs = warmup(steps, steps[20]!.step, read, 'x');
    expect(qs.map((q) => q.href)).toEqual([`/parcours/${steps[2]!.season.slug}/${steps[2]!.step.slug}`]);
    expect(warmup(steps, steps[30]!.step, keys(30), 'j1')).toEqual(warmup(steps, steps[30]!.step, keys(30), 'j1'));
  });
});
