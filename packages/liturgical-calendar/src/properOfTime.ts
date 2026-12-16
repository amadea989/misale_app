import type { YearAnchors } from './anchors.js';
import { dayNum, fromDayNum, sundayOnOrBefore, weekday } from './dates.js';
import type { Celebration, Color, Localized, Rank, Season } from './types.js';

const SW_DAYS = ['Dominika', 'Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ID_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export const SEASON_NAMES: Record<Season, Localized> = {
  advent: { sw: 'Majilio', en: 'Advent' },
  christmas: { sw: 'Noeli', en: 'Christmas Time' },
  ordinary: { sw: 'Kipindi cha Kawaida', en: 'Ordinary Time' },
  lent: { sw: 'Kwaresima', en: 'Lent' },
  triduum: { sw: 'Siku Tatu Kuu za Pasaka', en: 'Paschal Triduum' },
  easter: { sw: 'Pasaka', en: 'Easter Time' },
};

/** Swahili "ya Mwaka" is the usual way to name Sundays in Ordinary Time ("Dominika ya 5 ya Mwaka"). */
const SW_SEASON_OF: Record<Season, string> = {
  advent: 'Majilio',
  christmas: 'Noeli',
  ordinary: 'Mwaka',
  lent: 'Kwaresima',
  triduum: 'Pasaka',
  easter: 'Pasaka',
};

function ordinalEn(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${s}`;
}

export interface ProperDay {
  season: Season;
  seasonWeek: number;
  celebration: Celebration;
  psalterWeek?: 1 | 2 | 3 | 4;
}

function cel(
  id: string,
  sw: string,
  en: string,
  rank: Rank,
  precedence: number,
  color: Color,
  lord = false,
): Celebration {
  return { id, name: { sw, en }, rank, precedence, color, scope: 'proper-of-time', ...(lord ? { lord } : {}) };
}

function seasonDay(season: Season, week: number, n: number, color: Color, weekdayPrecedence: number, sundayPrecedence: number): Celebration {
  const w = weekday(n);
  const seasonEn = SEASON_NAMES[season].en;
  if (w === 0) {
    return cel(
      `${season}-${week}`,
      `Dominika ya ${week} ya ${SW_SEASON_OF[season]}`,
      `${ordinalEn(week)} Sunday of ${seasonEn}`,
      'sunday',
      sundayPrecedence,
      color,
    );
  }
  return cel(
    `${season}-${week}-${ID_DAYS[w]}`,
    `${SW_DAYS[w]}, Juma la ${week} la ${SW_SEASON_OF[season]}`,
    `${EN_DAYS[w]} of the ${ordinalEn(week)} week of ${seasonEn}`,
    'weekday',
    weekdayPrecedence,
    color,
  );
}

function psalter(week: number): 1 | 2 | 3 | 4 {
  return (((week - 1) % 4 + 4) % 4 + 1) as 1 | 2 | 3 | 4;
}

/** Ordinary Time week for a day after Pentecost: counted backwards from Christ the King (34th Sunday). */
function ordinaryWeekAfterPentecost(n: number, a: YearAnchors): number {
  return 34 - Math.round((a.christKing - sundayOnOrBefore(n)) / 7);
}

export function properOfTime(n: number, a: YearAnchors): ProperDay {
  const w = weekday(n);
  const { month, day } = fromDayNum(n);

  // ----- Christmas time, January part -----
  if (n <= a.baptism && n < a.ashWednesday) {
    const week = n < a.epiphany ? 1 : 2;
    if (n === a.maryMotherOfGod)
      return { season: 'christmas', seasonWeek: 1, celebration: cel('mary-mother-of-god', 'Maria Mtakatifu, Mama wa Mungu', 'Mary, the Holy Mother of God', 'solemnity', 3, 'white', true) };
    if (n === a.epiphany)
      return { season: 'christmas', seasonWeek: 2, celebration: cel('epiphany', 'Tokeo la Bwana', 'The Epiphany of the Lord', 'solemnity', 2, 'white', true) };
    if (n === a.baptism)
      return { season: 'christmas', seasonWeek: 2, celebration: cel('baptism-of-the-lord', 'Ubatizo wa Bwana', 'The Baptism of the Lord', 'feast', 5, 'white', true) };
    if (a.secondSundayAfterChristmas === n)
      return { season: 'christmas', seasonWeek: 1, celebration: cel('christmas-2', 'Dominika ya 2 baada ya Noeli', 'Second Sunday after the Nativity', 'sunday', 6, 'white') };
    const before = n < a.epiphany;
    return {
      season: 'christmas',
      seasonWeek: week,
      celebration: cel(
        `christmas-weekday-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        before ? `${SW_DAYS[w]}, kipindi cha Noeli (${day} Januari)` : `${SW_DAYS[w]} baada ya Tokeo la Bwana`,
        before ? `${EN_DAYS[w]}, Christmas weekday (${day} January)` : `${EN_DAYS[w]} after Epiphany`,
        'weekday',
        13,
        'white',
      ),
    };
  }

  // ----- Ordinary Time, part one -----
  if (n < a.ashWednesday) {
    const s = sundayOnOrBefore(n);
    const baptismSunday = sundayOnOrBefore(a.baptism);
    const week = s <= a.baptism ? 1 : 1 + Math.round((s - baptismSunday) / 7);
    return { season: 'ordinary', seasonWeek: week, celebration: seasonDay('ordinary', week, n, 'green', 13, 6), psalterWeek: psalter(week) };
  }

  // ----- Lent -----
  if (n < a.holyThursday) {
    if (n === a.ashWednesday)
      return { season: 'lent', seasonWeek: 0, psalterWeek: 4, celebration: cel('ash-wednesday', 'Jumatano ya Majivu', 'Ash Wednesday', 'weekday', 2, 'violet') };
    if (n < a.lent1) {
      return {
        season: 'lent',
        seasonWeek: 0,
        psalterWeek: 4,
        celebration: cel(`lent-0-${ID_DAYS[w]}`, `${SW_DAYS[w]} baada ya Jumatano ya Majivu`, `${EN_DAYS[w]} after Ash Wednesday`, 'weekday', 9, 'violet'),
      };
    }
    const week = 1 + Math.round((sundayOnOrBefore(n) - a.lent1) / 7);
    if (n === a.palmSunday)
      return { season: 'lent', seasonWeek: 6, psalterWeek: 2, celebration: cel('palm-sunday', 'Dominika ya Matawi (Mateso ya Bwana)', 'Palm Sunday of the Passion of the Lord', 'sunday', 2, 'red', true) };
    if (week === 6) {
      return {
        season: 'lent',
        seasonWeek: 6,
        psalterWeek: 2,
        celebration: cel(`holy-week-${ID_DAYS[w]}`, `${SW_DAYS[w]} Kuu (Juma Kuu)`, `${EN_DAYS[w]} of Holy Week`, 'weekday', 2, 'violet'),
      };
    }
    const c = seasonDay('lent', week, n, 'violet', 9, 2);
    if (w === 0 && week === 4) c.color = 'rose'; // Laetare
    return { season: 'lent', seasonWeek: week, psalterWeek: psalter(week), celebration: c };
  }

  // ----- Paschal Triduum -----
  if (n === a.holyThursday)
    return { season: 'triduum', seasonWeek: 6, celebration: cel('holy-thursday', 'Alhamisi Kuu', 'Holy Thursday', 'weekday', 1, 'white', true) };
  if (n === a.goodFriday)
    return { season: 'triduum', seasonWeek: 6, celebration: cel('good-friday', 'Ijumaa Kuu', 'Good Friday of the Passion of the Lord', 'weekday', 1, 'red', true) };
  if (n === a.holySaturday)
    return { season: 'triduum', seasonWeek: 6, celebration: cel('holy-saturday', 'Jumamosi Kuu', 'Holy Saturday', 'weekday', 1, 'violet', true) };

  // ----- Easter time -----
  if (n <= a.pentecost) {
    const week = 1 + Math.round((sundayOnOrBefore(n) - a.easter) / 7);
    if (n === a.easter)
      return { season: 'easter', seasonWeek: 1, celebration: cel('easter-sunday', 'Pasaka: Ufufuko wa Bwana', 'Easter Sunday of the Resurrection of the Lord', 'solemnity', 1, 'white', true) };
    if (n < a.easter + 7)
      return {
        season: 'easter',
        seasonWeek: 1,
        psalterWeek: 1,
        celebration: cel(`easter-octave-${ID_DAYS[w]}`, `${SW_DAYS[w]} ya Oktava ya Pasaka`, `${EN_DAYS[w]} within the Octave of Easter`, 'solemnity', 2, 'white', true),
      };
    if (n === a.divineMercy)
      return { season: 'easter', seasonWeek: 2, psalterWeek: 2, celebration: cel('easter-2', 'Dominika ya 2 ya Pasaka (Huruma ya Mungu)', '2nd Sunday of Easter (Divine Mercy Sunday)', 'sunday', 2, 'white') };
    if (n === a.ascension)
      return { season: 'easter', seasonWeek: week, psalterWeek: psalter(week), celebration: cel('ascension', 'Kupaa Bwana Mbinguni', 'The Ascension of the Lord', 'solemnity', 2, 'white', true) };
    if (n === a.pentecost)
      return { season: 'easter', seasonWeek: 8, celebration: cel('pentecost', 'Pentekoste', 'Pentecost Sunday', 'solemnity', 2, 'red', true) };
    return { season: 'easter', seasonWeek: week, psalterWeek: psalter(week), celebration: seasonDay('easter', week, n, 'white', 13, 2) };
  }

  // ----- Ordinary Time, part two -----
  if (n < a.advent1) {
    const week = ordinaryWeekAfterPentecost(n, a);
    const pw = psalter(week);
    if (n === a.trinity) return { season: 'ordinary', seasonWeek: week, psalterWeek: pw, celebration: cel('trinity', 'Utatu Mtakatifu', 'The Most Holy Trinity', 'solemnity', 3, 'white', true) };
    if (n === a.corpusChristi)
      return { season: 'ordinary', seasonWeek: week, psalterWeek: pw, celebration: cel('corpus-christi', 'Mwili na Damu Takatifu ya Kristo', 'The Most Holy Body and Blood of Christ', 'solemnity', 3, 'white', true) };
    if (n === a.sacredHeart)
      return { season: 'ordinary', seasonWeek: week, psalterWeek: pw, celebration: cel('sacred-heart', 'Moyo Mtakatifu wa Yesu', 'The Most Sacred Heart of Jesus', 'solemnity', 3, 'white', true) };
    if (n === a.christKing)
      return { season: 'ordinary', seasonWeek: 34, psalterWeek: 2, celebration: cel('christ-the-king', 'Yesu Kristo Mfalme wa Ulimwengu', 'Our Lord Jesus Christ, King of the Universe', 'solemnity', 3, 'white', true) };
    return { season: 'ordinary', seasonWeek: week, psalterWeek: pw, celebration: seasonDay('ordinary', week, n, 'green', 13, 6) };
  }

  // ----- Advent -----
  if (n < a.christmas) {
    const week = 1 + Math.round((sundayOnOrBefore(n) - a.advent1) / 7);
    const late = n >= dayNum(a.year, 12, 17);
    const c = seasonDay('advent', week, n, 'violet', late ? 9 : 13, 2);
    if (late && w !== 0) {
      c.id = `advent-dec-${day}`;
      c.name = { sw: `${SW_DAYS[w]}, ${day} Desemba (Majilio)`, en: `${EN_DAYS[w]}, ${day} December (Advent)` };
    }
    if (w === 0 && week === 3) c.color = 'rose'; // Gaudete
    return { season: 'advent', seasonWeek: week, psalterWeek: psalter(week), celebration: c };
  }

  // ----- Christmas time, December part -----
  if (n === a.christmas)
    return { season: 'christmas', seasonWeek: 1, celebration: cel('christmas', 'Kuzaliwa kwa Bwana (Noeli)', 'The Nativity of the Lord', 'solemnity', 2, 'white', true) };
  if (n === a.holyFamily)
    return { season: 'christmas', seasonWeek: 1, celebration: cel('holy-family', 'Familia Takatifu ya Yesu, Maria na Yosefu', 'The Holy Family of Jesus, Mary and Joseph', 'feast', 5, 'white', true) };
  return {
    season: 'christmas',
    seasonWeek: 1,
    celebration: cel(`christmas-octave-dec-${day}`, `Siku ya ${day - 24} ya Oktava ya Noeli`, `${ordinalEn(day - 24)} day within the Octave of Christmas`, 'weekday', 9, 'white'),
  };
}
