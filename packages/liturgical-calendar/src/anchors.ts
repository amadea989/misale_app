import { advent1, dayNum, easter, sundayAfter, weekday } from './dates.js';
import type { CalendarSettings } from './types.js';

/** Key dates of one civil year (as day numbers). */
export interface YearAnchors {
  year: number;
  maryMotherOfGod: number;
  epiphany: number;
  /** Second Sunday after Christmas, only when Epiphany is fixed on 6 January and a Sunday falls on 2-5 Jan. */
  secondSundayAfterChristmas?: number;
  baptism: number;
  ashWednesday: number;
  lent1: number;
  palmSunday: number;
  holyThursday: number;
  goodFriday: number;
  holySaturday: number;
  easter: number;
  divineMercy: number;
  ascension: number;
  pentecost: number;
  trinity: number;
  corpusChristi: number;
  sacredHeart: number;
  immaculateHeart: number;
  maryMotherOfChurch: number;
  christKing: number;
  advent1: number;
  christmas: number;
  holyFamily: number;
}

export function computeAnchors(year: number, s: CalendarSettings): YearAnchors {
  const e = easter(year);
  const pentecost = e + 49;
  const a1 = advent1(year);
  const christmas = dayNum(year, 12, 25);

  // Epiphany and Baptism of the Lord
  let epiphany: number;
  let secondSundayAfterChristmas: number | undefined;
  let baptism: number;
  if (s.epiphanyOnSunday) {
    epiphany = sundayAfter(dayNum(year, 1, 1)); // Sunday between 2 and 8 January
    const day = epiphany - dayNum(year, 1, 1) + 1;
    // If Epiphany falls on 7 or 8 January, Baptism is the following Monday.
    baptism = day >= 7 ? epiphany + 1 : epiphany + 7;
  } else {
    epiphany = dayNum(year, 1, 6);
    baptism = sundayAfter(epiphany);
    const s2 = sundayAfter(dayNum(year, 1, 1));
    if (s2 <= dayNum(year, 1, 5)) secondSundayAfterChristmas = s2;
  }

  // Holy Family: Sunday within the Christmas octave, else 30 December.
  const xw = weekday(christmas);
  const holyFamily = xw === 0 ? dayNum(year, 12, 30) : christmas + (7 - xw);

  return {
    year,
    maryMotherOfGod: dayNum(year, 1, 1),
    epiphany,
    secondSundayAfterChristmas,
    baptism,
    ashWednesday: e - 46,
    lent1: e - 42,
    palmSunday: e - 7,
    holyThursday: e - 3,
    goodFriday: e - 2,
    holySaturday: e - 1,
    easter: e,
    divineMercy: e + 7,
    ascension: s.ascensionOnSunday ? e + 42 : e + 39,
    pentecost,
    trinity: pentecost + 7,
    corpusChristi: s.corpusChristiOnSunday ? pentecost + 14 : pentecost + 11,
    sacredHeart: pentecost + 19,
    immaculateHeart: pentecost + 20,
    maryMotherOfChurch: pentecost + 1,
    christKing: a1 - 7,
    advent1: a1,
    christmas,
    holyFamily,
  };
}

/**
 * Resolve a date rule to a day number in `year`.
 * Rules: "MM-DD" | "<anchor>" | "<anchor>+N" | "<anchor>-N"
 * Anchors: easter, pentecost, ash-wednesday, advent1, christ-king, baptism, epiphany, christmas.
 */
export function resolveRule(rule: string, a: YearAnchors): number {
  const fixed = /^(\d{2})-(\d{2})$/.exec(rule);
  if (fixed) return dayNum(a.year, Number(fixed[1]), Number(fixed[2]));
  const m = /^([a-z0-9-]+?)(?:([+-])(\d+))?$/.exec(rule);
  if (!m) throw new Error(`Bad date rule "${rule}"`);
  const base: Record<string, number> = {
    easter: a.easter,
    pentecost: a.pentecost,
    'ash-wednesday': a.ashWednesday,
    advent1: a.advent1,
    'christ-king': a.christKing,
    baptism: a.baptism,
    epiphany: a.epiphany,
    christmas: a.christmas,
  };
  const b = base[m[1]];
  if (b === undefined) throw new Error(`Unknown anchor in date rule "${rule}"`);
  const off = m[3] ? Number(m[3]) * (m[2] === '-' ? -1 : 1) : 0;
  return b + off;
}
