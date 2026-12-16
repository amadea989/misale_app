import type { DioceseSlug } from '@misale/liturgical-calendar';
import { parseTime } from './dates';

export type TextSize = 'small' | 'medium' | 'large';

export interface Reminder {
  enabled: boolean;
  time: string;
}

export interface Settings {
  diocese: DioceseSlug;
  /** Times for Malaika wa Bwana, "HH:MM". */
  angelusTimes: string[];
  reminders: {
    morning: Reminder;
    angelus: { enabled: boolean };
    evening: Reminder;
  };
  /** Theme follows the liturgical colour of the day. */
  autoColor: boolean;
  textSize: TextSize;
}

export const DEFAULT_SETTINGS: Settings = {
  diocese: 'dar-es-salaam',
  angelusTimes: ['06:00', '12:00', '18:00'],
  reminders: {
    morning: { enabled: false, time: '06:00' },
    angelus: { enabled: false },
    evening: { enabled: false, time: '21:00' },
  },
  autoColor: true,
  textSize: 'medium',
};

/** Choices offered in Settings. The traditional times are 6:00, 12:00 and 18:00; some parishes ring at 13:00. */
export const ANGELUS_PRESETS: Array<{ label: string; times: string[] }> = [
  { label: '06:00 · 12:00 · 18:00', times: ['06:00', '12:00', '18:00'] },
  { label: '06:00 · 13:00 · 18:00', times: ['06:00', '13:00', '18:00'] },
  { label: '12:00 tu', times: ['12:00'] },
  { label: '13:00 tu', times: ['13:00'] },
];

export const READING_SIZE: Record<TextSize, number> = { small: 16, medium: 18, large: 22 };

/** Merge stored (possibly old or partial) settings over the defaults, dropping invalid values. */
export function normalizeSettings(raw: unknown): Settings {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<Settings>;
  const r = (s.reminders ?? {}) as Partial<Settings['reminders']>;
  const time = (t: unknown, d: string) => (typeof t === 'string' && parseTime(t) ? t : d);
  const times = Array.isArray(s.angelusTimes) ? s.angelusTimes.filter((t) => typeof t === 'string' && parseTime(t)) : [];
  return {
    diocese: s.diocese === 'bagamoyo' || s.diocese === 'dar-es-salaam' ? s.diocese : DEFAULT_SETTINGS.diocese,
    angelusTimes: times.length ? [...times].sort() : DEFAULT_SETTINGS.angelusTimes,
    reminders: {
      morning: { enabled: r.morning?.enabled === true, time: time(r.morning?.time, DEFAULT_SETTINGS.reminders.morning.time) },
      angelus: { enabled: r.angelus?.enabled === true },
      evening: { enabled: r.evening?.enabled === true, time: time(r.evening?.time, DEFAULT_SETTINGS.reminders.evening.time) },
    },
    autoColor: s.autoColor !== false,
    textSize: s.textSize === 'small' || s.textSize === 'large' ? s.textSize : 'medium',
  };
}

export interface ScheduledReminder {
  id: string;
  title: string;
  body: string;
  hour: number;
  minute: number;
  /** Route to open when the reminder is tapped. */
  url: string;
}

/** Daily reminders to schedule for the current settings. */
export function remindersFor(s: Settings): ScheduledReminder[] {
  const out: ScheduledReminder[] = [];
  const add = (id: string, t: string, title: string, body: string, url: string) => {
    const p = parseTime(t);
    if (p) out.push({ id, title, body, url, ...p });
  };
  if (s.reminders.morning.enabled) add('morning', s.reminders.morning.time, 'Sala ya Asubuhi', 'Tuanze siku na Mungu.', '/sala-ya-siku/sala-ya-asubuhi');
  if (s.reminders.angelus.enabled) {
    for (const t of s.angelusTimes) {
      add(`angelus-${t}`, t, 'Malaika wa Bwana', 'Wakati wa kusali Malaika wa Bwana (Malkia wa Mbingu kipindi cha Pasaka).', '/sala-ya-siku/malaika-wa-bwana');
    }
  }
  if (s.reminders.evening.enabled) add('evening', s.reminders.evening.time, 'Sala ya Jioni', 'Tumshukuru Mungu kwa siku ya leo.', '/sala-ya-siku/sala-ya-jioni');
  return out;
}

/** The next Angelus time after `now` ("HH:MM"), wrapping to tomorrow's first time. */
export function nextAngelus(times: string[], now: { hour: number; minute: number }): { time: string; tomorrow: boolean } {
  const sorted = [...times].sort();
  const cur = now.hour * 60 + now.minute;
  for (const t of sorted) {
    const p = parseTime(t)!;
    if (p.hour * 60 + p.minute >= cur) return { time: t, tomorrow: false };
  }
  return { time: sorted[0], tomorrow: true };
}
