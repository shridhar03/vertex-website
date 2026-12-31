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
$P -d $DB -f supabase/migrations/20261230000000_assessment.sql
$P -d $DB -f supabase/migrations/20261230000100_assessment_questions.sql
$P -d $DB -f supabase/migrations/20261230000200_assessment_tweaks.sql
$P -d $DB -f supabase/migrations/20261230000300_assessment_roster.sql
$P -d $DB -f supabase/migrations/20261231000000_assessment_roster_fix.sql
out=$($P -d $DB -f supabase/tests/assessment.test.sql 2>&1)
echo "$out"
if grep -q 'SHOULD FAIL\|ERROR' <<<"$out"; then echo "assessment SQL tests FAILED"; exit 1; fi
echo "assessment SQL tests passed"
