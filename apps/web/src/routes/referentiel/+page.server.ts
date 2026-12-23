import { listDomains, listNotions } from '#lib/server/modules/catalog/index.ts';
import type { PageServerLoad } from './$types';

/** Minuscules sans accents, pour une recherche tolérante (« equipe » trouve « équipe »). */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const plain = (html: string) => html.replace(/<[^>]*>/g, ' ');

export const load: PageServerLoad = async ({ url }) => {
  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 80);
  const words = fold(q).split(/\s+/).filter(Boolean);
  const notions = listNotions()
    .map((n) => {
      if (words.length === 0) return { n, score: 1 };
      const title = fold(n.title);
      const body = fold(`${n.summary} ${plain(n.bodyHtml)}`);
      if (!words.every((w) => title.includes(w) || body.includes(w))) return { n, score: 0 };
      return { n, score: words.filter((w) => title.includes(w)).length * 10 + 1 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.n.level - b.n.level || a.n.title.localeCompare(b.n.title))
    .map(({ n }) => ({ id: n.id, domain: n.domain, title: n.title, level: n.level, minutes: n.minutes, summary: n.summary }));
  return {
    q,
    domains: listDomains().map((d) => ({ id: d.id, label: d.label, levels: d.levels, leisure: d.leisure })),
    notions,
  };
};
