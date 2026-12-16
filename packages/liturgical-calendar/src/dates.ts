/**
 * Date helpers. Internally a date is a "day number": whole days since 1970-01-01 (UTC).
 * This avoids time zones and DST entirely: a liturgical day is a civil date, not an instant.
 */
const MS_PER_DAY = 86_400_000;

export function dayNum(year: number, month: number, day: number): number {
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

export function fromDayNum(n: number): { year: number; month: number; day: number } {
  const d = new Date(n * MS_PER_DAY);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function toISO(n: number): string {
  const { year, month, day } = fromDayNum(n);
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseISO(s: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new Error(`Invalid date "${s}", expected YYYY-MM-DD`);
  return dayNum(Number(m[1]), Number(m[2]), Number(m[3]));
}

/** 0 = Sunday ... 6 = Saturday. 1970-01-01 was a Thursday. */
export function weekday(n: number): number {
  return (((n + 4) % 7) + 7) % 7;
}

/** The Sunday on or before day n. */
export function sundayOnOrBefore(n: number): number {
  return n - weekday(n);
}

/** The first Sunday strictly after day n. */
export function sundayAfter(n: number): number {
  return n + (7 - weekday(n));
}

/** Gregorian Easter Sunday (Meeus/Jones/Butcher algorithm). */
export function easter(year: number): number {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dayNum(year, month, day);
}

/** First Sunday of Advent: the fourth Sunday before Christmas (27 Nov - 3 Dec). */
export function advent1(year: number): number {
  const christmas = dayNum(year, 12, 25);
  const w = weekday(christmas);
  const advent4 = christmas - (w === 0 ? 7 : w);
  return advent4 - 21;
}
