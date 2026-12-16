// Cross-check our engine against romcal v1 (General Roman Calendar, no national layer).
// Usage: npx tsx scripts/compare-romcal.ts 2020 2040
import { createRequire } from 'node:module';
import { getCalendarYear } from '../src/index.js';
const require = createRequire(import.meta.url);
const romcal = require('romcal');

const from = Number(process.argv[2] ?? 2020);
const to = Number(process.argv[3] ?? 2040);
const settings = { epiphanyOnSunday: false, ascensionOnSunday: false, corpusChristiOnSunday: false };
const seasonMap: Record<string, string> = { Advent: 'advent', Christmastide: 'christmas', 'Early Ordinary Time': 'ordinary', 'Later Ordinary Time': 'ordinary', Lent: 'lent', 'Holy Week': 'lent', 'Paschal Triduum': 'triduum', Easter: 'easter' };
const typeMap: Record<string, string[]> = {
  SOLEMNITY: ['solemnity'], FEAST: ['feast'], MEMORIAL: ['memorial'], OPT_MEMORIAL: ['weekday', 'optional_memorial'],
  SUNDAY: ['sunday'], WEEKDAY: ['weekday'], HOLY_WEEK: ['weekday', 'sunday'], TRIDUUM: ['weekday', 'solemnity'], COMMEMORATION: ['weekday'], FERIA: ['weekday'],
};
let total = 0;
const mism: Record<string, string[]> = { season: [], rank: [], sundayCycle: [] };
for (let y = from; y <= to; y++) {
  const ours = getCalendarYear(y, { settings });
  const theirs = romcal.calendarFor({ year: y, epiphanyOnJan6: true, corpusChristiOnThursday: true, ascensionOnSunday: false });
  for (const t of theirs) {
    const date = t.moment.slice(0, 10);
    const o = ours.find((d) => d.date === date)!;
    total++;
    const ts = seasonMap[t.data.season.key] ?? seasonMap[t.data.season.value];
    if (ts && ts !== o.season && !(o.season === 'triduum' || ts === 'triduum') && !(o.celebration.id === 'christmas' || o.celebration.id === 'baptism-of-the-lord'))
      mism.season.push(`${date} romcal=${ts} ours=${o.season}`);
    const okTypes = typeMap[t.type] ?? [];
    if (!okTypes.includes(o.celebration.rank)) mism.rank.push(`${date} romcal=${t.type}:${t.key} ours=${o.celebration.rank}:${o.celebration.id}`);
    const cyc = t.data.meta.cycle?.value?.replace('Year ', '');
    if (cyc && o.weekday === 0 && cyc !== o.sundayCycle) mism.sundayCycle.push(`${date} romcal=${cyc} ours=${o.sundayCycle}`);
  }
}
console.log(`Compared ${total} days ${from}-${to}`);
for (const [k, v] of Object.entries(mism)) {
  console.log(`${k}: ${v.length} differences`);
  for (const line of v) console.log('  ' + line);
}
