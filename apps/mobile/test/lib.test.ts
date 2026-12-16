import { describe, expect, it } from 'vitest';
import { getDay } from '@misale/liturgical-calendar';
import { getRosarySet, OFFICES, getPrayer } from '../src/lib/content';
import { addDays, parseTime, weekdayOf } from '../src/lib/dates';
import { dioceseEvents, monthGrid } from '../src/lib/calendarView';
import { activeNovenas, novenaStatuses, novenaWindow } from '../src/lib/novenas';
import { officeForDay, resolveOffice, angelusTitle } from '../src/lib/offices';
import { beadCount, defaultRosarySet, rosarySequence } from '../src/lib/rosary';
import { DEFAULT_SETTINGS, nextAngelus, normalizeSettings, remindersFor } from '../src/lib/settings';
import { longDate } from '../src/lib/sw';
import { appTheme } from '../src/lib/theme';
import { daySummary } from '../src/lib/today';
import { NOVENAS } from '../src/lib/content';

describe('dates and Swahili labels', () => {
  it('formats a long date', () => {
    expect(longDate('2026-12-16')).toBe('Jumatano, 16 Desemba 2026');
    expect(weekdayOf('2026-12-25')).toBe(5);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('parses times', () => {
    expect(parseTime('06:00')).toEqual({ hour: 6, minute: 0 });
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('6:00')).toBeNull();
  });
});

describe('today', () => {
  it('summarises a weekday of Advent', () => {
    const s = daySummary('2026-12-16', 'dar-es-salaam');
    expect(s.day.season).toBe('advent');
    expect(s.day.color).toBe('violet');
    expect(s.seasonLabel).toBe('Majilio');
    expect(s.rosary.code).toBe('glorious'); // Wednesday
    expect(s.novenas.map((n) => n.window.novena.id)).toContain('novena-ya-noeli');
    expect(s.novenas.find((n) => n.window.novena.id === 'novena-ya-noeli')!.day).toBe(1);
  });
  it('Christmas is white and a solemnity', () => {
    const s = daySummary('2026-12-25');
    expect(s.day.color).toBe('white');
    expect(s.rankLabel).toBe('Sherehe');
  });
  it('St Stephen has a saint profile and is red', () => {
    const s = daySummary('2026-12-26');
    expect(s.day.color).toBe('red');
    expect(s.saint?.celebrationId).toBe('st-stephen');
  });
});

describe('theme', () => {
  it('white days get an ivory header with a gold accent', () => {
    const t = appTheme('white');
    expect(t.head).toBe('#F4EFE2');
    expect(t.accent).toBe('#8A6500');
  });
  it('coloured days put the liturgical colour on the header', () => {
    expect(appTheme('violet').head).toBe('#5B2C83');
    expect(appTheme('green', true).head).toBe('#81C784');
  });
});

describe('offices', () => {
  it('every office resolves to prayers that exist', () => {
    for (const o of OFFICES) for (const it of o.items) if (it.prayer) expect(getPrayer(it.prayer), it.prayer).toBeDefined();
  });
  it('Malaika wa Bwana becomes Malkia wa Mbingu in Easter time', () => {
    const angelus = OFFICES.find((o) => o.id === 'malaika-wa-bwana')!;
    expect(resolveOffice(angelus, 'advent').map((p) => p.kind === 'prayer' && p.prayer.id)).toEqual(['malaika-wa-bwana']);
    expect(resolveOffice(angelus, 'easter').map((p) => p.kind === 'prayer' && p.prayer.id)).toEqual(['malkia-wa-mbingu']);
    expect(angelusTitle('easter')).toBe('Malkia wa Mbingu');
  });
  it('morning prayer includes the saint of the day when there is one', () => {
    const r = officeForDay('sala-ya-asubuhi', getDay('2026-12-26'))!;
    expect(r.parts.some((p) => p.kind === 'saint')).toBe(true);
  });
});

describe('rosary', () => {
  it('expands to the 59 beads of a five-decade rosary plus the crucifix', () => {
    const seq = rosarySequence(getRosarySet('joyful')!);
    expect(beadCount(seq)).toBe(1 + 1 + 3 + 5 * 11);
    const hailMarys = seq.filter((s) => s.prayerId === 'salamu-maria');
    expect(hailMarys).toHaveLength(53);
    expect(seq.filter((s) => s.announce).map((s) => s.decade)).toEqual([1, 2, 3, 4, 5]);
    expect(seq[seq.length - 1].prayerId).toBe('ishara-ya-msalaba');
  });
  it('picks the mysteries by weekday and season', () => {
    expect(defaultRosarySet({ weekday: 1, season: 'ordinary' }).code).toBe('joyful');
    expect(defaultRosarySet({ weekday: 4, season: 'ordinary' }).code).toBe('luminous');
    expect(defaultRosarySet({ weekday: 0, season: 'ordinary' }).code).toBe('glorious');
    expect(defaultRosarySet({ weekday: 0, season: 'advent' }).code).toBe('joyful');
    expect(defaultRosarySet({ weekday: 0, season: 'lent' }).code).toBe('sorrowful');
  });
});

describe('novenas', () => {
  it('the Christmas novena runs 16 to 24 December', () => {
    const w = novenaWindow(NOVENAS.find((n) => n.id === 'novena-ya-noeli')!, 2026);
    expect([w.start, w.end]).toEqual(['2026-12-16', '2026-12-24']);
  });
  it('the Divine Mercy novena starts on Good Friday', () => {
    const w = novenaWindow(NOVENAS.find((n) => n.id === 'novena-ya-huruma-ya-mungu')!, 2027);
    expect(w.start).toBe('2027-03-26');
  });
  it('lists every novena once with the next window', () => {
    const s = novenaStatuses('2026-12-30');
    expect(s).toHaveLength(NOVENAS.length);
    expect(activeNovenas('2026-12-30')).toHaveLength(0);
    for (const x of s) expect(x.window.start >= '2026-12-30').toBe(true);
  });
});

describe('calendar view', () => {
  it('builds a Sunday-first month grid', () => {
    const rows = monthGrid(2026, 12, 'bagamoyo');
    expect(rows[0].slice(0, 2)).toEqual([null, null]); // 1 Dec 2026 is a Tuesday
    const cells = rows.flat().filter((c) => c !== null);
    expect(cells).toHaveLength(31);
    expect(cells[24].color).toBe('white');
    expect(cells[24].major).toBe(true);
  });
  it('lists each diocese’s own celebrations, undated ones last', () => {
    const dar = dioceseEvents('dar-es-salaam', 2027);
    expect(dar.length).toBeGreaterThan(0);
    expect(dar.every((e) => e.confirmed === false)).toBe(true);
    const bag = dioceseEvents('bagamoyo', 2027);
    expect(bag.find((e) => e.id === 'immaculate-heart-of-mary')?.rankLabel).toBe('Sikukuu');
    expect(bag[bag.length - 1].date).toBeNull();
  });
});

describe('settings and reminders', () => {
  it('defaults the Angelus to 6, 12 and 18', () => {
    expect(DEFAULT_SETTINGS.angelusTimes).toEqual(['06:00', '12:00', '18:00']);
  });
  it('repairs stored settings', () => {
    const s = normalizeSettings({ diocese: 'nowhere', angelusTimes: ['13:00', 'x'], textSize: 'huge' });
    expect(s.diocese).toBe('dar-es-salaam');
    expect(s.angelusTimes).toEqual(['13:00']);
    expect(s.textSize).toBe('medium');
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
  it('schedules one reminder per Angelus time when enabled', () => {
    const s = normalizeSettings({ reminders: { angelus: { enabled: true }, morning: { enabled: true, time: '05:30' } } });
    const r = remindersFor(s);
    expect(r.map((x) => `${x.id} ${x.hour}:${x.minute}`)).toEqual([
      'morning 5:30',
      'angelus-06:00 6:0',
      'angelus-12:00 12:0',
      'angelus-18:00 18:0',
    ]);
    expect(remindersFor(DEFAULT_SETTINGS)).toEqual([]);
  });
  it('finds the next Angelus', () => {
    const t = ['06:00', '12:00', '18:00'];
    expect(nextAngelus(t, { hour: 9, minute: 0 })).toEqual({ time: '12:00', tomorrow: false });
    expect(nextAngelus(t, { hour: 19, minute: 0 })).toEqual({ time: '06:00', tomorrow: true });
  });
});
