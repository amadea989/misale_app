# Misale: liturgical calendar engine and Swahili prayer content

Written 16 Dec 2026. Paths below were written before the move into this repo: `liturgical-calendar/` is now `packages/liturgical-calendar/`, `tools/` is now `tools/content/`, and the palette lives only in `packages/liturgical-calendar/data/`. The database schema in `db/` imports these files as they are.

## What's here

| Path | What it is |
|---|---|
| `liturgical-calendar/` | TypeScript engine: seasons, moveable feasts, precedence, transfers, colour for every day. Layers: universal → Tanzania → diocese. 62 tests. |
| `liturgical-calendar/data/general-roman.json` | General Roman Calendar: 219 saints and feasts, with Swahili and English names |
| `liturgical-calendar/data/tz.json`, `dar-es-salaam.json`, `bagamoyo.json` | National and diocesan layers (mostly **guesses, flagged `confirmed: false`**) |
| `liturgical-calendar/data/liturgical-colors.json` (copy in `design/`) | App theme palette, light and dark, WCAG AA contrast |
| `content/sw/prayers.json` | 24 common prayers, including Malaika wa Bwana (Angelus) and Malkia wa Mbingu (Regina Caeli) |
| `content/sw/offices.json` | Sala ya Asubuhi, Malaika wa Bwana, Sala ya Jioni (ordered lists of prayers; season-aware) |
| `content/sw/rosary.json` | Rozari: 4 sets × 5 mysteries, Bible refs, weekday rules, step order |
| `content/sw/litanies.json` | Litania ya Bikira Maria (Loreto), ya Mt. Yosefu, ya Moyo Mtakatifu wa Yesu |
| `content/sw/novenas.json` | 8 novenas: Noeli, Roho Mtakatifu, Huruma ya Mungu, Mt. Yosefu, Mashahidi wa Uganda, Moyo Mtakatifu, Bikira Maria Mkingiwa, Marehemu |
| `content/sw/saints.json` | 52 saint-of-the-day profiles (short history + prayer) |
| `tools/` | Python scripts that generate the large JSON files (edit the tables there, then re-run) |

## Using the engine

```ts
import { getDay, todayISO, themeFor, saintIdsFor } from '@misale/liturgical-calendar';

const day = getDay(todayISO('Africa/Dar_es_Salaam'), { diocese: 'bagamoyo' });
day.celebration.name.sw   // "Jumatano, Juma la 3 la Majilio"
day.color                 // "violet"  → themeFor(day) gives the app colours
day.sundayCycle           // "A" | "B" | "C" (readings)
saintIdsFor(day)          // keys into content/sw/saints.json
```

Run it: `cd liturgical-calendar && npm install && npm test`. Print a year: `npx tsx scripts/print-year.ts 2027 bagamoyo`.

### What the engine does
- Easter (Gregorian), Advent, Lent, Triduum, Easter time, both parts of Ordinary Time with correct week numbers, Sunday cycle A/B/C, weekday cycle I/II, psalter week.
- Precedence follows the Table of Liturgical Days (1-13). Solemnities that are impeded get moved: Immaculate Conception on an Advent Sunday goes to Monday; St Joseph in Holy Week goes to the Saturday before Palm Sunday; Annunciation in Holy Week or the Easter octave goes to the Monday after Divine Mercy Sunday.
- Memorials in Lent, 17-24 Dec and the Christmas octave become commemorations. When two obligatory memorials fall on the same day, both become optional (but Mary, Mother of the Church takes precedence). The optional Saturday memorial of Mary is offered on free Saturdays.
- Colours: Easter time is **white** (red only on Palm Sunday, Good Friday, Pentecost, apostles and martyrs). Gaudete and Laetare Sundays are rose, with violet allowed. All Souls is violet, with black allowed.
- Cross-checked against romcal v1 for 2020-2040 (7,671 days): seasons and Sunday cycles match on every day. The rank differences that remain are differences I checked by hand: romcal errors, such as its treating the Immaculate Heart as a feast or letting a saint replace the 2nd Sunday after Christmas, and ranks that apply only in Europe, such as St Bridget. Re-run with `npx tsx scripts/compare-romcal.ts 2020 2040`.

## Things TEC / the dioceses must confirm (engine)

1. **Epiphany, Ascension and Corpus Christi on Sunday in Tanzania?** I set all three to Sunday as a guess (`data/tz.json`). Each one is a single switch.
2. **Uganda Martyrs (3 June):** does Tanzania keep it as a memorial, or raise it to a feast?
3. **Dar es Salaam:** the date of the dedication anniversary of St Joseph's Cathedral, and whether the archdiocese has a principal patron.
4. **Bagamoyo:** the cathedral is the Immaculate Heart of Mary (diocese erected 7 Mar 2025). As a guess, I raised the Immaculate Heart to a feast across the diocese. I still need the dedication date and the diocesan patron.
5. **Any other national feasts or Jimbo occasions** (ordinations, jubilees, pilgrimages). These go in the layer files, or later in the database's `diocese_events`.
6. The Swahili names of the saints are my working spellings. Check them against the Misale ya Altare.

## Texts that must be replaced or checked before release

Every text carries `verification`:
- **`traditional_verify`** (9): standard prayers in their common Tanzanian wording, written from memory: Ishara ya Msalaba, Baba Yetu, Salamu Maria, Atukuzwe Baba, Nasadiki, Sala ya Fatima, Salamu Malkia, Pumziko la milele, Malaika wa Bwana, plus the Rosary mystery titles. **Check each one word for word against the TEC prayer book.**
- **`placeholder`** (everything else): my own wording, or my own translation from the public-domain Latin. **Replace these with the official TEC texts where TEC has one:**
  - Sala ya Kutubu; Imani, Tumaini, Mapendo; Malaika Mlinzi; Njoo Roho Mtakatifu; Kumbuka ee Bikira Maria; Sala kwa Mt. Mikaeli; Malkia wa Mbingu (Regina Caeli); the closing prayer of the Rosary
  - All 3 litanies (TEC has official Swahili versions)
  - The prayer on each saint profile (to be replaced by the Missal collect, "Sala ya Mwanzo", for that day)
  - The order of Sala ya Asubuhi and Sala ya Jioni (follow "Tumsifu Mungu" or a diocesan prayer book if there is a standard order)
- My own compositions that could stay after a priest reviews them: the 8 novenas, the 52 saint biographies, the meal and night prayers, and the examination of conscience.

**Left out on purpose because of copyright:** Liturgy of the Hours (Masifu), the Divine Mercy Chaplet and St Faustina's Diary texts, Missal collects, and lectionary readings. They need TEC (or rights-holder) files.

## Not done yet
- Saint profiles for the other ~165 saints in the calendar (the 52 done cover the main feasts, all of December and the Christmas octave).
- English texts (the structure already has `lang`).
- Angelus time: the default is 06:00 / 12:00 / 18:00, which the user can change. Sky mentioned 13:00, so local practice still needs confirming.
