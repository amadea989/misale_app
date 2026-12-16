# Misale

Programu ya Kanisa Katoliki kwa Kiswahili: masomo ya kila siku, sala za asubuhi na jioni, Malaika wa Bwana, sala na novena za kipindi, kalenda ya liturujia pamoja na matukio ya Jimbo, Biblia nzima, rangi za liturujia, na mtakatifu wa siku.

A Catholic app in Swahili for Tanzania, starting with the Archdiocese of Dar es Salaam and the Diocese of Bagamoyo: daily readings, morning and evening prayer and the Angelus, seasonal prayers and novenas, the liturgical calendar with diocesan (Jimbo) occasions, the whole Bible, theme colours that follow the liturgical colour of the day, and the saint of the day.

## Status

Planning and foundations. The calendar engine, the Swahili prayer and saint content, and the database schema are built and tested. The mobile, web and admin apps are not started yet. Most texts are placeholders until the official TEC wording is in (see [content/README.md](content/README.md)).

## Repository layout

| Path | What it is |
|---|---|
| [`packages/liturgical-calendar/`](packages/liturgical-calendar) | TypeScript engine: seasons, feasts, precedence, transfers and colour for any date, with Tanzania and Jimbo layers. 62 tests. |
| [`content/sw/`](content) | Swahili prayers, morning/evening offices, Rosary, litanies, novenas, saint profiles (JSON) |
| [`db/`](db) | PostgreSQL (Supabase) schema for the server, SQLite schema for phone and web, importers and tests |
| [`tools/content/`](tools/content) | Python generators for the large JSON files |
| [`docs/`](docs) | Technical plan, database design, calendar and content notes |
| [`mockups/`](mockups) | Clickable UI mockup sources (phone and desktop) |
| [`design/`](design) | Sample engine output used by the mockup |
| [`apps/`](apps) | Placeholder for the Expo mobile app, the web app and the Directus admin |

## Planned stack

React Native + Expo (TypeScript) for Android and iPhone, offline-first with SQLite content packs; a web app on the same packs; Supabase Postgres as the master copy; Directus for diocesan editors; a GitHub Actions publish step that builds signed packs. Details and costs: [docs/technical-plan.md](docs/technical-plan.md).

## Running the tests

Needs Node 20+ and Python 3.

```bash
npm install
npm test                       # calendar engine + content consistency (62 tests)
npm run typecheck
bash db/tests/run_sqlite.sh    # phone/web SQLite schema and pack install
```

The full database suite also needs PostgreSQL 15+: `bash db/tests/start_pg.sh` (as a non-root user), then `bash db/tests/run_tests.sh`. CI runs all of it on every pull request.

## Open questions

What TEC and the dioceses still need to confirm (feast transfers, cathedral dedications, patrons, Angelus time, official prayer texts, the licensed Bible and Lectionary) is listed in [docs/calendar-and-content.md](docs/calendar-and-content.md) and at the end of [docs/technical-plan.md](docs/technical-plan.md).

## Content and rights

Only texts that are our own, public domain, or marked as placeholders are in this repo. Liturgy of the Hours, Missal collects, Lectionary readings and the Swahili Bible (Biblia Takatifu) need licensed files from TEC or the rights holder and must not be added without that licence. The Bible fixture in `db/tests/fixtures/` is a 61-verse public-domain sample for tests only.
