import type { LiturgicalDay, Season } from '@misale/liturgical-calendar';
import { getOffice, getPrayer, getSaint, type Office, type Prayer, type Saint } from './content';
import { saintIdsFor } from '@misale/liturgical-calendar';

export type OfficePart = { kind: 'prayer'; prayer: Prayer; note?: string } | { kind: 'saint'; saint: Saint };

/** The prayers of a daily office for a given season, with the saint of the day filled in when there is one. */
export function resolveOffice(office: Office, season: Season, saint?: Saint): OfficePart[] {
  const out: OfficePart[] = [];
  for (const item of office.items) {
    if (item.onlyIn && !item.onlyIn.includes(season)) continue;
    if (item.notIn && item.notIn.includes(season)) continue;
    if (item.slot === 'saint-of-the-day') {
      if (saint?.prayer) out.push({ kind: 'saint', saint });
      continue;
    }
    const p = item.prayer ? getPrayer(item.prayer) : undefined;
    if (p) out.push({ kind: 'prayer', prayer: p, note: item.note });
  }
  return out;
}

/** The first saint of the day that has a profile in saints.json. */
export function saintOfDay(day: LiturgicalDay): Saint | undefined {
  for (const id of saintIdsFor(day)) {
    const s = getSaint(id);
    if (s) return s;
  }
  return undefined;
}

export function officeForDay(officeId: string, day: LiturgicalDay): { office: Office; parts: OfficePart[] } | undefined {
  const office = getOffice(officeId);
  if (!office) return undefined;
  return { office, parts: resolveOffice(office, day.season, saintOfDay(day)) };
}

/** Title of the midday Marian prayer: Malkia wa Mbingu replaces Malaika wa Bwana in Easter time. */
export function angelusTitle(season: Season): string {
  return season === 'easter' ? 'Malkia wa Mbingu' : 'Malaika wa Bwana';
}
