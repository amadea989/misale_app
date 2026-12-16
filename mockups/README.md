# UI mockups

Clickable design of the app, phone and desktop/web, in Swahili.

**View it:** https://claude.ai/artifact/RPJgobyW6mSXyBY8f47xKh (the live, clickable version).

| File | Artboard |
|---|---|
| `phone.dc.html` | Phone, 430×930 (also the mobile web layout) |
| `desktop.dc.html` | Desktop web: sidebar + content |

These are the canvas source files, kept here for reference and history. They need the design canvas runtime (`support.js`) to render, so they will not open on their own in a browser. Use the link above.

Screens: Leo (today), Masomo (readings), Sala (prayers, Rozari, litania, novena, watakatifu), prayer detail, Rozari bead counter, Kalenda with Jimbo selector, Mtakatifu (saint of the day), Biblia (placeholder), Mipangilio (settings: Jimbo, Angelus time, reminders, auto colour, text size).

Design choices: the header takes the day's liturgical colour; white days use an ivory header with a gold accent. Fonts are Inter (interface) and Literata (reading). The palette is `packages/liturgical-calendar/data/liturgical-colors.json`. All prayer and reading text in the mockup is marked `[PLACEHOLDER]` or `[MFANO]`, and the Jimbo events are invented samples.
