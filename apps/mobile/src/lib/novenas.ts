import { computeAnchors, resolveRule, settingsFor, type DioceseSlug } from '@misale/liturgical-calendar';
import { NOVENAS, type Novena } from './content';
import { dayNumToISO, isoToDayNum } from './dates';

export interface NovenaWindow {
  novena: Novena;
  start: string;
  end: string;
}

export function novenaWindow(novena: Novena, year: number, diocese?: DioceseSlug): NovenaWindow {
  const anchors = computeAnchors(year, settingsFor({ diocese }));
  const start = resolveRule(novena.startRule, anchors);
  return { novena, start: dayNumToISO(start), end: dayNumToISO(start + novena.lengthDays - 1) };
}

export type NovenaStatus =
  | { kind: 'active'; day: number; window: NovenaWindow }
  | { kind: 'upcoming'; inDays: number; window: NovenaWindow }
  | { kind: 'later'; window: NovenaWindow };

/** Status of every novena relative to a date: running today, starting soon, or its next start date. */
export function novenaStatuses(date: string, diocese?: DioceseSlug): NovenaStatus[] {
  const today = isoToDayNum(date);
  const year = Number(date.slice(0, 4));
  return NOVENAS.map((n) => {
    let w = novenaWindow(n, year, diocese);
    if (isoToDayNum(w.end) < today) w = novenaWindow(n, year + 1, diocese);
    const start = isoToDayNum(w.start);
    if (start <= today) return { kind: 'active', day: today - start + 1, window: w } as const;
    const inDays = start - today;
    return inDays <= 30 ? ({ kind: 'upcoming', inDays, window: w } as const) : ({ kind: 'later', window: w } as const);
  }).sort((a, b) => order(a) - order(b) || a.window.start.localeCompare(b.window.start));
}

function order(s: NovenaStatus): number {
  return s.kind === 'active' ? 0 : s.kind === 'upcoming' ? 1 : 2;
}

export function activeNovenas(date: string, diocese?: DioceseSlug) {
  return novenaStatuses(date, diocese).filter((s): s is Extract<NovenaStatus, { kind: 'active' }> => s.kind === 'active');
}
