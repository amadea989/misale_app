/**
 * Swahili prayer and saint content, bundled with the app so everything works offline.
 * Source of truth: content/sw/*.json at the repo root.
 */
import prayersFile from '../../../../content/sw/prayers.json';
import litaniesFile from '../../../../content/sw/litanies.json';
import officesFile from '../../../../content/sw/offices.json';
import rosaryFile from '../../../../content/sw/rosary.json';
import novenasFile from '../../../../content/sw/novenas.json';
import saintsFile from '../../../../content/sw/saints.json';
import type { Season } from '@misale/liturgical-calendar';

export type Verification = 'official' | 'traditional_verify' | 'placeholder';
export type LineRole = 'leader' | 'all' | 'response' | 'rubric';

export interface PrayerLine {
  role: LineRole;
  text: string;
  prayerRef?: string;
}

export interface Prayer {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  body?: string;
  lines?: PrayerLine[];
  verification: Verification;
  note?: string;
  seasons?: string[];
}

export interface OfficeItem {
  prayer?: string;
  slot?: 'saint-of-the-day';
  onlyIn?: Season[];
  notIn?: Season[];
  note?: string;
}

export interface Office {
  id: string;
  title: string;
  defaultTime?: string;
  defaultTimes?: string[];
  items: OfficeItem[];
  verification?: Verification;
}

export interface Mystery {
  position: number;
  title: string;
  ref: string;
  fruit: string;
}

export interface RosarySet {
  code: 'joyful' | 'luminous' | 'sorrowful' | 'glorious';
  title: string;
  weekdays: number[];
  sundaysIn?: Season[];
  mysteries: Mystery[];
}

export interface RosaryStepItem {
  prayer?: string;
  bead?: 'crucifix' | 'large' | 'small';
  repeat?: number;
  announceMystery?: boolean;
  intention?: string;
}

export interface RosaryStep extends RosaryStepItem {
  position: number;
  decadeBlock?: boolean;
  repeatDecades?: number;
  items?: RosaryStepItem[];
  optional?: boolean;
}

export interface NovenaDay {
  day: number;
  title: string;
  intention: string;
  reflection?: string;
}

export interface Novena {
  id: string;
  title: string;
  description: string;
  lengthDays: number;
  startRule: string;
  endsBefore: string;
  season?: Season;
  dailyPrayer: string;
  closingPrayers: string[];
  days: NovenaDay[];
  note?: string;
  verification: Verification;
}

export interface Saint {
  id: string;
  celebrationId: string;
  name: string;
  nameEn?: string;
  date: string;
  years?: string;
  patronage?: string;
  shortBio: string;
  biography: string;
  prayer?: { title: string; body: string };
  verification: Verification;
}

export const PRAYERS: Prayer[] = prayersFile.prayers as Prayer[];
export const LITANIES: Prayer[] = litaniesFile.prayers as Prayer[];
export const OFFICES: Office[] = officesFile.offices as Office[];
export const ROSARY_SETS: RosarySet[] = rosaryFile.sets as RosarySet[];
export const ROSARY_STEPS: RosaryStep[] = rosaryFile.steps as RosaryStep[];
export const NOVENAS: Novena[] = novenasFile.novenas as Novena[];
export const SAINTS: Saint[] = saintsFile.saints as Saint[];

const prayerById = new Map<string, Prayer>([...PRAYERS, ...LITANIES].map((p) => [p.id, p]));
const saintByCelebration = new Map<string, Saint>(SAINTS.map((s) => [s.celebrationId, s]));

export function getPrayer(id: string): Prayer | undefined {
  return prayerById.get(id);
}

export function getOffice(id: string): Office | undefined {
  return OFFICES.find((o) => o.id === id);
}

export function getNovena(id: string): Novena | undefined {
  return NOVENAS.find((n) => n.id === id);
}

export function getSaint(celebrationId: string): Saint | undefined {
  return saintByCelebration.get(celebrationId);
}

export function getRosarySet(code: string): RosarySet | undefined {
  return ROSARY_SETS.find((s) => s.code === code);
}

/** Plain text of a prayer, one line per paragraph, for sharing or a simple view. */
export function prayerText(p: Prayer): string {
  if (p.body) return p.body;
  return (p.lines ?? []).map((l) => l.text).join('\n');
}

export const VERIFICATION_LABEL: Record<Verification, string> = {
  official: 'Maandishi rasmi',
  traditional_verify: 'Maneno ya kawaida: yanasubiri kuthibitishwa na kitabu cha sala cha TEC',
  placeholder: 'Rasimu: itabadilishwa na maandishi rasmi',
};

/** Groups for the prayers screen. */
export const PRAYER_GROUPS: Array<{ title: string; categories: string[] }> = [
  { title: 'Sala za kila siku', categories: ['daily'] },
  { title: 'Sala kwa Bikira Maria', categories: ['marian', 'angelus'] },
  { title: 'Sala nyingine', categories: ['other'] },
];
