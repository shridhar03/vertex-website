#!/usr/bin/env bash
# Runs the assessment SQL tests against a throwaway local Postgres (16+), with a minimal stand-in for Supabase's auth schema.
#   PGHOST=/tmp PGPORT=5432 PGUSER=postgres bash scripts/assessment/test-sql.sh
set -euo pipefail
DB=assess_test_$$
P="psql -v ON_ERROR_STOP=1 -q"
$P -d postgres -c "create database $DB" >/dev/null
trap '$P -d postgres -c "drop database $DB" >/dev/null' EXIT
$P -d $DB -c "do \$\$ begin create role anon nologin; exception when duplicate_object then null; end \$\$; do \$\$ begin create role authenticated nologin; exception when duplicate_object then null; end \$\$;"
sed '1d' supabase/tests/auth-stub.sql | $P -d $DB
# The handbook migration's generated expires_at column is not accepted by plain Postgres 16; it is not used here.
sed 's/expires_at timestamptz generated always as (approved_at + interval .1 year.) stored/expires_at timestamptz/' \
  supabase/migrations/20261213000000_handbook_access.sql | $P -d $DB
$P -d $DB -f supabase/migrations/20261230000000_assessment.sql
$P -d $DB -f supabase/migrations/20261230000100_assessment_questions.sql
out=$($P -d $DB -f supabase/tests/assessment.test.sql 2>&1)
echo "$out"
if grep -q 'SHOULD FAIL\|ERROR' <<<"$out"; then echo "assessment SQL tests FAILED"; exit 1; fi
echo "assessment SQL tests passed"
