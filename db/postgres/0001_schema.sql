-- =====================================================================
-- Misale: server database (PostgreSQL 15+ on Supabase, edited via Directus)
-- Migration 0001: full content + user schema
--
-- Conventions (shared with the calendar/content thread, content/):
--   * Content ids are lowercase kebab slugs: 'baba-yetu', 'st-joseph'.
--   * Languages: 'sw' (default), 'en'.
--   * Calendars: 'universal', 'tz', then diocese slugs 'dar-es-salaam', 'bagamoyo'.
--   * Date rules: fixed 'MM-DD', or moveable '<anchor>+N' / '<anchor>-N'
--     anchors: easter, ash-wednesday, pentecost, advent1, christ-king,
--              baptism, epiphany  (e.g. 'easter+49', 'advent1-7').
--   * Bible refs: OSIS ('Matt.5.1-12', 'Isa.35.1-6a,10').
--   * Every translatable entity X has X_translations(x_id, lang, ...).
--   * Small fixed vocabularies (seasons, colours, ranks) are lookup tables,
--     so Directus shows them as dropdowns with Swahili labels.
--   * Editorial workflow on every content row:
--       status        draft | in_review | approved | archived
--       verification  placeholder | traditional_verify | official
--     Only status='approved' rows are ever packed for phones.
-- =====================================================================

create extension if not exists pgcrypto;   -- gen_random_uuid()
create extension if not exists unaccent;   -- search helper

create schema if not exists misale;
set search_path = misale, public;

-- ---------------------------------------------------------------------
-- 0. Shared helpers
-- ---------------------------------------------------------------------
create or replace function misale.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.revision   := coalesce(old.revision, 0) + 1;
  return new;
end $$;

-- Columns every editable content table carries (copied in by hand so
-- Directus sees ordinary columns, not inheritance).
--   status, verification, source_id, approved_by, approved_at,
--   revision, created_at, updated_at, updated_by

-- ---------------------------------------------------------------------
-- 1. Reference / lookup tables
-- ---------------------------------------------------------------------
create table languages (
  code         text primary key check (code ~ '^[a-z]{2,3}(-[A-Z]{2})?$'),
  name         text not null,              -- 'Kiswahili'
  name_en      text not null,              -- 'Swahili'
  is_default   boolean not null default false,
  is_enabled   boolean not null default true,
  sort         smallint not null default 0
);
create unique index languages_one_default on languages (is_default) where is_default;

create table liturgical_colors (
  code          text primary key,          -- green, violet, white, red, rose, black, gold
  label         jsonb not null,            -- {"sw":"Kijani","en":"Green"}
  -- Theme tokens for the app (light and dark). Hex strings '#RRGGBB'.
  light_primary text not null,
  light_on      text not null,
  light_surface text not null,
  dark_primary  text not null,
  dark_on       text not null,
  dark_surface  text not null,
  sort          smallint not null default 0
);

create table seasons (
  code          text primary key,          -- advent, christmas, ordinary, lent, triduum, easter
  label         jsonb not null,
  default_color text not null references liturgical_colors(code),
  sort          smallint not null
);

create table celebration_ranks (
  code        text primary key,            -- solemnity, sunday, feast, memorial, optional_memorial, weekday
  label       jsonb not null,
  sort        smallint not null            -- 1 = highest; fine-grained order is `precedence` (1-13)
);

-- Sources and licences: every text says where it came from.
create table sources (
  id            text primary key,          -- 'tec-biblia-takatifu', 'misale-original'
  kind          text not null check (kind in
                  ('bible','lectionary','hours','prayer_book','novena_booklet',
                   'martyrology','chancery','original','other')),
  title         text not null,
  publisher     text,
  edition       text,
  year          smallint,
  licence       text,                      -- 'All rights reserved, licensed to Misale 2027-01-10'
  licence_ref   text,                      -- letter number / file id
  imprimatur    text,                      -- 'Imprimatur: +Jude Thaddaeus Ruwa'ichi, 2027-…'
  nihil_obstat  text,
  attribution   text,                      -- shown on the About page
  notes         text,
  created_at    timestamptz not null default now()
);

create table media_assets (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('image','audio')),
  storage_path  text not null unique,      -- Supabase storage / R2 key
  mime_type     text not null,
  sha256        text,
  bytes         integer,
  width         integer,
  height        integer,
  duration_s    numeric(8,2),
  credit        text,
  licence       text,
  source_id     text references sources(id),
  created_at    timestamptz not null default now()
);
create table media_asset_translations (
  id            bigserial primary key,
  media_asset_id uuid not null references media_assets(id) on delete cascade,
  lang          text not null references languages(code),
  alt_text      text,
  caption       text,
  unique (media_asset_id, lang)
);

-- ---------------------------------------------------------------------
-- 2. Calendars and dioceses (layers: universal > tz > diocese)
-- ---------------------------------------------------------------------
create table calendars (
  id              text primary key,        -- 'universal','tz','dar-es-salaam','bagamoyo'
  kind            text not null check (kind in ('universal','national','diocesan')),
  parent_id       text references calendars(id),
  country_code    char(2),                 -- 'TZ'
  timezone        text not null default 'Africa/Dar_es_Salaam',
  -- Transfer choices; NULL = inherit from parent layer.
  epiphany_on_sunday        boolean,
  ascension_on_sunday       boolean,
  corpus_christi_on_sunday  boolean,
  sort            smallint not null default 0,
  check ((kind = 'universal') = (parent_id is null))
);

create table dioceses (
  id                text primary key references calendars(id), -- same slug as its calendar
  type              text not null check (type in ('archdiocese','diocese','apostolic_vicariate','military_ordinariate')),
  metropolitan_id   text references dioceses(id),               -- Bagamoyo -> Dar es Salaam
  country_code      char(2) not null default 'TZ',
  erected_on        date,
  cathedral_name    text,
  cathedral_dedicated_on date,
  patron_celebration_id text,              -- fk added after celebrations
  bishop_name       text,
  website           text,
  logo_asset_id     uuid references media_assets(id),
  is_enabled        boolean not null default true,   -- shown in the app's diocese picker
  sort              smallint not null default 0
);
create table diocese_translations (
  id          bigserial primary key,
  diocese_id  text not null references dioceses(id) on delete cascade,
  lang        text not null references languages(code),
  name        text not null,               -- 'Jimbo Kuu Katoliki la Dar es Salaam'
  short_name  text,                        -- 'Dar es Salaam'
  description text,
  unique (diocese_id, lang)
);

-- ---------------------------------------------------------------------
-- 3. Saints
-- ---------------------------------------------------------------------
create table saints (
  id               text primary key,       -- 'st-joseph', 'st-charles-lwanga-and-companions'
  born_year        smallint,
  died_year        smallint,
  died_on_mmdd     char(5) check (died_on_mmdd ~ '^\d{2}-\d{2}$'),
  martyrology_mmdd char(5) check (martyrology_mmdd ~ '^\d{2}-\d{2}$'), -- for "saint of the day" on free days
  beatified_year   smallint,
  canonized_year   smallint,
  is_martyr        boolean not null default false,
  is_doctor        boolean not null default false,
  country_codes    text[] not null default '{}',     -- ['UG'] for Uganda Martyrs
  image_asset_id   uuid references media_assets(id),
  status           text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  verification     text not null default 'placeholder' check (verification in ('placeholder','traditional_verify','official')),
  source_id        text references sources(id),
  approved_by      uuid,
  approved_at      timestamptz,
  revision         integer not null default 1,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  updated_by       uuid
);
create table saint_translations (
  id          bigserial primary key,
  saint_id    text not null references saints(id) on delete cascade,
  lang        text not null references languages(code),
  name        text not null,               -- 'Mt. Yosefu'
  title       text,                        -- 'Mume wa Bikira Maria'
  summary     text,                        -- 1-2 sentences for the Today card
  biography   text,                        -- markdown history
  quote       text,
  patron_of   text,                        -- 'Wafanyakazi, familia, Kanisa zima'
  status      text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  source_id   text references sources(id),
  approved_by uuid,
  approved_at timestamptz,
  updated_at  timestamptz not null default now(),
  unique (saint_id, lang)
);

-- ---------------------------------------------------------------------
-- 4. Celebrations and calendar entries
-- ---------------------------------------------------------------------
create table celebrations (
  id              text primary key,        -- 'christmas','st-joseph','dedication-dar-cathedral'
  rank            text not null references celebration_ranks(code),
  precedence      smallint not null check (precedence between 1 and 13), -- Table of Liturgical Days
  color           text not null references liturgical_colors(code),
  color_alt       text references liturgical_colors(code),    -- e.g. All Souls: violet or black
  category        text not null check (category in ('lord','mary','saint','angels','season','dedication','other')),
  is_moveable     boolean not null default false,
  lectionary_key  text,                    -- proper readings, e.g. 'proper:st-joseph'; null = of the day/common
  common_key      text,                    -- 'common:martyrs', 'common:pastors'
  status          text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  verification    text not null default 'placeholder' check (verification in ('placeholder','traditional_verify','official')),
  source_id       text references sources(id),
  approved_by     uuid,
  approved_at     timestamptz,
  revision        integer not null default 1,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid
);
create table celebration_translations (
  id              bigserial primary key,
  celebration_id  text not null references celebrations(id) on delete cascade,
  lang            text not null references languages(code),
  title           text not null,           -- 'Mt. Yosefu, Mume wa Bikira Maria'
  subtitle        text,
  description     text,
  status          text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  updated_at      timestamptz not null default now(),
  unique (celebration_id, lang)
);
create table celebration_saints (               -- Sts Peter and Paul -> two saints
  celebration_id text not null references celebrations(id) on delete cascade,
  saint_id       text not null references saints(id) on delete cascade,
  sort           smallint not null default 0,
  primary key (celebration_id, saint_id)
);
alter table dioceses add constraint dioceses_patron_fk
  foreign key (patron_celebration_id) references celebrations(id);

-- Which calendar layer places a celebration on which day.
-- A lower layer may: add a celebration, change its rank/colour/date there,
-- or suppress it (suppress = true) for that territory.
create table calendar_entries (
  id                 bigserial primary key,
  calendar_id        text not null references calendars(id) on delete cascade,
  celebration_id     text not null references celebrations(id) on delete cascade,
  -- NULL = keep the date from the parent layer (an override of rank/colour only,
  -- e.g. tz.json "overrides" or bagamoyo.json raising a memorial to a feast).
  date_rule          text check (date_rule ~ '^(\d{2}-\d{2}|[a-z0-9-]+[+-]\d+|[a-z0-9-]+)$'),
  only_in            text check (only_in in ('cathedral')),  -- e.g. title of the cathedral: solemnity there only
  rank_override      text references celebration_ranks(code),
  precedence_override smallint check (precedence_override between 1 and 13),
  color_override     text references liturgical_colors(code),
  is_holy_day_of_obligation boolean not null default false,
  suppress           boolean not null default false,
  valid_from_year    smallint,             -- decree start, inclusive
  valid_to_year      smallint,             -- inclusive; null = still valid
  decree_ref         text,                 -- chancery or TEC decree
  notes              text,
  status             text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  verification       text not null default 'placeholder' check (verification in ('placeholder','traditional_verify','official')),
  approved_by        uuid,
  approved_at        timestamptz,
  revision           integer not null default 1,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  updated_by         uuid,
  unique (calendar_id, celebration_id, valid_from_year),
  check (date_rule is not null or calendar_id <> 'universal')
);
create index calendar_entries_cal on calendar_entries (calendar_id, date_rule);

-- Materialised ordo: what the engine computed for each calendar and date.
-- Written by the publish step (not editors). Used by the web app for fast
-- server-rendered "today" pages and to diff against TEC's printed Kalenda.
create table liturgical_days (
  calendar_id        text not null references calendars(id) on delete cascade,
  date               date not null,
  liturgical_year    smallint not null,    -- year in which its Advent began + 1 (2027 = Advent 2026..)
  season             text not null references seasons(code),
  week               smallint,             -- week of season/Ordinary Time
  weekday            smallint not null check (weekday between 0 and 6), -- 0 = Sunday
  sunday_cycle       char(1) not null check (sunday_cycle in ('A','B','C')),
  weekday_cycle      text not null check (weekday_cycle in ('I','II')),
  celebration_id     text references celebrations(id),  -- null = plain weekday
  rank               text not null references celebration_ranks(code),
  precedence         smallint not null check (precedence between 1 and 13),
  is_commemoration   boolean not null default false,
  color              text not null references liturgical_colors(code),
  lectionary_key     text not null,        -- resolves to lectionary_sets.key
  optional_memorials text[] not null default '{}',  -- celebration ids
  saint_of_day_id    text references saints(id),
  is_holy_day_of_obligation boolean not null default false,
  engine_version     text not null,
  generated_at       timestamptz not null default now(),
  verified_against   text,                 -- 'TEC Kalenda 2027 p.14' when a person checked it
  primary key (calendar_id, date)
);
create index liturgical_days_date on liturgical_days (date);

-- A chancery can override the engine for one date (rare, e.g. a decree).
create table ordo_overrides (
  id              bigserial primary key,
  calendar_id     text not null references calendars(id) on delete cascade,
  date            date not null,
  celebration_id  text references celebrations(id),
  color           text references liturgical_colors(code),
  lectionary_key  text,
  reason          text not null,
  decree_ref      text,
  status          text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  approved_by     uuid,
  approved_at     timestamptz,
  created_at      timestamptz not null default now(),
  unique (calendar_id, date)
);

-- Jimbo occasions that are not liturgical celebrations:
-- pilgrimages, jubilees, ordinations, diocesan collections, synod days.
create table diocese_events (
  id            uuid primary key default gen_random_uuid(),
  diocese_id    text references dioceses(id) on delete cascade,   -- null = national (TEC)
  kind          text not null check (kind in ('pilgrimage','jubilee','ordination','collection','meeting','anniversary','other')),
  starts_on     date,
  ends_on       date,
  start_time    time,
  recurrence_rule text,                   -- same date-rule grammar, for yearly events; null = one-off
  location      text,
  link          text,
  image_asset_id uuid references media_assets(id),
  status        text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  approved_by   uuid,
  approved_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (starts_on is not null or recurrence_rule is not null),
  check (ends_on is null or ends_on >= starts_on)
);
create table diocese_event_translations (
  id         bigserial primary key,
  event_id   uuid not null references diocese_events(id) on delete cascade,
  lang       text not null references languages(code),
  title      text not null,
  body       text,
  unique (event_id, lang)
);

create table announcements (
  id            uuid primary key default gen_random_uuid(),
  diocese_id    text references dioceses(id) on delete cascade,  -- null = all dioceses
  publish_at    timestamptz not null,
  expires_at    timestamptz,
  priority      smallint not null default 0,
  send_push     boolean not null default false,
  push_sent_at  timestamptz,
  status        text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  approved_by   uuid,
  approved_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create table announcement_translations (
  id              bigserial primary key,
  announcement_id uuid not null references announcements(id) on delete cascade,
  lang            text not null references languages(code),
  title           text not null,
  body            text not null,
  unique (announcement_id, lang)
);

-- ---------------------------------------------------------------------
-- 5. Bible (versions, books, verses). TEC's Biblia Takatifu slots in as a
--    new bible_versions row + verses, nothing else changes.
-- ---------------------------------------------------------------------
create table bible_books (
  code              text primary key,      -- OSIS: 'Gen','Exod',…,'Tob','1Macc','Sir','Matt','Rev'
  testament         char(2) not null check (testament in ('OT','NT')),
  canon_order       smallint not null unique,  -- Catholic order, 1..73
  category          text not null check (category in ('pentateuch','history','wisdom','prophets','gospels','acts','letters','revelation')),
  is_deuterocanonical boolean not null default false,
  chapter_count     smallint not null
);

create table bible_versions (
  id              text primary key,        -- 'sw-biblia-takatifu', 'sw-union-nt-pd'
  lang            text not null references languages(code),
  name            text not null,           -- 'Biblia Takatifu (Jerusalem Bible)'
  abbreviation    text not null,           -- 'BT'
  canon           text not null default 'catholic' check (canon in ('catholic','protestant','nt_only')),
  source_id       text references sources(id),
  is_default      boolean not null default false,  -- per language
  status          text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  verification    text not null default 'placeholder' check (verification in ('placeholder','traditional_verify','official')),
  approved_by     uuid,
  approved_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index bible_versions_default on bible_versions (lang) where is_default;

create table bible_book_names (            -- names differ per version/language
  version_id  text not null references bible_versions(id) on delete cascade,
  book_code   text not null references bible_books(code),
  name        text not null,               -- 'Injili kama ilivyoandikwa na Mathayo'
  short_name  text not null,               -- 'Mathayo'
  abbrev      text not null,               -- 'Mt'
  intro       text,                        -- book introduction, if licensed
  primary key (version_id, book_code)
);

create table bible_verses (
  version_id  text not null references bible_versions(id) on delete cascade,
  book_code   text not null references bible_books(code),
  chapter     smallint not null check (chapter > 0),
  verse       smallint not null check (verse >= 0),   -- 0 = superscription (some Psalms)
  part        text not null default '',               -- 'a','b' for Esther/Daniel Greek parts
  sort_key    integer not null,                       -- canon_order*1e6 + chapter*1e3 + verse
  text        text not null,
  -- generated column for search; 'simple' config (Postgres has no Swahili stemmer)
  tsv         tsvector generated always as (to_tsvector('simple', text)) stored,
  primary key (version_id, book_code, chapter, verse, part)
);
create index bible_verses_sort on bible_verses (version_id, sort_key);
create index bible_verses_tsv on bible_verses using gin (tsv);

create table bible_headings (               -- section titles inside chapters
  id          bigserial primary key,
  version_id  text not null references bible_versions(id) on delete cascade,
  book_code   text not null references bible_books(code),
  chapter     smallint not null,
  before_verse smallint not null,
  level       smallint not null default 1,
  text        text not null
);
create index bible_headings_loc on bible_headings (version_id, book_code, chapter);

create table bible_notes (                  -- footnotes and cross references
  id          bigserial primary key,
  version_id  text not null references bible_versions(id) on delete cascade,
  book_code   text not null references bible_books(code),
  chapter     smallint not null,
  verse       smallint not null,
  marker      text,                         -- 'a', '*'
  kind        text not null default 'footnote' check (kind in ('footnote','crossref')),
  text        text not null
);
create index bible_notes_loc on bible_notes (version_id, book_code, chapter, verse);

-- ---------------------------------------------------------------------
-- 6. Lectionary and daily readings
--    Key format (produced by the calendar engine):
--      temporal  '<season>-<week>-<weekday>[-<cycle>]'  e.g. 'advent-1-sun-A',
--                'ordinary-5-mon-I', 'lent-ash-wednesday', 'easter-0-sun'
--      sanctoral 'proper:<celebration-id>'   e.g. 'proper:st-joseph'
--      common    'common:<name>'             e.g. 'common:martyrs'
-- ---------------------------------------------------------------------
create table lectionary_sets (
  id              bigserial primary key,
  key             text not null,
  mass            text not null default 'day' check (mass in ('day','vigil','night','dawn','evening','procession','alt')),
  kind            text not null check (kind in ('temporal','sanctoral','common','ritual','votive')),
  season          text references seasons(code),
  week            smallint,
  weekday         smallint check (weekday between 0 and 6),
  cycle           text check (cycle in ('A','B','C','I','II','ABC')),
  celebration_id  text references celebrations(id),
  status          text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  verification    text not null default 'placeholder' check (verification in ('placeholder','traditional_verify','official')),
  source_id       text references sources(id),
  approved_by     uuid,
  approved_at     timestamptz,
  revision        integer not null default 1,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid,
  unique (key, mass)
);

create table readings (
  id            bigserial primary key,
  set_id        bigint not null references lectionary_sets(id) on delete cascade,
  position      text not null check (position in ('first','psalm','second','sequence','acclamation','gospel')),
  option_group  smallint not null default 1,   -- 2,3… = alternative choice for the same position
  is_short_form boolean not null default false,
  bible_ref     text not null,                 -- OSIS 'Isa.35.1-6a,10'
  sort          smallint not null default 0,
  unique (set_id, position, option_group, is_short_form)
);
-- Parsed form of bible_ref so verses can be joined without string parsing.
create table reading_ranges (
  reading_id    bigint not null references readings(id) on delete cascade,
  seq           smallint not null,
  book_code     text not null references bible_books(code),
  chapter_from  smallint not null,
  verse_from    smallint not null,
  part_from     text not null default '',
  chapter_to    smallint not null,
  verse_to      smallint not null,
  part_to       text not null default '',
  primary key (reading_id, seq)
);
create table reading_translations (
  id            bigserial primary key,
  reading_id    bigint not null references readings(id) on delete cascade,
  lang          text not null references languages(code),
  display_ref   text not null,     -- 'Isa 35:1-6a, 10'
  heading       text,              -- 'Somo la Kwanza: Kitabu cha Nabii Isaya'
  incipit       text,              -- 'Siku zile: …'
  refrain       text,              -- psalm response or acclamation antiphon
  body          text,              -- full lectionary text; NULL = render from the Bible by reading_ranges
  bible_version_id text references bible_versions(id), -- which Bible to render from when body is null
  status        text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  source_id     text references sources(id),
  approved_by   uuid,
  approved_at   timestamptz,
  updated_at    timestamptz not null default now(),
  unique (reading_id, lang)
);

-- ---------------------------------------------------------------------
-- 7. Prayers, litanies, chaplets, rosary, offices, novenas
-- ---------------------------------------------------------------------
create table prayer_categories (
  id          text primary key,            -- 'sala-za-msingi','litania','rozari','novena','watakatifu'
  parent_id   text references prayer_categories(id),
  icon        text,
  sort        smallint not null default 0
);
create table prayer_category_translations (
  id          bigserial primary key,
  category_id text not null references prayer_categories(id) on delete cascade,
  lang        text not null references languages(code),
  name        text not null,
  description text,
  unique (category_id, lang)
);

create table prayers (
  id              text primary key,        -- 'baba-yetu','salamu-maria','litania-ya-moyo-mtakatifu'
  category_id     text references prayer_categories(id),
  kind            text not null check (kind in ('prayer','litany','chaplet','rosary','office','hymn','creed','devotion','blessing')),
  seasons         text[],                  -- null = any season; values from seasons.code
  celebration_id  text references celebrations(id),   -- prayer tied to a feast
  is_featured     boolean not null default false,
  sort            smallint not null default 0,
  audio_asset_id  uuid references media_assets(id),
  status          text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  verification    text not null default 'placeholder' check (verification in ('placeholder','traditional_verify','official')),
  source_id       text references sources(id),
  approved_by     uuid,
  approved_at     timestamptz,
  revision        integer not null default 1,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid
);
create index prayers_seasons on prayers using gin (seasons);
create table prayer_translations (
  id          bigserial primary key,
  prayer_id   text not null references prayers(id) on delete cascade,
  lang        text not null references languages(code),
  title       text not null,
  subtitle    text,
  intro       text,                        -- rubric shown before the prayer
  body        text,                        -- markdown; NULL when the prayer is built from parts
  status      text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  source_id   text references sources(id),
  approved_by uuid,
  approved_at timestamptz,
  updated_at  timestamptz not null default now(),
  unique (prayer_id, lang)
);

-- Structured prayers: litany lines (leader/response), the Angelus V/R,
-- and composite prayers like the Rosary that reference other prayers.
create table prayer_parts (
  id             bigserial primary key,
  prayer_id      text not null references prayers(id) on delete cascade,
  seq            smallint not null,
  role           text not null check (role in
                   ('rubric','leader','all','versicle','response','text','prayer_ref','mystery','heading')),
  ref_prayer_id  text references prayers(id),          -- role = prayer_ref
  repeat_count   smallint not null default 1 check (repeat_count between 1 and 50),
  mystery_slot   smallint check (mystery_slot between 1 and 5), -- role = mystery
  seasons        text[],                               -- part shown only in these seasons
  unique (prayer_id, seq),
  check ((role = 'prayer_ref') = (ref_prayer_id is not null)),
  check ((role = 'mystery') = (mystery_slot is not null))
);
create table prayer_part_translations (
  id        bigserial primary key,
  part_id   bigint not null references prayer_parts(id) on delete cascade,
  lang      text not null references languages(code),
  text      text,                          -- invocation / versicle / rubric
  response  text,                          -- 'Utuhurumie.' / 'Utuombee.'
  unique (part_id, lang)
);

-- Rosary mysteries
create table rosary_mystery_sets (
  id             text primary key,         -- 'joyful','sorrowful','glorious','luminous'
  weekdays       smallint[] not null,      -- 0=Sun … 6=Sat
  sunday_seasons text[],                   -- seasons in which this set is used on Sundays
  sort           smallint not null
);
create table rosary_mystery_set_translations (
  id       bigserial primary key,
  set_id   text not null references rosary_mystery_sets(id) on delete cascade,
  lang     text not null references languages(code),
  name     text not null,                  -- 'Matendo ya Furaha'
  unique (set_id, lang)
);
create table rosary_mysteries (
  id          text primary key,            -- 'joyful-1-annunciation'
  set_id      text not null references rosary_mystery_sets(id) on delete cascade,
  seq         smallint not null check (seq between 1 and 5),
  bible_ref   text,
  image_asset_id uuid references media_assets(id),
  unique (set_id, seq)
);
create table rosary_mystery_translations (
  id          bigserial primary key,
  mystery_id  text not null references rosary_mysteries(id) on delete cascade,
  lang        text not null references languages(code),
  title       text not null,               -- 'Malaika Gabrieli anamletea Maria habari njema'
  fruit       text,                        -- 'Unyenyekevu'
  meditation  text,
  unique (mystery_id, lang)
);

-- Daily prayer times: morning, Angelus (Malaika wa Bwana), evening, night.
create table offices (
  id            text primary key,          -- 'morning','angelus','evening','night'
  default_times time[] not null,           -- angelus: {06:00,12:00,18:00}
  sort          smallint not null
);
create table office_translations (
  id        bigserial primary key,
  office_id text not null references offices(id) on delete cascade,
  lang      text not null references languages(code),
  name      text not null,                 -- 'Malaika wa Bwana'
  unique (office_id, lang)
);
-- Which prayers make up an office, filtered by season / weekday.
-- Example: angelus -> 'malaika-wa-bwana' (seasons != easter),
--          angelus -> 'malkia-wa-mbingu' (seasons = {easter}).
create table office_items (
  id          bigserial primary key,
  office_id   text not null references offices(id) on delete cascade,
  seq         smallint not null,
  prayer_id   text not null references prayers(id),
  seasons     text[],                      -- null = all
  weekdays    smallint[],                  -- null = all
  is_optional boolean not null default false
);
create index office_items_office on office_items (office_id, seq);

-- Novenas
create table novenas (
  id              text primary key,        -- 'novena-ya-roho-mtakatifu'
  celebration_id  text references celebrations(id),  -- the feast it prepares for
  saint_id        text references saints(id),
  kind            text not null check (kind in ('feast','saint','intention','seasonal')),
  day_count       smallint not null default 9 check (day_count between 1 and 54),
  start_rule      text,                    -- date rule for day 1, e.g. 'easter+40' (Pentecost novena)
  seasons         text[],
  status          text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  verification    text not null default 'placeholder' check (verification in ('placeholder','traditional_verify','official')),
  source_id       text references sources(id),
  approved_by     uuid,
  approved_at     timestamptz,
  revision        integer not null default 1,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid
);
create table novena_translations (
  id         bigserial primary key,
  novena_id  text not null references novenas(id) on delete cascade,
  lang       text not null references languages(code),
  title      text not null,
  intro      text,
  closing    text,
  status     text not null default 'draft' check (status in ('draft','in_review','approved','archived')),
  updated_at timestamptz not null default now(),
  unique (novena_id, lang)
);
create table novena_days (
  id          bigserial primary key,
  novena_id   text not null references novenas(id) on delete cascade,
  day_number  smallint not null check (day_number >= 1),
  bible_ref   text,
  unique (novena_id, day_number)
);
create table novena_day_translations (
  id          bigserial primary key,
  novena_day_id bigint not null references novena_days(id) on delete cascade,
  lang        text not null references languages(code),
  title       text,                        -- 'Siku ya Kwanza: Zawadi ya Hekima'
  meditation  text,
  intention   text,
  prayer      text,
  unique (novena_day_id, lang)
);
-- Prayers said in a novena: every day (day_number null) or on one day.
create table novena_prayers (
  id          bigserial primary key,
  novena_id   text not null references novenas(id) on delete cascade,
  prayer_id   text not null references prayers(id),
  position    text not null check (position in ('opening','daily','closing')),
  day_number  smallint,
  seq         smallint not null default 0
);

create table saint_prayers (
  saint_id   text not null references saints(id) on delete cascade,
  prayer_id  text not null references prayers(id) on delete cascade,
  sort       smallint not null default 0,
  primary key (saint_id, prayer_id)
);

-- ---------------------------------------------------------------------
-- 8. Content packs (what the publish step writes to Cloudflare R2)
-- ---------------------------------------------------------------------
create table content_packs (
  id            text primary key,          -- 'core-sw','bible-sw-biblia-takatifu','lectionary-sw',
                                           -- 'calendar-dar-es-salaam','updates-sw'
  kind          text not null check (kind in ('core','bible','lectionary','calendar','updates','media')),
  lang          text references languages(code),
  calendar_id   text references calendars(id),
  bible_version_id text references bible_versions(id),
  is_required   boolean not null default false,
  bundled_in_app boolean not null default false,
  description   text,
  check ((kind = 'calendar') = (calendar_id is not null)),
  check ((kind = 'bible') = (bible_version_id is not null))
);
create table pack_releases (
  id              bigserial primary key,
  pack_id         text not null references content_packs(id) on delete cascade,
  version         integer not null,        -- monotonic per pack
  schema_version  smallint not null,       -- device schema it was built for (sqlite/content.sql)
  liturgical_year smallint,                -- calendar packs
  status          text not null default 'building' check (status in ('building','published','withdrawn')),
  r2_key          text,                    -- 'packs/core-sw/v12.sqlite.gz'
  sha256          text,
  bytes           integer,
  signature       text,                    -- ed25519 over sha256, verified on the phone
  min_app_version text,
  row_counts      jsonb,                   -- {"prayers":312,"saints":187}
  changelog       text,
  git_sha         text,                    -- publish-script commit
  built_at        timestamptz not null default now(),
  published_at    timestamptz,
  built_by        uuid,
  unique (pack_id, version)
);
create table manifests (
  id            bigserial primary key,
  generated_at  timestamptz not null default now(),
  r2_key        text not null,             -- 'manifest.json' (also archived by id)
  sha256        text not null,
  body          jsonb not null
);

-- Audit: which content row changed since a pack was built.
-- (Directus keeps full revisions; this is a light index the publish step uses.)
create table content_changes (
  id          bigserial primary key,
  table_name  text not null,
  row_key     text not null,
  op          char(1) not null check (op in ('I','U','D')),
  changed_at  timestamptz not null default now()
);
create index content_changes_at on content_changes (changed_at);

create or replace function misale.log_content_change() returns trigger
language plpgsql as $$
declare k text;
begin
  k := coalesce(
         (to_jsonb(coalesce(new, old)) ->> 'id'),
         (to_jsonb(coalesce(new, old)) ->> 'calendar_id') || '/' || (to_jsonb(coalesce(new, old)) ->> 'date'));
  insert into misale.content_changes(table_name, row_key, op)
  values (tg_table_name, coalesce(k, '?'), left(tg_op, 1));
  return coalesce(new, old);
end $$;

-- ---------------------------------------------------------------------
-- 9. User data (phase 2: optional account sync for the web app and
--    for people who sign in on several devices). In v1 the phone keeps
--    these on the device only (sqlite/user.sql) and never uploads them.
--    Rows are created client-side with UUIDs; sync is last-write-wins
--    on updated_at, deletes are tombstones (deleted_at).
-- ---------------------------------------------------------------------
create table profiles (
  user_id        uuid primary key,         -- = auth.users.id (fk added in 0002 on Supabase)
  display_name   text,
  lang           text not null default 'sw' references languages(code),
  diocese_id     text references dioceses(id),
  timezone       text not null default 'Africa/Dar_es_Salaam',
  theme_mode     text not null default 'system' check (theme_mode in ('system','light','dark')),
  follow_liturgical_color boolean not null default true,
  font_scale     numeric(3,2) not null default 1.00 check (font_scale between 0.8 and 2.0),
  bible_version_id text references bible_versions(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table bookmarks (
  id            uuid primary key,          -- generated on the device
  user_id       uuid not null references profiles(user_id) on delete cascade,
  kind          text not null check (kind in ('bookmark','highlight','note')),
  target_type   text not null check (target_type in
                  ('verse','prayer','saint','reading','novena','celebration','day')),
  target_key    text not null,             -- 'sw-biblia-takatifu:John.3.16' | 'baba-yetu' | '2027-03-19'
  target_end    text,                      -- end of a verse range
  color         text,                      -- highlight colour
  note          text,
  folder        text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);
create index bookmarks_user on bookmarks (user_id, updated_at);

create table reminders (
  id            uuid primary key,
  user_id       uuid not null references profiles(user_id) on delete cascade,
  kind          text not null check (kind in ('office','novena','reading','custom')),
  office_id     text references offices(id),        -- morning / angelus / evening
  novena_id     text references novenas(id),
  prayer_id     text references prayers(id),
  label         text,
  local_time    time not null,
  weekdays      smallint[] not null default '{0,1,2,3,4,5,6}',
  is_enabled    boolean not null default true,
  sound         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz,
  check (kind <> 'office' or office_id is not null),
  check (kind <> 'novena' or novena_id is not null)
);
create index reminders_user on reminders (user_id, updated_at);

create table novena_progress (
  id            uuid primary key,
  user_id       uuid not null references profiles(user_id) on delete cascade,
  novena_id     text not null references novenas(id),
  started_on    date not null,
  days_done     smallint[] not null default '{}',
  intention     text,                      -- private
  completed_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);
create index novena_progress_user on novena_progress (user_id, updated_at);

-- Push tokens for diocesan announcements. The only thing an anonymous
-- phone sends to the server; written through an Edge Function, not directly.
create table push_devices (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references profiles(user_id) on delete set null,
  expo_token    text not null unique,
  platform      text not null check (platform in ('android','ios','web')),
  lang          text not null default 'sw' references languages(code),
  diocese_id    text references dioceses(id),
  app_version   text,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);
create index push_devices_diocese on push_devices (diocese_id, lang);

-- ---------------------------------------------------------------------
-- 10. Triggers
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  -- revision + updated_at on main content tables
  foreach t in array array['saints','celebrations','calendar_entries','lectionary_sets',
                           'prayers','novenas']
  loop
    execute format('create trigger %I_touch before update on misale.%I
                    for each row execute function misale.touch_updated_at()', t, t);
  end loop;
  -- change log on everything that goes into packs
  foreach t in array array['saints','saint_translations','celebrations','celebration_translations',
                           'calendar_entries','ordo_overrides','diocese_events','announcements',
                           'lectionary_sets','readings','reading_translations',
                           'prayers','prayer_translations','prayer_parts','prayer_part_translations',
                           'novenas','novena_translations','novena_days','novena_day_translations',
                           'rosary_mysteries','rosary_mystery_translations','offices','office_items',
                           'bible_versions']
  loop
    execute format('create trigger %I_log after insert or update or delete on misale.%I
                    for each row execute function misale.log_content_change()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 11. Read views used by the publish step and the web app
-- ---------------------------------------------------------------------
-- Approved prayers with text, one row per language.
create view v_prayers_published as
select p.id, t.lang, p.kind, p.category_id, p.seasons, p.celebration_id, p.is_featured, p.sort,
       t.title, t.subtitle, t.intro, t.body, p.verification, p.source_id
from prayers p
join prayer_translations t on t.prayer_id = p.id
where p.status = 'approved' and t.status = 'approved';

-- Today (or any date) for a diocese, with titles and reading set.
create view v_liturgical_days as
select d.calendar_id, d.date, d.season, d.week, d.weekday, d.sunday_cycle, d.weekday_cycle,
       d.celebration_id, ct.lang, ct.title as celebration_title, d.rank, d.precedence,
       d.is_commemoration, d.color, d.lectionary_key, d.optional_memorials, d.saint_of_day_id,
       d.is_holy_day_of_obligation
from liturgical_days d
left join celebration_translations ct on ct.celebration_id = d.celebration_id;

-- Readings with their text resolved from the Bible when the lectionary
-- has no own wording.
create view v_reading_text as
select r.id as reading_id, s.key, s.mass, r.position, r.option_group, r.is_short_form, r.sort,
       rt.lang, rt.display_ref, rt.heading, rt.incipit, rt.refrain,
       coalesce(rt.body, (
         select string_agg(v.text, ' ' order by v.sort_key, v.part)
         from reading_ranges rr
         join bible_books b on b.code = rr.book_code
         join bible_verses v
           on v.version_id = coalesce(rt.bible_version_id,
                (select bv.id from bible_versions bv where bv.lang = rt.lang and bv.is_default))
          and v.book_code = rr.book_code
          and v.sort_key between b.canon_order*1000000 + rr.chapter_from*1000 + rr.verse_from
                             and b.canon_order*1000000 + rr.chapter_to*1000   + rr.verse_to
         where rr.reading_id = r.id
       )) as body
from readings r
join lectionary_sets s on s.id = r.set_id
join reading_translations rt on rt.reading_id = r.id
where s.status = 'approved' and rt.status = 'approved';
