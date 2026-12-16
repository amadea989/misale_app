-- =====================================================================
-- Misale on-device CONTENT database (content.db), schema_version 1
-- Used by: the phone app (expo-sqlite) and the web app (SQLite WASM,
-- stored in the browser's OPFS so it also works offline).
--
-- Read-only for the app except during a pack install. Every row carries
-- pack_id, so installing pack P = in ONE transaction:
--     ATTACH 'P.sqlite' AS pk;  DELETE FROM t WHERE pack_id = 'P';
--     INSERT INTO t SELECT * FROM pk.t;  ... ; UPDATE installed_packs;
-- If anything fails the transaction rolls back and the old content stays.
-- A pack file is itself a SQLite file containing a subset of these tables.
--
-- Differences from the server schema:
--   * translations are flattened: rows keyed by (id, lang), one language
--     per pack, only status='approved' rows are ever present;
--   * arrays are stored as JSON text ('["advent","lent"]');
--   * no editorial columns (status, approved_by…); only verification and
--     source_id are kept so the About page can show provenance.
-- User data lives in a separate user.db so a content rebuild never
-- touches bookmarks or reminders.
-- =====================================================================
PRAGMA user_version = 1;
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = OFF;   -- packs arrive in any order; integrity is checked by the publish step

CREATE TABLE installed_packs (
  pack_id       TEXT PRIMARY KEY,
  kind          TEXT NOT NULL,           -- core | bible | lectionary | calendar | updates
  version       INTEGER NOT NULL,
  schema_version INTEGER NOT NULL,
  sha256        TEXT NOT NULL,
  installed_at  TEXT NOT NULL            -- ISO 8601
);

-- Lookups (shipped in core pack) -------------------------------------
CREATE TABLE liturgical_colors (
  code TEXT PRIMARY KEY, label_sw TEXT, label_en TEXT,
  light_primary TEXT, light_on TEXT, light_surface TEXT,
  dark_primary TEXT, dark_on TEXT, dark_surface TEXT,
  pack_id TEXT NOT NULL
);
CREATE TABLE seasons (
  code TEXT PRIMARY KEY, label_sw TEXT, label_en TEXT, default_color TEXT NOT NULL, sort INTEGER,
  pack_id TEXT NOT NULL
);
CREATE TABLE celebration_ranks (
  code TEXT PRIMARY KEY, label_sw TEXT, label_en TEXT, sort INTEGER, pack_id TEXT NOT NULL
);
CREATE TABLE sources (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, publisher TEXT, licence TEXT,
  imprimatur TEXT, attribution TEXT, pack_id TEXT NOT NULL
);

-- Calendars, dioceses -------------------------------------------------
CREATE TABLE calendars (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, parent_id TEXT, timezone TEXT NOT NULL,
  epiphany_on_sunday INTEGER, ascension_on_sunday INTEGER, corpus_christi_on_sunday INTEGER,
  pack_id TEXT NOT NULL
);
CREATE TABLE dioceses (
  id TEXT NOT NULL, lang TEXT NOT NULL,
  type TEXT NOT NULL, metropolitan_id TEXT, name TEXT NOT NULL, short_name TEXT,
  cathedral_name TEXT, patron_celebration_id TEXT, website TEXT, sort INTEGER,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (id, lang)
);

-- Celebrations and the layered calendar --------------------------------
CREATE TABLE celebrations (
  id TEXT NOT NULL, lang TEXT NOT NULL,
  title TEXT NOT NULL, subtitle TEXT, description TEXT,
  rank TEXT NOT NULL, precedence INTEGER NOT NULL, color TEXT NOT NULL, color_alt TEXT,
  category TEXT NOT NULL, is_moveable INTEGER NOT NULL DEFAULT 0,
  lectionary_key TEXT, common_key TEXT, saint_ids TEXT,   -- JSON array
  verification TEXT, source_id TEXT,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (id, lang)
);
CREATE TABLE calendar_entries (
  id INTEGER PRIMARY KEY,                 -- server id
  calendar_id TEXT NOT NULL, celebration_id TEXT NOT NULL,
  date_rule TEXT,                         -- NULL = date from parent layer (rank/colour override)
  only_in TEXT,                           -- 'cathedral'
  rank_override TEXT, precedence_override INTEGER, color_override TEXT,
  is_holy_day_of_obligation INTEGER NOT NULL DEFAULT 0, suppress INTEGER NOT NULL DEFAULT 0,
  valid_from_year INTEGER, valid_to_year INTEGER,
  pack_id TEXT NOT NULL
);
CREATE INDEX calendar_entries_cal ON calendar_entries (calendar_id);

-- Precomputed ordo (calendar pack). The engine on the phone computes the
-- same thing; this table is the cross-checked copy and the fallback.
CREATE TABLE liturgical_days (
  calendar_id TEXT NOT NULL, date TEXT NOT NULL,          -- 'YYYY-MM-DD'
  liturgical_year INTEGER NOT NULL, season TEXT NOT NULL, week INTEGER, weekday INTEGER NOT NULL,
  sunday_cycle TEXT NOT NULL, weekday_cycle TEXT NOT NULL,
  celebration_id TEXT, rank TEXT NOT NULL, precedence INTEGER NOT NULL,
  is_commemoration INTEGER NOT NULL DEFAULT 0, color TEXT NOT NULL,
  lectionary_key TEXT NOT NULL, optional_memorials TEXT,  -- JSON array
  saint_of_day_id TEXT, is_holy_day_of_obligation INTEGER NOT NULL DEFAULT 0,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (calendar_id, date)
) WITHOUT ROWID;

CREATE TABLE diocese_events (
  id TEXT NOT NULL, lang TEXT NOT NULL, diocese_id TEXT, kind TEXT NOT NULL,
  starts_on TEXT, ends_on TEXT, start_time TEXT, recurrence_rule TEXT,
  location TEXT, link TEXT, title TEXT NOT NULL, body TEXT,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (id, lang)
);
CREATE INDEX diocese_events_dates ON diocese_events (diocese_id, starts_on);
CREATE TABLE announcements (
  id TEXT NOT NULL, lang TEXT NOT NULL, diocese_id TEXT,
  publish_at TEXT NOT NULL, expires_at TEXT, priority INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL, body TEXT NOT NULL,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (id, lang)
);

-- Saints ----------------------------------------------------------------
CREATE TABLE saints (
  id TEXT NOT NULL, lang TEXT NOT NULL,
  name TEXT NOT NULL, title TEXT, summary TEXT, biography TEXT, quote TEXT, patron_of TEXT,
  born_year INTEGER, died_year INTEGER, martyrology_mmdd TEXT, canonized_year INTEGER,
  is_martyr INTEGER NOT NULL DEFAULT 0, country_codes TEXT, image_path TEXT,
  verification TEXT, source_id TEXT,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (id, lang)
);
CREATE INDEX saints_mmdd ON saints (martyrology_mmdd);
CREATE TABLE saint_prayers (
  saint_id TEXT NOT NULL, prayer_id TEXT NOT NULL, sort INTEGER NOT NULL DEFAULT 0,
  pack_id TEXT NOT NULL, PRIMARY KEY (saint_id, prayer_id)
);

-- Prayers, litanies, rosary, offices, novenas ---------------------------
CREATE TABLE prayer_categories (
  id TEXT NOT NULL, lang TEXT NOT NULL, parent_id TEXT, name TEXT NOT NULL, description TEXT,
  icon TEXT, sort INTEGER, pack_id TEXT NOT NULL, PRIMARY KEY (id, lang)
);
CREATE TABLE prayers (
  id TEXT NOT NULL, lang TEXT NOT NULL,
  category_id TEXT, kind TEXT NOT NULL,
  title TEXT NOT NULL, subtitle TEXT, intro TEXT, body TEXT,   -- body NULL => built from prayer_parts
  seasons TEXT, celebration_id TEXT, is_featured INTEGER NOT NULL DEFAULT 0, sort INTEGER,
  audio_path TEXT, verification TEXT, source_id TEXT,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (id, lang)
);
CREATE INDEX prayers_category ON prayers (lang, category_id, sort);
CREATE TABLE prayer_parts (
  prayer_id TEXT NOT NULL, lang TEXT NOT NULL, seq INTEGER NOT NULL,
  role TEXT NOT NULL,          -- rubric|leader|all|versicle|response|text|prayer_ref|mystery|heading
  text TEXT, response TEXT,
  ref_prayer_id TEXT, repeat_count INTEGER NOT NULL DEFAULT 1, mystery_slot INTEGER, seasons TEXT,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (prayer_id, lang, seq)
) WITHOUT ROWID;

CREATE TABLE rosary_mystery_sets (
  id TEXT NOT NULL, lang TEXT NOT NULL, name TEXT NOT NULL,
  weekdays TEXT NOT NULL, sunday_seasons TEXT, sort INTEGER,
  pack_id TEXT NOT NULL, PRIMARY KEY (id, lang)
);
CREATE TABLE rosary_mysteries (
  id TEXT NOT NULL, lang TEXT NOT NULL, set_id TEXT NOT NULL, seq INTEGER NOT NULL,
  title TEXT NOT NULL, fruit TEXT, meditation TEXT, bible_ref TEXT, image_path TEXT,
  pack_id TEXT NOT NULL, PRIMARY KEY (id, lang)
);

CREATE TABLE offices (
  id TEXT NOT NULL, lang TEXT NOT NULL, name TEXT NOT NULL, default_times TEXT NOT NULL, sort INTEGER,
  pack_id TEXT NOT NULL, PRIMARY KEY (id, lang)
);
CREATE TABLE office_items (
  id INTEGER PRIMARY KEY, office_id TEXT NOT NULL, seq INTEGER NOT NULL, prayer_id TEXT NOT NULL,
  seasons TEXT, weekdays TEXT, is_optional INTEGER NOT NULL DEFAULT 0,
  pack_id TEXT NOT NULL
);
CREATE INDEX office_items_office ON office_items (office_id, seq);

CREATE TABLE novenas (
  id TEXT NOT NULL, lang TEXT NOT NULL,
  title TEXT NOT NULL, intro TEXT, closing TEXT,
  kind TEXT NOT NULL, celebration_id TEXT, saint_id TEXT,
  day_count INTEGER NOT NULL DEFAULT 9, start_rule TEXT, seasons TEXT,
  verification TEXT, source_id TEXT,
  pack_id TEXT NOT NULL, PRIMARY KEY (id, lang)
);
CREATE TABLE novena_days (
  novena_id TEXT NOT NULL, lang TEXT NOT NULL, day_number INTEGER NOT NULL,
  title TEXT, meditation TEXT, intention TEXT, prayer TEXT, bible_ref TEXT,
  pack_id TEXT NOT NULL, PRIMARY KEY (novena_id, lang, day_number)
) WITHOUT ROWID;
CREATE TABLE novena_prayers (
  id INTEGER PRIMARY KEY, novena_id TEXT NOT NULL, prayer_id TEXT NOT NULL,
  position TEXT NOT NULL, day_number INTEGER, seq INTEGER NOT NULL DEFAULT 0,
  pack_id TEXT NOT NULL
);

-- Lectionary ------------------------------------------------------------
CREATE TABLE lectionary_sets (
  id INTEGER PRIMARY KEY, key TEXT NOT NULL, mass TEXT NOT NULL DEFAULT 'day',
  kind TEXT NOT NULL, celebration_id TEXT, pack_id TEXT NOT NULL,
  UNIQUE (key, mass)
);
CREATE TABLE readings (
  id INTEGER NOT NULL, lang TEXT NOT NULL, set_id INTEGER NOT NULL,
  position TEXT NOT NULL, option_group INTEGER NOT NULL DEFAULT 1, is_short_form INTEGER NOT NULL DEFAULT 0,
  sort INTEGER, bible_ref TEXT NOT NULL, display_ref TEXT NOT NULL,
  heading TEXT, incipit TEXT, refrain TEXT,
  body TEXT,                    -- NULL => render from bible_verses via reading_ranges
  bible_version_id TEXT,
  verification TEXT, source_id TEXT,
  pack_id TEXT NOT NULL,
  PRIMARY KEY (id, lang)
);
CREATE INDEX readings_set ON readings (set_id, lang, sort);
CREATE TABLE reading_ranges (
  reading_id INTEGER NOT NULL, seq INTEGER NOT NULL, book_code TEXT NOT NULL,
  chapter_from INTEGER NOT NULL, verse_from INTEGER NOT NULL, part_from TEXT NOT NULL DEFAULT '',
  chapter_to INTEGER NOT NULL, verse_to INTEGER NOT NULL, part_to TEXT NOT NULL DEFAULT '',
  pack_id TEXT NOT NULL, PRIMARY KEY (reading_id, seq)
) WITHOUT ROWID;

-- Bible (one bible pack per version) -------------------------------------
CREATE TABLE bible_books (
  code TEXT PRIMARY KEY, testament TEXT NOT NULL, canon_order INTEGER NOT NULL,
  category TEXT NOT NULL, is_deuterocanonical INTEGER NOT NULL, chapter_count INTEGER NOT NULL,
  pack_id TEXT NOT NULL
);
CREATE TABLE bible_versions (
  id TEXT PRIMARY KEY, lang TEXT NOT NULL, name TEXT NOT NULL, abbreviation TEXT NOT NULL,
  canon TEXT NOT NULL, is_default INTEGER NOT NULL DEFAULT 0, source_id TEXT, verification TEXT,
  pack_id TEXT NOT NULL
);
CREATE TABLE bible_book_names (
  version_id TEXT NOT NULL, book_code TEXT NOT NULL,
  name TEXT NOT NULL, short_name TEXT NOT NULL, abbrev TEXT NOT NULL, intro TEXT,
  pack_id TEXT NOT NULL, PRIMARY KEY (version_id, book_code)
);
CREATE TABLE bible_verses (
  id INTEGER PRIMARY KEY,                -- rowid, used by the FTS index
  version_id TEXT NOT NULL, book_code TEXT NOT NULL,
  chapter INTEGER NOT NULL, verse INTEGER NOT NULL, part TEXT NOT NULL DEFAULT '',
  sort_key INTEGER NOT NULL,             -- canon_order*1e6 + chapter*1e3 + verse
  text TEXT NOT NULL,
  pack_id TEXT NOT NULL,
  UNIQUE (version_id, book_code, chapter, verse, part)
);
CREATE INDEX bible_verses_sort ON bible_verses (version_id, sort_key);
CREATE TABLE bible_headings (
  version_id TEXT NOT NULL, book_code TEXT NOT NULL, chapter INTEGER NOT NULL,
  before_verse INTEGER NOT NULL, level INTEGER NOT NULL DEFAULT 1, text TEXT NOT NULL,
  pack_id TEXT NOT NULL
);
CREATE INDEX bible_headings_loc ON bible_headings (version_id, book_code, chapter);
CREATE TABLE bible_notes (
  version_id TEXT NOT NULL, book_code TEXT NOT NULL, chapter INTEGER NOT NULL, verse INTEGER NOT NULL,
  marker TEXT, kind TEXT NOT NULL DEFAULT 'footnote', text TEXT NOT NULL,
  pack_id TEXT NOT NULL
);
CREATE INDEX bible_notes_loc ON bible_notes (version_id, book_code, chapter, verse);

-- Full-text search ------------------------------------------------------
-- 'remove_diacritics 2' so "Yesu" also finds "Yésu"; Swahili needs no stemmer for v1.
CREATE VIRTUAL TABLE bible_fts USING fts5(
  text, content='bible_verses', content_rowid='id',
  tokenize = 'unicode61 remove_diacritics 2'
);
CREATE TRIGGER bible_verses_ai AFTER INSERT ON bible_verses BEGIN
  INSERT INTO bible_fts(rowid, text) VALUES (new.id, new.text);
END;
CREATE TRIGGER bible_verses_ad AFTER DELETE ON bible_verses BEGIN
  INSERT INTO bible_fts(bible_fts, rowid, text) VALUES ('delete', old.id, old.text);
END;

-- One search box for prayers, saints and novenas.
CREATE VIRTUAL TABLE content_fts USING fts5(
  kind UNINDEXED, ref_id UNINDEXED, lang UNINDEXED, title, body,
  tokenize = 'unicode61 remove_diacritics 2'
);
-- (Filled by the installer after each core pack: see db/README.md.)

-- Convenience view: a reading's text, from the lectionary or the Bible.
CREATE VIEW v_reading_text AS
SELECT r.id AS reading_id, s.key, s.mass, r.lang, r.position, r.option_group, r.is_short_form, r.sort,
       r.display_ref, r.heading, r.incipit, r.refrain,
       COALESCE(r.body, (
         SELECT group_concat(text, ' ') FROM (
           SELECT v.text FROM reading_ranges rr
           JOIN bible_books b ON b.code = rr.book_code
           JOIN bible_verses v
             ON v.version_id = COALESCE(r.bible_version_id,
                  (SELECT id FROM bible_versions WHERE lang = r.lang AND is_default = 1 LIMIT 1))
            AND v.sort_key BETWEEN b.canon_order*1000000 + rr.chapter_from*1000 + rr.verse_from
                               AND b.canon_order*1000000 + rr.chapter_to*1000 + rr.verse_to
           WHERE rr.reading_id = r.id
           ORDER BY rr.seq, v.sort_key, v.part))
       ) AS body
FROM readings r JOIN lectionary_sets s ON s.id = r.set_id;
