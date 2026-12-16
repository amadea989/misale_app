#!/usr/bin/env bash
# Runs every schema test against a throwaway local Postgres (port 5499) and SQLite.
# Needs: PostgreSQL 15+ running (see start_pg.sh), python3.
# Usage: bash db/tests/run_tests.sh [osis.xml]   (defaults to the small public-domain test fixture)
set -euo pipefail
DB="$(cd "$(dirname "$0")/.." && pwd)"; OSIS="${1:-$DB/tests/fixtures/swahili-nt-sample.osis.xml}"; W=$(mktemp -d)
mkdir -p /tmp/osis && python3 -I "$DB/tools/import_osis.py" "$OSIS" sw-nt-placeholder /tmp/osis/verses.tsv
P="psql -h ${PGHOST:-/tmp/pg} -p ${PGPORT:-5499} -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists misale_test"
$P <<'SQL'
create database misale_test;
\c misale_test
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
SQL
for f in "$DB"/postgres/000*.sql "$DB/tests/sample_content.sql" "$DB/tests/checks.sql"; do $P -d misale_test -f "$f"; done
python3 -I "$DB/tests/test_sqlite.py" "$DB" /tmp/osis/verses.tsv
# Calendar thread's JSON must load into the schema (225 entries on 2026-12-16)
CAL="$DB/../packages/liturgical-calendar/data"
if [ -d "$CAL" ]; then
  $P -d misale_test -c "set search_path=misale; delete from calendar_entries; delete from celebration_saints; delete from lectionary_sets; delete from novenas; delete from liturgical_days; delete from prayers where celebration_id is not null; delete from celebration_translations; delete from celebrations;"
  python3 -I "$DB/tools/import_calendar_json.py" "$CAL" > "$W/cal.sql" && $P -d misale_test -f "$W/cal.sql"
  echo "PASS calendar JSON loaded: $($P -d misale_test -tAc 'select count(*) from misale.calendar_entries') entries"
fi
