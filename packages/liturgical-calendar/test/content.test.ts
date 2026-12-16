// Validates the Swahili content files in content/sw at the repo root against each other and against the calendar.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { computeAnchors, resolveRule, getCalendarYear, getDay, saintIdsFor, mergedEntries, settingsFor } from '../src/index.js';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'content', 'sw');
const load = (f: string) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const prayers = [...load('prayers.json').prayers, ...load('litanies.json').prayers];
const prayerIds = new Set(prayers.map((p: { id: string }) => p.id));
const VERIFICATION = new Set(['placeholder', 'traditional_verify', 'official']);
const ROLES = new Set(['leader', 'all', 'response', 'rubric']);
const SEASONS = new Set(['advent', 'christmas', 'ordinary', 'lent', 'triduum', 'easter']);
const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// All celebration ids the engine can produce in a few years (sanctoral + proper of time)
const celebrationIds = new Set<string>(mergedEntries({ diocese: 'bagamoyo' }).map((e) => e.entry.id));
for (const y of [2026, 2027, 2028]) for (const d of getCalendarYear(y)) celebrationIds.add(d.properOfTime.id);

describe('prayers and litanies', () => {
  it('have unique kebab-case ids, a title, text and a verification status', () => {
    expect(prayerIds.size).toBe(prayers.length);
    for (const p of prayers) {
      expect(p.id).toMatch(slug);
      expect(p.title.length).toBeGreaterThan(2);
      expect(Boolean(p.body) || Array.isArray(p.lines)).toBe(true);
      expect(VERIFICATION.has(p.verification)).toBe(true);
      for (const l of p.lines ?? []) {
        expect(ROLES.has(l.role)).toBe(true);
        if (l.prayerRef) expect(prayerIds.has(l.prayerRef)).toBe(true);
      }
    }
  });
  it('the Angelus is replaced by Regina Caeli in Easter time', () => {
    const a = prayers.find((p: { id: string }) => p.id === 'malaika-wa-bwana');
    expect(a.schedule.defaultTimes).toEqual(['06:00', '12:00', '18:00']);
    expect(prayerIds.has(a.schedule.replacedBy)).toBe(true);
  });
});

describe('offices', () => {
  it('only reference existing prayers and valid seasons', () => {
    for (const o of load('offices.json').offices) {
      for (const it of o.items) {
        if (it.prayer) expect(prayerIds.has(it.prayer), it.prayer).toBe(true);
        for (const s of [...(it.onlyIn ?? []), ...(it.notIn ?? [])]) expect(SEASONS.has(s)).toBe(true);
      }
    }
  });
});

describe('rosary', () => {
  const r = load('rosary.json');
  it('has four sets of five mysteries covering every weekday once', () => {
    expect(r.sets).toHaveLength(4);
    const days = r.sets.flatMap((s: { weekdays: number[] }) => s.weekdays).sort();
    expect(days).toEqual([0, 1, 2, 3, 4, 5, 6]);
    for (const s of r.sets) {
      expect(s.mysteries.map((m: { position: number }) => m.position)).toEqual([1, 2, 3, 4, 5]);
      for (const m of s.mysteries) expect(m.ref).toMatch(/^[1-3]?[A-Z][a-z]+\.\d+(\.\d+(-\d+)?)?$/);
    }
  });
  it('steps reference existing prayers', () => {
    const ids: string[] = [];
    for (const s of r.steps) {
      if (s.prayer) ids.push(s.prayer);
      for (const i of s.items ?? []) if (i.prayer) ids.push(i.prayer);
    }
    for (const id of ids) expect(prayerIds.has(id), id).toBe(true);
  });
});

describe('novenas', () => {
  const novenas = load('novenas.json').novenas;
  it('have 9 days, valid start rules, and end the day before their celebration', () => {
    const a = computeAnchors(2027, settingsFor());
    for (const n of novenas) {
      expect(n.days).toHaveLength(n.lengthDays);
      expect(celebrationIds.has(n.endsBefore), n.endsBefore).toBe(true);
      for (const p of n.closingPrayers) expect(prayerIds.has(p), p).toBe(true);
      const start = resolveRule(n.startRule, a);
      const lastDay = start + n.lengthDays - 1;
      // the celebration it prepares for falls on the day after the last day
      const year = getCalendarYear(2027);
      const target = year.find((d) => d.celebration.id === n.endsBefore || d.properOfTime.id === n.endsBefore);
      expect(target, n.id).toBeDefined();
      const jan1 = Date.UTC(2027, 0, 1) / 86_400_000;
      expect(year[lastDay + 1 - jan1].date, n.id).toBe(target!.date);
    }
  });
});

describe('saints', () => {
  const saints = load('saints.json').saints;
  it('are keyed by real celebration ids and have bio and prayer', () => {
    for (const s of saints) {
      expect(celebrationIds.has(s.id), s.id).toBe(true);
      expect(s.shortBio.length).toBeGreaterThan(10);
      expect(s.biography.length).toBeGreaterThan(100);
      expect(s.prayer.body).toMatch(/Amina\.$/);
    }
  });
  it('saint of the day resolves for December 2026', () => {
    const ids = new Set(saints.map((s: { id: string }) => s.id));
    expect(saintIdsFor(getDay('2026-12-03'))).toEqual(['st-francis-xavier']);
    expect(saintIdsFor(getDay('2026-12-16'))).toEqual([]);
    expect(saintIdsFor(getDay('2026-12-14')).every((id) => ids.has(id))).toBe(true);
  });
});
