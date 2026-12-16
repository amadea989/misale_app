import { describe, expect, it } from 'vitest';
import { easter, advent1, toISO } from '../src/dates.js';
import { getCalendarYear, getDay, themeFor, todayISO, type CalendarOptions } from '../src/index.js';

const iso = (n: number) => toISO(n);
// The universal calendar with Epiphany/Ascension/Corpus Christi on their traditional days.
const UNIVERSAL: CalendarOptions = { settings: { epiphanyOnSunday: false, ascensionOnSunday: false, corpusChristiOnSunday: false } };

describe('Easter and Advent', () => {
  it.each([
    [2019, '2019-04-21'], [2024, '2024-03-31'], [2025, '2025-04-20'], [2026, '2026-04-05'],
    [2027, '2027-03-28'], [2028, '2028-04-16'], [2035, '2035-03-25'], [2038, '2038-04-25'], [2285, '2285-03-22'],
  ])('Easter %i is %s', (y, d) => expect(iso(easter(y))).toBe(d));

  it.each([[2024, '2024-12-01'], [2025, '2025-11-30'], [2026, '2026-11-29'], [2027, '2027-11-28'], [2028, '2028-12-03']])(
    'First Sunday of Advent %i is %s', (y, d) => expect(iso(advent1(y))).toBe(d));
});

describe('moveable celebrations in 2026', () => {
  const find = (id: string, opts: CalendarOptions = {}) => getCalendarYear(2026, opts).find((d) => d.celebration.id === id)?.date;
  it('Lent and Easter', () => {
    expect(find('ash-wednesday')).toBe('2026-02-18');
    expect(find('palm-sunday')).toBe('2026-03-29');
    expect(find('good-friday')).toBe('2026-04-03');
    expect(find('easter-sunday')).toBe('2026-04-05');
    expect(find('pentecost')).toBe('2026-05-24');
    expect(find('trinity')).toBe('2026-05-31');
    expect(find('sacred-heart')).toBe('2026-06-12');
    expect(find('christ-the-king')).toBe('2026-11-22');
  });
  it('Ascension, Corpus Christi and Epiphany follow the settings', () => {
    expect(find('ascension')).toBe('2026-05-17'); // Tanzania default (guess): Sunday
    expect(find('ascension', UNIVERSAL)).toBe('2026-05-14');
    expect(find('corpus-christi')).toBe('2026-06-07');
    expect(find('corpus-christi', UNIVERSAL)).toBe('2026-06-04');
    expect(find('epiphany')).toBe('2026-01-04');
    expect(find('epiphany', UNIVERSAL)).toBe('2026-01-06');
  });
  it('Baptism of the Lord moves to Monday when Epiphany is on 7 or 8 January', () => {
    const y2029 = getCalendarYear(2029); // Epiphany Sunday 7 Jan 2029
    expect(y2029.find((d) => d.celebration.id === 'epiphany')?.date).toBe('2029-01-07');
    expect(y2029.find((d) => d.celebration.id === 'baptism-of-the-lord')?.date).toBe('2029-01-08');
  });
});

describe('seasons, weeks and cycles', () => {
  it('names Sundays in Ordinary Time correctly', () => {
    expect(getDay('2026-02-01').celebration.id).toBe('ordinary-4');
    expect(getDay('2026-05-31').seasonWeek).toBe(9); // Trinity Sunday falls in week 9
    expect(getDay('2026-05-25').celebration.id).toBe('mary-mother-of-the-church');
    expect(getDay('2026-05-26').properOfTime.id).toBe('ordinary-8-tuesday');
    expect(getDay('2026-11-15').celebration.id).toBe('ordinary-33');
  });
  it('Sunday and weekday cycles', () => {
    expect(getDay('2026-03-01').sundayCycle).toBe('A');
    expect(getDay('2026-03-01').weekdayCycle).toBe('II');
    expect(getDay('2026-11-29').sundayCycle).toBe('B'); // Advent 2026 starts year B
    expect(getDay('2026-11-29').weekdayCycle).toBe('I');
    expect(getDay('2027-11-28').sundayCycle).toBe('C');
  });
  it('Advent, late Advent and Christmas octave', () => {
    const d = getDay('2026-12-16');
    expect(d.season).toBe('advent');
    expect(d.celebration.precedence).toBe(13);
    expect(getDay('2026-12-17').celebration.precedence).toBe(9);
    expect(getDay('2026-12-21').commemorations.map((c) => c.id)).toContain('st-peter-canisius');
    expect(getDay('2026-12-26').celebration.id).toBe('st-stephen');
    expect(getDay('2026-12-27').celebration.id).toBe('holy-family'); // Sunday in the octave beats St John
    expect(getDay('2026-12-29').commemorations.map((c) => c.id)).toEqual(['st-thomas-becket']);
  });
  it('Holy Family is 30 December when Christmas is a Sunday', () => {
    expect(getDay('2022-12-30').celebration.id).toBe('holy-family');
  });
  it('every day of 2000-2100 has a season and a celebration', () => {
    for (let y = 2000; y <= 2100; y++) {
      const days = getCalendarYear(y);
      expect(days.length).toBe(y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 366 : 365);
      for (const d of days) {
        expect(d.celebration.name.sw.length).toBeGreaterThan(0);
        if (d.season === 'ordinary') expect(d.seasonWeek).toBeGreaterThanOrEqual(1);
        if (d.season === 'ordinary') expect(d.seasonWeek).toBeLessThanOrEqual(34);
      }
    }
  });
});

describe('precedence and transfers', () => {
  it('Immaculate Conception on an Advent Sunday moves to Monday', () => {
    expect(getDay('2024-12-08').celebration.id).toBe('advent-2');
    const d = getDay('2024-12-09');
    expect(d.celebration.id).toBe('immaculate-conception');
    expect(d.celebration.transferredFrom).toBe('2024-12-08');
  });
  it('Annunciation in Holy Week moves to the Monday after Divine Mercy Sunday', () => {
    expect(getDay('2024-04-08').celebration.id).toBe('annunciation');
    expect(getDay('2035-04-02').celebration.id).toBe('annunciation');
  });
  it('St Joseph in Holy Week moves to the Saturday before Palm Sunday', () => {
    expect(getDay('2035-03-17').celebration.id).toBe('st-joseph');
  });
  it('St Joseph on a Lenten Sunday moves to Monday', () => {
    expect(getDay('2028-03-19').celebration.id).toBe('lent-3');
    expect(getDay('2028-03-20').celebration.id).toBe('st-joseph');
  });
  it('solemnities and feasts of the Lord replace Sundays in Ordinary Time', () => {
    expect(getDay('2027-08-15').celebration.id).toBe('assumption');
    expect(getDay('2026-08-06').celebration.id).toBe('transfiguration'); // Thursday
    expect(getDay('2028-08-06').celebration.id).toBe('transfiguration'); // Sunday
    expect(getDay('2026-09-14').celebration.id).toBe('exaltation-of-the-cross');
    expect(getDay('2025-11-02').celebration.id).toBe('all-souls'); // Sunday
  });
  it('feasts of saints on a Sunday are omitted', () => {
    expect(getDay('2027-04-25').celebration.id).toBe('easter-5'); // St Mark
    expect(getDay('2026-05-03').celebration.id).toBe('easter-5'); // Sts Philip and James
  });
  it('memorials in Lent become commemorations', () => {
    const d = getDay('2026-03-07'); // Perpetua and Felicity, Saturday of Lent week 2
    expect(d.celebration.id).toBe('lent-2-saturday');
    expect(d.commemorations.map((c) => c.id)).toEqual(['st-perpetua-felicity']);
  });
  it('a feast beats a Lenten weekday', () => {
    expect(getDay('2027-02-22').celebration.id).toBe('chair-of-st-peter');
  });
  it('Mary, Mother of the Church prevails over another obligatory memorial', () => {
    expect(getDay('2020-06-01', UNIVERSAL).celebration.id).toBe('mary-mother-of-the-church'); // also St Justin
  });
  it('Immaculate Heart and another obligatory memorial both become optional', () => {
    const d = getDay('2025-06-28'); // also St Irenaeus
    expect(d.celebration.rank).toBe('weekday');
    expect(d.optionalMemorials.map((c) => c.id).sort()).toEqual(['immaculate-heart-of-mary', 'st-irenaeus']);
  });
  it('Nativity of John the Baptist is anticipated when Sacred Heart falls on 24 June', () => {
    expect(getDay('2022-06-24').celebration.id).toBe('sacred-heart');
    expect(getDay('2022-06-23').celebration.id).toBe('nativity-of-john-the-baptist');
  });
  it('Saturday memorial of Mary is offered on free Saturdays in Ordinary Time', () => {
    expect(getDay('2026-07-18').optionalMemorials.map((c) => c.id)).toEqual(['saturday-mary']);
  });
});

describe('colours', () => {
  it.each([
    ['2026-12-16', 'violet'], // Advent weekday
    ['2026-12-13', 'rose'], // Gaudete
    ['2026-03-15', 'rose'], // Laetare
    ['2026-12-25', 'white'],
    ['2026-02-18', 'violet'], // Ash Wednesday
    ['2026-03-29', 'red'], // Palm Sunday
    ['2026-04-02', 'white'], // Holy Thursday
    ['2026-04-03', 'red'], // Good Friday
    ['2026-04-05', 'white'], // Easter is white, not red
    ['2026-04-26', 'white'], // Easter Sunday 4
    ['2026-05-24', 'red'], // Pentecost
    ['2026-07-14', 'green'], // OT weekday
    ['2026-06-03', 'red'], // Uganda Martyrs
    ['2026-11-02', 'violet'], // All Souls
    ['2026-11-30', 'red'], // St Andrew
  ])('%s is %s', (date, color) => expect(getDay(date).color).toBe(color));

  it('rose days allow violet; All Souls allows black; optional memorials offer their colour', () => {
    expect(getDay('2026-12-13').alternativeColors).toEqual(['violet']);
    expect(getDay('2026-11-02').alternativeColors).toEqual(['black']);
    expect(getDay('2026-07-20').alternativeColors).toContain('red'); // St Apollinaris
  });
  it('theme tokens exist for every colour, light and dark', () => {
    for (const c of ['green', 'violet', 'white', 'red', 'rose', 'black', 'gold'] as const) {
      expect(themeFor(c).primary).toMatch(/^#[0-9A-F]{6}$/i);
      expect(themeFor(c, 'dark').primary).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });
});

describe('diocesan layers', () => {
  it('Bagamoyo raises the Immaculate Heart to a feast (unconfirmed)', () => {
    const d = getDay('2026-06-13', { diocese: 'bagamoyo' });
    expect(d.celebration.id).toBe('immaculate-heart-of-mary');
    expect(d.celebration.rank).toBe('feast');
    expect(d.celebration.scope).toBe('bagamoyo');
    expect(d.celebration.confirmed).toBe(false);
    expect(getDay('2026-06-13').celebration.rank).toBe('weekday'); // memorial + St Anthony → both optional
  });
  it('Dar es Salaam loads without dated local entries yet', () => {
    expect(getCalendarYear(2027, { diocese: 'dar-es-salaam' })).toHaveLength(365);
  });
});

describe('time zone', () => {
  it('today in Dar es Salaam (UTC+3)', () => {
    expect(todayISO('Africa/Dar_es_Salaam', new Date('2026-12-16T22:30:00Z'))).toBe('2026-12-17');
  });
});
