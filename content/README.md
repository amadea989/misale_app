# Content (Swahili)

Prayer and saint texts the app ships with, one JSON file per kind. The database imports them; the engine's tests (`packages/liturgical-calendar/test/content.test.ts`) check that every id, prayer reference and saint key lines up with the calendar.

| File | What it is |
|---|---|
| `sw/prayers.json` | 24 common prayers, incl. Malaika wa Bwana and Malkia wa Mbingu |
| `sw/offices.json` | Sala ya Asubuhi, Malaika wa Bwana, Sala ya Jioni (ordered prayer lists, season-aware) |
| `sw/rosary.json` | Rozari: 4 sets × 5 mysteries, Bible refs, weekday rules |
| `sw/litanies.json` | Loreto, Mt. Yosefu, Moyo Mtakatifu wa Yesu (generated, see `tools/content/`) |
| `sw/novenas.json` | 8 novenas |
| `sw/saints.json` | 52 saint-of-the-day profiles (generated, see `tools/content/`) |

Every text has a `verification` field:

- `official`: the approved TEC / diocesan wording.
- `traditional_verify`: the common Tanzanian wording, written from memory. Check word for word against the TEC prayer book.
- `placeholder`: our own wording or translation. Replace with the official text before release.

Left out on purpose because of copyright: Liturgy of the Hours, Divine Mercy Chaplet / Diary texts, Missal collects and lectionary readings. These need licensed files from TEC or the rights holder. More detail: [docs/calendar-and-content.md](../docs/calendar-and-content.md).
