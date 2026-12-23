import { getContext } from '#lib/server/context.ts';
import { getExam, getExercise, levelName, listDomains, listNotions } from '#lib/server/modules/catalog/index.ts';
import { ANCHOR_DELAY_MS, MASTERY_LABEL, MASTERY_ORDER } from '#lib/server/modules/progress/mastery.ts';
import { levelConditions, notionHref, stateOf } from '#lib/server/views/competences.ts';
import { relativeDay } from '#lib/server/views/dates.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const { learning, progress, exams } = await getContext();
  const id = locals.learner!.id;
  const now = new Date();
  const [mastery, states, cards, level] = await Promise.all([progress.mastery(id), learning.states(id), progress.cards(id), exams.level(id)]);
  const nextExam = getExam(level + 1);
  const notions = listNotions();
  const tracked = notions.filter((n) => !listDomains().find((d) => d.id === n.domain)?.leisure);
  const count = (s: (typeof MASTERY_ORDER)[number]) => tracked.filter((n) => stateOf(mastery, n.id) === s).length;
  const item = (n: (typeof notions)[number]) => ({
    id: n.id,
    title: n.title,
    level: n.level,
    href: notionHref(n.id),
    state: stateOf(mastery, n.id),
    label: MASTERY_LABEL[stateOf(mastery, n.id)],
  });

  return {
    level,
    levelName: levelName(level),
    conditions: levelConditions(mastery, states, level),
    nextExam: nextExam ? { level: nextExam.level, minutes: nextExam.minutes, passPercent: nextExam.passPercent } : null,
    totals: MASTERY_ORDER.map((s) => ({ state: s, label: MASTERY_LABEL[s], count: count(s) })),
    tracked: tracked.length,
    domains: listDomains().map((d) => ({
      id: d.id,
      label: d.label,
      leisure: d.leisure,
      current: d.levels[level - 1] ?? '',
      notions: notions
        .filter((n) => n.domain === d.id)
        .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title, 'fr'))
        .map(item),
    })),
    consolidate: tracked.filter((n) => stateOf(mastery, n.id) === 'practiced').map(item),
    // Acquises dont la prochaine révision réussie pourra les ancrer (au moins 7 jours après l'acquisition).
    soon: tracked
      .filter((n) => stateOf(mastery, n.id) === 'acquired')
      .map((n) => {
        const acquiredAt = mastery.get(n.id)?.acquiredAt ?? now;
        const card = cards.find((c) => c.concept === n.id);
        const earliest = new Date(Math.max(acquiredAt.getTime() + ANCHOR_DELAY_MS, card?.due.getTime() ?? 0));
        return { ...item(n), when: relativeDay(earliest, now), at: earliest.getTime() };
      })
      .sort((a, b) => a.at - b.at),
    parked: [...states]
      .filter(([, s]) => s.state === 'parked')
      .flatMap(([slug]) => {
        const e = getExercise(slug);
        return e ? [{ slug, title: e.title }] : [];
      }),
  };
};
