# Apps (not started yet)

Planned, per [docs/technical-plan.md](../docs/technical-plan.md):

- `apps/mobile`: React Native + Expo (TypeScript), Android first, then iPhone. Offline-first: reads SQLite content packs (`db/sqlite/content.sql`), uses `@misale/liturgical-calendar` for the day, colour and saint.
- `apps/web`: the same screens for desktop and mobile browsers, using the same packs via SQLite WASM.
- `apps/admin`: Directus on top of the Supabase Postgres schema in `db/postgres/`, for diocesan editors.

Each app will be an npm workspace, like `packages/liturgical-calendar`.
