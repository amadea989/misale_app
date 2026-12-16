import { computeAnchors, resolveRule, type YearAnchors } from './anchors.js';
import { dayNum, parseISO, toISO, weekday } from './dates.js';
import { properOfTime, type ProperDay } from './properOfTime.js';
import type {
  CalendarEntry,
  CalendarLayer,
  CalendarOptions,
  CalendarSettings,
  Celebration,
  Color,
  LiturgicalDay,
  Scope,
} from './types.js';

import universalLayer from '../data/general-roman.json';
import tzLayer from '../data/tz.json';
import darLayer from '../data/dar-es-salaam.json';
import bagamoyoLayer from '../data/bagamoyo.json';

export const LAYERS: Record<Scope, CalendarLayer> = {
  universal: universalLayer as CalendarLayer,
  tz: tzLayer as CalendarLayer,
  'dar-es-salaam': darLayer as CalendarLayer,
  bagamoyo: bagamoyoLayer as CalendarLayer,
};

export const DEFAULT_SETTINGS: CalendarSettings = {
  epiphanyOnSunday: false,
  ascensionOnSunday: false,
  corpusChristiOnSunday: false,
};

export function settingsFor(opts: CalendarOptions = {}): CalendarSettings {
  return { ...DEFAULT_SETTINGS, ...LAYERS.tz.settings, ...opts.settings };
}

/** Precedence (1 = highest) of a sanctoral entry, per the Table of Liturgical Days. */
function sanctoralPrecedence(e: CalendarEntry, scope: Scope): number {
  const proper = scope !== 'universal';
  switch (e.rank) {
    case 'solemnity':
      return proper ? 4 : 3;
    case 'feast':
      if (e.lord && !proper) return 5;
      return proper ? 8 : 7;
    case 'memorial':
      return proper ? 11 : 10;
    case 'optional_memorial':
      return 12;
  }
}

/** Merge layers in order (universal → tz → diocese). A higher layer replaces entries with the same id. */
export function mergedEntries(opts: CalendarOptions = {}): Array<{ entry: CalendarEntry; scope: Scope }> {
  const order: Scope[] = ['universal', 'tz'];
  if (opts.diocese) order.push(opts.diocese);
  const byId = new Map<string, { entry: CalendarEntry; scope: Scope }>();
  for (const scope of order) {
    const layer = LAYERS[scope];
    for (const id of layer.removes ?? []) byId.delete(id);
    for (const entry of layer.entries) byId.set(entry.id, { entry, scope });
    for (const o of layer.overrides ?? []) {
      const cur = byId.get(o.id);
      if (!cur) continue;
      const changed = o.rank !== undefined || o.color !== undefined;
      byId.set(o.id, {
        // A rank change makes it a proper celebration of this layer.
        scope: changed ? scope : cur.scope,
        entry: {
          ...cur.entry,
          ...(o.rank ? { rank: o.rank } : {}),
          ...(o.color ? { color: o.color } : {}),
          ...(o.confirmed !== undefined ? { confirmed: o.confirmed } : {}),
          ...(o.note ? { note: o.note } : {}),
        },
      });
    }
  }
  return [...byId.values()];
}

function toCelebration(entry: CalendarEntry, scope: Scope): Celebration {
  const c: Celebration = {
    id: entry.id,
    name: entry.name,
    rank: entry.rank,
    precedence: sanctoralPrecedence(entry, scope),
    color: entry.color,
    scope,
  };
  if (entry.lord) c.lord = true;
  if (entry.confirmed === false) c.confirmed = false;
  if (entry.note) c.note = entry.note;
  return c;
}

const cache = new Map<string, LiturgicalDay[]>();

/** Every day of civil year `year` (1 Jan to 31 Dec). */
export function getCalendarYear(year: number, opts: CalendarOptions = {}): LiturgicalDay[] {
  const key = JSON.stringify([year, opts.diocese ?? null, opts.settings ?? null]);
  const hit = cache.get(key);
  if (hit) return hit;

  const settings = settingsFor(opts);
  const a = computeAnchors(year, settings);
  const first = dayNum(year, 1, 1);
  const last = dayNum(year, 12, 31);

  const proper = new Map<number, ProperDay>();
  for (let n = first; n <= last; n++) proper.set(n, properOfTime(n, a));

  // Place sanctoral celebrations
  const sanctoral = new Map<number, Celebration[]>();
  const altColors = new Map<string, Color[]>();
  const add = (n: number, c: Celebration) => {
    const list = sanctoral.get(n) ?? [];
    list.push(c);
    sanctoral.set(n, list);
  };
  for (const { entry, scope } of mergedEntries(opts)) {
    if (entry.date === null || entry.onlyIn) continue;
    const n = resolveRule(entry.date, a);
    if (n < first || n > last) continue;
    add(n, toCelebration(entry, scope));
    if (entry.altColors) altColors.set(entry.id, entry.altColors);
  }

  transferSolemnities(a, proper, sanctoral, first, last);

  const days: LiturgicalDay[] = [];
  for (let n = first; n <= last; n++) days.push(resolveDay(n, a, proper.get(n)!, sanctoral.get(n) ?? [], altColors));
  cache.set(key, days);
  return days;
}

/** Solemnities that are impeded move to another day (General Norms 60; CDW notice 2008 for St Joseph / Annunciation). */
function transferSolemnities(
  a: YearAnchors,
  proper: Map<number, ProperDay>,
  sanctoral: Map<number, Celebration[]>,
  first: number,
  last: number,
) {
  const solemnities: Array<[number, Celebration]> = [];
  for (const [n, list] of sanctoral) for (const c of list) if (c.rank === 'solemnity') solemnities.push([n, c]);
  solemnities.sort((x, y) => x[0] - y[0] || x[1].precedence - y[1].precedence);

  const move = (from: number, to: number, c: Celebration) => {
    sanctoral.set(from, (sanctoral.get(from) ?? []).filter((x) => x !== c));
    c.transferredFrom = toISO(from);
    sanctoral.set(to, [...(sanctoral.get(to) ?? []), c]);
  };
  const inHolyWeekOrOctave = (n: number) => n >= a.palmSunday && n <= a.easter + 7;
  const isFree = (n: number, self: Celebration) =>
    proper.get(n)!.celebration.precedence > 8 && !(sanctoral.get(n) ?? []).some((x) => x !== self && x.precedence <= 8);

  for (const [n, c] of solemnities) {
    if (c.id === 'annunciation' && inHolyWeekOrOctave(n)) {
      move(n, a.easter + 8, c); // Monday after the 2nd Sunday of Easter
      continue;
    }
    if (c.id === 'st-joseph' && inHolyWeekOrOctave(n)) {
      move(n, a.palmSunday - 1, c); // Saturday before Palm Sunday
      continue;
    }
    const p = proper.get(n)!.celebration;
    if (c.id === 'nativity-of-john-the-baptist' && p.precedence <= 3 && isFree(n - 1, c)) {
      move(n, n - 1, c); // Precedent: CDW 2022 anticipated it to 23 June when Sacred Heart fell on 24 June.
      continue;
    }
    const others = (sanctoral.get(n) ?? []).filter((x) => x !== c);
    const impeded =
      p.precedence < c.precedence ||
      (p.precedence === c.precedence && p.rank === 'solemnity') ||
      others.some((x) => x.precedence < c.precedence);
    if (!impeded) continue;
    let m = n + 1;
    while (m <= last && !isFree(m, c)) m++;
    if (m <= last && m >= first) move(n, m, c);
  }
}

function resolveDay(n: number, a: YearAnchors, p: ProperDay, list: Celebration[], altColorMap: Map<string, Color[]>): LiturgicalDay {
  const pc = p.celebration;
  const sorted = [...list].sort((x, y) => x.precedence - y.precedence);
  const obligatory = sorted.filter((c) => c.precedence <= 11);
  let principal: Celebration = pc;
  const optionalMemorials: Celebration[] = [];
  const commemorations: Celebration[] = [];

  const top = obligatory[0];
  if (top && top.precedence < pc.precedence) {
    const tie = obligatory[1];
    const marianPrevails = obligatory.find((c) => c.id === 'mary-mother-of-the-church');
    if (marianPrevails && top.rank === 'memorial') {
      // CDW notification, 24 March 2018: Mary, Mother of the Church prevails over another obligatory memorial.
      principal = marianPrevails;
    } else if (top.rank === 'memorial' && tie && tie.rank === 'memorial' && tie.precedence === top.precedence) {
      // Two obligatory memorials on one day: both become optional.
      for (const m of obligatory.filter((c) => c.rank === 'memorial')) optionalMemorials.push({ ...m, rank: 'optional_memorial', precedence: 12 });
    } else {
      principal = top;
    }
  }

  if (principal === pc) {
    const memorials = sorted.filter((c) => c.rank === 'memorial' || c.rank === 'optional_memorial');
    if (pc.precedence === 9) {
      // Lent weekdays, 17-24 December, Christmas octave: memorials become commemorations.
      commemorations.push(...memorials.filter((c) => !optionalMemorials.some((o) => o.id === c.id)));
      commemorations.push(...optionalMemorials.splice(0));
    } else if (pc.precedence === 13) {
      for (const c of memorials) if (c.rank === 'optional_memorial' && !optionalMemorials.some((o) => o.id === c.id)) optionalMemorials.push(c);
      if (p.season === 'ordinary' && weekday(n) === 6 && optionalMemorials.length === 0) {
        optionalMemorials.push({
          id: 'saturday-mary',
          name: { sw: 'Kumbukumbu ya Bikira Maria siku ya Jumamosi', en: 'Saturday Memorial of the Blessed Virgin Mary' },
          rank: 'optional_memorial',
          precedence: 12,
          color: 'white',
          scope: 'universal',
        });
      }
    }
  }

  const alt = new Set<Color>();
  if (principal.color === 'rose') alt.add('violet');
  for (const c of altColorMap.get(principal.id) ?? []) alt.add(c);
  for (const c of [...optionalMemorials, ...commemorations]) if (principal === pc && pc.precedence === 13) alt.add(c.color);
  alt.delete(principal.color);

  const liturgicalYear = n >= a.advent1 ? a.year + 1 : a.year;
  const day: LiturgicalDay = {
    date: toISO(n),
    weekday: weekday(n),
    season: p.season,
    seasonWeek: p.seasonWeek,
    celebration: principal,
    properOfTime: pc,
    optionalMemorials,
    commemorations,
    color: principal.color,
    alternativeColors: [...alt],
    liturgicalYear,
    sundayCycle: (['C', 'A', 'B'] as const)[liturgicalYear % 3],
    weekdayCycle: liturgicalYear % 2 === 1 ? 'I' : 'II',
  };
  if (p.psalterWeek) day.psalterWeek = p.psalterWeek;
  return day;
}

/** One day. `date` is "YYYY-MM-DD" (a civil date in the user's local time zone). */
export function getDay(date: string, opts: CalendarOptions = {}): LiturgicalDay {
  const n = parseISO(date);
  const year = Number(date.slice(0, 4));
  return getCalendarYear(year, opts)[n - dayNum(year, 1, 1)];
}

/** Today's date in a given IANA time zone (default Africa/Dar_es_Salaam), as YYYY-MM-DD. */
export function todayISO(timeZone = 'Africa/Dar_es_Salaam', now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/**
 * Celebration ids to show as "Mtakatifu wa Siku", best first: the day's saint/feast if it won,
 * then optional memorials, then commemorations. Empty on days with no saint (the app can then
 * show a saint from the Martyrology list, or hide the card).
 */
export function saintIdsFor(day: LiturgicalDay): string[] {
  const ids: string[] = [];
  if (day.celebration.scope !== 'proper-of-time') ids.push(day.celebration.id);
  for (const c of [...day.optionalMemorials, ...day.commemorations]) if (c.id !== 'saturday-mary') ids.push(c.id);
  return ids;
}
