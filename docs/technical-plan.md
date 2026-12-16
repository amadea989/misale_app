# Misale app: technical plan

> Snapshot of the [live document](https://claude.ai/artifact/7p65555U6fbL61VPm1NADA), exported 16 Dec 2026. Diagrams are only in the live version.

Dec 16, 2026 · @Sky

## Summary

Misale should be one mobile app for Android and iPhone, written once in TypeScript with React Native and Expo, that works fully offline and gets its texts from a small church-run content system. Android comes first, because most phones in Tanzania run Android.

The key decisions, in plain words:

- **One codebase, two phones.** React Native (with Expo) builds the Android and iPhone apps from the same code, so one small team can run it.
- **Offline first.** The whole Bible, prayers, and a year of readings live on the phone in a small database. The internet is only needed to fetch updates, so the app works in a village with no signal and costs users almost no data.
- **The calendar is computed, not typed.** The phone works out the liturgical day (season, feast, rank, colour) from the rules of the Roman calendar, then adds the Tanzanian and diocesan feasts from a list your editors keep. The app's colours follow that result.
- **Editors, not developers, manage content.** Diocesan staff enter readings, feasts, saints and novenas in a web admin panel with review and approval. A publish step packs the approved content into small download files.
- **Prayer reminders work without internet.** Morning prayer, Malaika wa Bwana and evening prayer are scheduled on the phone itself, at times each user can change.
- **Low running cost.** Roughly 50 to 120 US dollars a month at launch, plus store fees (details under Hosting).

Guesses are marked *(guess)* throughout. Open questions for you are collected at the end.

## Architecture at a glance

Misale has five parts: an admin panel where editors work, a database that holds the master copy, a publish step that packs approved content, cheap file storage that serves the packs, and the app on the phone that reads everything locally.

*Diagram: Content flows one way: editors, then server, then phones (Misale architecture · 6 parts)*

The phone never depends on the server to open a page. If every server went down, the app would keep working with the content it already has.

## Tools, frameworks and languages

Everything is written in one language, **TypeScript** (JavaScript with type checking), plus **SQL** for the database. One language means one developer can work on the app, the admin and the publish step.

| Layer | Tool | What it does, plainly | Why this one |
| --- | --- | --- | --- |
| Mobile app | [React Native](https://reactnative.dev) + [Expo](https://expo.dev) (latest stable SDK) | Builds the Android and iPhone apps from one codebase | Largest community, fast to build, Expo handles store builds and updates |
| App screens and navigation | Expo Router | Moves between screens (Leo, Biblia, Sala, Kalenda, Watakatifu) | Built into Expo |
| Data on the phone | SQLite (expo-sqlite) with full-text search | Stores the Bible, prayers and readings for offline use and fast search | Small, fast, works with no internet |
| User settings | MMKV or AsyncStorage | Remembers font size, diocese, reminder times, bookmarks | Simple key-value storage |
| Liturgical engine | Our own TypeScript module, checked against [romcal](https://github.com/romcal/romcal) | Works out the season, feast and colour for any date | Runs on the phone and on the server from the same code |
| Reminders | expo-notifications (local) | Schedules prayer reminders on the phone | No server needed, works offline |
| Announcements | Firebase Cloud Messaging via Expo Push | Sends diocesan notices (for example a bishop's message) | Free at this scale |
| Languages in the app | i18next | Swahili first, English second | Standard, simple |
| Database (server) | PostgreSQL on [Supabase](https://supabase.com) | The master copy of all content | Managed, has login, file storage and backups built in |
| Admin panel | [Directus](https://directus.io) on top of PostgreSQL | Web forms for editors, roles, review and approval, revision history | Ready-made, no admin screens to build |
| Publish step | Node.js script run by GitHub Actions | Turns approved content into download packs | Automatic, logged, repeatable |
| File delivery | Cloudflare R2 + CDN | Serves the download packs to phones | Fast in East Africa, no download fees |
| Code and tasks | GitHub | Stores code, runs tests and builds | Free for a small team |
| Store builds and updates | Expo EAS Build, Submit and Update | Makes store builds and pushes small fixes without a store review | Saves weeks per release |
| Crash reports | Sentry | Tells us when the app crashes and why | Free tier fits |
| Usage stats | PostHog or Firebase Analytics, no personal data | Which features people use | Helps plan the next phase |

Optional later: a website (Next.js, same TypeScript) that shows today's readings for people without the app, and helps search engines find Misale.

## Content: where each text comes from

The code is the easy part; the texts are the real work. Church approval to publish is one thing, but each printed text also has a copyright holder (often a publisher or Bible society), so we need a written licence for each source before we load it.

| Feature | Likely source *(guess, to confirm)* | Rights to secure | How it gets into the app |
| --- | --- | --- | --- |
| Full Bible | Biblia Takatifu, the Swahili Jerusalem Bible that TEC uses in all dioceses (see below) | Written digital licence from TEC, plus its typesetting files | Imported once from their digital file (or typed and proofread), stored as book, chapter, verse |
| Daily readings | The Swahili Lectionary used at Mass in Tanzania, plus TEC's yearly liturgical calendar | Licence from TEC or its publisher | Readings stored as references (for example Mt 5:1-12) and full text where the Lectionary wording differs from the Bible |
| Psalm responses and Gospel acclamations | Same Lectionary | Same licence | Entered per day by editors |
| Morning and evening prayer | The Swahili Liturgy of the Hours, or a simpler approved prayer book if that is what parishes use | Licence from its publisher | Entered once as a fixed order, with seasonal parts |
| Malaika wa Bwana and Malkia wa Mbingu | Standard prayer texts | Usually free, confirm the wording your diocese uses | Entered once |
| Prayers and novenas | Diocesan prayer books, novena booklets | Per booklet | Entered by editors, tagged by season and feast |
| Saints of the day | Written by your team, from the Roman Martyrology and approved sources | Your own text, so you own it | Written and reviewed in the admin panel |
| Diocesan feasts | Chancery of each Jimbo | Your own data | Entered by each diocese's editor |

Plan for the saints texts to be the largest writing job: about 365 short entries. A good start is the 100 or so saints in the general calendar, then add the rest over time.

Every text is stored with its source, its approval (imprimatur or chancery approval) and the version, so the app can show this on an About page.

### The Bible: getting a digital copy legally

The best route is to ask TEC for the digital files of its own Swahili Catholic Bible, with a written licence to use them in the app. Copying the text from websites or other Bible apps is not allowed: their terms forbid it, the copyright holder could have the app removed from the stores, and the text could contain errors.

[TEC's own page](https://tec.or.tz/?p=6216) says its official Swahili Bible is the **Jerusalem Bible: Biblia Takatifu**, used in all dioceses since 1997. It was last reprinted in 2012 through the Bible Society in Hong Kong, and copies are sold by the Bible Society in Dodoma. A book printed in 2012 was almost certainly typeset on a computer, so a digital file very likely exists with TEC or its printer *(guess, to confirm)*.

| Option | Catholic, 73 books? | Can we use it offline in the app? | Verdict |
| --- | --- | --- | --- |
| [TEC's Biblia Takatifu (Jerusalem Bible)](https://tec.or.tz/?p=6216) | Yes, the text parishes already hear | Yes, with a written licence from TEC, the likely copyright holder *(to confirm)* | **Recommended** |
| [Biblia Habari Njema yenye Deuterokanoni](https://www.bible.com/en-gb/versions/2936-SCLDC10-biblia-yenye-vitabu-vya-deuterokanoni-habari-njema), Bible Society of Tanzania and Kenya | Includes the deuterocanonical books, but it is a plain-language translation and not the one used at Mass | Only with a licence from the [Bible Society of Tanzania](https://shop.biblesociety-tanzania.org/product/swahili-habari-njema-cldco/); Bible societies often license apps | Backup, or a second "easy reading" version later |
| [API.Bible](https://care.api.bible/article/382-which-bible-versions-are-available) or the Digital Bible Platform | Depends on what the Bible society has uploaded | Online look-ups only; copyrighted versions need the holder's agreement anyway, and storing the whole text offline is usually not allowed *(guess)* | Not a fit: Misale must work offline |
| [Swahili Unlocked Literal Bible](https://ebible.org/swhulb/copyright.htm) (free, CC BY-SA) | No church approval; no sign it includes the deuterocanonical books | Yes, free to use with credit | Not suitable for a Catholic app |

**Steps:**

1. Write to the TEC General Secretary (and the liturgy department) asking for a licence to use Biblia Takatifu in Misale, free of charge, and for the digital typesetting files. Mention your existing church approvals.
2. If TEC has no file, ask the 2012 printer (through TEC) or the Bible Society in Dodoma.
3. If no file exists anywhere, the text must be typed from print and checked twice: about 3 months for a team of 4 to 6 typists and 2 proofreaders *(estimate)*. A scan with text recognition (OCR) plus proofreading can cut this, but only once TEC has given permission.
4. Meanwhile, the developers build the Bible screens with a small sample (one Gospel), so the app does not wait for the full text.

The Lectionary readings likely use the same Jerusalem Bible wording *(guess)*, so one licence from TEC may cover both. Ask for both in the same letter.

## Data model and storage

The same set of tables lives in PostgreSQL on the server (the master copy) and, in a slimmer form, in SQLite on each phone. The main tables:

| Table | Holds | Example |
| --- | --- | --- |
| `bible_book`, `bible_verse` | Every book, chapter and verse, with search index | Yohane 3:16 |
| `celebration` | Every feast, solemnity, memorial, with rank, colour and whether it can move | Bikira Maria Mkingiwa Dhambi ya Asili, solemnity, white |
| `calendar_rule` | Which calendar a celebration belongs to: universal, Tanzania, or one Jimbo, and its fixed date or rule | Patron of Jimbo la Bagamoyo, local solemnity |
| `diocese` | Each Jimbo, its parent archdiocese, its cathedral and patron | Jimbo Kuu la Dar es Salaam |
| `reading_set` | The readings for a given liturgical day and year cycle (A, B, C; I, II) | Sunday 3 of Advent, year A |
| `reading` | One reading: type, reference, title, full text | First reading, Isa 35:1-6a,10 |
| `prayer` | A prayer or office part, with season tags | Malaika wa Bwana |
| `novena` | A novena with its nine days and suggested start date | Novena ya Roho Mtakatifu, starts after Ascension |
| `saint` | Name, dates, short life, prayer, image | Mt. Yosefu |
| `announcement` | Diocesan notices with start and end dates | Pastoral letter of the bishop |
| `content_pack` | Every published pack, its version and checksum | 2027-calendar-dar v3 |

All content rows carry `language`, `source`, `approved_by`, `status` (draft, in review, approved) and `version`.

On the phone: about 6 to 10 MB for the Bible and prayers, plus about 1 MB per year of readings *(guess, measured once the texts are in)*. User data (bookmarks, notes, highlights, reminder times) stays on the phone and is never sent to us in the first version.

## Data flow: from editor to phone

Content moves in one direction, from the editors to the phones, in versioned packs. Phones never write to the server, which keeps the system simple, cheap and safe.

1. **Enter.** An editor types or imports a text in the admin panel. It is saved as a draft.
2. **Review.** A second person (for example a priest named by the Jimbo) checks it and marks it approved. Nothing unapproved can be published.
3. **Publish.** An editor presses Publish, or it runs every night. The publish step reads all approved content, runs the liturgical engine for the next 18 months as a cross-check, and writes small pack files:
   - `core` pack: Bible, fixed prayers, saints (changes rarely)
   - `year` pack: readings and calendar for one liturgical year, per diocese
   - `updates` pack: small corrections and announcements since the last full pack
4. **Store.** Packs go to Cloudflare R2 with a `manifest.json` listing each pack's version and checksum.
5. **Ship with the app.** Every new app version includes the current packs, so a fresh install works at once with no internet.
6. **Check for updates.** When the phone is online (at most once a day, on Wi-Fi or mobile data as the user chooses), it downloads `manifest.json` (a few KB), compares versions, and fetches only the packs that changed.
7. **Apply safely.** The phone checks the checksum, loads the pack into SQLite in one step, and keeps the old copy if anything fails. The user never sees a half-updated state.
8. **Read.** Every screen reads only from the phone's own database, so it is instant and works offline.

Urgent fixes (a wrong reading for tomorrow) go out as an `updates` pack within minutes. Code fixes go out through Expo Update without a store review.

## Liturgical calendar and colour engine

The phone computes each day's celebration from the Church's rules in three layers, then picks the winner by rank. This is the heart of the app and gets the most testing.

**How a date is worked out:**

1. **Moveable dates.** Compute Easter for the year (the standard Gregorian method), then everything tied to it: Ash Wednesday, Holy Week, Ascension, Pentecost, Trinity, Corpus Christi, Sacred Heart. Compute Advent (four Sundays before Christmas) and the Baptism of the Lord.
2. **Season and week.** Advent, Christmas, Ordinary Time, Lent, Triduum, Easter; plus week number, Sunday cycle (A, B, C) and weekday cycle (I, II).
3. **Layer the calendars.** Universal Roman calendar, then the Tanzania national calendar, then the user's Jimbo. Each layer can add a celebration or raise its rank (for example the patron of the diocese becomes a solemnity there).
4. **Pick the winner.** Apply the official Table of Liturgical Days (rank order). For example a saint's memorial is dropped on a Sunday of Advent, and a solemnity that falls in Holy Week moves to after the Easter octave.
5. **Transfers.** Apply Tanzania's choices on moving feasts to Sunday, such as Epiphany, Ascension and Corpus Christi *(to confirm with TEC)*.
6. **Result.** For each day the engine returns: celebration name, rank, season, colour, reading set key, optional memorials, and the saint of the day.

**Colours** (one small correction to the brief: Easter is white; red is for Palm Sunday, Good Friday, Pentecost, apostles and martyrs):

| Colour | When | App theme |
| --- | --- | --- |
| Green | Ordinary Time | Green accents |
| Violet (zambarau) | Advent, Lent, All Souls (option) | Violet accents |
| Rose (waridi) | 3rd Sunday of Advent, 4th Sunday of Lent | Rose accents |
| White or gold | Christmas and Easter seasons, feasts of the Lord, of Mary, of saints who were not martyrs, solemnities | White and gold accents |
| Red | Palm Sunday, Good Friday, Pentecost, apostles, evangelists, martyrs | Red accents |
| Black (option) | All Souls, Masses for the dead, if your dioceses use it | Dark accents |

Each colour has a light and a dark theme version, tested for readable contrast. The theme changes at midnight, and on the evening before a Sunday or solemnity the app can show the next day's colour from Evening Prayer I *(your choice)*.

**Testing:** we will compare the engine's output for 2025 to 2035 against TEC's printed Kalenda and against romcal, day by day, and fix every difference before launch.

## Prayer times and notifications

Prayer reminders are scheduled by the phone itself, so they work with no internet and cost nothing to send.

**Malaika wa Bwana (the Angelus):** the Church's tradition is three times a day, at 6:00, 12:00 noon and 18:00, often with church bells. Your guess of 1pm is probably the local habit of some parishes, so the app should let each diocese set its default and each user change it. During the Easter season the app swaps in Malkia wa Mbingu (Regina Caeli) automatically.

| Reminder | Default *(to confirm)* | Notes |
| --- | --- | --- |
| Sala ya Asubuhi (morning prayer) | 06:00 | Opens Lauds or the morning prayer page |
| Malaika wa Bwana | 06:00, 12:00, 18:00 | User can turn each one on or off, or move it |
| Sala ya Jioni (evening prayer) | 18:00 or 19:00 | Opens Vespers or evening prayer |
| Novena day | 07:00 on each of the nine days | Only for novenas the user starts |
| Solemnity or holy day of obligation | Evening before, 19:00 | From the calendar engine |

**How it works:** on each app open, the app fills the next 7 to 14 days of reminders. iPhones allow only 64 waiting reminders per app, so we keep a rolling window rather than a whole year. Times use Tanzania time (EAT, UTC+3, no daylight saving).

**Push messages** (sent by us, need internet) are only for diocesan announcements: a bishop's letter, a change to a feast, an emergency notice. Users subscribe by Jimbo, and editors send them from the admin panel. They use Expo Push on top of Firebase Cloud Messaging, which is free at this scale.

## Admin and content management

Editors work in Directus, a web admin panel that opens in any browser. No coding is needed to add a feast, fix a reading or write a saint's life.

| Role | Who *(suggested)* | Can do |
| --- | --- | --- |
| Super admin | You and the lead developer | Everything, including users and settings |
| National editor | A person named by you or TEC | Bible, Lectionary, universal and Tanzania calendar, prayers |
| Diocesan editor | One per Jimbo (Dar es Salaam, Bagamoyo) | Only their Jimbo's feasts, announcements and local prayers |
| Reviewer | A priest per Jimbo | Approve or send back drafts |
| Writer | Volunteers | Draft saints' lives and novenas, cannot publish |

What editors get:

- A **calendar preview**: pick a Jimbo and a date range and see exactly what the app will show each day, with its colour.
- **Draft, review, approve** on every item, with a full history of who changed what.
- A **Publish** button and a log of each pack sent to phones.
- **Warnings** when a day has no readings, a saint has no prayer, or two diocesan feasts clash.
- **Bulk import** from spreadsheets for the first big load of readings and saints.

Adding a third Jimbo later is data entry, not development: create the diocese, add its proper feasts, name its editors.

## Hosting, security and running costs

Running costs start around 50 to 120 US dollars a month, because phones read from cheap file storage instead of a busy server. Prices below are approximate, from memory, and should be checked before signing up.

| Item | Service | Approx. cost (USD) |
| --- | --- | --- |
| Database, login, backups | Supabase Pro | 25 / month |
| Admin panel | Directus on a small cloud server (for example Hetzner or DigitalOcean) | 6 to 20 / month |
| Pack storage and delivery | Cloudflare R2 + CDN | 0 to 5 / month |
| App builds and updates | Expo EAS (free tier, or paid when builds get frequent) | 0 to 99 / month |
| Crash reports | Sentry free tier | 0 |
| Push messages | Firebase Cloud Messaging | 0 |
| Domain (for example misale.co.tz) | Registrar | about 15 to 30 / year |
| Apple developer account | Apple | 99 / year |
| Google Play account | Google | 25 once |

The big cost is people, not servers: developers, editors and proofreaders (see Team and roadmap).

**Security and trust:**

- Editors sign in with two-step login. Only reviewers can approve.
- Packs are signed, so a phone only accepts content that really came from Misale.
- Daily database backups, kept 30 days, plus a monthly export to separate storage.
- No personal data collected in the first version, so no account is needed to use the app. This keeps it simple under Tanzania's Personal Data Protection Act.
- Accounts the church owns: put the Apple, Google, domain and cloud accounts in the name of the diocese or your organisation, not a developer's personal email.

## Roadmap and MVP

The first version (MVP) covers all seven features in a simple form, for two dioceses, and launches with the new liturgical year on 28 November 2027 *(dates are a guess, based on a small team starting in January)*.

*Diagram: Launch on the first Sunday of Advent, 28 Nov 2027 (Misale roadmap · 5 phases, 3 gates (dates estimated))*

**In the MVP:** the calendar with diocesan feasts and changing colours, daily readings, the full Bible with search, morning and evening prayer, Malaika wa Bwana with reminders, a starter set of seasonal prayers and novenas, and saints of the general calendar with history and prayer.

**Left for later:** novena progress tracking, the full Liturgy of the Hours, English, audio readings, user notes, the website, and more dioceses. Each of these fits the same design without rebuilding anything.

The longest step is usually content, not code. If the Bible and Lectionary come as clean digital files, the dates hold; if they must be typed from print, add two to four months.

## Team and open questions

A small team can build the first version: one experienced React Native developer full time, one part-time backend or data developer for the first three months, one part-time designer, and two or three content editors and proofreaders in Swahili. A priest as liturgy adviser should sign off the calendar.

Questions for you, each changes part of the plan:

- [ ] Can you write to TEC for a licence and the digital files of Biblia Takatifu (Jerusalem Bible) and the Swahili Lectionary? You have no digital Bible yet.
- [ ] Do the TEC and diocesan approvals cover the publishers' copyright too, or do we ask each publisher for a digital licence?
- [ ] What time do parishes in Dar es Salaam and Bagamoyo ring Malaika wa Bwana: 6, 12 and 18, or another time such as 13:00?
- [ ] Morning and evening prayer: the full Liturgy of the Hours, or a shorter prayer from a parish prayer book?
- [ ] Which feasts does Tanzania move to Sunday (Epiphany, Ascension, Corpus Christi)?
- [ ] Do you have developers already, or should the plan include hiring or an agency?
- [ ] Should the app be free with no ads? *(assumed yes)*
- [ ] English as a second language from day one, or later?

## Sources

- [romcal, open-source Roman calendar library](https://github.com/romcal/romcal)
- [Expo documentation, latest SDK](https://docs.expo.dev/versions/latest/)
- [National calendars of the Roman Rite](https://en.wikipedia.org/wiki/National_calendars_of_the_Roman_Rite)

Costs, the Tanzania transfer rules, the Swahili text publishers and the iPhone 64-reminder limit are from general knowledge and should be confirmed before decisions.
