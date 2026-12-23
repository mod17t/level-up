// Gym : un problème indique la saison à partir de laquelle son langage et ses notions ont été vus.
import { describe, expect, it } from 'vitest';
import { exercisesOfKind, lessonKey, listSeasons, readyFrom } from './index.ts';

const gym = (slug: string) => {
  const e = exercisesOfKind('gym').find((x) => x.slug === slug);
  if (!e) throw new Error(`problème du Gym introuvable : ${slug}`);
  return e;
};
const allLessons = new Set(listSeasons().flatMap((s) => s.steps.map((st) => lessonKey(s, st))));

describe('readyFrom', () => {
  it("renvoie la saison qui apprend le langage d'un problème Python, au plus tôt", () => {
    const from = readyFrom(gym('le-prochain-pic'), new Set(), new Set());
    expect(from).not.toBeNull();
    expect(from!).toBeGreaterThanOrEqual(13);
  });

  it("tient compte de la notion la plus tardive d'un problème", () => {
    const from = readyFrom(gym('l-ordre-de-compilation'), new Set(), new Set());
    const topo = listSeasons().find((s) => s.steps.some((st) => st.introduces.includes('algo.tri-topologique')))!;
    expect(from).toBe(Math.max(topo.number, 13));
  });

  it('ne dit plus rien une fois tout le parcours lu, ou le problème déjà ouvert', () => {
    expect(readyFrom(gym('les-salles-de-reunion'), allLessons, new Set())).toBeNull();
    expect(readyFrom(gym('les-salles-de-reunion'), new Set(), new Set(['les-salles-de-reunion']))).toBeNull();
  });

  it('attend la saison Java pour un problème Java, même si ses notions sont vues', () => {
    const beforeJava = new Set(
      listSeasons()
        .filter((s) => s.number < 18)
        .flatMap((s) => s.steps.map((st) => lessonKey(s, st))),
    );
    expect(readyFrom(gym('les-grappes-de-serveurs'), beforeJava, new Set())).toBe(18);
  });
});
