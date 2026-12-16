#!/usr/bin/env bash
# Starts a throwaway local PostgreSQL for run_tests.sh (socket /tmp/pg, port 5499, user postgres, no password).
# Usage: bash db/tests/start_pg.sh   then   bash db/tests/run_tests.sh   then   bash db/tests/start_pg.sh stop
set -euo pipefail
BIN="${PG_BIN:-$(dirname "$(ls /usr/lib/postgresql/*/bin/initdb 2>/dev/null | sort -V | tail -1)")}"
DATA=/tmp/misale-pgdata
if [ "${1:-}" = stop ]; then "$BIN/pg_ctl" -D "$DATA" stop -m fast; exit; fi
mkdir -p /tmp/pg
[ -d "$DATA" ] || "$BIN/initdb" -D "$DATA" -U postgres --auth=trust >/dev/null
"$BIN/pg_ctl" -D "$DATA" -o "-p 5499 -k /tmp/pg -c listen_addresses=''" -l /tmp/misale-pg.log start
