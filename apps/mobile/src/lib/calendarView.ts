import {
  computeAnchors,
  getDay,
  LAYERS,
  resolveRule,
  settingsFor,
  type Color,
  type DioceseSlug,
  type LiturgicalDay,
} from '@misale/liturgical-calendar';
import { daysInMonth, dayNumToISO, weekdayOf } from './dates';

export interface MonthCell {
  date: string;
  day: number;
  color: Color;
  /** Solemnity, feast or Sunday: shown bold. */
  major: boolean;
  /** A celebration of the chosen diocese (or one it changed). */
  diocesan: boolean;
  liturgical: LiturgicalDay;
}

/** The days of a month as grid rows of 7 (Sunday first); null pads the first and last week. */
export function monthGrid(year: number, month: number, diocese?: DioceseSlug): Array<Array<MonthCell | null>> {
  const cells: Array<MonthCell | null> = [];
  const p = (x: number) => String(x).padStart(2, '0');
  const first = `${year}-${p(month)}-01`;
  for (let i = 0; i < weekdayOf(first); i++) cells.push(null);
  for (let d = 1; d <= daysInMonth(year, month); d++) {
    const date = `${year}-${p(month)}-${p(d)}`;
    const day = getDay(date, { diocese });
    const c = day.celebration;
    cells.push({
      date,
      day: d,
      color: day.color,
      major: c.rank === 'solemnity' || c.rank === 'feast' || c.rank === 'sunday',
      diocesan: c.scope === diocese || day.optionalMemorials.some((m) => m.scope === diocese),
      liturgical: day,
    });
  }
  while (cells.length % 7) cells.push(null);
  const rows: Array<Array<MonthCell | null>> = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

export interface DioceseEvent {
  id: string;
  name: string;
  /** Date in the given year, or null while the diocese has not told us the date. */
  date: string | null;
  rankLabel: string;
  confirmed: boolean;
  note?: string;
  /** Only celebrated in one church (e.g. the cathedral). */
  onlyIn?: string;
}

const RANK_SW = { solemnity: 'Sherehe', feast: 'Sikukuu', memorial: 'Kumbukumbu', optional_memorial: 'Kumbukumbu ya hiari' };

/** The diocese's own celebrations (its layer in the calendar engine), dated for a year when the date is known. */
export function dioceseEvents(diocese: DioceseSlug, year: number): DioceseEvent[] {
  const layer = LAYERS[diocese];
  const a = computeAnchors(year, settingsFor({ diocese }));
  const out: DioceseEvent[] = layer.entries.map((e) => ({
    id: e.id,
    name: e.name.sw,
    date: e.date ? dayNumToISO(resolveRule(e.date, a)) : null,
    rankLabel: RANK_SW[e.rank],
    confirmed: e.confirmed !== false,
    note: e.note,
    onlyIn: e.onlyIn,
  }));
  for (const o of layer.overrides ?? []) {
    const base = LAYERS.universal.entries.find((e) => e.id === o.id);
    if (!base) continue;
    out.push({
      id: o.id,
      name: base.name.sw,
      date: base.date ? dayNumToISO(resolveRule(base.date, a)) : null,
      rankLabel: RANK_SW[o.rank ?? base.rank],
      confirmed: o.confirmed !== false,
      note: o.note,
    });
  }
  return out.sort((x, y) => (x.date ?? '9999').localeCompare(y.date ?? '9999'));
}

export const DIOCESES: Array<{ slug: DioceseSlug; name: string; short: string }> = [
  { slug: 'dar-es-salaam', name: 'Jimbo Kuu la Dar es Salaam', short: 'Dar es Salaam' },
  { slug: 'bagamoyo', name: 'Jimbo Katoliki la Bagamoyo', short: 'Bagamoyo' },
];

export function dioceseInfo(slug: DioceseSlug) {
  return DIOCESES.find((d) => d.slug === slug)!;
}
