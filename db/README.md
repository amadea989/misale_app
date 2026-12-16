# Misale database

Two databases with the same shape:

| Where | Engine | File | Who writes |
|---|---|---|---|
| Server (master copy) | PostgreSQL on Supabase, edited in Directus | `postgres/0001_schema.sql`, `0002_supabase_security.sql`, `0003_seed_reference.sql` | Editors (Directus), publish step |
| Phone + web app (content) | SQLite (expo-sqlite / SQLite WASM in the browser) | `sqlite/content.sql` → `content.db` | Only the pack installer |
| Phone + web app (personal) | SQLite | `sqlite/user.sql` → `user.db` | The user |

Tests (from the repo root): `bash db/tests/run_sqlite.sh` runs the device-side SQLite checks with no setup. For everything, start a throwaway Postgres with `bash db/tests/start_pg.sh` (as a non-root user), then `bash db/tests/run_tests.sh [osis.xml]`. By default they use `tests/fixtures/swahili-nt-sample.osis.xml`, 61 public-domain verses (Matthew 1, John 3) kept for tests only. On 2026-12-16 every check also passed against the full public-domain Swahili NT (7,854 verses), which is not committed.

## Shared keys (agreed with the calendar/content thread)

- Ids: kebab slugs, `baba-yetu`, `st-joseph`. Languages `sw`, `en`.
- Calendars: `universal` → `tz` → `dar-es-salaam` | `bagamoyo`.
- `season`: advent, christmas, ordinary, lent, triduum, easter. `rank`: solemnity, sunday, feast, memorial, optional_memorial, weekday. `precedence` 1-13 (Table of Liturgical Days). `color`: green, violet, white, gold, red, rose, black.
- Date rules: `MM-DD` or `<anchor>±N`, anchors easter, ash-wednesday, pentecost, advent1, christ-king, baptism, epiphany.
- Lectionary keys: `advent-1-sun-A`, `ordinary-5-mon-I`, `proper:st-joseph`, `common:martyrs`.
- Bible refs: OSIS, `Matt.1.16,18-21,24a`; book codes `Gen … Rev` incl. `Tob`, `1Macc`, `Sir`.
- Content `verification`: placeholder | traditional_verify | official. Workflow `status`: draft | in_review | approved | archived. Only approved rows reach phones.

## Mapping the calendar thread's JSON (packages/liturgical-calendar/data)

| JSON | Table.column |
|---|---|
| file `scope` | `calendars.id` |
| entry `id`, `rank`, `color`, `altColors`, `lord` | `celebrations.id`, `.rank`, `.color`, `.color_alt`, `.category = 'lord'` |
| entry `name.sw` / `name.en` | `celebration_translations.title` per lang |
| entry `date` | `calendar_entries.date_rule` |
| entry `onlyIn: "cathedral"` | `calendar_entries.only_in` |
| `overrides[]` (`id` + new `rank`) | `calendar_entries` row with `date_rule = NULL`, `rank_override` |
| entry `date: null` (date not yet known) | `calendar_entries.date_rule = NULL`; the publish step skips it until a date is entered |
| `confirmed` false / true | `verification` traditional_verify / official; `note` → `calendar_entries.notes` |
| tz `settings.*OnSunday` | `calendars.epiphany_on_sunday` etc. |
| `cathedral` | `dioceses.cathedral_name`, `patron_celebration_id` |
| engine output `precedence`, `isCommemoration`, `optionalMemorials[]` | `liturgical_days.precedence`, `.is_commemoration`, `.optional_memorials` |

## ER diagram

```mermaid
erDiagram
  calendars ||--o{ calendars : "parent layer"
  calendars ||--o| dioceses : "is"
  dioceses ||--o{ dioceses : "metropolitan of"
  calendars ||--o{ calendar_entries : places
  celebrations ||--o{ calendar_entries : "placed by"
  celebrations }o--o{ saints : "celebration_saints"
  celebrations ||--o{ liturgical_days : "wins on"
  calendars ||--o{ liturgical_days : "ordo of"
  calendars ||--o{ ordo_overrides : decrees
  liturgical_days }o--|| lectionary_sets : "lectionary_key"
  lectionary_sets ||--o{ readings : contains
  readings ||--o{ reading_ranges : "parsed ref"
  reading_ranges }o--o{ bible_verses : "rendered from"
  bible_versions ||--o{ bible_verses : has
  bible_books ||--o{ bible_verses : in
  bible_versions ||--o{ bible_book_names : names
  bible_versions ||--o{ bible_headings : has
  prayer_categories ||--o{ prayers : groups
  prayers ||--o{ prayer_parts : "litany lines, V/R"
  prayer_parts }o--o| prayers : "prayer_ref"
  rosary_mystery_sets ||--o{ rosary_mysteries : has
  offices ||--o{ office_items : "season/weekday"
  office_items }o--|| prayers : uses
  novenas ||--o{ novena_days : "day 1..n"
  novenas ||--o{ novena_prayers : uses
  novenas }o--o| celebrations : "prepares for"
  saints ||--o{ saint_prayers : has
  saint_prayers }o--|| prayers : is
  dioceses ||--o{ diocese_events : "Jimbo occasions"
  dioceses ||--o{ announcements : sends
  sources ||--o{ prayers : "source/licence"
  content_packs ||--o{ pack_releases : versions
  profiles ||--o{ bookmarks : owns
  profiles ||--o{ reminders : owns
  profiles ||--o{ novena_progress : owns
  reminders }o--o| offices : "morning/angelus/evening"
```

Every translatable table `X` has `X_translations (x_id, lang, …)` on the server (left out of the diagram). On the device they are flattened into `X (id, lang, …)`.

## Data flow

1. **Edit.** Editors enter content in Directus. Rows start as `draft`; a reviewer (e.g. a priest named by the Jimbo) sets `approved`. Diocesan editors only see rows for their own `calendar_id` / `diocese_id` (Directus permission rule).
2. **Log.** Triggers write each change to `content_changes` and bump `revision`.
3. **Publish** (GitHub Actions, nightly or on demand):
   - runs the calendar engine for 18 months per diocese → upserts `liturgical_days`, diffs against the previous run and against TEC's printed Kalenda;
   - builds each pack as a **SQLite file** with the `sqlite/content.sql` tables, approved rows only, one language per pack: `core-sw`, `lectionary-sw`, `bible-sw-<version>`, `calendar-<diocese>`, `updates-sw`;
   - gzips, hashes (sha256), signs (ed25519), uploads to R2, records a `pack_releases` row, writes `manifest.json`.
4. **Ship.** The app bundles the current packs, so a fresh install works offline.
5. **Update.** At most daily the app fetches `manifest.json`, downloads changed packs, checks hash + signature, then in **one transaction**: `ATTACH pack; DELETE … WHERE pack_id = P; INSERT … SELECT …; UPDATE installed_packs`. Any error rolls back to the old content. (Tested: `tests/test_sqlite.py`.) The installer lets SQLite assign `bible_verses.id`; all other integer ids are server ids. After a core pack it refills `content_fts`.
6. **Read.** Every screen reads `content.db` locally. The phone's engine computes the day; `liturgical_days` from the calendar pack is the checked fallback.
7. **Personal data** (`user.db`) never leaves the device in v1. Phase 2 (sign-in, mainly for the web app) syncs `bookmarks`, `reminders`, `novena_progress` to the server tables of the same names, guarded by row-level security; last write wins on `updated_at`, deletes are tombstones.
8. **Web app** (desktop + mobile browsers) uses the same packs through SQLite WASM stored in the browser (OPFS), so it also works offline, with the same queries as the phone. Public "today" pages for search engines are server-rendered from the Supabase views `v_liturgical_days`, `v_reading_text`, `v_prayers_published`.
9. **Push.** Phones register an Expo push token via an Edge Function into `push_devices` (the only thing an anonymous phone sends). Approved `announcements` with `send_push` go to the matching diocese and language.

## Adding TEC's Bible later

1. Add a `sources` row (licence, imprimatur) and a `bible_versions` row `sw-biblia-takatifu`, `canon = 'catholic'`, `is_default = true`.
2. Convert TEC's file to OSIS (USFM converts cleanly), run `tools/import_osis.py`, `\copy` into `bible_verses`; add `bible_book_names` and headings.
3. Publish: a new `bible-sw-biblia-takatifu` pack appears in the manifest; readings with no own `body` render from it automatically.

## Known limits / to decide

- Half-verse refs (`24a`) select the whole verse when rendered from the Bible; the Lectionary text (`reading_translations.body`) should be stored where the wording or cut differs.
- Postgres has no Swahili stemmer; search uses the `simple` config on the server and FTS5 `unicode61` on devices.
- Tanzania transfers (Epiphany, Ascension, Corpus Christi to Sunday) are seeded as `true` placeholders until TEC confirms.
- Dioceses: Dar es Salaam cathedral name and Bagamoyo details need the chancery to confirm.
