#!/usr/bin/env bash
# Device-side (SQLite) tests only: no Postgres needed. Usage: bash db/tests/run_sqlite.sh [osis.xml]
set -euo pipefail
DB="$(cd "$(dirname "$0")/.." && pwd)"
OSIS="${1:-$DB/tests/fixtures/swahili-nt-sample.osis.xml}"
W=$(mktemp -d)
python3 -I "$DB/tools/import_osis.py" "$OSIS" sw-nt-placeholder "$W/verses.tsv"
python3 -I "$DB/tests/test_sqlite.py" "$DB" "$W/verses.tsv"
