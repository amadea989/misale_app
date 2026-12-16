-- =====================================================================
-- Misale on-device USER database (user.db), schema_version 1
-- Never replaced by content updates. In v1 it never leaves the device.
-- Phase 2 (optional sign-in, web app): rows sync to the server tables of
-- the same names; ids are UUIDs made on the device, updated_at decides
-- conflicts (last write wins), deleted_at keeps deletions as tombstones,
-- synced_at marks what has been uploaded.
-- =====================================================================
PRAGMA user_version = 1;
PRAGMA journal_mode = WAL;

-- Simple preferences: lang, diocese_id, theme_mode, follow_liturgical_color,
-- font_scale, bible_version_id, angelus_times, update_on_mobile_data …
CREATE TABLE settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,              -- JSON-encoded
  updated_at TEXT NOT NULL
);

CREATE TABLE bookmarks (
  id          TEXT PRIMARY KEY,          -- UUID
  kind        TEXT NOT NULL CHECK (kind IN ('bookmark','highlight','note')),
  target_type TEXT NOT NULL CHECK (target_type IN ('verse','prayer','saint','reading','novena','celebration','day')),
  target_key  TEXT NOT NULL,             -- 'sw-biblia-takatifu:John.3.16' | 'baba-yetu' | '2027-03-19'
  target_end  TEXT,
  color       TEXT,
  note        TEXT,
  folder      TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  deleted_at  TEXT,
  synced_at   TEXT
);
CREATE INDEX bookmarks_target ON bookmarks (target_type, target_key) WHERE deleted_at IS NULL;

CREATE TABLE reminders (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL CHECK (kind IN ('office','novena','reading','custom')),
  office_id   TEXT,                      -- morning | angelus | evening | night
  novena_id   TEXT,
  prayer_id   TEXT,
  label       TEXT,
  local_time  TEXT NOT NULL,             -- 'HH:MM'
  weekdays    TEXT NOT NULL DEFAULT '[0,1,2,3,4,5,6]',
  is_enabled  INTEGER NOT NULL DEFAULT 1,
  sound       TEXT,
  os_notification_ids TEXT,              -- JSON: ids returned by expo-notifications, to cancel/reschedule
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  deleted_at  TEXT,
  synced_at   TEXT
);

CREATE TABLE novena_progress (
  id           TEXT PRIMARY KEY,
  novena_id    TEXT NOT NULL,
  started_on   TEXT NOT NULL,            -- 'YYYY-MM-DD'
  days_done    TEXT NOT NULL DEFAULT '[]',
  intention    TEXT,
  completed_at TEXT,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  deleted_at   TEXT,
  synced_at    TEXT
);

-- Local only, never synced: where the reader left off, recent screens.
CREATE TABLE reading_positions (
  scope       TEXT PRIMARY KEY,          -- 'bible', 'novena:<id>', 'rosary'
  position    TEXT NOT NULL,             -- 'John.3' / '4' / 'sorrowful:2'
  updated_at  TEXT NOT NULL
);
CREATE TABLE history (
  id          INTEGER PRIMARY KEY,
  target_type TEXT NOT NULL,
  target_key  TEXT NOT NULL,
  opened_at   TEXT NOT NULL
);
CREATE INDEX history_recent ON history (opened_at DESC);
