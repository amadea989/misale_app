// Usage: npx tsx scripts/print-year.ts 2027 [dar-es-salaam|bagamoyo]
import { getCalendarYear, type DioceseSlug } from '../src/index.js';
const year = Number(process.argv[2] ?? new Date().getFullYear());
const diocese = process.argv[3] as DioceseSlug | undefined;
for (const d of getCalendarYear(year, { diocese })) {
  const extra = [
    d.optionalMemorials.length ? `opt: ${d.optionalMemorials.map((c) => c.id).join(', ')}` : '',
    d.commemorations.length ? `comm: ${d.commemorations.map((c) => c.id).join(', ')}` : '',
    d.celebration.transferredFrom ? `(moved from ${d.celebration.transferredFrom})` : '',
  ].filter(Boolean).join(' ');
  console.log(`${d.date} ${d.season.padEnd(9)} ${String(d.seasonWeek).padStart(2)} ${d.color.padEnd(6)} ${d.celebration.rank.padEnd(17)} ${d.celebration.name.sw}  ${extra}`);
}
