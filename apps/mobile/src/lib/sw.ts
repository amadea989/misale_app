/** Swahili labels used across the app. */
import type { Color, Rank, Season } from '@misale/liturgical-calendar';
import { parts, weekdayOf } from './dates';

export const WEEKDAYS = ['Jumapili', 'Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi'];
/** Short weekday headers for a calendar grid, starting on Sunday. */
export const WEEKDAYS_SHORT = ['Jpl', 'Jtt', 'Jnn', 'Jtn', 'Alh', 'Ijm', 'Jms'];
export const MONTHS = [
  'Januari', 'Februari', 'Machi', 'Aprili', 'Mei', 'Juni',
  'Julai', 'Agosti', 'Septemba', 'Oktoba', 'Novemba', 'Desemba',
];

export const RANKS: Record<Rank, string> = {
  solemnity: 'Sherehe',
  feast: 'Sikukuu',
  memorial: 'Kumbukumbu',
  optional_memorial: 'Kumbukumbu ya hiari',
  sunday: 'Dominika',
  weekday: 'Siku ya juma',
};

export const SEASONS: Record<Season, string> = {
  advent: 'Majilio',
  christmas: 'Kipindi cha Noeli',
  ordinary: 'Kipindi cha Kawaida',
  lent: 'Kwaresima',
  triduum: 'Siku Tatu Kuu za Pasaka',
  easter: 'Kipindi cha Pasaka',
};

export const COLORS: Record<Color, string> = {
  green: 'Kijani',
  violet: 'Zambarau',
  white: 'Nyeupe',
  red: 'Nyekundu',
  rose: 'Waridi',
  black: 'Nyeusi',
  gold: 'Dhahabu',
};

/** "Jumatano, 16 Desemba 2026" */
export function longDate(iso: string): string {
  const { year, month, day } = parts(iso);
  return `${WEEKDAYS[weekdayOf(iso)]}, ${day} ${MONTHS[month - 1]} ${year}`;
}

/** "16 Desemba" */
export function shortDate(iso: string): string {
  const { month, day } = parts(iso);
  return `${day} ${MONTHS[month - 1]}`;
}

export function monthTitle(year: number, month: number): string {
  return `${MONTHS[month - 1]} ${year}`;
}
