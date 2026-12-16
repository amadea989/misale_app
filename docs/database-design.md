# Misale database design

> Snapshot of the [live document](https://claude.ai/artifact/HErC4bq7XeXPBUDsHfwjKF), exported 16 Dec 2026. Diagrams are only in the live version.

Dec 16, 2026 · @Sky

## Summary

Misale's database is ready to build on: one PostgreSQL schema on the server (the master copy editors work in) and a matching SQLite schema used by both the phone app and the web app, so all three read the same data in the same way, even offline. Both were tested with sample prayers, a saint, a feast, a novena, a reading and a public-domain Swahili New Testament standing in for TEC's Bible.

The design covers every feature in the brief: daily readings, morning and evening prayer and Malaika wa Bwana, prayers, litanies, the Rosary, novenas, the liturgical calendar in three layers (universal, Tanzania, Jimbo: Dar es Salaam and Bagamoyo first), liturgical colours for the theme, saints with their history and prayer, and the full Bible. When TEC's Bible arrives it is added as one new Bible version; no table changes.

| File | What it is |
| --- | --- |
| `db/postgres/0001_schema.sql` | Server tables, triggers and read views |
| `db/postgres/0002_supabase_security.sql` | Who can read and write what (row-level security) |
| `db/postgres/0003_seed_reference.sql` | Languages, colours, seasons, ranks, calendars, dioceses, the 73 Bible books, rosary sets, prayer categories |
| `db/sqlite/content.sql` | Phone and web content database, filled from download packs |
| `db/sqlite/user.sql` | Phone and web personal data: bookmarks, reminders, novena progress |
| `db/tools/import_osis.py` | Bible importer (OSIS XML, the standard Bible file format) |
| `db/tests/` | Sample data and the test run |
| `db/README.md` | Technical notes for developers |

## ER diagram

*Diagram: Each liturgical day joins calendar, readings, saints, prayers (ER diagram · table groups and their main links)*

Each diocese is a calendar layer; the calendar engine turns the layers into one row per date in `liturgical_days`, which points to that day's celebration, its readings set and the saint of the day. Readings are rendered from Bible verses unless the Lectionary wording is stored. Saints, the Rosary, the prayer times (Malaika wa Bwana) and novenas all reuse prayers from one `prayers` table; a user's reminders and novena progress point at them. Every table with words also has a translations table (not drawn). The full column-level diagram is in `db/README.md`.

## What each group of tables holds

Every text can exist in Swahili and English: each table with words has a matching translations table, one row per language. Every text also records its source, its approval and whether it is a placeholder, a traditional text still to verify, or the official approved wording. Only approved rows ever reach phones.

| Group | Main tables | Example |
| --- | --- | --- |
| Calendar layers | `calendars`, `calendar_entries`, `celebrations` | Mt. Yosefu on 19 March in the universal layer; a Bagamoyo cathedral dedication only in the Bagamoyo layer |
| Dioceses and Jimbo occasions | `dioceses`, `diocese_events`, `announcements` | Jimbo la Bagamoyo under Jimbo Kuu la Dar es Salaam; a diocesan pilgrimage; the bishop's pastoral letter |
| Day by day | `liturgical_days`, `ordo_overrides` | 19 March 2027, Dar es Salaam: solemnity, white, readings `proper:st-joseph` |
| Colours and seasons | `liturgical_colors`, `seasons`, `celebration_ranks` | Violet for Advent and Lent, with light and dark theme colours for the app |
| Daily readings | `lectionary_sets`, `readings`, `reading_ranges` | Gospel Mt 1:16, 18-21, 24a, shown from the Lectionary text or straight from the Bible |
| Bible | `bible_versions`, `bible_books`, `bible_verses`, `bible_headings`, `bible_notes` | All 73 books, verses searchable; TEC's Biblia Takatifu becomes one more version |
| Prayers and litanies | `prayers`, `prayer_parts` | Litania ya Bikira Maria as leader lines with the response "Utuombee" |
| Rosary | `rosary_mystery_sets`, `rosary_mysteries` | Matendo ya Furaha on Monday and Saturday, and on Sundays of Advent and Christmas |
| Daily prayer times | `offices`, `office_items` | Malaika wa Bwana at 6:00, 12:00 and 18:00, swapped for Malkia wa Mbingu in Eastertide |
| Novenas | `novenas`, `novena_days`, `novena_prayers` | Novena ya Roho Mtakatifu, 9 days starting 40 days after Easter |
| Saints | `saints`, `saint_prayers`, `celebration_saints` | Mt. Yosefu: short life, full history, patronage, his prayer |
| Download packs | `content_packs`, `pack_releases`, `manifests` | `calendar-bagamoyo` version 3, with its checksum and signature |
| Personal data | `profiles`, `bookmarks`, `reminders`, `novena_progress`, `push_devices` | A highlighted verse, the user's Angelus time, day 4 of a novena |

## How data flows from editor to phone and web

Phones and browsers never write content to the server; they only download packs, so every screen works offline and reads instantly.

*Diagram: Content flows one way: editors, packs, then every device (data flow · editor to phone and browser)*

1. Editors type or import a text in Directus. It stays a draft until a reviewer named by the Jimbo approves it.
2. Each night (or on demand) the publish step reads the approved rows, computes the next 18 months of liturgical days for each diocese, and writes small pack files: `core-sw` (prayers, saints, feasts), `lectionary-sw`, one Bible pack per version, and one calendar pack per diocese.
3. The app ships with the current packs inside it, so a fresh install works with no internet.
4. Once a day the app reads `manifest.json` (a few KB) and downloads only the packs that changed. It checks each pack's checksum and signature, then swaps it in as one step; if anything fails, the old content stays.
5. The web app for desktop and mobile browsers uses the same packs and the same queries, stored in the browser, so it also works offline. Public "today" pages for search engines are built from the server's read-only views.
6. Personal data (bookmarks, reminder times, novena progress) lives in a separate file on the device that updates never touch. Optional sign-in and sync later uses the matching server tables, which only their owner can read.
7. The one thing a phone sends is its push token, so diocesan announcements can reach it.

## Test results

All checks passed on 16 December 2026, on a local PostgreSQL 16 and SQLite 3.53. The schema also loads all 225 calendar entries (universal, Tanzania, Dar es Salaam, Bagamoyo) from the calendar engine's data files without changes.

| Check | Result |
| --- | --- |
| All three server migrations apply cleanly | Pass |
| Gospel for Mt. Yosefu is assembled from the Bible verses (Mt 1:16, 18-21, 24) | Pass: "Yakobo alimzaa Yosefu, aliyekuwa mume wake Maria…" |
| Malaika wa Bwana switches to Malkia wa Mbingu in Eastertide | Pass |
| A draft prayer is hidden from the public app | Pass |
| A signed-in user sees only their own bookmarks | Pass |
| 7,854 New Testament verses imported and searchable on the phone ("mwana daudi" finds Mt 1:20) | Pass |
| A pack update replaces old rows with no duplicates | Pass |
| A broken pack is rejected and the old content stays | Pass |

With the full-text index, the New Testament takes about 3.6 MB on the phone, so the whole Bible should be roughly 10 to 12 MB (estimate). The test Bible is the public-domain Swahili New Testament from the upload; it is a stand-in only, not for release.

## Open points to confirm

- [ ] Tanzania's transfers of Epiphany, Ascension and Corpus Christi to Sunday are set to "yes" as placeholders until TEC confirms.
- [ ] Dioceses: confirm the Dar es Salaam cathedral (St Joseph's), both dioceses' patrons, and the dates of their cathedral dedications, which are still unknown, with each chancery.
- [ ] Swahili names for seasons, ranks and colours (Majilio, Sherehe, Zambarau and so on) are marked for an editor to check.
- [ ] Signing in and syncing bookmarks across devices: the tables are ready, but the first version keeps personal data on the device only, as the technical plan says. Decide whether the web app needs sign-in at launch.
- [ ] Where the Lectionary cuts a verse in half ("24a"), the app shows the whole verse unless editors store the Lectionary's own wording, which is the plan for official readings.
