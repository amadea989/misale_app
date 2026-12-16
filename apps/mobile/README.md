# Misale app (phone and web)

Expo SDK 58 (React Native 0.88, TypeScript, Expo Router). One codebase for Android, iPhone and the web. Swahili interface. Works offline: the calendar engine and all prayer and saint texts are bundled into the app.

## Screens

| Tab | What it shows |
|---|---|
| **Leo** (Today) | The day's celebration, season, rank and liturgical colour; readings card (waiting for the TEC Lectionary licence); prayer times with the next Malaika wa Bwana; saint of the day; the novena running today with progress; today's Rosary mysteries. |
| **Sala** (Prayers) | Sala ya Asubuhi, Malaika wa Bwana (Malkia wa Mbingu in Easter time), Sala ya Jioni, adapted to the season; the four sets of Rosary mysteries; novenas with their dates this year; litanies; common prayers; saints by date. |
| **Kalenda** | Month grid with each day's colour, bold solemnities, feasts and Sundays, a Jimbo switch (Dar es Salaam, Bagamoyo), details of the chosen day, and the diocese's own celebrations. |
| **Biblia** | Placeholder with the list of books until TEC gives a licence and files for Biblia Takatifu. |
| **Mipangilio** (Settings) | Jimbo, Angelus times (06:00 · 12:00 · 18:00 by default, or 13:00), daily reminders, colour following the calendar, text size. |

Other screens: Rosary bead counter (`/rozari`), daily offices (`/sala-ya-siku/[id]`), prayer (`/sala/[id]`), novena (`/novena/[id]`), saint (`/mtakatifu/[id]`), readings placeholder (`/masomo`), saints list (`/watakatifu`).

The whole theme follows the day's liturgical colour from `@misale/liturgical-calendar` (`packages/liturgical-calendar/data/liturgical-colors.json`). White days use an ivory header with a gold accent, as in the mockup. Dark mode follows the phone.

## Try it

You need [Node.js 20 or newer](https://nodejs.org) on your computer.

```bash
# from the repo root
npm install
npm start          # starts Expo; same as: npm start --workspace @misale/mobile
```

- **Phone:** install **Expo Go** from the Play Store or App Store. Make sure your phone and computer are on the same Wi-Fi, then scan the QR code shown in the terminal (Android: with Expo Go; iPhone: with the Camera app). If the Wi-Fi blocks it, run `npx expo start --tunnel` inside `apps/mobile`.
- **Browser:** press `w` in the same terminal, or run `npm run web`. It opens at http://localhost:8081.

Reminders (notifications) work on the phone only; a browser cannot ring at a set time when the page is closed.

## Build the website

```bash
npm run export:web --workspace @misale/mobile   # writes apps/mobile/dist, a static site
```

`dist/` can be put on any static host. Routes need a fallback to `index.html` (single-page app).

## Code layout

```
src/app/          screens (Expo Router: every file is a route)
src/components/   shared UI (Screen, Card, Row, Chip, PrayerText...)
src/lib/          plain TypeScript, no React: day summary, offices, rosary, novenas, calendar grid, settings, theme
src/state/        React state: settings (saved on the device), today's date, theme
test/             vitest tests for src/lib
```

Content comes straight from `content/sw/*.json` at the repo root, so edits there show up in the app on the next build.

## Checks

```bash
npm run typecheck --workspace @misale/mobile
npm test --workspace @misale/mobile
```

CI runs both, and builds the web site and the Android JavaScript bundle to catch bundling errors.

## Not in this version

- Mass readings and the Bible: waiting for the TEC licence and files.
- Release builds for the Play Store and App Store (needs EAS and store accounts; to be decided with Sky).
- Push messages from the dioceses (needs a backend and a development build).
- English.
