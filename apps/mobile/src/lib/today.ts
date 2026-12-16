import { getDay, type DioceseSlug, type LiturgicalDay } from '@misale/liturgical-calendar';
import type { Saint, RosarySet } from './content';
import { activeNovenas } from './novenas';
import { saintOfDay } from './offices';
import { defaultRosarySet } from './rosary';
import { COLORS, longDate, RANKS, SEASONS } from './sw';

export interface DaySummary {
  date: string;
  dateLabel: string;
  day: LiturgicalDay;
  title: string;
  seasonLabel: string;
  rankLabel: string;
  colorLabel: string;
  /** "Mwaka C · II" style (Sunday cycle, then weekday cycle on weekdays) cycle label for readings. */
  cycleLabel: string;
  saint?: Saint;
  /** Other memorials that may be kept today. */
  optional: string[];
  rosary: RosarySet;
  novenas: ReturnType<typeof activeNovenas>;
  /** Notes such as "not yet confirmed by the diocese". */
  unconfirmed: boolean;
}

export function daySummary(date: string, diocese?: DioceseSlug): DaySummary {
  const day = getDay(date, { diocese });
  const c = day.celebration;
  return {
    date,
    dateLabel: longDate(date),
    day,
    title: c.name.sw,
    seasonLabel: SEASONS[day.season],
    rankLabel: RANKS[c.rank],
    colorLabel: COLORS[day.color],
    cycleLabel: `Mwaka ${day.sundayCycle}` + (day.weekday !== 0 ? ` · ${day.weekdayCycle}` : ''),
    saint: saintOfDay(day),
    optional: day.optionalMemorials.filter((m) => m.id !== 'saturday-mary').map((m) => m.name.sw),
    rosary: defaultRosarySet(day),
    novenas: activeNovenas(date, diocese),
    unconfirmed: c.confirmed === false,
  };
}
