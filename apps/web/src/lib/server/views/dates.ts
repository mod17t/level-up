// Dates affichées en français, à l'heure de Paris.
const DAY = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });

/** « aujourd'hui », « demain », « dans 3 jours » ou « lundi 14 décembre ». */
export function relativeDay(date: Date, now: Date): string {
  const key = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(d);
  const days = Math.round((Date.parse(key(date)) - Date.parse(key(now))) / 86_400_000);
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return 'demain';
  if (days < 7) return `dans ${days} jours`;
  return `le ${DAY.format(date)}`;
}
