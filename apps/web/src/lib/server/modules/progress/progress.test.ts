import { beforeEach, describe, expect, it } from 'vitest';
import type { Exercise } from '@level-up/content';
import { createDb, type Db } from '../../db/index.ts';
import { IdentityService } from '../identity/service.ts';
import { LearningService } from '../learning/service.ts';
import type { Grader } from '../grading/index.ts';
import { getExercise, exercisesForNotion, lessonKey, listSeasons, withinReach } from '../catalog/index.ts';
import { replay, step, type MasteryEvent } from './mastery.ts';
import { deduceGrade, pickExercise, schedule } from './review.ts';
import { ProgressService } from './service.ts';

const day = (n: number) => new Date(Date.UTC(2026, 11, 1 + n, 10));

describe('maîtrise d’une notion (règles R3, R4)', () => {
  it('fiche lue → découverte ; succès guidé → pratiquée ; succès libre sans aide → acquise', () => {
    expect(replay([{ kind: 'seen', at: day(0) }]).state).toBe('discovered');
    expect(replay([{ kind: 'success', at: day(0), free: false }]).state).toBe('practiced');
    expect(replay([{ kind: 'success', at: day(0), free: true }])).toEqual({ state: 'acquired', acquiredAt: day(0) });
  });

  it('ancrée seulement après une révision réussie au moins 7 jours après l’acquisition', () => {
    const acquired: MasteryEvent = { kind: 'success', at: day(0), free: true };
    expect(replay([acquired, { kind: 'review', at: day(3), passed: true, free: true }]).state).toBe('acquired');
    expect(replay([acquired, { kind: 'review', at: day(7), passed: true, free: true }]).state).toBe('anchored');
  });

  it('un échec en révision ne fait redescendre que d’un cran', () => {
    const anchored = replay([
      { kind: 'success', at: day(0), free: true },
      { kind: 'review', at: day(8), passed: true, free: true },
    ]);
    expect(anchored.state).toBe('anchored');
    const down = step(anchored, { kind: 'review', at: day(20), passed: false, free: true });
    expect(down).toEqual({ state: 'acquired', acquiredAt: day(20) });
    expect(step(down, { kind: 'review', at: day(21), passed: false, free: true }).state).toBe('practiced');
  });

  it('une révision réussie de mémoire rend acquise une notion seulement pratiquée', () => {
    expect(
      replay([
        { kind: 'success', at: day(0), free: false },
        { kind: 'review', at: day(3), passed: true, free: true },
      ]).state,
    ).toBe('acquired');
  });

  it('une révision réussie dans un palier guidé ne rend la notion ni acquise ni ancrée (R3, SITE-13)', () => {
    const practiced: MasteryEvent = { kind: 'success', at: day(0), free: false };
    expect(replay([practiced, { kind: 'review', at: day(3), passed: true, free: false }]).state).toBe('practiced');
    const acquired: MasteryEvent = { kind: 'success', at: day(0), free: true };
    expect(replay([acquired, { kind: 'review', at: day(9), passed: true, free: false }]).state).toBe('acquired');
    // Un échec, lui, compte quel que soit le palier.
    expect(replay([acquired, { kind: 'review', at: day(9), passed: false, free: false }]).state).toBe('practiced');
  });

  it('l’ordre des événements est celui des dates, pas celui de la liste', () => {
    expect(
      replay([
        { kind: 'review', at: day(9), passed: true, free: true },
        { kind: 'success', at: day(0), free: true },
      ]).state,
    ).toBe('anchored');
  });
});

describe('révision : note déduite (R5) et choix de l’exercice (R6)', () => {
  it('échec → à revoir, aide → difficile, rapide → facile, sinon correct', () => {
    expect(deduceGrade({ passed: false, hintsUsed: 0, elapsedMs: 1 })).toBe('again');
    expect(deduceGrade({ passed: true, hintsUsed: 1, elapsedMs: 1 })).toBe('hard');
    expect(deduceGrade({ passed: true, hintsUsed: 0, elapsedMs: 60_000, estimatedMinutes: 5 })).toBe('easy');
    expect(deduceGrade({ passed: true, hintsUsed: 0, elapsedMs: 4 * 60_000, estimatedMinutes: 5 })).toBe('good');
  });

  it('FSRS : une bonne réponse espace davantage qu’une mauvaise', () => {
    const first = schedule(null, 'good', day(0));
    expect(new Date(first.due).getTime()).toBeGreaterThan(day(1).getTime());
    const again = schedule(first, 'again', new Date(first.due));
    const good = schedule(first, 'good', new Date(first.due));
    expect(new Date(good.due).getTime()).toBeGreaterThan(new Date(again.due).getTime());
    expect(again.lapses).toBe(1);
  });

  it('pas le même exercice que la dernière fois, et de préférence une autre application', () => {
    const a = { slug: 'a', context: 'Arène' };
    const b = { slug: 'b', context: 'Arène' };
    const c = { slug: 'c', context: 'FlottO' };
    expect(pickExercise([a, b, c], a, 0)).toEqual(c);
    expect(pickExercise([a, b], a, 5)).toEqual(b);
    expect(pickExercise([a], a, 3)).toEqual(a);
    expect(pickExercise([], null, 0)).toBeNull();
  });
});

describe('service de progression', () => {
  let db: Db;
  beforeEach(async () => {
    db = await createDb(undefined, `${process.cwd()}/drizzle`);
  });

  async function setup(pass: (code: string) => boolean = (code) => code === 'juste') {
    const identity = new IdentityService(db);
    const created = await identity.createFirstLearner('moi@example.com', 'une phrase de passe longue');
    if (!created.ok) throw new Error(created.error);
    const grader: Grader = { grade: async (_e, code) => ({ ok: pass(code), checks: [], durationMs: 1 }) };
    const progress = new ProgressService(db, grader);
    const learning = new LearningService(db, grader, (...a) => progress.onChallengeSucceeded(...a));
    return { id: created.learner.id, progress, learning };
  }

  it('le premier succès crée une carte par notion ; la maîtrise suit le palier et les aides', async () => {
    const { id, progress, learning } = await setup();
    const free = getExercise('cameras-les-plus-bavardes') as Exercise; // palier libre
    await progress.recordRead(id, 'sql.left-join');
    await learning.submit(id, free, 'faux');
    await learning.submit(id, free, 'juste');
    await learning.submit(id, free, 'juste'); // idempotent

    const cards = await progress.cards(id);
    expect(cards.map((c) => c.concept).sort()).toEqual([...free.concepts].sort());
    expect(cards.every((c) => c.due.getTime() > Date.now())).toBe(true);

    const m = await progress.mastery(id);
    for (const concept of free.concepts) expect(m.get(concept)?.state).toBe('acquired');
    expect(m.get('sql.left-join')?.state).toBe('discovered');
    expect(m.has('sql.group-by')).toBe(false);
  });

  it('une révision : exercice stable au rechargement, première soumission notée, puis carte replanifiée', async () => {
    const { id, progress, learning } = await setup();
    const ex = getExercise('le-resultat-d-un-match') as Exercise;
    await learning.submit(id, ex, 'juste');
    const [card] = await progress.cards(id);
    if (!card) throw new Error('carte attendue');
    const now = new Date(card.due.getTime() + 1000);

    expect(await progress.open(id, card.id, new Date(card.due.getTime() - 86_400_000))).toBeNull(); // pas encore due
    const opened = await progress.open(id, card.id, now);
    expect(opened && exercisesForNotion(card.concept).map((e) => e.slug)).toContain(opened?.exercise.slug);
    const again = await progress.open(id, card.id, now);
    expect(again?.exercise.slug).toBe(opened?.exercise.slug);

    const slug = opened!.exercise.slug;
    const failed = await progress.submit(id, card.id, slug, 'faux', now);
    expect(failed).toMatchObject({ passed: false, grade: 'again' });
    expect(failed.nextDue.getTime()).toBeGreaterThan(now.getTime());

    // Nouvelle tentative : pas de nouvelle note, mais la révision se termine sur une réussite.
    const retry = await progress.submit(id, card.id, slug, 'juste', now);
    expect(retry).toMatchObject({ passed: true, grade: null });
    expect(retry.nextDue.getTime()).toBe(failed.nextDue.getTime());
    await expect(progress.submit(id, card.id, slug, 'juste', now)).rejects.toThrow('terminée');

    // L'échec noté compte pour la maîtrise : la notion reste pratiquée (palier guidé, puis révision ratée).
    expect((await progress.mastery(id)).get(card.concept)?.state).toBe('practiced');
  });

  it('la révision ne propose jamais un exercice d’une étape pas encore atteinte', async () => {
    const { id, progress, learning } = await setup();
    const ex = getExercise('le-classement-du-tournoi') as Exercise; // saison 1, travaille aussi algo.sorting
    await learning.submit(id, ex, 'juste');
    const card = (await progress.cards(id)).find((c) => c.concept === 'algo.sorting');
    if (!card) throw new Error('carte attendue');
    // Des exercices de la saison 4 et du Gym travaillent la même notion : hors de portée sans leur cours.
    expect(exercisesForNotion('algo.sorting').length).toBeGreaterThan(2);
    for (let i = 0; i < 4; i++) {
      const due = (await progress.cards(id)).find((c) => c.id === card.id)!.due;
      const at = new Date(due.getTime() + 1000);
      const opened = await progress.open(id, card.id, at);
      expect(['reconstituer-le-tri', 'le-classement-du-tournoi']).toContain(opened?.exercise.slug);
      await progress.submit(id, card.id, opened!.exercise.slug, 'juste', at);
    }
  });

  it('la révision préfère un palier libre ou un ticket quand il en existe un à portée (SITE-13)', async () => {
    const { id, progress, learning } = await setup();
    const ticket = getExercise('le-classement-du-tournoi') as Exercise; // ticket, travaille algo.sorting
    await learning.submit(id, ticket, 'juste');
    // Le cours de l'étape de « reconstituer-le-tri » (à compléter, même notion) est lu : il est à portée.
    await progress.recordLesson(id, 'premiers-pas/lire-du-code', []);
    expect(withinReach(getExercise('reconstituer-le-tri') as Exercise, await progress.lessonsRead(id), new Set())).toBe(true);
    const card = (await progress.cards(id)).find((c) => c.concept === 'algo.sorting')!;
    for (let i = 0; i < 3; i++) {
      const due = (await progress.cards(id)).find((c) => c.id === card.id)!.due;
      const at = new Date(due.getTime() + 1000);
      const opened = await progress.open(id, card.id, at);
      expect(opened?.exercise.slug).toBe('le-classement-du-tournoi');
      await progress.submit(id, card.id, opened!.exercise.slug, 'juste', at);
    }
  });

  it('une révision réussie sur un exercice à compléter laisse la notion pratiquée (SITE-13)', async () => {
    const { id, progress, learning } = await setup();
    const guided = getExercise('le-resultat-d-un-match') as Exercise; // palier « à compléter »
    await learning.submit(id, guided, 'juste');
    const [card] = await progress.cards(id);
    const at = new Date(card!.due.getTime() + 1000);
    const opened = await progress.open(id, card!.id, at);
    expect(opened?.exercise.scaffold).toBe('completion');
    expect(await progress.submit(id, card!.id, opened!.exercise.slug, 'juste', at)).toMatchObject({ passed: true });
    expect((await progress.mastery(id)).get(card!.concept)?.state).toBe('practiced');
  });

  it('à portée : exercice déjà ouvert, étape dont le cours est lu, ou notions toutes présentées', () => {
    const s4 = getExercise('les-zones-les-plus-actives') as Exercise;
    const loc = s4.location as { season: string; step: string };
    expect(withinReach(s4, new Set(), new Set())).toBe(false);
    expect(withinReach(s4, new Set(), new Set([s4.slug]))).toBe(true);
    expect(withinReach(s4, new Set([`${loc.season}/${loc.step}`]), new Set())).toBe(true);
    const gym = exercisesForNotion('algo.sorting').find((e) => e.location.kind === 'gym') as Exercise;
    expect(withinReach(gym, new Set(['premiers-pas/lire-du-code']), new Set())).toBe(false);
  });

  it('à portée : un problème du Gym attend aussi que son langage soit appris', () => {
    // le-classement-des-envois : Python (saison 13), notion algo.tas présentée en saison 8.
    const python = getExercise('le-classement-des-envois') as Exercise;
    const before = (n: number) =>
      new Set(
        listSeasons()
          .filter((s) => s.number < n)
          .flatMap((s) => s.steps.map((st) => lessonKey(s, st))),
      );
    expect(withinReach(python, before(13), new Set())).toBe(false);
    expect(withinReach(python, before(14), new Set())).toBe(true);
    expect(withinReach(python, new Set(), new Set([python.slug]))).toBe(true);
  });

  it('cours d’étape lu : enregistré une fois, et ses notions comptent comme vues', async () => {
    const { id, progress } = await setup();
    expect(await progress.lessonsRead(id)).toEqual(new Set());
    await progress.recordLesson(id, 'les-donnees/le-rapport-des-amendes', ['sql.left-join']);
    await progress.recordLesson(id, 'les-donnees/le-rapport-des-amendes', ['sql.left-join']); // idempotent
    expect(await progress.lessonsRead(id)).toEqual(new Set(['les-donnees/le-rapport-des-amendes']));
    expect((await progress.mastery(id)).get('sql.left-join')?.state).toBe('discovered');
  });

  it('R8 : le parcours IA ne crée ni maîtrise ni carte', async () => {
    const { id, progress } = await setup();
    await progress.recordRead(id, 'ia.claude-md');
    const fake = { ...(getExercise('le-resultat-d-un-match') as Exercise), concepts: ['ia.claude-md'] };
    await progress.onChallengeSucceeded(id, fake, 0, new Date());
    expect(await progress.cards(id)).toEqual([]);
    expect((await progress.mastery(id)).size).toBe(0);
  });
});
