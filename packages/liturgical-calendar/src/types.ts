/** Enums shared with the database schema (db/). Keep in sync. */
export type Season = 'advent' | 'christmas' | 'ordinary' | 'lent' | 'triduum' | 'easter';
export type Rank = 'solemnity' | 'feast' | 'memorial' | 'optional_memorial' | 'sunday' | 'weekday';
export type Color = 'green' | 'violet' | 'white' | 'red' | 'rose' | 'black' | 'gold';
/** Calendar scope: universal (General Roman Calendar), tz (Tanzania), or a diocese slug. */
export type Scope = 'universal' | 'tz' | 'dar-es-salaam' | 'bagamoyo';
export type DioceseSlug = 'dar-es-salaam' | 'bagamoyo';

export interface Localized {
  sw: string;
  en: string;
}

/** One entry in a calendar layer file (data/*.json). */
export interface CalendarEntry {
  id: string;
  /** "MM-DD" or a moveable rule such as "easter+49", "pentecost+20", "advent1-7". null = date not yet known. */
  date: string | null;
  rank: Exclude<Rank, 'sunday' | 'weekday'>;
  color: Color;
  name: Localized;
  /** Feast of the Lord: outranks Sundays in Ordinary Time and Christmas time. */
  lord?: boolean;
  /** Alternative colours allowed (e.g. black for All Souls). */
  altColors?: Color[];
  /** false = our guess, must be confirmed by the diocese / TEC before release. */
  confirmed?: boolean;
  note?: string;
  /** Only valid in a specific church (e.g. title of the cathedral). Not applied diocese-wide. */
  onlyIn?: string;
}

export interface CalendarLayer {
  scope: Scope;
  name: Localized;
  /** Set only on the national layer; diocese layers inherit it. */
  settings?: Partial<CalendarSettings>;
  entries: CalendarEntry[];
  /** Change the rank/colour of an entry that a lower layer defines. */
  overrides?: Array<{ id: string; rank?: CalendarEntry['rank']; color?: Color; confirmed?: boolean; note?: string }>;
  /** Remove an entry from a lower layer. */
  removes?: string[];
}

export interface CalendarSettings {
  /** Epiphany on the Sunday between 2 and 8 January (true) or on 6 January (false). */
  epiphanyOnSunday: boolean;
  /** Ascension on the 7th Sunday of Easter (true) or on Thursday, Easter+39 (false). */
  ascensionOnSunday: boolean;
  /** Corpus Christi on Sunday after Trinity (true) or Thursday after Trinity (false). */
  corpusChristiOnSunday: boolean;
}

export interface Celebration {
  id: string;
  name: Localized;
  rank: Rank;
  /** 1 (highest) to 13, from the Table of Liturgical Days (UNLY 59). */
  precedence: number;
  color: Color;
  scope: Scope | 'proper-of-time';
  lord?: boolean;
  /** Set when the celebration was moved from its usual date (YYYY-MM-DD). */
  transferredFrom?: string;
  confirmed?: boolean;
  note?: string;
}

export interface LiturgicalDay {
  date: string; // YYYY-MM-DD
  /** 0 = Sunday ... 6 = Saturday */
  weekday: number;
  season: Season;
  /** Week of the season: Advent 1-4, Lent 0 (Ash Wed-Sat) to 6 (Holy Week), Easter 1-7, Ordinary 1-34, Christmas 1-2. */
  seasonWeek: number;
  /** The celebration of the day (what the Mass and Office follow). */
  celebration: Celebration;
  /** The proper-of-time day underneath (e.g. "Tuesday of the 3rd week of Lent"), even if a saint wins. */
  properOfTime: Celebration;
  /** Optional memorials that may be celebrated instead of the weekday. */
  optionalMemorials: Celebration[];
  /** Memorials reduced to a commemoration (Lent, 17-24 Dec, Christmas octave). */
  commemorations: Celebration[];
  /** Theme colour for the app. */
  color: Color;
  /** Other colours allowed today (optional memorial colours, violet on rose Sundays, black for All Souls). */
  alternativeColors: Color[];
  /** Liturgical year this day belongs to (the calendar year in which it ends). */
  liturgicalYear: number;
  sundayCycle: 'A' | 'B' | 'C';
  weekdayCycle: 'I' | 'II';
  /** Week of the four-week psalter, when it applies. */
  psalterWeek?: 1 | 2 | 3 | 4;
}

export interface CalendarOptions {
  diocese?: DioceseSlug;
  /** Override the national settings (useful for tests or other countries). */
  settings?: Partial<CalendarSettings>;
}
